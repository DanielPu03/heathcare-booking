const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Prescription = sequelize.define(
  'Prescription',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    historyId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'histories',
        key: 'id',
      },
    },
    doctorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    patientId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    medications: {
      type: DataTypes.JSON,
      allowNull: false,
      comment: 'JSON array of medications',
    },
    notes: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'COMPLETED', 'CANCELLED'),
      defaultValue: 'ACTIVE',
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'prescriptions',
    timestamps: true,
    paranoid: true,
    underscored: false,
    indexes: [
      {
        fields: ['historyId'],
        name: 'prescriptions_historyId_index',
      },
      {
        fields: ['doctorId'],
        name: 'prescriptions_doctorId_index',
      },
      {
        fields: ['patientId'],
        name: 'prescriptions_patientId_index',
      },
      {
        fields: ['status'],
        name: 'prescriptions_status_index',
      },
    ],
  }
);

module.exports = Prescription;
