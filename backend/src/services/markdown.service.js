const { Markdown, User, Clinic, Specialty } = require('../models');
const AppError = require('../utils/AppError');

const getMarkdownByDoctorId = async (doctorId) => {
  const markdown = await Markdown.findOne({
    where: { doctorId },
    include: [
      {
        model: User,
        as: 'doctor',
        attributes: ['id', 'firstName', 'lastName'],
      },
    ],
  });

  if (!markdown) {
    throw new AppError('Markdown not found', 404);
  }

  return markdown;
};

const getMarkdownByClinicId = async (clinicId) => {
  const markdown = await Markdown.findOne({
    where: { clinicId },
    include: [
      {
        model: Clinic,
        as: 'clinic',
        attributes: ['id', 'name'],
      },
    ],
  });

  if (!markdown) {
    throw new AppError('Markdown not found', 404);
  }

  return markdown;
};

const getMarkdownBySpecialtyId = async (specialtyId) => {
  const markdown = await Markdown.findOne({
    where: { specialtyId },
    include: [
      {
        model: Specialty,
        as: 'specialty',
        attributes: ['id', 'name'],
      },
    ],
  });

  if (!markdown) {
    throw new AppError('Markdown not found', 404);
  }

  return markdown;
};

const createMarkdown = async (markdownData) => {
  const { doctorId, clinicId, specialtyId, contentHTML, contentMarkdown, description } = markdownData;

  const markdown = await Markdown.create({
    doctorId,
    clinicId,
    specialtyId,
    contentHTML,
    contentMarkdown,
    description,
  });

  return markdown;
};

const updateMarkdown = async (id, updateData) => {
  const markdown = await Markdown.findByPk(id);
  if (!markdown) {
    throw new AppError('Markdown not found', 404);
  }

  await markdown.update(updateData);
  return markdown;
};

const deleteMarkdown = async (id) => {
  const markdown = await Markdown.findByPk(id);
  if (!markdown) {
    throw new AppError('Markdown not found', 404);
  }

  await markdown.destroy();
  return { message: 'Markdown deleted successfully' };
};

module.exports = {
  getMarkdownByDoctorId,
  getMarkdownByClinicId,
  getMarkdownBySpecialtyId,
  createMarkdown,
  updateMarkdown,
  deleteMarkdown,
};
