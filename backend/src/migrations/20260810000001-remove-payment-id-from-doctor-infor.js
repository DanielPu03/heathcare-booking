module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Doctor_Infors', 'paymentId');
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('Doctor_Infors', 'paymentId', {
      type: Sequelize.STRING(10),
      allowNull: true,
    });
  },
};
