// routes/dashboard.routes.js
const express = require('express');
const { getDashboard } = require('../controllers/dashboard.controller');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);
router.get('/stats', getDashboard);

module.exports = router;
