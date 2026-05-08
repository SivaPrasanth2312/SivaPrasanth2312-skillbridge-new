/**
 * DailyChallenge Model
 * Stores one AI-generated challenge question per day
 */

const mongoose = require('mongoose');

const dailyChallengeSchema = new mongoose.Schema(
  {
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      unique: true,
    },
    question: {
      questionText: { type: String, required: true },
      type: { type: String, enum: ['mcq', 'coding'], default: 'mcq' },
      topic: String,
      difficulty: { type: String, default: 'medium' },
      options: [String],
      correctAnswer: Number,
      explanation: String,
    },
    // Track who completed it
    completions: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        isCorrect: Boolean,
        answeredAt: { type: Date, default: Date.now },
      },
    ],
    totalAttempts: { type: Number, default: 0 },
    totalCorrect: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DailyChallenge', dailyChallengeSchema);
