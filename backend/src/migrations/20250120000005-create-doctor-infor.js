module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Doctor_Infors', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      doctorId: {
        allowNull: false,
        unique: true,
        type: Sequelize.INTEGER,
        references: {
          model: 'Users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      priceId: {
        type: Sequelize.STRING(10),
      },
      provinceId: {
        type: Sequelize.STRING(10),
      },
      paymentId: {
        type: Sequelize.STRING(10),
      },
      addressClinic: {
        type: Sequelize.STRING,
      },
      nameClinic: {
        type: Sequelize.STRING(255),
      },
      note: {
        type: Sequelize.TEXT,
      },
      count: {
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

    // Add index on doctorId
    await queryInterface.addIndex('Doctor_Infors', ['doctorId'], {
      name: 'doctor_infors_doctorId_index',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Doctor_Infors');
  },
};
