module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Payments', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      bookingId: {
        allowNull: false,
        unique: true,
        type: Sequelize.INTEGER,
        references: {
          model: 'Bookings',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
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
      amount: {
        allowNull: false,
        type: Sequelize.DECIMAL(10, 2),
      },
      paymentMethod: {
        allowNull: false,
        type: Sequelize.STRING(20),
      },
      paymentStatus: {
        allowNull: false,
        type: Sequelize.STRING(20),
      },
      transactionCode: {
        type: Sequelize.STRING(255),
      },
      paidAt: {
        type: Sequelize.DATE,
      },
      refundStatus: {
        type: Sequelize.STRING(20),
      },
      refundAt: {
        type: Sequelize.DATE,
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

    // Add index on bookingId
    await queryInterface.addIndex('Payments', ['bookingId'], {
      name: 'payments_bookingId_index',
    });

    // Add index on patientId
    await queryInterface.addIndex('Payments', ['patientId'], {
      name: 'payments_patientId_index',
    });

    // Add index on paymentStatus
    await queryInterface.addIndex('Payments', ['paymentStatus'], {
      name: 'payments_paymentStatus_index',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Payments');
  },
};
