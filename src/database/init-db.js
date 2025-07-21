/**
 * Database initialization script for Temple Management System
 */
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

// Database file path
const dbPath = path.join(__dirname, '../../', process.env.DB_PATH || 'src/database/temple.db');

// Ensure the directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Create database connection
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Initialize tables
const initDatabase = () => {
  // Enable foreign keys
  db.pragma('foreign_keys = ON');

  console.log('Creating database tables...');

  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT CHECK(role IN ('admin', 'member', 'guest')) DEFAULT 'guest',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Events table
  db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      event_date DATE NOT NULL,
      event_time TIME,
      location TEXT,
      image TEXT,
      status TEXT CHECK(status IN ('upcoming', 'ongoing', 'completed', 'cancelled')) DEFAULT 'upcoming',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Blogs table
  db.exec(`
    CREATE TABLE IF NOT EXISTS blogs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT,
      author_id INTEGER,
      featured_image TEXT,
      status TEXT CHECK(status IN ('draft', 'published', 'archived')) DEFAULT 'draft',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  // Bookings table
  db.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      event_id INTEGER,
      booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      status TEXT CHECK(status IN ('pending', 'confirmed', 'cancelled')) DEFAULT 'pending',
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL
    )
  `);

  // Donations table
  db.exec(`
    CREATE TABLE IF NOT EXISTS donations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      amount DECIMAL(10,2) NOT NULL,
      purpose TEXT,
      payment_method TEXT,
      transaction_id TEXT,
      status TEXT CHECK(status IN ('pending', 'completed', 'failed')) DEFAULT 'pending',
      donation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  // Pages table
  db.exec(`
    CREATE TABLE IF NOT EXISTS pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      content TEXT,
      status TEXT CHECK(status IN ('draft', 'published', 'archived')) DEFAULT 'draft',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Poojas table
  db.exec(`
    CREATE TABLE IF NOT EXISTS poojas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      duration TEXT,
      price DECIMAL(10,2),
      image TEXT,
      status TEXT CHECK(status IN ('active', 'inactive')) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create triggers for updated_at
  const tables = ['users', 'events', 'blogs', 'bookings', 'donations', 'pages', 'poojas'];
  
  tables.forEach(table => {
    db.exec(`
      CREATE TRIGGER IF NOT EXISTS ${table}_updated_at 
      AFTER UPDATE ON ${table} 
      BEGIN
        UPDATE ${table} SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
      END
    `);
  });

  console.log('Tables created successfully!');

  // Insert admin user
  const bcrypt = require('bcryptjs');
  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync('password', salt);

  try {
    const stmt = db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)');
    stmt.run('Admin', 'admin@example.com', hashedPassword, 'admin');
    console.log('Admin user created successfully!');
  } catch (error) {
    if (error.code !== 'SQLITE_CONSTRAINT_UNIQUE') {
      console.error('Error creating admin user:', error.message);
    } else {
      console.log('Admin user already exists');
    }
  }

  // Insert sample pages
  try {
    const pageStmt = db.prepare('INSERT INTO pages (title, slug, content, status) VALUES (?, ?, ?, ?)');
    
    pageStmt.run(
      'Home', 
      'home', 
      '<h1>Welcome to GSB Mandal</h1><p>This is the temple home page content.</p>', 
      'published'
    );
    
    pageStmt.run(
      'About Us', 
      'about-us', 
      '<h1>About Our Temple</h1><p>Learn about our history and mission.</p>', 
      'published'
    );
    
    pageStmt.run(
      'Contact', 
      'contact', 
      '<h1>Contact Us</h1><p>Reach out to us with your questions.</p>', 
      'published'
    );
    
    console.log('Sample pages created successfully!');
  } catch (error) {
    if (error.code !== 'SQLITE_CONSTRAINT_UNIQUE') {
      console.error('Error creating sample pages:', error.message);
    } else {
      console.log('Sample pages already exist');
    }
  }

  // Insert sample events
  try {
    const eventStmt = db.prepare('INSERT INTO events (title, description, event_date, event_time, location, status) VALUES (?, ?, ?, ?, ?, ?)');
    
    // Calculate future dates
    const futureDate1 = new Date();
    futureDate1.setDate(futureDate1.getDate() + 30);
    
    const futureDate2 = new Date();
    futureDate2.setDate(futureDate2.getDate() + 7);
    
    eventStmt.run(
      'Annual Temple Festival', 
      'Join us for our annual temple festival celebrating our traditions.', 
      futureDate1.toISOString().split('T')[0], 
      '10:00:00', 
      'Main Temple Hall', 
      'upcoming'
    );
    
    eventStmt.run(
      'Weekly Prayer Meeting', 
      'Regular prayer meeting every Sunday.', 
      futureDate2.toISOString().split('T')[0], 
      '09:00:00', 
      'Prayer Hall', 
      'upcoming'
    );
    
    console.log('Sample events created successfully!');
  } catch (error) {
    console.error('Error creating sample events:', error.message);
  }

  // Insert sample poojas
  try {
    const poojaStmt = db.prepare('INSERT INTO poojas (name, description, duration, price) VALUES (?, ?, ?, ?)');
    
    poojaStmt.run(
      'Ganesh Pooja', 
      'Traditional pooja to Lord Ganesh', 
      '1 hour', 
      1001.00
    );
    
    poojaStmt.run(
      'Lakshmi Pooja', 
      'Pooja for prosperity and wealth', 
      '1.5 hours', 
      1501.00
    );
    
    poojaStmt.run(
      'Saraswati Pooja', 
      'Pooja for knowledge and wisdom', 
      '1 hour', 
      1001.00
    );
    
    console.log('Sample poojas created successfully!');
  } catch (error) {
    console.error('Error creating sample poojas:', error.message);
  }

  console.log('Database initialized successfully!');
};

// Run the initialization
initDatabase();

// Close the database connection
db.close();

console.log('Database setup completed.');