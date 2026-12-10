const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Doctor_Clinic_Specialty = sequelize.define(
  'Doctor_Clinic_Specialty',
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
      references: {
        model: 'users',
        key: 'id',
      },
    },
    clinicId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'clinics',
        key: 'id',
      },
    },
    specialtyId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'specialties',
        key: 'id',
      },
    },
    roomNumber: {
      type: DataTypes.STRING(50),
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
    tableName: 'doctor_clinic_specialties',
    timestamps: true,
    paranoid: false,
    underscored: false,
    indexes: [
      {
        unique: true,
        fields: ['doctorId', 'clinicId', 'specialtyId'],
        name: 'doctor_clinic_specialties_unique',
      },
      {
        fields: ['doctorId'],
        name: 'doctor_clinic_specialties_doctorId_index',
      },
      {
        fields: ['clinicId'],
        name: 'doctor_clinic_specialties_clinicId_index',
      },
      {
        fields: ['specialtyId'],
        name: 'doctor_clinic_specialties_specialtyId_index',
      },
    ],
  }
);

module.exports = Doctor_Clinic_Specialty;
