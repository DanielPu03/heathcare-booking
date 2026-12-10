module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('Histories', 'parentHistoryId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'Histories',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Histories', 'parentHistoryId');
  },
};
