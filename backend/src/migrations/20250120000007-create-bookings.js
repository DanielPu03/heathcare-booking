module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Bookings', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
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
      date: {
        allowNull: false,
        type: Sequelize.DATEONLY,
      },
      timeType: {
        allowNull: false,
        type: Sequelize.STRING(10),
      },
      statusId: {
        allowNull: false,
        type: Sequelize.STRING(10),
      },
      reason: {
        type: Sequelize.TEXT,
      },
      token: {
        type: Sequelize.STRING(255),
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
        type: Sequelize.DATE,
      },
    });

    // Add index on patientId
    await queryInterface.addIndex('Bookings', ['patientId'], {
      name: 'bookings_patientId_index',
    });

    // Add index on doctorId
    await queryInterface.addIndex('Bookings', ['doctorId'], {
      name: 'bookings_doctorId_index',
    });

    // Add index on date
    await queryInterface.addIndex('Bookings', ['date'], {
      name: 'bookings_date_index',
    });

    // Add index on statusId
    await queryInterface.addIndex('Bookings', ['statusId'], {
      name: 'bookings_statusId_index',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Bookings');
  },
};
