const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ComplaintUpdate = sequelize.define('ComplaintUpdate', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  complaintId: { type: DataTypes.UUID, allowNull: false },
  updatedBy: { type: DataTypes.UUID, allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  statusChange: { type: DataTypes.STRING },
});

module.exports = ComplaintUpdate;
