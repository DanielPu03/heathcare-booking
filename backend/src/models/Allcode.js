const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Allcode = sequelize.define(
  'Allcode',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    keyMap: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    type: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    valueEn: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    valueVi: {
      type: DataTypes.STRING,
      allowNull: false,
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
    tableName: 'allcodes',
    timestamps: true,
    underscored: false,
  }
);

module.exports = Allcode;
