module.exports = {
  up: async (queryInterface, Sequelize) => {
    const allcodes = [
      // ROLE
      { keyMap: 'R1', type: 'ROLE', valueEn: 'Admin', valueVi: 'Quản trị viên' },
      { keyMap: 'R2', type: 'ROLE', valueEn: 'Doctor', valueVi: 'Bác sĩ' },
      { keyMap: 'R3', type: 'ROLE', valueEn: 'Patient', valueVi: 'Bệnh nhân' },
      { keyMap: 'R4', type: 'ROLE', valueEn: 'Receptionist', valueVi: 'Lễ tân' },

      // GENDER
      { keyMap: 'M', type: 'GENDER', valueEn: 'Male', valueVi: 'Nam' },
      { keyMap: 'F', type: 'GENDER', valueEn: 'Female', valueVi: 'Nữ' },
      { keyMap: 'O', type: 'GENDER', valueEn: 'Other', valueVi: 'Khác' },

      // POSITION
      { keyMap: 'POS1', type: 'POSITION', valueEn: 'Master', valueVi: 'Thạc sĩ' },
      { keyMap: 'POS2', type: 'POSITION', valueEn: 'Doctor', valueVi: 'Bác sĩ' },
      { keyMap: 'POS3', type: 'POSITION', valueEn: 'Associate Professor', valueVi: 'Phó giáo sư' },
      { keyMap: 'POS4', type: 'POSITION', valueEn: 'Professor', valueVi: 'Giáo sư' },

      // TIME
      { keyMap: 'T1', type: 'TIME', valueEn: '08:00 - 09:00', valueVi: '08:00 - 09:00' },
      { keyMap: 'T2', type: 'TIME', valueEn: '09:00 - 10:00', valueVi: '09:00 - 10:00' },
      { keyMap: 'T3', type: 'TIME', valueEn: '10:00 - 11:00', valueVi: '10:00 - 11:00' },
      { keyMap: 'T4', type: 'TIME', valueEn: '11:00 - 12:00', valueVi: '11:00 - 12:00' },
      { keyMap: 'T5', type: 'TIME', valueEn: '13:00 - 14:00', valueVi: '13:00 - 14:00' },
      { keyMap: 'T6', type: 'TIME', valueEn: '14:00 - 15:00', valueVi: '14:00 - 15:00' },
      { keyMap: 'T7', type: 'TIME', valueEn: '15:00 - 16:00', valueVi: '15:00 - 16:00' },
      { keyMap: 'T8', type: 'TIME', valueEn: '16:00 - 17:00', valueVi: '16:00 - 17:00' },

      // STATUS
      { keyMap: 'S1', type: 'STATUS', valueEn: 'Pending Confirmation', valueVi: 'Chờ xác nhận' },
      { keyMap: 'S2', type: 'STATUS', valueEn: 'Confirmed', valueVi: 'Đã xác nhận' },
      { keyMap: 'S3', type: 'STATUS', valueEn: 'Completed', valueVi: 'Hoàn thành' },
      { keyMap: 'S4', type: 'STATUS', valueEn: 'Cancelled', valueVi: 'Đã hủy' },
      { keyMap: 'S6', type: 'STATUS', valueEn: 'Admin Cancelled', valueVi: 'Đã hủy (Admin)' },
      { keyMap: 'S7', type: 'STATUS', valueEn: 'Expired', valueVi: 'Hết hạn' },

      // SCHEDULE_STATUS
      { keyMap: 'SS1', type: 'SCHEDULE_STATUS', valueEn: 'Available', valueVi: 'Có thể đặt' },
      { keyMap: 'SS2', type: 'SCHEDULE_STATUS', valueEn: 'Full', valueVi: 'Đã đủ số lượng' },
      { keyMap: 'SS3', type: 'SCHEDULE_STATUS', valueEn: 'Cancelled', valueVi: 'Đã hủy' },
      { keyMap: 'SS4', type: 'SCHEDULE_STATUS', valueEn: 'Closed', valueVi: 'Đã kết thúc' },

      // PAYMENT_METHOD
      { keyMap: 'PM_COD', type: 'PAYMENT_METHOD', valueEn: 'Cash', valueVi: 'Tiền mặt' },
      { keyMap: 'PM_VNPAY', type: 'PAYMENT_METHOD', valueEn: 'VNPAY', valueVi: 'VNPAY' },
      { keyMap: 'PM_MOMO', type: 'PAYMENT_METHOD', valueEn: 'MoMo', valueVi: 'MoMo' },

      // PAYMENT_STATUS
      { keyMap: 'P_PENDING', type: 'PAYMENT_STATUS', valueEn: 'Pending', valueVi: 'Chờ thanh toán' },
      { keyMap: 'P_PAID', type: 'PAYMENT_STATUS', valueEn: 'Paid', valueVi: 'Đã thanh toán' },
      { keyMap: 'P_FAILED', type: 'PAYMENT_STATUS', valueEn: 'Failed', valueVi: 'Thanh toán thất bại' },
      { keyMap: 'P_REFUNDED', type: 'PAYMENT_STATUS', valueEn: 'Refunded', valueVi: 'Đã hoàn tiền' },
      { keyMap: 'P_REFUND_PENDING', type: 'PAYMENT_STATUS', valueEn: 'Refund Pending', valueVi: 'Chờ hoàn tiền' },
      { keyMap: 'P_CANCELLED', type: 'PAYMENT_STATUS', valueEn: 'Cancelled', valueVi: 'Đã hủy thanh toán' },

      // REFUND_STATUS
      { keyMap: 'REF_NONE', type: 'REFUND_STATUS', valueEn: 'None', valueVi: 'Không' },
      { keyMap: 'REF_PENDING', type: 'REFUND_STATUS', valueEn: 'Pending', valueVi: 'Chờ hoàn tiền' },
      { keyMap: 'REF_DONE', type: 'REFUND_STATUS', valueEn: 'Done', valueVi: 'Đã hoàn tiền' },
      { keyMap: 'REF_FAILED', type: 'REFUND_STATUS', valueEn: 'Failed', valueVi: 'Hoàn tiền thất bại' },

      // PROVINCE
      { keyMap: 'PROV1', type: 'PROVINCE', valueEn: 'Hanoi', valueVi: 'Hà Nội' },
      { keyMap: 'PROV2', type: 'PROVINCE', valueEn: 'Ho Chi Minh City', valueVi: 'TP. Hồ Chí Minh' },
      { keyMap: 'PROV3', type: 'PROVINCE', valueEn: 'Da Nang', valueVi: 'Đà Nẵng' },
      { keyMap: 'PROV4', type: 'PROVINCE', valueEn: 'Hai Phong', valueVi: 'Hải Phòng' },
      { keyMap: 'PROV5', type: 'PROVINCE', valueEn: 'Can Tho', valueVi: 'Cần Thơ' },
      { keyMap: 'PROV6', type: 'PROVINCE', valueEn: 'Nghe An', valueVi: 'Nghệ An' },
      { keyMap: 'PROV7', type: 'PROVINCE', valueEn: 'Thanh Hoa', valueVi: 'Thanh Hóa' },
      { keyMap: 'PROV8', type: 'PROVINCE', valueEn: 'Khanh Hoa', valueVi: 'Khánh Hòa' },

      // PRICE
      { keyMap: 'PRICE1', type: 'PRICE', valueEn: '100.000 VND', valueVi: '100.000 VND' },
      { keyMap: 'PRICE2', type: 'PRICE', valueEn: '200.000 VND', valueVi: '200.000 VND' },
      { keyMap: 'PRICE3', type: 'PRICE', valueEn: '300.000 VND', valueVi: '300.000 VND' },
      { keyMap: 'PRICE4', type: 'PRICE', valueEn: '400.000 VND', valueVi: '400.000 VND' },
      { keyMap: 'PRICE5', type: 'PRICE', valueEn: '500.000 VND', valueVi: '500.000 VND' },
      { keyMap: 'PRICE6', type: 'PRICE', valueEn: '600.000 VND', valueVi: '600.000 VND' },
      { keyMap: 'PRICE7', type: 'PRICE', valueEn: '700.000 VND', valueVi: '700.000 VND' },
      { keyMap: 'PRICE8', type: 'PRICE', valueEn: '800.000 VND', valueVi: '800.000 VND' },
      { keyMap: 'PRICE9', type: 'PRICE', valueEn: '900.000 VND', valueVi: '900.000 VND' },
      { keyMap: 'PRICE10', type: 'PRICE', valueEn: '1.000.000 VND', valueVi: '1.000.000 VND' },
    ];

    await queryInterface.bulkInsert('Allcodes', allcodes, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Allcodes', null, {});
  },
};
