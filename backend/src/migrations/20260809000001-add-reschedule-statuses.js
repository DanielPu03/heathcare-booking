'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('allcodes', [
      {
        keyMap: 'S8',
        type: 'STATUS',
        valueEn: 'Waiting Admin Reschedule',
        valueVi: 'Chờ admin đổi bác sĩ',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        keyMap: 'S9',
        type: 'STATUS',
        valueEn: 'Waiting Patient Confirmation',
        valueVi: 'Chờ bệnh nhân xác nhận',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('allcodes', {
      keyMap: { [Sequelize.Op.in]: ['S8', 'S9'] },
    });
  },
};