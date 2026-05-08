/**
 * Test Controller
 * Manages test sessions: creation, submission, scoring, and AI feedback
 */

const Test = require('../models/Test');
const User = require('../models/User');
const { callGemini, parseGeminiJSON } = require('../config/gemini');
const { buildFeedbackPrompt } = require('../utils/prompts');

/**
 * POST /api/tests/start
 * Create a new test session with AI-generated questions (passed from frontend after generation)
 *
 * Body: { company, difficulty, timeLimitMinutes, questions[] }
 */
const startTest = async (req, res, next) => {
  try {
    const { company, difficulty = 'medium', timeLimitMinutes = 30, questions } = req.body;

    if (!company || !questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'company and questions array are required',
      });
    }

    // Map questions into DB schema format
    const mappedQuestions = questions.map((q) => ({
      questionText: q.questionText,
      type: q.type || 'mcq',
      difficulty: q.difficulty || difficulty,
      topic: q.topic || 'General',
      options: q.options || [],
      correctAnswer: q.correctAnswer,
      explanation: q.explanation || '',
      userAnswer: null,
      isCorrect: false,
    }));

    const test = await Test.create({
      user: req.user._id,
      company,
      difficulty,
      totalQuestions: mappedQuestions.length,
      timeLimitMinutes,
      questions: mappedQuestions,
      startedAt: new Date(),
      status: 'in_progress',
    });

    res.status(201).json({
      success: true,
      message: 'Test started',
      testId: test._id,
      totalQuestions: test.totalQuestions,
      timeLimitMinutes: test.timeLimitMinutes,
      startedAt: test.startedAt,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/tests/:testId/submit
 * Submit a test with user answers, calculate scores, generate AI feedback
 *
 * Body: { answers: { [questionIndex]: selectedOptionIndex }, autoSubmitted: bool, timeTakenSeconds }
 */
const submitTest = async (req, res, next) => {
  try {
    const { testId } = req.params;
    const { answers = {}, autoSubmitted = false, timeTakenSeconds = 0 } = req.body;

    const test = await Test.findOne({ _id: testId, user: req.user._id });
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }
    if (test.status === 'completed') {
      return res.status(400).json({ success: false, message: 'Test already submitted' });
    }

    // ─── Grade Each Question ───────────────────────────────────
    let correctCount = 0;
    let aptitudeCorrect = 0, aptitudeTotal = 0;
    let codingCorrect = 0, codingTotal = 0;
    let logicalCorrect = 0, logicalTotal = 0;
    const topicScores = {}; // topic → { correct, total }

    test.questions.forEach((question, idx) => {
      const selectedAnswer = answers[idx] !== undefined ? parseInt(answers[idx]) : null;
      question.userAnswer = selectedAnswer;

      const isCorrect = selectedAnswer !== null && selectedAnswer === question.correctAnswer;
      question.isCorrect = isCorrect;
      if (isCorrect) correctCount++;

      // Track by type
      const t = question.type;
      if (t === 'mcq') {
        if (question.topic?.toLowerCase().includes('cod')) {
          codingTotal++;
          if (isCorrect) codingCorrect++;
        } else if (question.topic?.toLowerCase().includes('logical') || question.topic?.toLowerCase().includes('reason')) {
          logicalTotal++;
          if (isCorrect) logicalCorrect++;
        } else {
          aptitudeTotal++;
          if (isCorrect) aptitudeCorrect++;
        }
      } else if (t === 'coding') {
        codingTotal++;
        if (isCorrect) codingCorrect++;
      }

      // Track by topic
      const topic = question.topic || 'General';
      if (!topicScores[topic]) topicScores[topic] = { correct: 0, total: 0 };
      topicScores[topic].total++;
      if (isCorrect) topicScores[topic].correct++;
    });

    const totalQ = test.questions.length;
    const totalScore = totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0;
    const aptScore = aptitudeTotal > 0 ? Math.round((aptitudeCorrect / aptitudeTotal) * 100) : 0;
    const codScore = codingTotal > 0 ? Math.round((codingCorrect / codingTotal) * 100) : 0;
    const logScore = logicalTotal > 0 ? Math.round((logicalCorrect / logicalTotal) * 100) : 0;

    // ─── Identify Weak Areas ──────────────────────────────────
    const weakAreas = Object.entries(topicScores)
      .filter(([, s]) => s.total > 0 && s.correct / s.total < 0.5)
      .map(([topic]) => topic);

    // ─── Build score object ───────────────────────────────────
    test.score = {
      total: totalScore,
      aptitude: aptScore,
      coding: codScore,
      logical: logScore,
      correctAnswers: correctCount,
      wrongAnswers: totalQ - correctCount - Object.values(answers).filter((a) => a === null || a === undefined).length,
      unattempted: totalQ - Object.keys(answers).length,
    };
    test.weakAreas = weakAreas;
    test.submittedAt = new Date();
    test.timeTakenSeconds = timeTakenSeconds;
    test.autoSubmitted = autoSubmitted;
    test.status = 'completed';
    test.calculatePoints();

    // ─── Generate AI Feedback ─────────────────────────────────
    let aiFeedback = null;
    try {
      const feedbackPrompt = buildFeedbackPrompt({
        company: test.company,
        difficulty: test.difficulty,
        score: test.score,
        totalQuestions: totalQ,
        weakAreas,
        timeTakenSeconds,
      });
      const raw = await callGemini(feedbackPrompt, { temperature: 0.5, maxOutputTokens: 2000 });
      aiFeedback = parseGeminiJSON(raw);
      test.aiFeedback = { ...aiFeedback, generatedAt: new Date() };
    } catch (aiErr) {
      console.error('AI feedback generation failed:', aiErr.message);
      // Fallback feedback
      test.aiFeedback = {
        summary: `You scored ${totalScore}% on the ${test.company} ${test.difficulty} test.`,
        verdict: totalScore >= 70 ? 'Good' : totalScore >= 50 ? 'Needs Improvement' : 'Critical',
        strengths: ['Attempted the full test'],
        improvements: weakAreas.map((a) => ({ area: a, issue: 'Needs practice', solution: 'Review fundamentals' })),
        studyPlan: ['Review weak topics', 'Practice more questions'],
        nextSteps: 'Continue practicing and retake the test.',
        estimatedReadiness: `${totalScore}% ready`,
        recommendedDifficulty: totalScore >= 80 ? 'hard' : totalScore >= 50 ? 'medium' : 'easy',
        generatedAt: new Date(),
      };
    }

    await test.save();

    // ─── Update User Stats ────────────────────────────────────
    await updateUserStats(req.user._id, totalScore, test.pointsEarned, weakAreas, test.difficulty);

    res.json({
      success: true,
      message: 'Test submitted successfully',
      testId: test._id,
      score: test.score,
      weakAreas: test.weakAreas,
      pointsEarned: test.pointsEarned,
      aiFeedback: test.aiFeedback,
      autoSubmitted,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Helper: update user aggregate stats ──────────────────────
const updateUserStats = async (userId, score, points, weakAreas, difficulty) => {
  const user = await User.findById(userId);
  if (!user) return;

  user.totalTestsTaken += 1;
  user.totalPoints += points;

  // Rolling average score
  user.averageScore = Math.round(
    (user.averageScore * (user.totalTestsTaken - 1) + score) / user.totalTestsTaken
  );

  // Update weak areas (keep unique, max 10)
  const combined = [...new Set([...user.globalWeakAreas, ...weakAreas])];
  user.globalWeakAreas = combined.slice(0, 10);

  // Adjust adaptive difficulty
  if (score >= 80 && difficulty === 'easy') user.currentLevel = 'medium';
  else if (score >= 80 && difficulty === 'medium') user.currentLevel = 'hard';
  else if (score < 40 && difficulty === 'hard') user.currentLevel = 'medium';
  else if (score < 40 && difficulty === 'medium') user.currentLevel = 'easy';

  await user.save();
};

/**
 * GET /api/tests/:testId
 * Get a specific completed test with full details
 */
const getTest = async (req, res, next) => {
  try {
    const test = await Test.findOne({
      _id: req.params.testId,
      user: req.user._id,
    });
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test not found' });
    }
    res.json({ success: true, test });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/tests/history
 * Get all completed tests for the current user (paginated)
 */
const getTestHistory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [tests, total] = await Promise.all([
      Test.find({ user: req.user._id, status: 'completed' })
        .select('-questions')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Test.countDocuments({ user: req.user._id, status: 'completed' }),
    ]);

    res.json({
      success: true,
      tests,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { startTest, submitTest, getTest, getTestHistory };
