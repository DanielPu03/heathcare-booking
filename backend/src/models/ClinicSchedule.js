const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ClinicSchedule = sequelize.define(
  'ClinicSchedule',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    clinicId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'clinics',
        key: 'id',
      },
    },
    dayOfWeek: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '0 = Sunday, 1 = Monday, ..., 6 = Saturday',
    },
    openTime: {
      type: DataTypes.TIME,
      allowNull: true,
    },
    closeTime: {
      type: DataTypes.TIME,
      allowNull: true,
    },
    isClosed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: 'ClinicSchedules',
    timestamps: true,
    underscored: false,
  }
);

module.exports = ClinicSchedule;
