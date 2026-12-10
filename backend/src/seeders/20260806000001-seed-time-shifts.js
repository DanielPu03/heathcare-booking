'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Cập nhật valueEn của allcode TIME thành mã ca (MORNING/AFTERNOON/EVENING)
    await queryInterface.bulkUpdate(
      'allcodes',
      { valueEn: 'MORNING' },
      { type: 'TIME', keyMap: { [Sequelize.Op.in]: ['T1', 'T2', 'T3', 'T4'] } }
    );
    await queryInterface.bulkUpdate(
      'allcodes',
      { valueEn: 'AFTERNOON' },
      { type: 'TIME', keyMap: { [Sequelize.Op.in]: ['T5', 'T6', 'T7', 'T8'] } }
    );
    await queryInterface.bulkUpdate(
      'allcodes',
      { valueEn: 'EVENING' },
      { type: 'TIME', keyMap: { [Sequelize.Op.in]: ['T9', 'T10', 'T11'] } }
    );

    // Thêm allcode TIME_SHIFT để ánh xạ mã ca sang tiếng Việt
    await queryInterface.bulkInsert(
      'allcodes',
      [
        { keyMap: 'MORNING', type: 'TIME_SHIFT', valueEn: 'Morning', valueVi: 'Sáng' },
        { keyMap: 'AFTERNOON', type: 'TIME_SHIFT', valueEn: 'Afternoon', valueVi: 'Chiều' },
        { keyMap: 'EVENING', type: 'TIME_SHIFT', valueEn: 'Evening', valueVi: 'Tối' },
      ],
      { ignoreDuplicates: true }
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('allcodes', {
      type: 'TIME_SHIFT',
      keyMap: { [Sequelize.Op.in]: ['MORNING', 'AFTERNOON', 'EVENING'] },
    });

    await queryInterface.bulkUpdate(
      'allcodes',
      { valueEn: '' },
      { type: 'TIME' }
    );
  },
};