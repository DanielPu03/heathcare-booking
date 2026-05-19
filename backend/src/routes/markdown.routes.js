const express = require('express');
const router = express.Router();
const markdownController = require('../controllers/markdown.controller');
const { protect, restrictTo } = require('../middlewares/auth');

router.get('/doctor/:doctorId', markdownController.getMarkdownByDoctorId);
router.get('/clinic/:clinicId', markdownController.getMarkdownByClinicId);
router.get('/specialty/:specialtyId', markdownController.getMarkdownBySpecialtyId);
router.post('/', protect, restrictTo('R1', 'R2'), markdownController.createMarkdown);
router.patch('/:id', protect, restrictTo('R1', 'R2'), markdownController.updateMarkdown);
router.delete('/:id', protect, restrictTo('R1'), markdownController.deleteMarkdown);

module.exports = router;
