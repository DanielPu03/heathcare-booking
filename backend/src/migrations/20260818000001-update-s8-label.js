'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkUpdate(
      'allcodes',
      {
        valueEn: 'Waiting for processing',
        valueVi: 'Chờ xử lý',
        updatedAt: new Date(),
      },
      {
        keyMap: 'S8',
        type: 'STATUS',
      }
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkUpdate(
      'allcodes',
      {
        valueEn: 'Waiting Admin Reschedule',
        valueVi: 'Chờ admin đổi bác sĩ',
        updatedAt: new Date(),
      },
      {
        keyMap: 'S8',
        type: 'STATUS',
      }
    );
  },
};
