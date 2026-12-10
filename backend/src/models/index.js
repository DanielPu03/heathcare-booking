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
const Prescription = require('./Prescription');
const Review = require('./Review');
const ClinicSchedule = require('./ClinicSchedule');
const BookingReschedule = require('./BookingReschedule');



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
  Prescription,
  Review,
  ClinicSchedule,
  BookingReschedule,
};

User.hasOne(Doctor_Infor, { foreignKey: 'doctorId', as: 'doctorInfor' });
Doctor_Infor.belongsTo(User, { foreignKey: 'doctorId', as: 'doctor' });

User.hasMany(Schedule, { foreignKey: 'doctorId', as: 'schedules' });
Schedule.belongsTo(User, { foreignKey: 'doctorId', as: 'scheduleDoctor' });

Clinic.hasMany(Schedule, { foreignKey: 'clinicId', as: 'schedules' });
Schedule.belongsTo(Clinic, { foreignKey: 'clinicId', as: 'clinic' });

User.hasMany(Booking, { foreignKey: 'patientId', as: 'patientBookings' });
Booking.belongsTo(User, { foreignKey: 'patientId', as: 'patient' });

User.hasMany(Booking, { foreignKey: 'doctorId', as: 'doctorBookings' });
Booking.belongsTo(User, { foreignKey: 'doctorId', as: 'doctor' });

Clinic.hasMany(Booking, { foreignKey: 'clinicId', as: 'bookings' });
Booking.belongsTo(Clinic, { foreignKey: 'clinicId', as: 'clinic' });

Booking.hasOne(Payment, { foreignKey: 'bookingId', as: 'payment' });
Payment.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

User.hasMany(Payment, { foreignKey: 'patientId', as: 'payments' });
Payment.belongsTo(User, { foreignKey: 'patientId', as: 'patient' });

User.hasMany(Markdown, { foreignKey: 'doctorId', as: 'markdowns' });
Markdown.belongsTo(User, { foreignKey: 'doctorId', as: 'markdownDoctor' });

Clinic.hasMany(Markdown, { foreignKey: 'clinicId', as: 'markdowns' });
Markdown.belongsTo(Clinic, { foreignKey: 'clinicId', as: 'clinic' });

// ClinicSchedule associations
Clinic.hasMany(ClinicSchedule, { foreignKey: 'clinicId', as: 'clinicSchedules' });
ClinicSchedule.belongsTo(Clinic, { foreignKey: 'clinicId', as: 'clinic' });

Specialty.hasMany(Markdown, { foreignKey: 'specialtyId', as: 'markdowns' });
Markdown.belongsTo(Specialty, { foreignKey: 'specialtyId', as: 'specialty' });

User.hasMany(History, { foreignKey: 'patientId', as: 'patientHistories' });
History.belongsTo(User, { foreignKey: 'patientId', as: 'patient' });

User.hasMany(History, { foreignKey: 'doctorId', as: 'doctorHistories' });
History.belongsTo(User, { foreignKey: 'doctorId', as: 'historyDoctor' });

Booking.hasMany(History, { foreignKey: 'bookingId', as: 'histories' });
History.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

History.belongsTo(History, { foreignKey: 'parentHistoryId', as: 'parentHistory' });
History.hasMany(History, { foreignKey: 'parentHistoryId', as: 'childHistories' });

// Prescription associations
History.hasOne(Prescription, { foreignKey: 'historyId', as: 'prescription' });
Prescription.belongsTo(History, { foreignKey: 'historyId', as: 'history' });

User.hasMany(Prescription, { foreignKey: 'doctorId', as: 'doctorPrescriptions' });
Prescription.belongsTo(User, { foreignKey: 'doctorId', as: 'prescriptionDoctor' });

User.hasMany(Prescription, { foreignKey: 'patientId', as: 'patientPrescriptions' });
Prescription.belongsTo(User, { foreignKey: 'patientId', as: 'prescriptionPatient' });

// Review associations
User.hasMany(Review, { foreignKey: 'patientId', as: 'patientReviews' });
Review.belongsTo(User, { foreignKey: 'patientId', as: 'reviewPatient' });

