module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Doctor_Infors', 'note');
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('Doctor_Infors', 'note', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
  },
};
