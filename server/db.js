const { Pool } = require('pg');
const path = require('path');

// Load environment variables
const dotenv = require('dotenv');
const envPath = path.resolve(__dirname, '.env');
dotenv.config({ path: envPath });

// Database connection
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'babyfoot_manager',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5434,
});

// Initialize database tables
const initDatabase = async () => {
  let client;
  try {
    client = await pool.connect();
    // Read schema file
    const fs = require('fs');
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Execute schema
    await client.query(schema);
    console.log('Database initialized successfully');
  } catch (err) {
    console.error('Error initializing database:', err.message);
    console.log('Please make sure PostgreSQL is running and credentials are correct');
  } finally {
    if (client) {
      client.release();
    }
  }
};

module.exports = {
  query: (text, params) => {
    return pool.query(text, params).catch(err => {
      console.error('Database query error:', err.message);
      throw err;
    });
  },
  initDatabase
};