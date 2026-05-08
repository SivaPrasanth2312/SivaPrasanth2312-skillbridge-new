// ══════════════════════════════════════════════════════
// routes/question.routes.js
// ══════════════════════════════════════════════════════
const express = require('express');
const { generateQuestions, getDailyChallenge, submitDailyChallenge } = require('../controllers/question.controller');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);

router.post('/generate', generateQuestions);
router.get('/daily-challenge', getDailyChallenge);
router.post('/daily-challenge/submit', submitDailyChallenge);

module.exports = router;
