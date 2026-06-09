const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

// Logging middleware for auth routes
router.use((req, res, next) => {
  console.log('[AuthRoute] Incoming request:', {
    path: req.path,
    method: req.method,
    body: req.method === 'POST' ? { ...req.body, password: req.body.password ? '[REDACTED]' : undefined } : undefined,
    query: req.query,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Capture the original send to log responses
  const originalSend = res.send;
  res.send = function(data) {
    console.log('[AuthRoute] Outgoing response:', {
      path: req.path,
      method: req.method,
      statusCode: res.statusCode,
      contentLength: data ? data.length : 0
    });
    return originalSend.apply(res, arguments);
  };

  next();
});

// Register route
router.post(
  '/register',
  [
    check('username', 'Username is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 })
  ],
  (req, res, next) => {
    console.log('[AuthRoute] Validating registration data');
    next();
  },
  authController.register
);

// Login route
router.post(
  '/login',
  [
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password is required').exists()
  ],
  (req, res, next) => {
    console.log('[AuthRoute] Validating login data');
    next();
  },
  authController.login
);

// Get current user route
router.get('/me', auth, (req, res, next) => {
  console.log('[AuthRoute] Retrieving authenticated user profile:', {
    userId: req.user.id
  });
  next();
}, authController.getCurrentUser);

// Get all users (admin only)
router.get('/users', auth, (req, res, next) => {
  console.log('[AuthRoute] Attempting to retrieve all users (admin only):', {
    requestingUserId: req.user.id,
    requestingUserRole: req.user.role
  });
  next();
}, authController.getAllUsers);

module.exports = router;