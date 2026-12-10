module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('Bookings', 'parentBookingId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'Bookings',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });
    await queryInterface.addColumn('Bookings', 'isReexamination', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Bookings', 'parentBookingId');
    await queryInterface.removeColumn('Bookings', 'isReexamination');
  },
};
