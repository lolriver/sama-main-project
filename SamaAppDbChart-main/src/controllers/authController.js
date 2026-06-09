const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { validationResult } = require('express-validator');

const register = async (req, res) => {
  console.log('[Auth] Registration attempt:', {
    username: req.body.username,
    email: req.body.email,
    requestIP: req.ip,
    userAgent: req.get('User-Agent')
  });

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('[Auth] Registration validation failed:', {
      errors: errors.array()
    });
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { username, email, password, isAdmin } = req.body;
    
    // Check if user exists
    const userExists = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (userExists.rows.length > 0) {
      console.log('[Auth] Registration failed - user already exists:', {
        email
      });
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    console.log('[Auth] Hashing password for new user');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Set role based on isAdmin flag
    const role = isAdmin ? 'admin' : 'user';

    // Create user
    console.log('[Auth] Creating new user in database');
    const result = await pool.query(
      'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, username, email, role',
      [username, email, hashedPassword, role]
    );

    const user = result.rows[0];
    console.log('[Auth] User created successfully:', {
      userId: user.id,
      username: user.username,
      role: user.role
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    console.log('[Auth] JWT token generated for new user');

    res.status(201).json({ 
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }, 
      token 
    });
  } catch (error) {
    console.error('[Auth] Registration error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
};

const login = async (req, res) => {
  console.log('[Auth] Login attempt:', {
    email: req.body.email,
    requestIP: req.ip,
    userAgent: req.get('User-Agent')
  });

  try {
    const { email, password } = req.body;

    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      console.log('[Auth] Login failed - user not found:', {
        email
      });
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    console.log('[Auth] User found, validating password');
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      console.log('[Auth] Login failed - invalid password:', {
        userId: user.id,
        username: user.username
      });
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    console.log('[Auth] Login successful:', {
      userId: user.id,
      username: user.username,
      role: user.role
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    console.log('[Auth] JWT token generated for user');

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      },
      token
    });
  } catch (error) {
    console.error('[Auth] Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
};

const getCurrentUser = async (req, res) => {
  console.log('[Auth] Get current user request:', {
    userId: req.user.id,
    userEmail: req.user.email,
    requestIP: req.ip
  });

  try {
    // Get user data from database
    console.log('[Auth] Fetching user data from database');
    const result = await pool.query(
      `SELECT 
        u.id, 
        u.username, 
        u.email, 
        u.role,
        u.created_at,
        COUNT(DISTINCT ae.session_id) as total_sessions,
        COALESCE(
          (SELECT COUNT(DISTINCT DATE(timestamp))
           FROM analytics_events
           WHERE user_id = u.id
           AND timestamp >= CURRENT_DATE - INTERVAL '30 days'
           GROUP BY user_id), 0
        ) as streak
      FROM users u
      LEFT JOIN analytics_events ae ON u.id = ae.user_id
      WHERE u.id = $1
      GROUP BY u.id`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      console.log('[Auth] User not found in database:', {
        userId: req.user.id
      });
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    console.log('[Auth] User data retrieved successfully:', {
      userId: user.id,
      username: user.username,
      sessions: user.total_sessions
    });

    // Calculate user level based on total sessions
    const level = Math.floor(Math.log2(user.total_sessions + 1)) + 1;

    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
      total_sessions: parseInt(user.total_sessions) || 0,
      streak: parseInt(user.streak) || 0,
      level: level
    });
  } catch (error) {
    console.error('[Auth] Error fetching current user:', error);
    res.status(500).json({ error: 'Server error while fetching user data' });
  }
};

const getAllUsers = async (req, res) => {
  console.log('[Auth] Get all users request:', {
    requestingUser: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role
    },
    requestIP: req.ip
  });

  try {
    // Check if the requesting user is an admin
    if (req.user.role !== 'admin') {
      console.log('[Auth] Access denied - non-admin user attempted to get all users:', {
        userId: req.user.id,
        userRole: req.user.role
      });
      return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }

    // Get all users with their analytics data
    console.log('[Auth] Admin user fetching all users data');
    const result = await pool.query(
      `SELECT 
        u.id, 
        u.username, 
        u.email, 
        u.role,
        u.created_at,
        COUNT(DISTINCT ae.session_id) as total_sessions,
        COALESCE(
          (SELECT COUNT(DISTINCT DATE(timestamp))
           FROM analytics_events
           WHERE user_id = u.id
           AND timestamp >= CURRENT_DATE - INTERVAL '30 days'
           GROUP BY user_id), 0
        ) as streak
      FROM users u
      LEFT JOIN analytics_events ae ON u.id = ae.user_id
      GROUP BY u.id
      ORDER BY u.created_at DESC`
    );

    console.log('[Auth] Successfully retrieved all users:', {
      userCount: result.rows.length
    });

    // Calculate level for each user
    const usersWithLevel = result.rows.map(user => ({
      ...user,
      total_sessions: parseInt(user.total_sessions) || 0,
      streak: parseInt(user.streak) || 0,
      level: Math.floor(Math.log2((parseInt(user.total_sessions) || 0) + 1)) + 1
    }));

    res.json(usersWithLevel);
  } catch (error) {
    console.error('[Auth] Error fetching all users:', error);
    res.status(500).json({ error: 'Server error while fetching users data' });
  }
};

module.exports = {
  register,
  login,
  getCurrentUser,
  getAllUsers
};