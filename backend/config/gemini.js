/**
 * Google Gemini AI Service
 * Centralised wrapper for all Gemini API interactions
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialise Gemini client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set in environment variables');
  }
  return new GoogleGenerativeAI(apiKey);
};

/**
 * Call Gemini with a text prompt and return the text response
 * @param {string} prompt
 * @param {object} options - { temperature, maxOutputTokens }
 * @returns {Promise<string>}
 */
const callGemini = async (prompt, options = {}) => {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({
   model: 'gemini-2.5-flash-lite',
    generationConfig: {
      temperature: options.temperature ?? 0.7,
      maxOutputTokens: options.maxOutputTokens ?? 2048,
      responseMimeType: 'application/json',
    },
  });

 let lastError;

for (let i = 0; i < 3; i++) {
  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    console.log("===== GEMINI RAW RESPONSE START =====");
    console.log(text);
    console.log("===== GEMINI RAW RESPONSE END =====");

    return text;

  } catch (err) {
    lastError = err;
    const msg = err?.message || "";

    if (!msg.includes("503")) {
      throw err;
    }

    await new Promise((resolve) => setTimeout(resolve, 2000 * (i + 1)));
  }
}

throw lastError;
};

/**
 * Parse Gemini JSON response safely
 */
const parseGeminiJSON = (raw) => {
  if (!raw || typeof raw !== 'string') {
    throw new Error('Empty or invalid Gemini response');
  }

  // remove markdown fences if present
  let cleaned = raw
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  // first try direct parse
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    // continue below
  }

  // try to extract first JSON object
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const objectText = cleaned.slice(firstBrace, lastBrace + 1);
    try {
      return JSON.parse(objectText);
    } catch (e) {
      // continue below
    }
  }

  // try to extract first JSON array
  const firstBracket = cleaned.indexOf("[");
  const lastBracket = cleaned.lastIndexOf("]");

  if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
    const arrayText = cleaned.slice(firstBracket, lastBracket + 1);
    try {
      return JSON.parse(arrayText);
    } catch (e) {
      // continue below
    }
  }

  throw new Error("Failed to parse Gemini JSON response");
};

module.exports = { callGemini, parseGeminiJSON };
