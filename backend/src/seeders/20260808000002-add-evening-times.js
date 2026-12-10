'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Thêm các khung giờ tối nếu chưa tồn tại
    await queryInterface.bulkInsert(
      'allcodes',
      [
        { keyMap: 'T9', type: 'TIME', valueEn: 'EVENING', valueVi: '18:00 - 19:00' },
        { keyMap: 'T10', type: 'TIME', valueEn: 'EVENING', valueVi: '19:00 - 20:00' },
        { keyMap: 'T11', type: 'TIME', valueEn: 'EVENING', valueVi: '20:00 - 21:00' },
      ],
      { ignoreDuplicates: true }
    );

    // Đảm bảo ca tối đã tồn tại trong TIME_SHIFT
    await queryInterface.bulkInsert(
      'allcodes',
      [
        { keyMap: 'EVENING', type: 'TIME_SHIFT', valueEn: 'Evening', valueVi: 'Tối' },
      ],
      { ignoreDuplicates: true }
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('allcodes', {
      type: 'TIME',
      keyMap: { [Sequelize.Op.in]: ['T9', 'T10', 'T11'] },
    });
  },
};