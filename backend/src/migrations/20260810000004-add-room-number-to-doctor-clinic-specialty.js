'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tableInfo = await queryInterface.describeTable('doctor_clinic_specialties');
    if (!tableInfo.roomNumber) {
      await queryInterface.addColumn('doctor_clinic_specialties', 'roomNumber', {
        type: Sequelize.STRING(50),
        allowNull: true,
      });
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('doctor_clinic_specialties', 'roomNumber');
  },
};