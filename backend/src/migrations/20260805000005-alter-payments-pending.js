'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('payments', 'bookingId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      unique: true,
      references: {
        model: 'bookings',
        key: 'id',
      },
    });

    await queryInterface.addColumn('payments', 'metadata', {
      type: Sequelize.TEXT('long'),
      allowNull: true,
    });

    await queryInterface.addColumn('payments', 'expiresAt', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('payments', 'expiresAt');
    await queryInterface.removeColumn('payments', 'metadata');

    await queryInterface.changeColumn('payments', 'bookingId', {
      type: Sequelize.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: 'bookings',
        key: 'id',
      },
    });
  },
};
