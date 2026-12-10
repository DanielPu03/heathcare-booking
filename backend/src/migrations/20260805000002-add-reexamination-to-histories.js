module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('Histories', 'reexaminationDate', {
      type: Sequelize.DATEONLY,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Histories', 'reexaminationDate');
  },
};
