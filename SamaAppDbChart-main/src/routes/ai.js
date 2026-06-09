const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  generateSessionSummary,
  generateQuickInsights
} = require('../controllers/aiController');

// Generate full clinical summary (requires OpenAI API)
// GET /api/ai/session-summary?startDate=2024-01-01&endDate=2024-01-31
router.get('/session-summary', auth, generateSessionSummary);

// Generate quick insights (no external API needed)
// GET /api/ai/quick-insights?startDate=2024-01-01&endDate=2024-01-31
router.get('/quick-insights', auth, generateQuickInsights);

module.exports = router;
