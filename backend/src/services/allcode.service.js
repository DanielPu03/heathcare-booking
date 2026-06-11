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

const createAllcode = async (allcodeData) => {
  const { keyMap, type, valueEn, valueVi } = allcodeData;

  // Check if keyMap already exists
  const existingAllcode = await Allcode.findOne({ where: { keyMap } });
  if (existingAllcode) {
    throw new AppError('KeyMap already exists', 400);
  }

  const allcode = await Allcode.create({
    keyMap,
    type,
    valueEn,
    valueVi,
  });

  return allcode;
};

const updateAllcode = async (id, updateData) => {
  const allcode = await Allcode.findByPk(id);
  if (!allcode) {
    throw new AppError('Allcode not found', 404);
  }

  // Check if new keyMap already exists (if keyMap is being updated)
  if (updateData.keyMap && updateData.keyMap !== allcode.keyMap) {
    const existingAllcode = await Allcode.findOne({ where: { keyMap: updateData.keyMap } });
    if (existingAllcode) {
      throw new AppError('KeyMap already exists', 400);
    }
  }

  await allcode.update(updateData);
  return allcode;
};

const deleteAllcode = async (id) => {
  const allcode = await Allcode.findByPk(id);
  if (!allcode) {
    throw new AppError('Allcode not found', 404);
  }

  await allcode.destroy();
  return { message: 'Allcode deleted successfully' };
};

module.exports = {
  getAllcodesByType,
  getAllcodeByKeyMap,
  createAllcode,
  updateAllcode,
  deleteAllcode,
};
