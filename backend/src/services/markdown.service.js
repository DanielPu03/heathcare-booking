const { Markdown, User, Clinic, Specialty } = require('../models');
const AppError = require('../utils/AppError');

const getMarkdownByDoctorId = async (doctorId) => {
  const markdown = await Markdown.findOne({
    where: { doctorId },
  });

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

  // Auto-generate HTML from Markdown if not provided
  let htmlContent = contentHTML;
  if (!htmlContent && contentMarkdown) {
    htmlContent = contentMarkdown
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');
  }

  const markdown = await Markdown.create({
    doctorId,
    clinicId,
    specialtyId,
    contentHTML: htmlContent,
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

  // Auto-generate HTML from Markdown if contentMarkdown is provided but contentHTML is not
  const { contentMarkdown, contentHTML, ...otherData } = updateData;
  let htmlContent = contentHTML;
  if (!htmlContent && contentMarkdown) {
    htmlContent = contentMarkdown
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');
  }

  await markdown.update({
    ...otherData,
    contentMarkdown,
    contentHTML: htmlContent,
  });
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
