const { Complaint, ComplaintUpdate, Attachment, Notification, User } = require('../models');
const { sendEmail, emailTemplates } = require('../config/mailer');
const { getIO } = require('../socket');

const createComplaint = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    const complaint = await Complaint.create({
      title, description, category, userId: req.user.id,
    });

    if (req.files?.length) {
      const attachments = req.files.map((f) => ({
        complaintId: complaint.id,
        filename: f.filename,
        originalName: f.originalname,
        mimetype: f.mimetype,
        size: f.size,
      }));
      await Attachment.bulkCreate(attachments);
    }

    // Notification
    await Notification.create({
      userId: req.user.id,
      message: `Your complaint "${title}" has been submitted.`,
      type: 'success',
      complaintId: complaint.id,
    });

    // Real-time
    getIO().to(req.user.id).emit('notification', {
      message: `Your complaint "${title}" has been submitted.`,
    });

    // Email
    const tmpl = emailTemplates.complaintSubmitted(req.user.name, complaint.id, title);
    await sendEmail({ to: req.user.email, ...tmpl });

    res.status(201).json({ complaint });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.findAll({
      where: { userId: req.user.id },
      include: [{ association: 'attachments' }],
      order: [['createdAt', 'DESC']],
    });
    res.json({ complaints });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findByPk(req.params.id, {
      include: [
        { association: 'user', attributes: ['id', 'name', 'email', 'avatar'] },
        { association: 'assignee', attributes: ['id', 'name', 'email'] },
        { association: 'attachments' },
        { association: 'updates', include: [{ association: 'updater', attributes: ['id', 'name', 'avatar'] }] },
      ],
    });
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    // Users can only view their own; admins can view all
    if (req.user.role !== 'admin' && complaint.userId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    res.json({ complaint });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin: get all complaints
const getAllComplaints = async (req, res) => {
  try {
    const { status, category, page = 1, limit = 10 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (category) where.category = category;

    const { count, rows } = await Complaint.findAndCountAll({
      where,
      include: [{ association: 'user', attributes: ['id', 'name', 'email', 'avatar'] }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
    });
    res.json({ complaints: rows, total: count, page: parseInt(page), totalPages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin: update complaint status / assign
const updateComplaint = async (req, res) => {
  try {
    const { status, department, assignedTo, message } = req.body;
    const complaint = await Complaint.findByPk(req.params.id, {
      include: [{ association: 'user' }],
    });
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    const prevStatus = complaint.status;
    if (status) complaint.status = status;
    if (department) complaint.department = department;
    if (assignedTo) complaint.assignedTo = assignedTo;
    if (status === 'resolved') complaint.resolvedAt = new Date();
    await complaint.save();

    // Log update
    await ComplaintUpdate.create({
      complaintId: complaint.id,
      updatedBy: req.user.id,
      message: message || `Status changed from ${prevStatus} to ${status}`,
      statusChange: status,
    });

    // Notify user
    const notifMsg = `Your complaint "${complaint.title}" status updated to ${status?.replace('_', ' ').toUpperCase()}.`;
    await Notification.create({
      userId: complaint.userId,
      message: notifMsg,
      type: 'info',
      complaintId: complaint.id,
    });

    getIO().to(complaint.userId).emit('complaintUpdated', { complaintId: complaint.id, status });
    getIO().to(complaint.userId).emit('notification', { message: notifMsg });

    // Email
    const tmpl = status === 'resolved'
      ? emailTemplates.complaintResolved(complaint.user.name, complaint.title)
      : emailTemplates.statusUpdated(complaint.user.name, complaint.title, status);
    await sendEmail({ to: complaint.user.email, ...tmpl });

    res.json({ complaint });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Analytics for admin dashboard
const getAnalytics = async (req, res) => {
  try {
    const { Op, fn, col, literal } = require('sequelize');
    const { sequelize } = require('../models');

    const total = await Complaint.count();

    const byStatus = await Complaint.findAll({
      attributes: ['status', [fn('COUNT', col('id')), 'count']],
      group: ['status'],
      raw: true,
    });

    const byCategory = await Complaint.findAll({
      attributes: ['category', [fn('COUNT', col('id')), 'count']],
      group: ['category'],
      raw: true,
    });

    const avgResolution = await Complaint.findOne({
      attributes: [
        [fn('AVG', literal('"resolvedAt" - "createdAt"')), 'avgTime'],
      ],
      where: { status: 'resolved', resolvedAt: { [Op.ne]: null } },
      raw: true,
    });

    // Daily trend last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const dailyTrend = await Complaint.findAll({
      attributes: [
        [fn('DATE', col('createdAt')), 'date'],
        [fn('COUNT', col('id')), 'count'],
      ],
      where: { createdAt: { [Op.gte]: sevenDaysAgo } },
      group: [fn('DATE', col('createdAt'))],
      order: [[fn('DATE', col('createdAt')), 'ASC']],
      raw: true,
    });

    res.json({ total, byStatus, byCategory, avgResolution, dailyTrend });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createComplaint, getMyComplaints, getComplaintById, getAllComplaints, updateComplaint, getAnalytics };
