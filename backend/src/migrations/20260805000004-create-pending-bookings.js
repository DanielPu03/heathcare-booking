module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('pending_bookings', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      patientId: {
        allowNull: false,
        type: Sequelize.INTEGER,
      },
      doctorId: {
        allowNull: false,
        type: Sequelize.INTEGER,
      },
      clinicId: {
        type: Sequelize.INTEGER,
      },
      date: {
        allowNull: false,
        type: Sequelize.DATEONLY,
      },
      timeType: {
        allowNull: false,
        type: Sequelize.STRING(10),
      },
      historyId: {
        type: Sequelize.INTEGER,
      },
      parentBookingId: {
        type: Sequelize.INTEGER,
      },
      isReexamination: {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      reason: {
        type: Sequelize.TEXT,
      },
      patientName: {
        type: Sequelize.STRING(200),
      },
      patientEmail: {
        type: Sequelize.STRING(255),
      },
      patientPhone: {
        type: Sequelize.STRING(20),
      },
      patientDOB: {
        type: Sequelize.DATE,
      },
      patientGender: {
        type: Sequelize.STRING(10),
      },
      patientRelationship: {
        type: Sequelize.STRING(50),
      },
      amount: {
        allowNull: false,
        type: Sequelize.DECIMAL(10, 2),
      },
      bookingCode: {
        allowNull: false,
        type: Sequelize.STRING(50),
        unique: true,
      },
      paymentMethod: {
        allowNull: false,
        type: Sequelize.STRING(20),
      },
      status: {
        allowNull: false,
        type: Sequelize.STRING(20),
        defaultValue: 'PENDING',
      },
      expiresAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      token: {
        type: Sequelize.STRING(255),
      },
      stt: {
        type: Sequelize.INTEGER,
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

    await queryInterface.addIndex('pending_bookings', ['patientId'], {
      name: 'pending_bookings_patientId_index',
    });

    await queryInterface.addIndex('pending_bookings', ['doctorId'], {
      name: 'pending_bookings_doctorId_index',
    });

    await queryInterface.addIndex('pending_bookings', ['bookingCode'], {
      name: 'pending_bookings_bookingCode_index',
    });

    await queryInterface.addIndex('pending_bookings', ['status'], {
      name: 'pending_bookings_status_index',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('pending_bookings');
  },
};
