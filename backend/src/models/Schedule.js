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
        model: 'Users',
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
    tableName: 'Schedules',
    timestamps: true,
    paranoid: false,
    underscored: false,
    indexes: [
      {
        unique: true,
        fields: ['doctorId', 'date', 'timeType'],
        name: 'schedules_doctorId_date_timeType_unique',
      },
      {
        fields: ['doctorId'],
        name: 'schedules_doctorId_index',
      },
      {
        fields: ['date'],
        name: 'schedules_date_index',
      },
    ],
  }
);

module.exports = Schedule;
