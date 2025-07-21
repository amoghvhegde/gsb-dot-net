/**
 * Authentication controller for Temple Management System
 */
const bcrypt = require('bcryptjs');
const UserModel = require('../models/user.model');

class AuthController {
  /**
   * Display login page
   */
  login(req, res) {
    // If user is already logged in, redirect to dashboard
    if (req.session.user) {
      return res.redirect('/dashboard');
    }
    
    res.render('pages/auth/login', {
      title: 'Login - Temple Management System',
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Authenticate user
   */
  authenticate(req, res) {
    const { email, password, remember } = req.body;
    
    // Validate input
    const errors = {};
    
    if (!email || !email.includes('@')) {
      errors.email = 'Valid email is required';
    }
    
    if (!password) {
      errors.password = 'Password is required';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { email };
      return res.redirect('/auth/login');
    }
    
    // Validate login
    const user = UserModel.validateLogin(email, password);
    
    if (user) {
      // Set user in session
      req.session.user = user;
      
      // Set remember me cookie
      if (remember) {
        req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
      }
      
      // Redirect to previous page or dashboard
      const redirectUrl = req.session.redirectUrl || '/dashboard';
      delete req.session.redirectUrl;
      
      req.session.success_msg = `Welcome back, ${user.name}!`;
      res.redirect(redirectUrl);
    } else {
      req.session.form_errors = { login: 'Invalid email or password' };
      req.session.form_data = { email };
      res.redirect('/auth/login');
    }
  }
  
  /**
   * Display register page
   */
  register(req, res) {
    // If user is already logged in, redirect to dashboard
    if (req.session.user) {
      return res.redirect('/dashboard');
    }
    
    res.render('pages/auth/register', {
      title: 'Register - Temple Management System',
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Create a new user
   */
  store(req, res) {
    const { name, email, phone, password, password_confirm } = req.body;
    
    // Validate input
    const errors = {};
    
    if (!name) {
      errors.name = 'Name is required';
    }
    
    if (!email || !email.includes('@')) {
      errors.email = 'Valid email is required';
    } else {
      // Check if email already exists
      const existingUser = UserModel.findByEmail(email);
      if (existingUser) {
        errors.email = 'Email is already registered';
      }
    }
    
    if (!phone) {
      errors.phone = 'Phone number is required';
    }
    
    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }
    
    if (password !== password_confirm) {
      errors.password_confirm = 'Passwords do not match';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { name, email, phone };
      return res.redirect('/auth/register');
    }
    
    // Create user
    const userData = {
      name,
      email,
      password,
      role: 'guest' // Default role
    };
    
    const userId = UserModel.createUser(userData);
    
    if (userId) {
      // Log in the user
      const user = UserModel.findById(userId);
      req.session.user = user;
      
      req.session.success_msg = 'Your account has been created successfully!';
      res.redirect('/dashboard');
    } else {
      req.session.form_errors = { general: 'Failed to create account. Please try again.' };
      req.session.form_data = { name, email, phone };
      res.redirect('/auth/register');
    }
  }
  
  /**
   * Log out user
   */
  logout(req, res) {
    req.session.destroy(() => {
      res.redirect('/');
    });
  }
  
  /**
   * Display forgot password page
   */
  forgotPassword(req, res) {
    res.render('pages/auth/forgot-password', {
      title: 'Forgot Password - Temple Management System',
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Send password reset link
   * Note: In a production environment, this would send an email with a reset link
   * For this demo, it simply redirects back with a success message
   */
  sendResetLink(req, res) {
    const { email } = req.body;
    
    if (!email || !email.includes('@')) {
      req.session.form_errors = { email: 'Valid email is required' };
      req.session.form_data = { email };
      return res.redirect('/auth/forgot-password');
    }
    
    // Check if user exists
    const user = UserModel.findByEmail(email);
    
    // Always show success to prevent email enumeration
    req.session.success_msg = 'If your email is registered, you will receive a password reset link shortly.';
    res.redirect('/auth/forgot-password');
  }
}

module.exports = new AuthController();