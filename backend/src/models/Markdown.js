const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Markdown = sequelize.define(
  'Markdown',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    doctorId: {
      type: DataTypes.INTEGER,
      allowNull: true,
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
    specialtyId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'specialties',
        key: 'id',
      },
    },
    contentHTML: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
    },
    contentMarkdown: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
    },
    description: {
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
    tableName: 'markdowns',
    timestamps: true,
    paranoid: false,
    underscored: false,
    indexes: [
      {
        fields: ['doctorId'],
        name: 'markdowns_doctorId_index',
      },
      {
        fields: ['clinicId'],
        name: 'markdowns_clinicId_index',
      },
      {
        fields: ['specialtyId'],
        name: 'markdowns_specialtyId_index',
      },
    ],
  }
);

module.exports = Markdown;
