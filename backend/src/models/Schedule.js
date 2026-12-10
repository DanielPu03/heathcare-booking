const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Schedule = sequelize.define(
  'Schedule',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    doctorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    clinicId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'clinics',
        key: 'id',
      },
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    timeType: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    maxNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 10,
    },
    currentNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    isLocked: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    status: {
      type: DataTypes.ENUM('AVAILABLE', 'LOCKED', 'FULL', 'EXPIRED'),
      allowNull: false,
      defaultValue: 'AVAILABLE',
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
  },
  {
    tableName: 'schedules',
    timestamps: true,
    paranoid: false,
    underscored: false,
    indexes: [
      {
        unique: true,
        fields: ['doctorId', 'clinicId', 'date', 'timeType'],
        name: 'schedules_doctorId_clinicId_date_timeType_unique',
      },
      {
        fields: ['doctorId'],
        name: 'schedules_doctorId_index',
      },
      {
        fields: ['clinicId'],
        name: 'schedules_clinicId_index',
      },
      {
        fields: ['date'],
        name: 'schedules_date_index',
      },
    ],
  }
);

module.exports = Schedule;
