const sequelize = require('../config/database');
const User = require('./User');
const Complaint = require('./Complaint');
const ComplaintUpdate = require('./ComplaintUpdate');
const Notification = require('./Notification');
const Attachment = require('./Attachment');

// Associations
User.hasMany(Complaint, { foreignKey: 'userId', as: 'complaints' });
Complaint.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Complaint, { foreignKey: 'assignedTo', as: 'assignedComplaints' });
Complaint.belongsTo(User, { foreignKey: 'assignedTo', as: 'assignee' });

Complaint.hasMany(ComplaintUpdate, { foreignKey: 'complaintId', as: 'updates' });
ComplaintUpdate.belongsTo(Complaint, { foreignKey: 'complaintId' });

ComplaintUpdate.belongsTo(User, { foreignKey: 'updatedBy', as: 'updater' });

Complaint.hasMany(Attachment, { foreignKey: 'complaintId', as: 'attachments' });
Attachment.belongsTo(Complaint, { foreignKey: 'complaintId' });

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId' });

module.exports = { sequelize, User, Complaint, ComplaintUpdate, Notification, Attachment };
