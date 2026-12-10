module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Prescriptions', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      historyId: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: 'Histories',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      doctorId: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: 'Users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      patientId: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: 'Users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      medications: {
        type: Sequelize.JSON,
        allowNull: false,
        comment: 'JSON array of medications',
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM('ACTIVE', 'COMPLETED', 'CANCELLED'),
        defaultValue: 'ACTIVE',
        allowNull: false,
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
      deletedAt: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });

    // Add index on historyId
    await queryInterface.addIndex('Prescriptions', ['historyId'], {
      name: 'prescriptions_historyId_index',
    });

    // Add index on doctorId
    await queryInterface.addIndex('Prescriptions', ['doctorId'], {
      name: 'prescriptions_doctorId_index',
    });

    // Add index on patientId
    await queryInterface.addIndex('Prescriptions', ['patientId'], {
      name: 'prescriptions_patientId_index',
    });

    // Add index on status
    await queryInterface.addIndex('Prescriptions', ['status'], {
      name: 'prescriptions_status_index',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Prescriptions');
  },
};
