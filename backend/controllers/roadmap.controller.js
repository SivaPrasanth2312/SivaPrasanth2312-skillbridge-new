/**
 * Roadmap Controller
 * Uses Gemini AI to generate company-specific preparation roadmaps
 */

const { callGemini, parseGeminiJSON } = require('../config/gemini');
const { buildRoadmapPrompt } = require('../utils/prompts');
const User = require('../models/User');

/**
 * POST /api/roadmap/generate
 * Generate an AI roadmap for a given company
 */
const generateRoadmap = async (req, res, next) => {
  try {
    const { company } = req.body;

    if (!company || company.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Company name is required' });
    }

    const companyName = company.trim();
    const prompt = buildRoadmapPrompt(companyName);

    // Call Gemini AI
    const raw = await callGemini(prompt, { temperature: 0.6, maxOutputTokens: 3000 });
    const roadmap = parseGeminiJSON(raw);

    // Track company in user's profile
    const userDoc = await User.findById(req.user._id);
    const alreadyStudied = userDoc.companiesStudied.find(
      (c) => c.name.toLowerCase() === companyName.toLowerCase()
    );
    if (alreadyStudied) {
      alreadyStudied.lastStudied = new Date();
    } else {
      userDoc.companiesStudied.push({ name: companyName });
    }
    await userDoc.save();

    res.json({
      success: true,
      message: `Roadmap generated for ${companyName}`,
      roadmap,
    });
  } catch (error) {
    // If Gemini fails, give a structured error
    if (error.message.includes('API_KEY') || error.message.includes('api key')) {
      return res.status(503).json({
        success: false,
        message: 'AI service configuration error. Check GEMINI_API_KEY.',
      });
    }
    next(error);
  }
};

/**
 * GET /api/roadmap/companies
 * Return list of companies the user has studied
 */
const getUserCompanies = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('companiesStudied');
    res.json({
      success: true,
      companies: user.companiesStudied.sort(
        (a, b) => new Date(b.lastStudied) - new Date(a.lastStudied)
      ),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { generateRoadmap, getUserCompanies };
