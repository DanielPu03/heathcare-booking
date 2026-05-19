const { sequelize } = require('../config/database');
const Allcode = require('./Allcode');
const User = require('./User');
const Clinic = require('./Clinic');
const Specialty = require('./Specialty');
const Doctor_Infor = require('./Doctor_Infor');
const Schedule = require('./Schedule');
const Booking = require('./Booking');
const Payment = require('./Payment');
const Markdown = require('./Markdown');
const History = require('./History');
const Doctor_Clinic_Specialty = require('./Doctor_Clinic_Specialty');

// Initialize models
const models = {
  Allcode,
  User,
  Clinic,
  Specialty,
  Doctor_Infor,
  Schedule,
  Booking,
  Payment,
  Markdown,
  History,
  Doctor_Clinic_Specialty,
};

// Setup associations
User.hasOne(Doctor_Infor, { foreignKey: 'doctorId', as: 'doctorInfor' });
Doctor_Infor.belongsTo(User, { foreignKey: 'doctorId', as: 'doctor' });

User.hasMany(Schedule, { foreignKey: 'doctorId', as: 'schedules' });
Schedule.belongsTo(User, { foreignKey: 'doctorId', as: 'doctor' });

User.hasMany(Booking, { foreignKey: 'patientId', as: 'patientBookings' });
Booking.belongsTo(User, { foreignKey: 'patientId', as: 'patient' });

User.hasMany(Booking, { foreignKey: 'doctorId', as: 'doctorBookings' });
Booking.belongsTo(User, { foreignKey: 'doctorId', as: 'doctor' });

Booking.hasOne(Payment, { foreignKey: 'bookingId', as: 'payment' });
Payment.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

User.hasMany(Payment, { foreignKey: 'patientId', as: 'payments' });
Payment.belongsTo(User, { foreignKey: 'patientId', as: 'patient' });

User.hasMany(Markdown, { foreignKey: 'doctorId', as: 'markdowns' });
Markdown.belongsTo(User, { foreignKey: 'doctorId', as: 'doctor' });

Clinic.hasMany(Markdown, { foreignKey: 'clinicId', as: 'markdowns' });
Markdown.belongsTo(Clinic, { foreignKey: 'clinicId', as: 'clinic' });

Specialty.hasMany(Markdown, { foreignKey: 'specialtyId', as: 'markdowns' });
Markdown.belongsTo(Specialty, { foreignKey: 'specialtyId', as: 'specialty' });

User.hasMany(History, { foreignKey: 'patientId', as: 'patientHistories' });
History.belongsTo(User, { foreignKey: 'patientId', as: 'patient' });

User.hasMany(History, { foreignKey: 'doctorId', as: 'doctorHistories' });
History.belongsTo(User, { foreignKey: 'doctorId', as: 'doctor' });

Booking.hasMany(History, { foreignKey: 'bookingId', as: 'histories' });
History.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

User.belongsToMany(Clinic, {
  through: Doctor_Clinic_Specialty,
  foreignKey: 'doctorId',
  otherKey: 'clinicId',
  as: 'clinics',
});
Clinic.belongsToMany(User, {
  through: Doctor_Clinic_Specialty,
  foreignKey: 'clinicId',
  otherKey: 'doctorId',
  as: 'doctors',
});

User.belongsToMany(Specialty, {
  through: Doctor_Clinic_Specialty,
  foreignKey: 'doctorId',
  otherKey: 'specialtyId',
  as: 'specialties',
});
Specialty.belongsToMany(User, {
  through: Doctor_Clinic_Specialty,
  foreignKey: 'specialtyId',
  otherKey: 'doctorId',
  as: 'doctors',
});

Clinic.belongsToMany(Specialty, {
  through: Doctor_Clinic_Specialty,
  foreignKey: 'clinicId',
  otherKey: 'specialtyId',
  as: 'specialties',
});
Specialty.belongsToMany(Clinic, {
  through: Doctor_Clinic_Specialty,
  foreignKey: 'specialtyId',
  otherKey: 'clinicId',
  as: 'clinics',
});

Object.keys(models).forEach((modelName) => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

module.exports = {
  sequelize,
  ...models,
};
