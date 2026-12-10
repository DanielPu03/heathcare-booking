module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Reviews', 'rating');
    await queryInterface.removeColumn('Reviews', 'criteria');
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('Reviews', 'rating', {
      type: Sequelize.INTEGER,
      allowNull: true,
      comment: 'Rating from 1 to 5 stars',
    });
    await queryInterface.addColumn('Reviews', 'criteria', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
  },
};
