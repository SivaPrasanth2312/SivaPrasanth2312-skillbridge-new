# SkillBridge 🚀
## AI-Powered Placement Preparation Platform

> Full-stack app: **React** + **Node/Express** + **MongoDB** + **Google Gemini AI**

---

## 📁 Project Structure

```
skillbridge/
├── backend/                    # Node.js + Express API
│   ├── config/
│   │   ├── database.js         # MongoDB connection
│   │   └── gemini.js           # Gemini AI client + JSON parser
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── roadmap.controller.js
│   │   ├── question.controller.js
│   │   ├── test.controller.js
│   │   ├── result.controller.js
│   │   ├── dashboard.controller.js
│   │   └── leaderboard.controller.js
│   ├── middleware/
│   │   ├── authMiddleware.js   # JWT protect + admin
│   │   └── errorMiddleware.js  # Global error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Test.js
│   │   └── DailyChallenge.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── roadmap.routes.js
│   │   ├── question.routes.js
│   │   ├── test.routes.js
│   │   ├── result.routes.js
│   │   ├── dashboard.routes.js
│   │   └── leaderboard.routes.js
│   ├── utils/
│   │   ├── jwt.js              # Token generation/verification
│   │   └── prompts.js          # All Gemini prompt templates
│   ├── server.js               # Express entry point
│   ├── package.json
│   └── .env.example
│
├── frontend/                   # React.js SPA
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── common/index.jsx   # Navbar, Spinner, DonutScore, TimerRing…
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── AuthPages.jsx       # Login + Register
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── SearchPage.jsx      # Company search + Roadmap
│   │   │   ├── PracticePage.jsx
│   │   │   ├── TestPage.jsx        # Timed mock test
│   │   │   ├── ResultPage.jsx      # Score + AI feedback
│   │   │   ├── HistoryPage.jsx
│   │   │   └── LeaderboardAndDaily.jsx
│   │   ├── services/
│   │   │   └── api.js             # Axios instance + all API calls
│   │   ├── styles/
│   │   │   └── globals.css
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── .env.example
│
├── package.json                # Root monorepo scripts
├── render.yaml                 # Render backend deployment
└── vercel.json                 # Vercel frontend deployment
```

---

## ⚡ Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Google Gemini API key → https://aistudio.google.com/app/apikey

---

### Step 1 — Clone & Install

```bash
git clone https://github.com/SivaPrasanth2312/AI--Placement-Preparationand-.git
cd AI--Placement-Preparationand-

# Install all dependencies at once
npm run install:all
```

Or manually:
```bash
cd backend && npm install
cd ../frontend && npm install
```

---

### Step 2 — Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development

# Your MongoDB Atlas URI (replace <db_username> and <db_password>)
MONGODB_URI=mongodb+srv://<db_username>:<db_password>@siva.ekka4dm.mongodb.net/skillbridge?appName=siva&retryWrites=true&w=majority

# Generate a strong secret: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long

JWT_EXPIRE=7d

# Get from: https://aistudio.google.com/app/apikey
GEMINI_API_KEY=your_gemini_api_key_here

CLIENT_URL=http://localhost:3000
```

---

### Step 3 — Configure Frontend Environment

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_NAME=SkillBridge
```

---

### Step 4 — Run Both Servers

**Option A: Run together (from root)**
```bash
npm run dev
```

**Option B: Run separately**
```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm start
```

- Backend: http://localhost:5000
- Frontend: http://localhost:3000
- API Health: http://localhost:5000/health

---

## 🔌 API Reference

### Authentication
```
POST /api/auth/register    { name, email, password }
POST /api/auth/login       { email, password }
GET  /api/auth/me          (requires Bearer token)
PUT  /api/auth/profile     { name?, currentPassword?, newPassword? }
```

### Roadmap (AI)
```
POST /api/roadmap/generate    { company: "TCS" }
GET  /api/roadmap/companies
```

### Questions (AI)
```
POST /api/questions/generate
  { company, type: "aptitude|coding|logical|mixed", difficulty: "easy|medium|hard", count: 10 }

GET  /api/questions/daily-challenge
POST /api/questions/daily-challenge/submit   { answer: 0 }
```

