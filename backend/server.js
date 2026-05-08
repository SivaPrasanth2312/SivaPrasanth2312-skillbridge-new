/**
 * SkillBridge API Server
 * Entry point for the Express application
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/database');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

// ─── Import Routes ────────────────────────────────────────────
const authRoutes = require('./routes/auth.routes');
const roadmapRoutes = require('./routes/roadmap.routes');
const questionRoutes = require('./routes/question.routes');
const testRoutes = require('./routes/test.routes');
const resultRoutes = require('./routes/result.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const leaderboardRoutes = require('./routes/leaderboard.routes');

const app = express();

// ✅ FIX: Required for Render (trust proxy)
app.set('trust proxy', 1);

// ─── Connect to MongoDB ───────────────────────────────────────
connectDB();

// ─── Security Middleware ──────────────────────────────────────
app.use(helmet());

// ─── CORS Configuration ───────────────────────────────────────
app.use(cors({
  origin: [
    process.env.CLIENT_URL || 'http://localhost:3000',
    'https://skillbridge-ai.vercel.app',
    /\.vercel\.app$/,
    /\.netlify\.app$/,
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── General Rate Limiter ─────────────────────────────────────
const generalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  message: { success: false, message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// ─── AI-specific Rate Limiter (more restrictive) ──────────────
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.AI_RATE_LIMIT_MAX) || 20,
  message: { success: false, message: 'AI request limit reached. Please wait 15 minutes.' },
});

// ─── Body Parsers ─────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Logger (dev only) ────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ─── Health Check ─────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'SkillBridge API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// ─── API Routes ───────────────────────────────────────────────
app.use('/api/auth', generalLimiter, authRoutes);
app.use('/api/roadmap', aiLimiter, roadmapRoutes);
app.use('/api/questions', aiLimiter, questionRoutes);
app.use('/api/tests', generalLimiter, testRoutes);
app.use('/api/results', generalLimiter, resultRoutes);
app.use('/api/dashboard', generalLimiter, dashboardRoutes);
app.use('/api/leaderboard', generalLimiter, leaderboardRoutes);

// ─── Root ─────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: '🚀 SkillBridge AI Placement Preparation API',
    version: '1.0.0',
    docs: '/api/docs',
    health: '/health',
  });
});

// ─── Error Handlers ───────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 SkillBridge API running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  console.log(`🌐 Health: http://localhost:${PORT}/health\n`);
});

module.exports = app;