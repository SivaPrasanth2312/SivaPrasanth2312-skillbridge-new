/**
 * Gemini Prompt Templates
 * All AI prompt construction is centralised here for maintainability
 */

/**
 * Build the roadmap generation prompt
 */
const buildRoadmapPrompt = (company) => `
You are an expert placement consultant.

Generate a placement preparation roadmap for ${company}.

Return ONLY valid JSON.
No markdown.
No extra text.

Use this exact structure:
{
  "company": "${company}",
  "companyType": "Service/Product/Consulting/Startup",
  "ctcRange": "3.5-7 LPA",
  "difficulty": "Easy/Medium/Hard",
  "overview": "Short company hiring overview",
  "selectionProcess": [
    {
      "round": 1,
      "name": "Round name",
      "type": "Aptitude/Coding/Technical/HR",
      "duration": "60 minutes",
      "description": "Short description",
      "tips": ["tip1", "tip2"]
    }
  ],
  "aptitudeTopics": [
    {
      "topic": "Topic name",
      "importance": "High/Medium/Low",
      "subtopics": ["sub1", "sub2"]
    }
  ],
  "codingTopics": [
    {
      "topic": "Topic name",
      "importance": "High/Medium/Low",
      "subtopics": ["sub1", "sub2"]
    }
  ],
  "csTopics": [
    {
      "topic": "Topic name",
      "importance": "High/Medium/Low"
    }
  ],
  "preparationPlan": [
    {
      "week": "Week 1",
      "focus": "Focus area",
      "tasks": ["task1", "task2"]
    }
  ],
  "tips": ["tip1", "tip2", "tip3"],
  "resources": ["resource1", "resource2"],
  "estimatedPrepTime": "4-6 weeks"
}
`;

/**
 * Build the question generation prompt
 */
const buildQuestionsPrompt = (company, type, difficulty, count) => {
  const questionType = type === 'coding' ? 'coding' : 'mcq';

  return `
You are an expert placement trainer.

Generate exactly ${count} ${difficulty} ${type} questions for ${company} placement preparation.

Return ONLY valid JSON array.
No markdown.
No explanation outside JSON.
No text before JSON.
No text after JSON.
Do not use code block.
Do not truncate JSON.

Each object must follow this exact structure:
[
  {
    "questionText": "Short clear question",
    "type": "${questionType}",
    "difficulty": "${difficulty}",
    "topic": "Topic name",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Short explanation maximum 20 words"
  }
]

Strict rules:
- Generate exactly ${count} questions.
- Every question must have exactly 4 options.
- correctAnswer must be only 0, 1, 2, or 3.
- explanation must be short, maximum 20 words.
- Do not write long reasoning.
- Do not include newline-heavy explanations.
- Do not include incomplete JSON.
- Output must start with [ and end with ].

Topic rules:
- For aptitude: use quantitative aptitude, logical reasoning, verbal ability, and data interpretation.
- For logical: use puzzles, coding-decoding, series, blood relation, direction sense, and syllogism.
- For coding: use arrays, strings, loops, basic DSA, complexity, and problem-solving logic.
- For mixed: include aptitude, logical, and coding basics.
`;
};

/**
 * Build the AI feedback/analysis prompt
 */
const buildFeedbackPrompt = (userData) => `
You are an expert placement coach.

Analyze this mock test performance.

Student Performance Data:
- Company Targeted: ${userData.company}
- Difficulty Level: ${userData.difficulty}
- Overall Score: ${userData.score.total}%
- Aptitude Score: ${userData.score.aptitude}%
- Coding Score: ${userData.score.coding}%
- Correct Answers: ${userData.score.correctAnswers} / ${userData.totalQuestions}
- Time Taken: ${Math.floor(userData.timeTakenSeconds / 60)} minutes ${userData.timeTakenSeconds % 60} seconds
- Weak Areas: ${userData.weakAreas.join(', ') || 'None'}

Return ONLY valid JSON.
No markdown.
No extra text.

Use this exact structure:
{
  "summary": "Short performance summary",
  "verdictEmoji": "✅",
  "verdict": "Excellent/Good/Needs Improvement/Critical",
  "strengths": ["strength1", "strength2", "strength3"],
  "improvements": [
    {
      "area": "area name",
      "issue": "problem",
      "solution": "actionable fix"
    }
  ],
  "studyPlan": [
    {
      "day": "Day 1-3",
      "task": "specific task",
      "resources": "specific resource"
    }
  ],
  "nextSteps": "Short guidance",
  "estimatedReadiness": "70% ready for ${userData.company} interviews",
  "recommendedDifficulty": "easy/medium/hard"
}
`;

/**
 * Build the daily challenge prompt
 */
const buildDailyChallengePrompt = (date) => `
Generate one medium difficulty placement question for ${date}.

Return ONLY valid JSON.
No markdown.
No extra text.

Use this exact structure:
{
  "questionText": "Short clear question",
  "type": "mcq",
  "topic": "topic name",
  "difficulty": "medium",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctAnswer": 0,
  "explanation": "Short explanation maximum 20 words"
}
`;

module.exports = {
  buildRoadmapPrompt,
  buildQuestionsPrompt,
  buildFeedbackPrompt,
  buildDailyChallengePrompt,
};