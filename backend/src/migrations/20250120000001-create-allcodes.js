module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Allcodes', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      keyMap: {
        allowNull: false,
        unique: true,
        type: Sequelize.STRING(50),
      },
      type: {
        allowNull: false,
        type: Sequelize.STRING(50),
      },
      valueEn: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      valueVi: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW'),
      },
    });

    // Add index on type column
    await queryInterface.addIndex('Allcodes', ['type'], {
      name: 'allcodes_type_index',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Allcodes');
  },
};
