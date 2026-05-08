/**
 * Result Controller
 * Fetch test results, scores, AI feedback
 */

const Test = require('../models/Test');

/**
 * GET /api/results/:testId
 * Full result for a specific test
 */
const getResult = async (req, res, next) => {
  try {
    const test = await Test.findOne({ _id: req.params.testId, user: req.user._id });
    if (!test) return res.status(404).json({ success: false, message: 'Result not found' });

    res.json({
      success: true,
      result: {
        _id: test._id,
        company: test.company,
        difficulty: test.difficulty,
        score: test.score,
        weakAreas: test.weakAreas,
        aiFeedback: test.aiFeedback,
        timeTakenSeconds: test.timeTakenSeconds,
        autoSubmitted: test.autoSubmitted,
        pointsEarned: test.pointsEarned,
        totalQuestions: test.totalQuestions,
        questions: test.questions.map((q) => ({
          questionText: q.questionText,
          type: q.type,
          topic: q.topic,
          options: q.options,
          correctAnswer: q.correctAnswer,
          userAnswer: q.userAnswer,
          isCorrect: q.isCorrect,
          explanation: q.explanation,
        })),
        submittedAt: test.submittedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/results/history
 * Paginated test history summary
 */
const getHistory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [tests, total] = await Promise.all([
      Test.find({ user: req.user._id, status: 'completed' })
        .select('company difficulty score weakAreas pointsEarned timeTakenSeconds submittedAt autoSubmitted')
        .sort({ submittedAt: -1 })
        .skip(skip)
        .limit(limit),
      Test.countDocuments({ user: req.user._id, status: 'completed' }),
    ]);

    res.json({
      success: true,
      tests,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getResult, getHistory };
