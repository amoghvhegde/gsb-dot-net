/**
 * Authentication middleware for Temple Management System
 */
 
// Check if user is authenticated
const checkAuth = (req, res, next) => {
  if (req.session.user) {
    return next();
  }
  
  // Store original URL to redirect after login
  req.session.redirectUrl = req.originalUrl;
  req.session.error_msg = 'Please log in to access this page';
  res.redirect('/auth/login');
};

// Check if user is an admin
const checkAdmin = (req, res, next) => {
  if (req.session.user && req.session.user.role === 'admin') {
    return next();
  }
  
  req.session.error_msg = 'Access denied. Admin privileges required';
  res.redirect('/');
};

// Check if user is already logged in (for login/register pages)
const checkNotAuth = (req, res, next) => {
  if (!req.session.user) {
    return next();
  }
  
  res.redirect('/dashboard');
};

module.exports = {
  checkAuth,
  checkAdmin,
  checkNotAuth
};