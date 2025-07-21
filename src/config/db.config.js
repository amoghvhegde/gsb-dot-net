/**
 * Database configuration for Temple Management System
 */
const path = require('path');
const Database = require('better-sqlite3');
require('dotenv').config();

// Database file path
const dbPath = path.join(__dirname, '../../', process.env.DB_PATH || 'src/database/temple.db');

// Create and configure database instance
const db = new Database(dbPath, { fileMustExist: true });

// Enable foreign keys and WAL mode for better performance
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

module.exports = db;