### Tests
```
POST /api/tests/start
  { company, difficulty, timeLimitMinutes, questions[] }
  → { testId, totalQuestions, timeLimitMinutes }

POST /api/tests/:testId/submit
  { answers: { "0": 2, "1": 0 }, autoSubmitted, timeTakenSeconds }
  → { score, weakAreas, aiFeedback, pointsEarned }

GET  /api/tests/history?page=1&limit=10
GET  /api/tests/:testId
```

### Results
```
GET  /api/results/:testId
GET  /api/results/history?page=1&limit=10
```

### Dashboard
```
GET  /api/dashboard/stats
```

### Leaderboard
```
GET  /api/leaderboard?limit=20
```

---

## 📝 Sample API Requests & Responses

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Siva Prasanth","email":"siva@test.com","password":"password123"}'
```
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "...",
    "name": "Siva Prasanth",
    "email": "siva@test.com",
    "currentLevel": "easy",
    "totalPoints": 0
  }
}
```

### Generate Roadmap
```bash
curl -X POST http://localhost:5000/api/roadmap/generate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"company":"Amazon"}'
```

### Generate Questions
```bash
curl -X POST http://localhost:5000/api/questions/generate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"company":"TCS","type":"aptitude","difficulty":"medium","count":5}'
```

---

## 🌐 Deployment

### Backend → Render

1. Push to GitHub: `git push origin main`
2. Go to https://render.com → New Web Service
3. Connect your GitHub repo
4. Set **Root Directory**: `backend`
5. Set **Build Command**: `npm install`
6. Set **Start Command**: `npm start`
7. Add Environment Variables:
   - `MONGODB_URI` = your MongoDB Atlas URI
   - `JWT_SECRET` = strong random string
   - `GEMINI_API_KEY` = your key
   - `CLIENT_URL` = your Vercel frontend URL
   - `NODE_ENV` = production

### Frontend → Vercel

1. Go to https://vercel.com → Import Project
2. Select your repo → Set **Root Directory**: `frontend`
3. Add Environment Variable:
   - `REACT_APP_API_URL` = https://your-render-api.onrender.com/api
4. Deploy!

---

## 🧠 Gemini AI Integration Details

All AI features use `gemini-1.5-flash` model via `@google/generative-ai` SDK.

| Feature | Prompt Location | Output |
|---------|----------------|--------|
| Company Roadmap | `utils/prompts.js → buildRoadmapPrompt()` | JSON with rounds, topics, plan, tips |
| Question Generation | `utils/prompts.js → buildQuestionsPrompt()` | JSON array of MCQ questions |
| Performance Feedback | `utils/prompts.js → buildFeedbackPrompt()` | JSON with verdict, improvements, study plan |
| Daily Challenge | `utils/prompts.js → buildDailyChallengePrompt()` | Single MCQ question JSON |

**Important:** `responseMimeType: 'application/json'` is set on the Gemini model to enforce JSON output. The `parseGeminiJSON()` helper in `config/gemini.js` strips markdown fences and safely parses the response.

---

## 🗄️ Database Collections

| Collection | Purpose |
|-----------|---------|
| `users` | Student accounts, level, streak, weak areas, points |
| `tests` | Full test sessions with questions, answers, scores, AI feedback |
| `dailychallenges` | One AI question per day, completion tracking |

---

## 🔒 Security Features

- **JWT Authentication** (7-day expiry)
- **bcryptjs** password hashing (12 salt rounds)
- **express-rate-limit**: 100 req/15min general, 20 req/15min for AI endpoints
- **Helmet.js** security headers
- **express-validator** input validation
- **CORS** restricted to known origins

---

## 🎯 Feature Summary

| Feature | Status |
|---------|--------|
| JWT Auth (Register/Login) | ✅ |
| Company Roadmap (Gemini AI) | ✅ |
| Question Generation (Gemini AI) | ✅ |
| Timed Mock Test (auto-submit) | ✅ |
| Score Calculation & Breakdown | ✅ |
| AI Performance Feedback | ✅ |
| Skill Gap Analysis | ✅ |
| Dashboard with Charts (Recharts) | ✅ |
| Test History | ✅ |
| Question Review | ✅ |
| Leaderboard | ✅ |
| Daily Challenge | ✅ |
| Adaptive Difficulty | ✅ |
| Vercel + Render Deployment | ✅ |

---

Built with ❤️ | React · Node.js · MongoDB · Google Gemini AI
