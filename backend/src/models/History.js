const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const History = sequelize.define(
  'History',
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
    bookingId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Bookings',
        key: 'id',
      },
    },
    description: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
    },
    files: {
      type: DataTypes.TEXT('long'),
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
    tableName: 'Histories',
    timestamps: true,
    paranoid: false,
    underscored: false,
    indexes: [
      {
        fields: ['patientId'],
        name: 'histories_patientId_index',
      },
      {
        fields: ['doctorId'],
        name: 'histories_doctorId_index',
      },
      {
        fields: ['bookingId'],
        name: 'histories_bookingId_index',
      },
    ],
  }
);

module.exports = History;
