const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    firstName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    lastName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    address: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    phoneNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    gender: {
      type: DataTypes.ENUM('M', 'F', 'O'),
      allowNull: true,
    },
    roleId: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    positionId: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    image: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
    },
    refreshToken: {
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
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'Users',
    timestamps: true,
    paranoid: true,
    underscored: false,
    defaultScope: {
      attributes: {
        exclude: ['password', 'refreshToken'],
      },
    },
    scopes: {
      withCredentials: {
        attributes: {},
      },
    },
  }
);

module.exports = User;
