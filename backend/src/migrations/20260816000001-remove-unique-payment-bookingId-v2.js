'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    const [indexes] = await queryInterface.sequelize.query('SHOW INDEX FROM payments');
    for (const idx of indexes) {
      if (idx.Column_name === 'bookingId' && idx.Non_unique === 0) {
        await queryInterface.sequelize.query(
          `DROP INDEX \`${idx.Key_name}\` ON payments`
        );
      }
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.addIndex('payments', ['bookingId'], {
      name: 'payments_bookingId_index',
      unique: true,
    });
  },
};
