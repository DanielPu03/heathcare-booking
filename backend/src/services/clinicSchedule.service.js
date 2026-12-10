const { ClinicSchedule } = require('../models');

const getClinicSchedules = async (clinicId) => {
  const schedules = await ClinicSchedule.findAll({
    where: { clinicId },
    order: [['dayOfWeek', 'ASC']],
  });
  return schedules;
};

const upsertClinicSchedules = async (clinicId, schedules) => {
  // Delete all existing schedules for this clinic
  await ClinicSchedule.destroy({ where: { clinicId } });
  
  // Create new schedules
  const createdSchedules = await ClinicSchedule.bulkCreate(
    schedules.map(schedule => ({
      clinicId,
      dayOfWeek: schedule.dayOfWeek,
      openTime: schedule.openTime || null,
      closeTime: schedule.closeTime || null,
      isClosed: schedule.isClosed || false,
    }))
  );
  
  return createdSchedules;
};

const deleteClinicSchedules = async (clinicId) => {
  await ClinicSchedule.destroy({ where: { clinicId } });
  return { message: 'Clinic schedules deleted successfully' };
};

module.exports = {
  getClinicSchedules,
  upsertClinicSchedules,
  deleteClinicSchedules,
};
