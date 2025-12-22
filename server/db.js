import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'microfinance_db',
  user: process.env.DB_USER || 'microfinance',
  password: process.env.DB_PASSWORD || 'microfinance123',
  max: 10, // Reduced from 20 to lower memory
  min: 2, // Keep 2 connections ready
  idleTimeoutMillis: 20000,
  connectionTimeoutMillis: 2000,
  allowExitOnIdle: true, // Allow process to exit when idle
});

// Only log connection once
let isConnected = false;
pool.on('connect', () => {
  if (!isConnected) {
    console.log('✓ Connected to PostgreSQL database');
    isConnected = true;
  }
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

export { pool };
