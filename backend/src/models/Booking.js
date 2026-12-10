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
        model: 'users',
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
    statusId: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    reason: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
    },
    cancelReason: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
    },
    patientName: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    patientEmail: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    patientPhone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    patientDOB: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    patientGender: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    patientRelationship: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'SELF',
    },
    files: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
    },
    token: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    bookingCode: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    stt: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    parentBookingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'bookings',
        key: 'id',
      },
    },
    isReexamination: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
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
    tableName: 'bookings',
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
