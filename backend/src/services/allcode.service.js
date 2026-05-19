const { Allcode } = require('../models');
const AppError = require('../utils/AppError');

const getAllcodesByType = async (type) => {
  const where = type ? { type } : {};
  const allcodes = await Allcode.findAll({
    where,
    order: [['id', 'ASC']],
  });
  return allcodes;
};

const getAllcodeByKeyMap = async (keyMap) => {
  const allcode = await Allcode.findOne({ where: { keyMap } });
  if (!allcode) {
    throw new AppError('Allcode not found', 404);
  }
  return allcode;
};

module.exports = {
  getAllcodesByType,
  getAllcodeByKeyMap,
};
