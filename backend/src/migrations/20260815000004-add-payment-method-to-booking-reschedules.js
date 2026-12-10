'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('booking_reschedules', 'paymentMethod', {
      type: Sequelize.STRING(20),
      allowNull: true,
      defaultValue: 'PM_COD',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('booking_reschedules', 'paymentMethod');
  },
};