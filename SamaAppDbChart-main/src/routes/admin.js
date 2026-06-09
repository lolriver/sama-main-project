const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');

// Admin middleware to check role
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();  
  } else {
    res.status(403).json({ error: 'Access denied. Admin only.' });
  }
};

// Get all users (admin only)
router.get('/users', auth, adminOnly, adminController.getAllUsers);

// Get specific user details (admin only)
router.get('/users/:userId', auth, adminOnly, adminController.getUserDetails);

module.exports = router; 