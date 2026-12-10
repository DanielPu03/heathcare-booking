'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('pending_bookings');
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('pending_bookings', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      patientId: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      doctorId: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      clinicId: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      timeType: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },
      historyId: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      parentBookingId: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      isReexamination: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      reason: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      token: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      bookingCode: {
        type: Sequelize.STRING(50),
        allowNull: false,
      },
      stt: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      patientName: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      patientEmail: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      patientPhone: {
        type: Sequelize.STRING(20),
        allowNull: true,
      },
      patientDOB: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },
      patientGender: {
        type: Sequelize.STRING(10),
        allowNull: true,
      },
      patientRelationship: {
        type: Sequelize.STRING(20),
        allowNull: true,
      },
      amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      paymentMethod: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },
      status: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },
      expiresAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });
  },
};
