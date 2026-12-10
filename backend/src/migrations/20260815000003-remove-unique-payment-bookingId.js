'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query(
      `ALTER TABLE payments DROP INDEX IF EXISTS payments_bookingId_index;`
    );
    await queryInterface.addIndex('payments', ['bookingId'], {
      name: 'payments_bookingId_index',
      unique: false,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query(
      `ALTER TABLE payments DROP INDEX IF EXISTS payments_bookingId_index;`
    );
    await queryInterface.addIndex('payments', ['bookingId'], {
      name: 'payments_bookingId_index',
      unique: true,
    });
  },
};