User.hasMany(Review, { foreignKey: 'doctorId', as: 'doctorReviews' });
Review.belongsTo(User, { foreignKey: 'doctorId', as: 'reviewDoctor' });

Booking.hasOne(Review, { foreignKey: 'bookingId', as: 'review' });
Review.belongsTo(Booking, { foreignKey: 'bookingId', as: 'reviewBooking' });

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
  as: 'clinicDoctors',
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
  as: 'specialtyDoctors',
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

// Doctor_Clinic_Specialty direct associations
Doctor_Clinic_Specialty.belongsTo(User, { foreignKey: 'doctorId', as: 'doctor' });
User.hasMany(Doctor_Clinic_Specialty, { foreignKey: 'doctorId', as: 'doctorRelations' });

Doctor_Clinic_Specialty.belongsTo(Clinic, { foreignKey: 'clinicId', as: 'clinic' });
Clinic.hasMany(Doctor_Clinic_Specialty, { foreignKey: 'clinicId', as: 'clinicRelations' });

Doctor_Clinic_Specialty.belongsTo(Specialty, { foreignKey: 'specialtyId', as: 'specialty' });
Specialty.hasMany(Doctor_Clinic_Specialty, { foreignKey: 'specialtyId', as: 'specialtyRelations' });

// BookingReschedule associations
Booking.hasMany(BookingReschedule, { foreignKey: 'bookingId', as: 'reschedules' });
BookingReschedule.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

User.hasMany(BookingReschedule, { foreignKey: 'oldDoctorId', as: 'oldReschedules' });
BookingReschedule.belongsTo(User, { foreignKey: 'oldDoctorId', as: 'oldDoctor' });

User.hasMany(BookingReschedule, { foreignKey: 'newDoctorId', as: 'newReschedules' });
BookingReschedule.belongsTo(User, { foreignKey: 'newDoctorId', as: 'newDoctor' });

User.hasMany(BookingReschedule, { foreignKey: 'changedBy', as: 'changedReschedules' });
BookingReschedule.belongsTo(User, { foreignKey: 'changedBy', as: 'changedByUser' });

// Allcode
Allcode.hasMany(User, { foreignKey: 'roleId', as: 'usersByRole' });
Allcode.hasMany(User, { foreignKey: 'positionId', as: 'usersByPosition' });
Allcode.hasMany(User, { foreignKey: 'gender', as: 'usersByGender' });
User.belongsTo(Allcode, { foreignKey: 'roleId', as: 'role' });
User.belongsTo(Allcode, { foreignKey: 'positionId', as: 'position' });
User.belongsTo(Allcode, { foreignKey: 'gender', as: 'genderData' });

User.belongsTo(Clinic, { foreignKey: 'clinicId', as: 'clinic' });
Clinic.hasMany(User, { foreignKey: 'clinicId', as: 'receptionists' });

Allcode.hasMany(Booking, { foreignKey: 'statusId', as: 'bookingsByStatus' });
Allcode.hasMany(Booking, { foreignKey: 'timeType', as: 'bookingsByTimeType' });
Booking.belongsTo(Allcode, { foreignKey: 'statusId', as: 'status' });
Booking.belongsTo(Allcode, { foreignKey: 'timeType', as: 'timeTypeData' });

Allcode.hasMany(Doctor_Infor, { foreignKey: 'priceId', as: 'doctorInforsByPrice' });
Doctor_Infor.belongsTo(Allcode, { foreignKey: 'priceId', targetKey: 'keyMap', as: 'priceData' });

Allcode.hasMany(Payment, { foreignKey: 'paymentMethod', as: 'paymentsByMethod' });
Allcode.hasMany(Payment, { foreignKey: 'paymentStatus', as: 'paymentsByStatus' });
Allcode.hasMany(Payment, { foreignKey: 'refundStatus', as: 'paymentsByRefundStatus' });
Payment.belongsTo(Allcode, { foreignKey: 'paymentMethod', as: 'methodData' });
Payment.belongsTo(Allcode, { foreignKey: 'paymentStatus', as: 'statusData' });
Payment.belongsTo(Allcode, { foreignKey: 'refundStatus', as: 'refundStatusData' });

Object.keys(models).forEach((modelName) => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

module.exports = {
  sequelize,
  ...models,
};
