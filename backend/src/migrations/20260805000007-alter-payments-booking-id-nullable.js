'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query(
      'ALTER TABLE payments MODIFY COLUMN bookingId INT NULL;'
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query(
      'ALTER TABLE payments MODIFY COLUMN bookingId INT NOT NULL;'
    );
  },
};
