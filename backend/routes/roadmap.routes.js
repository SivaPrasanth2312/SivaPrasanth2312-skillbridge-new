const express = require('express');
const { generateRoadmap, getUserCompanies } = require('../controllers/roadmap.controller');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // All roadmap routes require auth

router.post('/generate', generateRoadmap);
router.get('/companies', getUserCompanies);

module.exports = router;
