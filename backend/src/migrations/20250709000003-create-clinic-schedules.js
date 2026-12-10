'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ClinicSchedules', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      clinicId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Clinics',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      dayOfWeek: {
        type: Sequelize.INTEGER,
        allowNull: false,
        comment: '0 = Sunday, 1 = Monday, ..., 6 = Saturday',
      },
      openTime: {
        type: Sequelize.TIME,
        allowNull: true,
      },
      closeTime: {
        type: Sequelize.TIME,
        allowNull: true,
      },
      isClosed: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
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

    await queryInterface.addIndex('ClinicSchedules', ['clinicId', 'dayOfWeek'], {
      unique: true,
      name: 'clinic_schedules_clinicId_dayOfWeek_unique',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('ClinicSchedules');
  },
};
