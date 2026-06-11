const bcrypt = require('bcryptjs');
const { User, Doctor_Infor } = require('../models');

module.exports = {
  up: async () => {
    // Create doctors
    const doctors = [
      {
        email: 'doctor1@example.com',
        password: await bcrypt.hash('password123', 12),
        firstName: 'Nguyễn Văn',
        lastName: 'An',
        roleId: 'R2',
        gender: 'M',
        positionId: 'POS2',
        address: '123 Đường Nguyễn Huệ, Quận 1, TP.HCM',
        phoneNumber: '0901234567',
      },
      {
        email: 'doctor2@example.com',
        password: await bcrypt.hash('password123', 12),
        firstName: 'Trần Thị',
        lastName: 'Bình',
        roleId: 'R2',
        gender: 'F',
        positionId: 'POS3',
        address: '456 Đường Lê Lợi, Quận 3, TP.HCM',
        phoneNumber: '0912345678',
      },
      {
        email: 'doctor3@example.com',
        password: await bcrypt.hash('password123', 12),
        firstName: 'Lê Văn',
        lastName: 'Cường',
        roleId: 'R2',
        gender: 'M',
        positionId: 'POS1',
        address: '789 Đường Trần Hưng Đạo, Quận 5, TP.HCM',
        phoneNumber: '0923456789',
      },
    ];

    const createdDoctors = await User.bulkCreate(doctors);

    // Create doctor information
    const doctorInfors = createdDoctors.map((doctor) => ({
      doctorId: doctor.id,
      priceId: 'PRICE2',
      provinceId: 'PROV2',
      paymentId: 'PM_COD',
      addressClinic: doctor.address,
      nameClinic: 'Phòng khám Đa khoa Quốc tế',
      note: 'Bác sĩ chuyên nghiệp với nhiều năm kinh nghiệm',
      count: 0,
    }));

    await Doctor_Infor.bulkCreate(doctorInfors);

    console.log('✅ Seeded doctors successfully');
  },

  down: async () => {
    await User.destroy({ where: { roleId: 'R2' } });
    await Doctor_Infor.destroy({ where: {} });
    console.log('✅ Removed doctors successfully');
  },
};
