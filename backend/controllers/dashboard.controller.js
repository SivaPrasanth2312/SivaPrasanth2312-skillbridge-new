/**
 * Dashboard Controller
 * Aggregated stats, progress tracking, weak area trends
 */

const Test = require('../models/Test');
const User = require('../models/User');

/**
 * GET /api/dashboard/stats
 * Full dashboard data for authenticated user
 */
const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Fetch all completed tests
    const tests = await Test.find({ user: userId, status: 'completed' })
      .select('company difficulty score weakAreas pointsEarned timeTakenSeconds submittedAt')
      .sort({ submittedAt: -1 });

    const user = await User.findById(userId).select('-password');

    // ─── Aggregate stats ──────────────────────────────────────
    const totalTests = tests.length;
    const avgScore = totalTests
      ? Math.round(tests.reduce((s, t) => s + t.score.total, 0) / totalTests)
      : 0;
    const bestScore = totalTests ? Math.max(...tests.map((t) => t.score.total)) : 0;
    const totalPoints = tests.reduce((s, t) => s + (t.pointsEarned || 0), 0);

    // ─── Score over time (last 10 tests) ─────────────────────
    const scoreTimeline = tests
      .slice(0, 10)
      .reverse()
      .map((t) => ({
        date: t.submittedAt,
        company: t.company,
        score: t.score.total,
        difficulty: t.difficulty,
      }));

    // ─── Weak area frequency ──────────────────────────────────
    const weakAreaCount = {};
    tests.forEach((t) => {
      (t.weakAreas || []).forEach((area) => {
        weakAreaCount[area] = (weakAreaCount[area] || 0) + 1;
      });
    });
    const topWeakAreas = Object.entries(weakAreaCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([area, count]) => ({ area, count }));

    // ─── Company breakdown ────────────────────────────────────
    const companyMap = {};
    tests.forEach((t) => {
      if (!companyMap[t.company]) {
        companyMap[t.company] = { tests: 0, totalScore: 0, best: 0 };
      }
      companyMap[t.company].tests++;
      companyMap[t.company].totalScore += t.score.total;
      companyMap[t.company].best = Math.max(companyMap[t.company].best, t.score.total);
    });
    const companyBreakdown = Object.entries(companyMap).map(([company, data]) => ({
      company,
      tests: data.tests,
      avgScore: Math.round(data.totalScore / data.tests),
      bestScore: data.best,
    }));

    // ─── Difficulty distribution ──────────────────────────────
    const diffDist = { easy: 0, medium: 0, hard: 0 };
    tests.forEach((t) => { if (diffDist[t.difficulty] !== undefined) diffDist[t.difficulty]++; });

    // ─── Recent tests (last 5 with feedback) ─────────────────
    const recentTests = tests.slice(0, 5);

    res.json({
      success: true,
      dashboard: {
        user: {
          name: user.name,
          email: user.email,
          currentLevel: user.currentLevel,
          streak: user.streak,
          globalWeakAreas: user.globalWeakAreas,
          companiesStudied: user.companiesStudied,
        },
        summary: {
          totalTests,
          avgScore,
          bestScore,
          totalPoints,
          currentLevel: user.currentLevel,
          streak: user.streak,
        },
        scoreTimeline,
        topWeakAreas,
        companyBreakdown,
        difficultyDistribution: diffDist,
        recentTests,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard };
