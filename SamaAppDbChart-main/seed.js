require('dotenv').config();
const pool = require('./src/config/db');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { addDays, subDays, addHours, format } = require('date-fns');

const EMOTIONS = ['BORING', 'ANGRY', 'NEGATIVE THOUGHTS', 'LONELY', 'ANXIOUS'];
const GAME_SCENES = ['Draw Canvas', 'Meditation Room', 'Journal Entry', 'Breathing Exercise', 'Mood Tracker'];

// Helper function to get random item from array
const getRandomItem = (array) => array[Math.floor(Math.random() * array.length)];

// Helper function to get random number between min and max
const getRandomNumber = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Helper function to generate random events for a day
const generateEventsForDay = async (userId, date, sessionCount) => {
  const events = [];
  
  for (let i = 0; i < sessionCount; i++) {
    const sessionId = uuidv4();
    const eventCount = getRandomNumber(3, 10); // 3-10 events per session
    
    for (let j = 0; j < eventCount; j++) {
      const eventTime = addHours(date, getRandomNumber(9, 20)); // Events between 9 AM and 8 PM
      const emotion = getRandomItem(EMOTIONS);
      const gameScene = getRandomItem(GAME_SCENES);
      
      events.push({
        userId,
        sessionId,
        emotion,
        gameScene,
        timestamp: eventTime,
        additionalData: {
          timestamp: format(eventTime, "yyyy-MM-dd HH:mm:ss"),
          score: getRandomNumber(1, 100),
          completion_rate: getRandomNumber(50, 100),
          time_spent: getRandomNumber(60, 300) // 1-5 minutes
        }
      });
    }
  }
  
  return events;
};

async function seedDatabase() {
  try {
    // Create tables if they don't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS analytics_events (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        session_id UUID NOT NULL,
        emotion VARCHAR(50) NOT NULL,
        game_scene VARCHAR(100) NOT NULL,
        timestamp TIMESTAMP NOT NULL,
        additional_data JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS hrv_readings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        time_seconds NUMERIC NOT NULL,
        timestamp TIMESTAMP NOT NULL,
        day INTEGER NOT NULL,
        month INTEGER NOT NULL,
        year INTEGER NOT NULL,
        time_of_day VARCHAR(50) NOT NULL,
        heart_rate INTEGER NOT NULL,
        scene_name VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query('DROP TABLE IF EXISTS questionnare_scores CASCADE');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS questionnare_scores (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        timestamp TIMESTAMP NOT NULL,
        stress INTEGER NOT NULL,
        anxiety INTEGER NOT NULL,
        depression INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('Tables created or already exist');

    // Clear existing data
    await pool.query('DELETE FROM analytics_events');
    await pool.query('DELETE FROM hrv_readings');
    await pool.query('DELETE FROM users');
    await pool.query('DELETE FROM questionnare_scores');
    
    console.log('Existing data cleared');

    // Create test user
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    
    const userResult = await pool.query(
      'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id',
      ['prakash', 'jha@g.com', hashedPassword, 'user']
    );
    
    const userId = userResult.rows[0].id;
    console.log('Test user created with ID:', userId);

    // Generate 30 days of events
    const today = new Date();
    let totalEvents = 0;
    
    for (let i = 0; i < 30; i++) {
      const date = subDays(today, i);
      const sessionCount = getRandomNumber(1, 4); // 1-4 sessions per day
      const events = await generateEventsForDay(userId, date, sessionCount);
      
      // Insert events
      for (const event of events) {
        await pool.query(
          `INSERT INTO analytics_events 
           (user_id, session_id, emotion, game_scene, timestamp, additional_data) 
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            event.userId,
            event.sessionId,
            event.emotion,
            event.gameScene,
            event.timestamp,
            event.additionalData
          ]
        );
        totalEvents++;
      }
      
      console.log(`Generated ${events.length} events for day ${format(date, 'yyyy-MM-dd')}`);
    }

    // Generate sample HRV data
    const generateHrvData = async (userId) => {
      const now = new Date();
      const totalReadings = 100;
      const scenes = ['heartRateScene', 'meditationScene', 'calmingScene'];
      
      for (let i = 0; i < totalReadings; i++) {
        const readingTime = subDays(now, Math.floor(Math.random() * 30));
        const timeSeconds = (i * 0.12).toFixed(6);
        const day = readingTime.getDate();
        const month = readingTime.getMonth() + 1;
        const year = readingTime.getFullYear();
        const timeOfDay = format(readingTime, 'HH:mm:ss');
        const heartRate = getRandomNumber(55, 95);
        const sceneName = getRandomItem(scenes);
        
        await pool.query(
          `INSERT INTO hrv_readings 
           (user_id, time_seconds, timestamp, day, month, year, time_of_day, heart_rate, scene_name) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            userId,
            timeSeconds,
            readingTime,
            day,
            month,
            year,
            timeOfDay,
            heartRate,
            sceneName
          ]
        );
      }
      
      console.log(`Generated ${totalReadings} HRV readings for user ID: ${userId}`);
    };

    // Generate HRV data for the test user
    await generateHrvData(userId);

    // Generate sample questionnaire scores
    const generateQuestionnaireScores = async (userId) => {
      const now = new Date();
      const totalScores = 30; // Generate one score per day for a month
      
      for (let i = 0; i < totalScores; i++) {
        const scoreDate = subDays(now, i);
        const stress = getRandomNumber(1, 100);
        const anxiety = getRandomNumber(1, 100);
        const depression = getRandomNumber(1, 100);

        
        await pool.query(
          `INSERT INTO questionnare_scores 
           (user_id, timestamp, stress, anxiety, depression) 
           VALUES ($1, $2, $3, $4, $5)`,
          [
            userId,
            scoreDate,
            stress,
            anxiety,
            depression
          ]
        );
      }
      
      console.log(`Generated ${totalScores} questionnaire scores for user ID: ${userId}`);
    };

    // Generate questionnaire scores for the test user
    await generateQuestionnaireScores(userId);

    console.log(`Seeding completed! Created ${totalEvents} events for the last 30 days`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase();
