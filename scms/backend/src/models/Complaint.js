const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Complaint = sequelize.define('Complaint', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  category: {
    type: DataTypes.ENUM('product', 'service', 'billing', 'technical', 'other'),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('submitted', 'under_review', 'assigned', 'in_progress', 'resolved', 'closed'),
    defaultValue: 'submitted',
  },
  department: { type: DataTypes.STRING },
  userId: { type: DataTypes.UUID, allowNull: false },
  assignedTo: { type: DataTypes.UUID },
  resolvedAt: { type: DataTypes.DATE },
});

module.exports = Complaint;
