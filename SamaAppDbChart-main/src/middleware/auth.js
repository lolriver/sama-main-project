const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  console.log('[Auth] Incoming request:', {
    path: req.path,
    method: req.method,
    headers: {
      authorization: req.header('Authorization') ? 'Present' : 'Missing'
    }
  });

  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      console.log('[Auth] No token provided');
      return res.status(401).json({ error: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('[Auth] Token verified successfully:', {
      userId: decoded.id,
      userEmail: decoded.email
    });
    
    req.user = decoded;
    next();
  } catch (error) {
    console.error('[Auth] Token verification failed:', error.message);
    res.status(401).json({ error: 'Invalid token' });
  }
};

module.exports = authMiddleware;