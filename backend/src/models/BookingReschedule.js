const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const BookingReschedule = sequelize.define(
  'BookingReschedule',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    bookingId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    oldDoctorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    newDoctorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    oldDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    newDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    oldTimeType: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    newTimeType: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    changedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    requester: {
      type: DataTypes.ENUM('PATIENT', 'DOCTOR_CANCELLATION', 'ADMIN'),
      allowNull: true,
      defaultValue: 'DOCTOR_CANCELLATION',
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'PATIENT_CONFIRMED', 'ADMIN_APPROVED', 'REJECTED', 'CANCELLED', 'EXPIRED'),
      allowNull: false,
      defaultValue: 'PENDING',
    },
    paymentMethod: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: 'PM_COD',
    },
    oldPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    newPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    priceDiff: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
  },
  {
    tableName: 'booking_reschedules',
    timestamps: true,
    underscored: false,
  }
);

module.exports = BookingReschedule;