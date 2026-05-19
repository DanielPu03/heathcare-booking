module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Doctor_Clinic_Specialties', {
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
      clinicId: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: 'Clinics',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      specialtyId: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: 'Specialties',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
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

    // Add unique index on doctorId, clinicId, specialtyId
    await queryInterface.addIndex('Doctor_Clinic_Specialties', ['doctorId', 'clinicId', 'specialtyId'], {
      name: 'doctor_clinic_specialties_unique',
      unique: true,
    });

    // Add index on doctorId
    await queryInterface.addIndex('Doctor_Clinic_Specialties', ['doctorId'], {
      name: 'doctor_clinic_specialties_doctorId_index',
    });

    // Add index on clinicId
    await queryInterface.addIndex('Doctor_Clinic_Specialties', ['clinicId'], {
      name: 'doctor_clinic_specialties_clinicId_index',
    });

    // Add index on specialtyId
    await queryInterface.addIndex('Doctor_Clinic_Specialties', ['specialtyId'], {
      name: 'doctor_clinic_specialties_specialtyId_index',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Doctor_Clinic_Specialties');
  },
};
