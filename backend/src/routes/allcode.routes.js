const express = require('express');
const router = express.Router();
const allcodeController = require('../controllers/allcode.controller');
const { protect } = require('../middlewares/auth');

router.get('/', allcodeController.getAllcodesByType);
router.get('/:keyMap', allcodeController.getAllcodeByKeyMap);

module.exports = router;
