module.exports = {
  up: async (queryInterface, Sequelize) => {
    const scheduleStatus = [
      { keyMap: 'SS1', type: 'SCHEDULE_STATUS', valueEn: 'Available', valueVi: 'Có thể đặt' },
      { keyMap: 'SS2', type: 'SCHEDULE_STATUS', valueEn: 'Full', valueVi: 'Đã đủ số lượng' },
      { keyMap: 'SS3', type: 'SCHEDULE_STATUS', valueEn: 'Cancelled', valueVi: 'Đã hủy' },
      { keyMap: 'SS4', type: 'SCHEDULE_STATUS', valueEn: 'Closed', valueVi: 'Đã kết thúc' },
    ];

    await queryInterface.bulkInsert('Allcodes', scheduleStatus, {
      ignoreDuplicates: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Allcodes', {
      type: 'SCHEDULE_STATUS',
    });
  },
};
