const express = require('express');
const { startTest, submitTest, getTest, getTestHistory } = require('../controllers/test.controller');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);

router.post('/start', startTest);
router.post('/:testId/submit', submitTest);
router.get('/history', getTestHistory);
router.get('/:testId', getTest);

module.exports = router;
