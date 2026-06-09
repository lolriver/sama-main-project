require('dotenv').config();
const pool = require('./src/config/db');

async function cleanupDatabase() {
  try {
    // Delete all data from tables in correct order
    await pool.query('DELETE FROM analytics_events');
    await pool.query('DELETE FROM users');
    
    console.log('Database cleaned successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error cleaning database:', error);
    process.exit(1);
  }
}

cleanupDatabase(); 