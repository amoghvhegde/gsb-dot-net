/**
 * Application middleware for Temple Management System
 */
const setLocals = (req, res, next) => {
  // Set default title
  res.locals.title = 'Temple Management System';
  
  // Set user if logged in
  res.locals.user = req.session.user || null;
  
  // Set flash messages
  res.locals.success_msg = req.session.success_msg || null;
  res.locals.error_msg = req.session.error_msg || null;
  
  // Clear flash messages
  req.session.success_msg = null;
  req.session.error_msg = null;
  
  next();
};

module.exports = {
  setLocals
};