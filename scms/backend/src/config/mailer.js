const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: `"SCMS Support" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error('Email send error:', err.message);
  }
};

const emailTemplates = {
  complaintSubmitted: (name, complaintId, title) => ({
    subject: 'Complaint Submitted Successfully',
    html: `<h2>Hi ${name},</h2><p>Your complaint "<strong>${title}</strong>" has been submitted successfully.</p><p>Complaint ID: <strong>${complaintId}</strong></p><p>We will review it shortly.</p>`,
  }),
  statusUpdated: (name, title, status) => ({
    subject: `Complaint Status Updated: ${status.replace('_', ' ').toUpperCase()}`,
    html: `<h2>Hi ${name},</h2><p>Your complaint "<strong>${title}</strong>" status has been updated to <strong>${status.replace('_', ' ').toUpperCase()}</strong>.</p>`,
  }),
  complaintResolved: (name, title) => ({
    subject: 'Your Complaint Has Been Resolved',
    html: `<h2>Hi ${name},</h2><p>Your complaint "<strong>${title}</strong>" has been resolved. Thank you for your patience.</p>`,
  }),
};

module.exports = { sendEmail, emailTemplates };
