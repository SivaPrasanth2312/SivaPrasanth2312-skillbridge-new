/**
 * Leaderboard Controller
 * Top students ranked by total points
 */

const User = require('../models/User');
const Test = require('../models/Test');

/**
 * GET /api/leaderboard
 * Global top 20 students by total points
 */
const getLeaderboard = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 20;

    const topUsers = await User.find({ isActive: true, totalTestsTaken: { $gt: 0 } })
      .select('name totalPoints totalTestsTaken averageScore currentLevel streak')
      .sort({ totalPoints: -1 })
      .limit(limit);

    // Find the current user's rank
    const currentUserPoints = req.user.totalPoints;
    const rankAbove = await User.countDocuments({
      isActive: true,
      totalPoints: { $gt: currentUserPoints },
    });
    const myRank = rankAbove + 1;

    res.json({
      success: true,
      leaderboard: topUsers.map((u, idx) => ({
        rank: idx + 1,
        name: u.name,
        totalPoints: u.totalPoints,
        totalTestsTaken: u.totalTestsTaken,
        averageScore: u.averageScore,
        currentLevel: u.currentLevel,
        streak: u.streak,
        isCurrentUser: u._id.toString() === req.user._id.toString(),
      })),
      myRank,
      myPoints: currentUserPoints,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getLeaderboard };
