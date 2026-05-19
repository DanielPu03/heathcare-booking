const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Doctor_Infor = sequelize.define(
  'Doctor_Infor',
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
      unique: true,
      references: {
        model: 'Users',
        key: 'id',
      },
    },
    priceId: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    provinceId: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    paymentId: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    addressClinic: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    nameClinic: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    note: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
    },
    count: {
      type: DataTypes.INTEGER,
      allowNull: true,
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
    tableName: 'Doctor_Infors',
    timestamps: true,
    paranoid: false,
    underscored: false,
  }
);

module.exports = Doctor_Infor;
