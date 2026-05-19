const express = require('express');
const router = express.Router();
const allcodeController = require('../controllers/allcode.controller');
const { protect } = require('../middlewares/auth');

router.get('/', protect, allcodeController.getAllcodesByType);
router.get('/:keyMap', protect, allcodeController.getAllcodeByKeyMap);

module.exports = router;
