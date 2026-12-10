module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Reviews', {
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
      bookingId: {
        allowNull: true,
        type: Sequelize.INTEGER,
        references: {
          model: 'Bookings',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      rating: {
        allowNull: false,
        type: Sequelize.INTEGER,
        comment: 'Rating from 1 to 5 stars',
      },
      comment: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM('PENDING', 'APPROVED', 'REJECTED'),
        defaultValue: 'PENDING',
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

    // Add index on patientId
    await queryInterface.addIndex('Reviews', ['patientId'], {
      name: 'reviews_patientId_index',
    });

    // Add index on doctorId
    await queryInterface.addIndex('Reviews', ['doctorId'], {
      name: 'reviews_doctorId_index',
    });

    // Add index on bookingId
    await queryInterface.addIndex('Reviews', ['bookingId'], {
      name: 'reviews_bookingId_index',
    });

    // Add index on rating
    await queryInterface.addIndex('Reviews', ['rating'], {
      name: 'reviews_rating_index',
    });

    // Add index on status
    await queryInterface.addIndex('Reviews', ['status'], {
      name: 'reviews_status_index',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Reviews');
  },
};
