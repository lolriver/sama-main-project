require("dotenv").config();
const { Pool } = require("pg");

// Connect to default postgres database first
const adminPool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: "postgres", // Connect to default database
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false
});

async function createDatabase() {
  try {
    console.log("Connecting to default postgres database...");
    
    // Check if our database exists
    const checkResult = await adminPool.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [process.env.DB_NAME]
    );
    
    if (checkResult.rows.length > 0) {
      console.log(`Database ${process.env.DB_NAME} already exists`);
    } else {
      console.log(`Creating database ${process.env.DB_NAME}...`);
      await adminPool.query(`CREATE DATABASE "${process.env.DB_NAME}"`);
      console.log(`✅ Database ${process.env.DB_NAME} created successfully`);
    }
    
    await adminPool.end();
    process.exit(0);
  } catch (error) {
    console.error("Error creating database:", error.message);
    process.exit(1);
  }
}

createDatabase(); 