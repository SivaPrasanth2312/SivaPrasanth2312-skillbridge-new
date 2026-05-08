/**
 * Question Controller
 * Dynamically generates placement questions using Gemini AI
 */

const { callGemini, parseGeminiJSON } = require('../config/gemini');
const { buildQuestionsPrompt, buildDailyChallengePrompt } = require('../utils/prompts');
const DailyChallenge = require('../models/DailyChallenge');

/**
 * POST /api/questions/generate
 * Generate AI questions for a company, type, and difficulty
 *
 * Body: { company, type: 'aptitude'|'coding'|'logical'|'mixed', difficulty, count }
 */
const generateQuestions = async (req, res, next) => {
  try {
    const { company, type = 'aptitude', difficulty = 'medium', count = 10 } = req.body;

    if (!company) {
      return res.status(400).json({ success: false, message: 'Company name is required' });
    }

    const validTypes = ['aptitude', 'coding', 'logical', 'mixed'];
    const validDifficulties = ['easy', 'medium', 'hard'];
    const safeCount = Math.min(Math.max(parseInt(count) || 10, 3), 20); // between 3-20

    if (!validTypes.includes(type)) {
      return res.status(400).json({ success: false, message: `type must be one of: ${validTypes.join(', ')}` });
    }
    if (!validDifficulties.includes(difficulty)) {
      return res.status(400).json({ success: false, message: `difficulty must be one of: ${validDifficulties.join(', ')}` });
    }

    // For mixed, generate split between aptitude + coding
    let questions = [];

    if (type === 'mixed') {
      const half = Math.floor(safeCount / 2);
      const remainder = safeCount - half;

      const [aptRaw, codRaw] = await Promise.all([
        callGemini(buildQuestionsPrompt(company, 'aptitude', difficulty, half), { maxOutputTokens: 3000 }),
        callGemini(buildQuestionsPrompt(company, 'coding', difficulty, remainder), { maxOutputTokens: 3000 }),
      ]);

      const aptQuestions = parseGeminiJSON(aptRaw);
      const codQuestions = parseGeminiJSON(codRaw);
      questions = [...aptQuestions, ...codQuestions];
    } else {
      const raw = await callGemini(
        buildQuestionsPrompt(company, type, difficulty, safeCount),
        { maxOutputTokens: 3000 }
      );
      questions = parseGeminiJSON(raw);
    }

    // Validate and sanitize each question
    const sanitized = questions
      .filter((q) => q && q.questionText && q.options && q.options.length === 4)
      .map((q, idx) => ({
        id: idx + 1,
        questionText: q.questionText,
        type: q.type || (type === 'coding' ? 'coding' : 'mcq'),
        difficulty: q.difficulty || difficulty,
        topic: q.topic || type,
        options: q.options,
        correctAnswer: typeof q.correctAnswer === 'number' ? q.correctAnswer : 0,
        explanation: q.explanation || 'No explanation provided',
      }));

    res.json({
      success: true,
      message: `${sanitized.length} questions generated`,
      company,
      type,
      difficulty,
      count: sanitized.length,
      questions: sanitized,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/questions/daily-challenge
 * Get today's daily challenge question (generated once per day via Gemini)
 */
const getDailyChallenge = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    // Check if already generated for today
    let challenge = await DailyChallenge.findOne({ date: today });

    if (!challenge) {
      // Generate new challenge via Gemini
      const raw = await callGemini(buildDailyChallengePrompt(today), { temperature: 0.8 });
      const questionData = parseGeminiJSON(raw);

      challenge = await DailyChallenge.create({
        date: today,
        question: questionData,
      });
    }

    // Check if this user already attempted
    const userId = req.user._id.toString();
    const userCompletion = challenge.completions.find(
      (c) => c.user.toString() === userId
    );

    res.json({
      success: true,
      date: today,
      question: {
        questionText: challenge.question.questionText,
        type: challenge.question.type,
        topic: challenge.question.topic,
        difficulty: challenge.question.difficulty,
        options: challenge.question.options,
        // Only reveal answer if user already attempted
        ...(userCompletion && {
          correctAnswer: challenge.question.correctAnswer,
          explanation: challenge.question.explanation,
          userWasCorrect: userCompletion.isCorrect,
        }),
      },
      alreadyAttempted: !!userCompletion,
      stats: {
        totalAttempts: challenge.totalAttempts,
        totalCorrect: challenge.totalCorrect,
        successRate: challenge.totalAttempts
          ? Math.round((challenge.totalCorrect / challenge.totalAttempts) * 100)
          : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/questions/daily-challenge/submit
 * Submit answer for today's daily challenge
 */
const submitDailyChallenge = async (req, res, next) => {
  try {
    const { answer } = req.body; // answer = index 0-3
    const today = new Date().toISOString().split('T')[0];

    const challenge = await DailyChallenge.findOne({ date: today });
    if (!challenge) {
      return res.status(404).json({ success: false, message: 'No challenge found for today' });
    }

    const userId = req.user._id.toString();
    const alreadyDone = challenge.completions.find((c) => c.user.toString() === userId);
    if (alreadyDone) {
      return res.status(400).json({ success: false, message: 'Already answered today\'s challenge' });
    }

    const isCorrect = parseInt(answer) === challenge.question.correctAnswer;

    challenge.completions.push({ user: req.user._id, isCorrect });
    challenge.totalAttempts += 1;
    if (isCorrect) challenge.totalCorrect += 1;
    await challenge.save();

    // Award points
    if (isCorrect) {
      const User = require('../models/User');
      await User.findByIdAndUpdate(req.user._id, { $inc: { totalPoints: 10, streak: 1 } });
    }

    res.json({
      success: true,
      isCorrect,
      correctAnswer: challenge.question.correctAnswer,
      explanation: challenge.question.explanation,
      message: isCorrect ? '🎉 Correct! +10 points' : '❌ Incorrect. Better luck tomorrow!',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { generateQuestions, getDailyChallenge, submitDailyChallenge };
