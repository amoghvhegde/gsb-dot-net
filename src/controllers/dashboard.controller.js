/**
 * Dashboard controller for Temple Management System
 */
const UserModel = require('../models/user.model');
const BookingModel = require('../models/booking.model');
const DonationModel = require('../models/donation.model');
const bcrypt = require('bcryptjs');

class DashboardController {
  /**
   * Display dashboard page
   */
  index(req, res) {
    // Get user bookings
    const bookings = BookingModel.getBookingsByUserId(req.session.user.id);
    
    // Get user donations
    const donations = DonationModel.getDonationsByUserId(req.session.user.id);
    
    res.render('pages/dashboard/index', {
      title: 'Dashboard - Temple Management System',
      bookings,
      donations
    });
  }
  
  /**
   * Display user profile page
   */
  profile(req, res) {
    res.render('pages/dashboard/profile', {
      title: 'Profile - Temple Management System',
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {},
      user: req.session.user
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Update user profile
   */
  updateProfile(req, res) {
    const { name, email } = req.body;
    const userId = req.session.user.id;
    
    // Validate input
    const errors = {};
    
    if (!name) {
      errors.name = 'Name is required';
    }
    
    if (!email || !email.includes('@')) {
      errors.email = 'Valid email is required';
    } else {
      // Check if email already exists (excluding current user)
      const existingUser = UserModel.findByEmail(email);
      if (existingUser && existingUser.id !== userId) {
        errors.email = 'Email is already registered';
      }
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { name, email };
      return res.redirect('/dashboard/profile');
    }
    
    // Update user
    const result = UserModel.updateUser(userId, { 
      name, 
      email,
      role: req.session.user.role // Maintain existing role
    });
    
    if (result) {
      // Update session user data
      const updatedUser = UserModel.findById(userId);
      req.session.user = updatedUser;
      
      req.session.success_msg = 'Your profile has been updated successfully!';
    } else {
      req.session.error_msg = 'Failed to update profile. Please try again.';
    }
    
    res.redirect('/dashboard/profile');
  }
  
  /**
   * Display change password page
   */
  changePassword(req, res) {
    res.render('pages/dashboard/change-password', {
      title: 'Change Password - Temple Management System',
      errors: req.session.form_errors || {}
    });
    
    // Clear form errors
    req.session.form_errors = null;
  }
  
  /**
   * Update user password
   */
  updatePassword(req, res) {
    const { current_password, new_password, confirm_password } = req.body;
    const userId = req.session.user.id;
    
    // Validate input
    const errors = {};
    
    // Get user with password
    const user = UserModel.findByEmail(req.session.user.email);
    
    // Verify current password
    if (!current_password || !bcrypt.compareSync(current_password, user.password)) {
      errors.current_password = 'Current password is incorrect';
    }
    
    if (!new_password) {
      errors.new_password = 'New password is required';
    } else if (new_password.length < 8) {
      errors.new_password = 'Password must be at least 8 characters';
    }
    
    if (new_password !== confirm_password) {
      errors.confirm_password = 'Passwords do not match';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      return res.redirect('/dashboard/change-password');
    }
    
    // Update password
    const result = UserModel.updatePassword(userId, new_password);
    
    if (result) {
      req.session.success_msg = 'Your password has been updated successfully!';
    } else {
      req.session.error_msg = 'Failed to update password. Please try again.';
    }
    
    res.redirect('/dashboard/change-password');
  }
  
  /**
   * Display user bookings
   */
  bookings(req, res) {
    const bookings = BookingModel.getBookingsByUserId(req.session.user.id);
    
    res.render('pages/dashboard/bookings', {
      title: 'My Bookings - Temple Management System',
      bookings
    });
  }
  
  /**
   * Display user donations
   */
  donations(req, res) {
    const donations = DonationModel.getDonationsByUserId(req.session.user.id);
    
    res.render('pages/dashboard/donations', {
      title: 'My Donations - Temple Management System',
      donations
    });
  }
}

module.exports = new DashboardController();