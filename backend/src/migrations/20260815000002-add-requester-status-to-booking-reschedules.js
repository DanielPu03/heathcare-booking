'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('booking_reschedules', 'requester', {
      type: Sequelize.ENUM('PATIENT', 'DOCTOR_CANCELLATION', 'ADMIN'),
      allowNull: true,
      defaultValue: 'DOCTOR_CANCELLATION',
    });
    await queryInterface.addColumn('booking_reschedules', 'status', {
      type: Sequelize.ENUM('PENDING', 'PATIENT_CONFIRMED', 'ADMIN_APPROVED', 'REJECTED', 'CANCELLED', 'EXPIRED'),
      allowNull: false,
      defaultValue: 'PENDING',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('booking_reschedules', 'requester');
    await queryInterface.removeColumn('booking_reschedules', 'status');
  },
};