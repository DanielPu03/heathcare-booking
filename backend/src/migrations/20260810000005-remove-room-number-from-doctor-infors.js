'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tableInfo = await queryInterface.describeTable('doctor_infors');
    if (tableInfo.roomNumber) {
      await queryInterface.removeColumn('doctor_infors', 'roomNumber');
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('doctor_infors', 'roomNumber', {
      type: Sequelize.STRING(50),
      allowNull: true,
    });
  },
};