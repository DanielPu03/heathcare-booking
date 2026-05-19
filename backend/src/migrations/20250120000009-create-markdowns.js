module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Markdowns', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      doctorId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'Users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      clinicId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'Clinics',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      specialtyId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'Specialties',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      contentHTML: {
        type: Sequelize.TEXT('long'),
      },
      contentMarkdown: {
        type: Sequelize.TEXT('long'),
      },
      description: {
        type: Sequelize.TEXT,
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

    // Add index on doctorId
    await queryInterface.addIndex('Markdowns', ['doctorId'], {
      name: 'markdowns_doctorId_index',
    });

    // Add index on clinicId
    await queryInterface.addIndex('Markdowns', ['clinicId'], {
      name: 'markdowns_clinicId_index',
    });

    // Add index on specialtyId
    await queryInterface.addIndex('Markdowns', ['specialtyId'], {
      name: 'markdowns_specialtyId_index',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Markdowns');
  },
};
