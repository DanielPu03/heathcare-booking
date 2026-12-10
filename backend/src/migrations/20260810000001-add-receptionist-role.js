'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    const [roles] = await queryInterface.sequelize.query(
      `SELECT keyMap FROM allcodes WHERE type = 'ROLE' AND keyMap = 'R4'`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (!roles || roles.length === 0) {
      await queryInterface.bulkInsert('allcodes', [
        { keyMap: 'R4', type: 'ROLE', valueEn: 'Receptionist', valueVi: 'Lễ tân', createdAt: new Date(), updatedAt: new Date() },
      ]);
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('allcodes', { keyMap: 'R4', type: 'ROLE' }, {});
  },
};