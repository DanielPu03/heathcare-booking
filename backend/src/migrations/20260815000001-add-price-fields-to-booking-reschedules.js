'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('booking_reschedules', 'oldPrice', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });
    await queryInterface.addColumn('booking_reschedules', 'newPrice', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });
    await queryInterface.addColumn('booking_reschedules', 'priceDiff', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('booking_reschedules', 'oldPrice');
    await queryInterface.removeColumn('booking_reschedules', 'newPrice');
    await queryInterface.removeColumn('booking_reschedules', 'priceDiff');
  },
};