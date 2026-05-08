const express = require('express');
const { getResult, getHistory } = require('../controllers/result.controller');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);

router.get('/history', getHistory);
router.get('/:testId', getResult);

module.exports = router;
