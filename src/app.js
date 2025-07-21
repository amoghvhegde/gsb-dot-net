/**
 * Main application file for Temple Management System
 */
const express = require('express');
const path = require('path');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const morgan = require('morgan');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth.routes');
const homeRoutes = require('./routes/home.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const eventRoutes = require('./routes/event.routes');
const poojaRoutes = require('./routes/pooja.routes');
const donationRoutes = require('./routes/donation.routes');
const blogRoutes = require('./routes/blog.routes');
const adminRoutes = require('./routes/admin.routes');

// Import middleware
const { setLocals } = require('./middleware/app.middleware');
const { checkAuth } = require('./middleware/auth.middleware');

// Initialize Express app
const app = express();
const port = process.env.PORT || 3000;

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev'));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || 'templemanagementsecret',
  resave: false,
  saveUninitialized: true,
  cookie: { 
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Static files
app.use(express.static(path.join(__dirname, '../public')));

// Set local variables for all templates
app.use(setLocals);

// Routes
app.use('/', homeRoutes);
app.use('/auth', authRoutes);
app.use('/dashboard', checkAuth, dashboardRoutes);
app.use('/events', eventRoutes);
app.use('/poojas', poojaRoutes);
app.use('/donate', donationRoutes);
app.use('/blogs', blogRoutes);
app.use('/admin', checkAuth, adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).render('pages/error', { 
    title: '404 Not Found',
    message: 'The page you are looking for does not exist.' 
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('pages/error', { 
    title: 'Server Error',
    message: 'Something went wrong on our end. Please try again later.' 
  });
});

// First kill any existing process on the port
const findAndKillProcess = () => {
  return new Promise((resolve) => {
    const { exec } = require('child_process');
    exec(`fuser -k ${port}/tcp 2>/dev/null || echo "No process to kill"`, (error) => {
      // We don't care about errors, just try to kill any process
      resolve();
    });
  });
};

// Try to find an available port
const startServer = async () => {
  const http = require('http');
  const server = http.createServer(app);
  
  // Try to listen on the specified port
  const tryListen = (currentPort, maxRetries = 10) => {
    return new Promise((resolve, reject) => {
      // Remove any previous error listeners to prevent memory leaks
      server.removeAllListeners('error');
      
      server.once('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          console.log(`Port ${currentPort} is in use, trying ${currentPort + 1000}...`);
          if (maxRetries > 0) {
            // Try with port + 1000 to avoid sequential port conflicts
            server.close();
            resolve(tryListen(currentPort + 1000, maxRetries - 1));
          } else {
            reject(new Error('Could not find an available port after maximum retries'));
          }
        } else {
          reject(err);
        }
      });

      server.listen(currentPort, () => {
        console.log(`Temple Management System running on http://localhost:${currentPort}`);
        resolve(currentPort);
      });
    });
  };

  try {
    // Then try to listen
    await tryListen(port);
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

// Start the server
startServer();

module.exports = app;