const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { 
  logAnalytics, 
  getUserAnalytics, 
  logHrvData, 
  getHrvData,
  logQuestionnareScore,
  getQuestionnareScores 
} = require('../controllers/analyticsController');

router.post('/events', auth, logAnalytics);
router.get('/events', auth, getUserAnalytics);

// HRV routes
router.post('/hrv', auth, logHrvData);
router.get('/hrv', auth, getHrvData);

// Questionnaire score routes
router.post('/questionnaire-score', auth, logQuestionnareScore);
router.get('/questionnaire-score', auth, getQuestionnareScores);

module.exports = router;