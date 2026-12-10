const { User } = require('../models');

(async () => {
  try {
    const existing = await User.findOne({ where: { email: 'receptionist@pk.com' } });
    if (existing) {
      console.log('Receptionist already exists');
      process.exit(0);
    }

    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('123456', 12);

    await User.create({
      email: 'receptionist@pk.com',
      password: hashedPassword,
      firstName: 'Lễ',
      lastName: 'Tân',
      roleId: 'R4',
      status: 'ACTIVE',
    });

    console.log('Receptionist created: receptionist@pk.com / 123456');
    process.exit(0);
  } catch (error) {
    console.error('Error creating receptionist:', error);
    process.exit(1);
  }
})();