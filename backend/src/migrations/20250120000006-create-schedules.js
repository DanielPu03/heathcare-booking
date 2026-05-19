module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Schedules', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      doctorId: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: 'Users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      date: {
        allowNull: false,
        type: Sequelize.DATEONLY,
      },
      timeType: {
        allowNull: false,
        type: Sequelize.STRING(10),
      },
      maxNumber: {
        allowNull: false,
        type: Sequelize.INTEGER,
        defaultValue: 10,
      },
      currentNumber: {
        allowNull: false,
        type: Sequelize.INTEGER,
        defaultValue: 0,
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

    // Add unique index on doctorId, date, timeType
    await queryInterface.addIndex('Schedules', ['doctorId', 'date', 'timeType'], {
      name: 'schedules_doctorId_date_timeType_unique',
      unique: true,
    });

    // Add index on doctorId
    await queryInterface.addIndex('Schedules', ['doctorId'], {
      name: 'schedules_doctorId_index',
    });

    // Add index on date
    await queryInterface.addIndex('Schedules', ['date'], {
      name: 'schedules_date_index',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Schedules');
  },
};
