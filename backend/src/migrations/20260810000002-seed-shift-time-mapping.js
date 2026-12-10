'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    const mappings = [
      { keyMap: 'MORNING_TIMES', type: 'SHIFT_TIMES', valueEn: 'Morning', valueVi: 'T1,T2,T3,T4' },
      { keyMap: 'AFTERNOON_TIMES', type: 'SHIFT_TIMES', valueEn: 'Afternoon', valueVi: 'T5,T6,T7,T8' },
      { keyMap: 'EVENING_TIMES', type: 'SHIFT_TIMES', valueEn: 'Evening', valueVi: 'T9,T10,T11' },
    ];

    const [existing] = await queryInterface.sequelize.query(
      `SELECT COUNT(*) as count FROM allcodes WHERE type = 'SHIFT_TIMES'`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (existing.count === 0) {
      await queryInterface.bulkInsert(
        'allcodes',
        mappings.map((m) => ({ ...m, createdAt: new Date(), updatedAt: new Date() }))
      );
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('allcodes', { type: 'SHIFT_TIMES' }, {});
  },
};