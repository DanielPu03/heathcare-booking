const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Booking = sequelize.define(
  'Booking',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    patientId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id',
      },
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
    statusId: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    reason: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
    },
    token: {
      type: DataTypes.STRING(255),
      allowNull: true,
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
    tableName: 'Bookings',
    timestamps: true,
    paranoid: true,
    underscored: false,
    indexes: [
      {
        fields: ['patientId'],
        name: 'bookings_patientId_index',
      },
      {
        fields: ['doctorId'],
        name: 'bookings_doctorId_index',
      },
      {
        fields: ['date'],
        name: 'bookings_date_index',
      },
      {
        fields: ['statusId'],
        name: 'bookings_statusId_index',
      },
    ],
  }
);

module.exports = Booking;
