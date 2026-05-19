const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Payment = sequelize.define(
  'Payment',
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
      unique: true,
      references: {
        model: 'Bookings',
        key: 'id',
      },
    },
    patientId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id',
      },
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    paymentMethod: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    paymentStatus: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    transactionCode: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    refundStatus: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    refundAt: {
      type: DataTypes.DATE,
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
  },
  {
    tableName: 'Payments',
    timestamps: true,
    paranoid: false,
    underscored: false,
    indexes: [
      {
        fields: ['bookingId'],
        name: 'payments_bookingId_index',
      },
      {
        fields: ['patientId'],
        name: 'payments_patientId_index',
      },
      {
        fields: ['paymentStatus'],
        name: 'payments_paymentStatus_index',
      },
    ],
  }
);

module.exports = Payment;
