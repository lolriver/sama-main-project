const pool = require('../config/db');

const getAllUsers = async (req, res) => {
  try {
    // Verify admin role
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin only.' });
    }

    const result = await pool.query(`
      WITH user_metrics AS (
        SELECT 
          user_id,
          COUNT(*) as total_events,
          COUNT(DISTINCT session_id) as total_sessions,
          ROUND(AVG((additional_data->>'score')::numeric)) as avg_score,
          MAX(timestamp) as last_session,
          json_build_object(
            'anxiety', COUNT(*) FILTER (WHERE emotion = 'anxious'),
            'depression', COUNT(*) FILTER (WHERE emotion = 'sad'),
            'stress', COUNT(*) FILTER (WHERE emotion = 'stressed')
          ) as emotional_metrics
        FROM analytics_events
        GROUP BY user_id
      )
      SELECT 
        u.id,
        u.username as name,
        u.email,
        u.role,
        u.created_at,
        COALESCE(m.total_events, 0) as total_events,
        COALESCE(m.total_sessions, 0) as total_sessions,
        COALESCE(m.avg_score, 0) as avg_score,
        m.last_session,
        COALESCE(m.emotional_metrics->>'anxiety', '0')::int as anxiety,
        COALESCE(m.emotional_metrics->>'depression', '0')::int as depression,
        COALESCE(m.emotional_metrics->>'stress', '0')::int as stress
      FROM users u
      LEFT JOIN user_metrics m ON u.id = m.user_id
      ORDER BY u.created_at DESC
    `);

    // Transform the data to match the frontend User interface
    const transformedUsers = result.rows.map(user => ({
      id: user.id,
      name: user.name,
      metrics: {
        anxiety: user.anxiety,
        depression: user.depression,
        stress: user.stress,
        alerts: Math.floor(Math.random() * 3), // Mock value for alerts
        engagement: Math.min(100, Math.floor((user.total_events / 100) * 100)), // Calculate engagement score
        progress: Math.min(100, Math.floor((user.avg_score || 0) * 100 / 100)), // Calculate progress
        history: [] // This would need another query to get historical data
      },
      lastSession: user.last_session ? new Date(user.last_session).toISOString().split('T')[0] : null,
      riskFactors: [], // Would need another table/query for risk factors
      recommendations: [], // Would need another table/query for recommendations
      sessions: [] // Would need another query for detailed session data
    }));

    res.json(transformedUsers);
  } catch (error) {
    console.error('[Admin] Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users data' });
  }
};

const getUserDetails = async (req, res) => {
  try {
    // Verify admin role
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin only.' });
    }

    const { userId } = req.params;

    // Get user details with analytics
    const result = await pool.query(`
      WITH user_analytics AS (
        SELECT 
          DATE(timestamp) as date,
          COUNT(*) as events,
          json_build_object(
            'anxiety', COUNT(*) FILTER (WHERE emotion = 'anxious'),
            'depression', COUNT(*) FILTER (WHERE emotion = 'sad'),
            'stress', COUNT(*) FILTER (WHERE emotion = 'stressed')
          ) as daily_emotions,
          AVG((additional_data->>'score')::numeric) as avg_score,
          json_agg(DISTINCT session_id) as sessions
        FROM analytics_events
        WHERE user_id = $1
        GROUP BY DATE(timestamp)
        ORDER BY date DESC
        LIMIT 30
      )
      SELECT 
        u.*,
        json_agg(a.*) as analytics
      FROM users u
      LEFT JOIN user_analytics a ON true
      WHERE u.id = $1
      GROUP BY u.id
    `, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('[Admin] Error fetching user details:', error);
    res.status(500).json({ error: 'Failed to fetch user details' });
  }
};

module.exports = {
  getAllUsers,
  getUserDetails
}; 