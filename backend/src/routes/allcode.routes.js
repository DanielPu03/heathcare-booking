const express = require('express');
const router = express.Router();
const allcodeController = require('../controllers/allcode.controller');
const { protect, restrictTo } = require('../middlewares/auth');

router.get('/', allcodeController.getAllcodesByType);
router.get('/:keyMap', allcodeController.getAllcodeByKeyMap);
router.post('/', protect, restrictTo('R1'), allcodeController.createAllcode);
router.patch('/:id', protect, restrictTo('R1'), allcodeController.updateAllcode);
router.delete('/:id', protect, restrictTo('R1'), allcodeController.deleteAllcode);

module.exports = router;
