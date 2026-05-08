/**
 * Test Model
 * Stores complete test sessions including questions, answers, scores, and AI feedback
 */

const mongoose = require('mongoose');

// Schema for individual questions stored in a test
const questionSchema = new mongoose.Schema(
  {
    questionText: { type: String, required: true },
    type: {
      type: String,
      enum: ['mcq', 'coding'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    topic: { type: String, required: true },
    options: [String],           // For MCQ
    correctAnswer: { type: Number }, // Index of correct option for MCQ
    correctCode: String,         // For coding questions
    explanation: { type: String },
    // User's response
    userAnswer: { type: Number, default: null }, // Selected option index
    isCorrect: { type: Boolean, default: false },
    timeTaken: { type: Number, default: 0 },     // Seconds spent on this question
  },
  { _id: false }
);

const testSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    // Test configuration
    totalQuestions: { type: Number, required: true },
    timeLimitMinutes: { type: Number, default: 30 },
    // Questions array
    questions: [questionSchema],
    // Scores breakdown
    score: {
      total: { type: Number, default: 0 },         // Percentage 0-100
      aptitude: { type: Number, default: 0 },
      coding: { type: Number, default: 0 },
      logical: { type: Number, default: 0 },
      correctAnswers: { type: Number, default: 0 },
      wrongAnswers: { type: Number, default: 0 },
      unattempted: { type: Number, default: 0 },
    },
    // Weak areas identified from this test
    weakAreas: [String],
    // AI-generated feedback
    aiFeedback: {
  summary: String,
  strengths: [String],

  improvements: [
    {
      area: String,
      issue: String,
      solution: String,
    },
  ],

  studyPlan: [
    {
      day: String,
      task: String,
      resources: [String],
    },
  ],

  nextSteps: String,
  generatedAt: Date,
},
    // Test timing
    startedAt: { type: Date, default: Date.now },
    submittedAt: Date,
    timeTakenSeconds: { type: Number, default: 0 },
    autoSubmitted: { type: Boolean, default: false }, // Was it auto-submitted on timer end
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'abandoned'],
      default: 'in_progress',
    },
    // Points awarded (for leaderboard)
    pointsEarned: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────
testSchema.index({ user: 1, createdAt: -1 });
testSchema.index({ user: 1, company: 1 });
testSchema.index({ 'score.total': -1 });

// ─── Calculate points based on score and difficulty ───────────
testSchema.methods.calculatePoints = function () {
  const diffMultiplier = { easy: 1, medium: 1.5, hard: 2 };
  const base = Math.round(this.score.total);
  this.pointsEarned = Math.round(base * (diffMultiplier[this.difficulty] || 1));
  return this.pointsEarned;
};

module.exports = mongoose.model('Test', testSchema);
