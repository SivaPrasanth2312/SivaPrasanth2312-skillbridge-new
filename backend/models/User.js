/**
 * User Model
 * Stores student account data, skill level, and progress metadata
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never return password in queries by default
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    // Adaptive difficulty level
    currentLevel: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'easy',
    },
    // Track companies the user has prepared for
    companiesStudied: [
      {
        name: String,
        lastStudied: { type: Date, default: Date.now },
      },
    ],
    // Aggregate weak areas across all tests
    globalWeakAreas: [String],
    totalTestsTaken: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    totalPoints: { type: Number, default: 0 }, // For leaderboard
    streak: { type: Number, default: 0 },       // Daily streak
    lastActiveDate: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────
userSchema.index({ email: 1 });
userSchema.index({ totalPoints: -1 }); // For leaderboard sorting

// ─── Hash password before save ────────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ─── Compare password method ──────────────────────────────────
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ─── Update streak on activity ────────────────────────────────
userSchema.methods.updateStreak = function () {
  const today = new Date();
  const last = this.lastActiveDate;
  const diffDays = Math.floor((today - last) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    this.streak += 1;
  } else if (diffDays > 1) {
    this.streak = 1;
  }
  this.lastActiveDate = today;
};

module.exports = mongoose.model('User', userSchema);
