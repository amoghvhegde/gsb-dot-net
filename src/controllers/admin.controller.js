/**
 * Admin controller for Temple Management System
 */
const UserModel = require('../models/user.model');
const PageModel = require('../models/page.model');
const BookingModel = require('../models/booking.model');
const DonationModel = require('../models/donation.model');
const bcrypt = require('bcryptjs');

class AdminController {
  /**
   * Display admin dashboard
   */
  index(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    // Get counts and summary data
    const userCount = UserModel.getAllUsers().length;
    const totalDonations = DonationModel.getTotalDonationsAmount();
    const pendingBookings = BookingModel.getAllBookings('pending').length;
    
    res.render('pages/admin/index', {
      title: 'Admin Dashboard - Temple Management System',
      userCount,
      totalDonations,
      pendingBookings
    });
  }
  
  /**
   * Display users list
   */
  users(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const users = UserModel.getAllUsers();
    
    res.render('pages/admin/users/index', {
      title: 'Manage Users - Admin Dashboard',
      users
    });
  }
  
  /**
   * Display single user
   */
  viewUser(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const userId = req.params.id;
    const user = UserModel.findById(userId);
    
    if (!user) {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The user you are looking for does not exist.'
      });
    }
    
    res.render('pages/admin/users/view', {
      title: `User: ${user.name} - Admin Dashboard`,
      user
    });
  }
  
  /**
   * Display user edit form
   */
  editUser(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const userId = req.params.id;
    const user = UserModel.findById(userId);
    
    if (!user) {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The user you are looking for does not exist.'
      });
    }
    
    res.render('pages/admin/users/edit', {
      title: `Edit User: ${user.name} - Admin Dashboard`,
      user,
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Update a user
   */
  updateUser(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const userId = req.params.id;
    const { name, email, role } = req.body;
    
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
      if (existingUser && existingUser.id != userId) {
        errors.email = 'Email is already registered';
      }
    }
    
    if (!role) {
      errors.role = 'Role is required';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { name, email, role };
      return res.redirect(`/admin/users/${userId}/edit`);
    }
    
    // Update user
    const result = UserModel.updateUser(userId, { name, email, role });
    
    if (result) {
      req.session.success_msg = 'User has been updated successfully!';
    } else {
      req.session.error_msg = 'Failed to update user. Please try again.';
    }
    
    res.redirect('/admin/users');
  }
  
  /**
   * Display create user form
   */
  createUser(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    res.render('pages/admin/users/create', {
      title: 'Create User - Admin Dashboard',
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Store a new user
   */
  storeUser(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const { name, email, password, role } = req.body;
    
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
    
    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }
    
    if (!role) {
      errors.role = 'Role is required';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { name, email, role };
      return res.redirect('/admin/users/create');
    }
    
    // Create user
    const userData = {
      name,
      email,
      password,
      role
    };
    
    const userId = UserModel.createUser(userData);
    
    if (userId) {
      req.session.success_msg = 'User has been created successfully!';
      res.redirect('/admin/users');
    } else {
      req.session.form_errors = { general: 'Failed to create user. Please try again.' };
      req.session.form_data = { name, email, role };
      res.redirect('/admin/users/create');
    }
  }
  
  /**
   * Delete a user
   */
  deleteUser(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const userId = req.params.id;
    
    // Prevent deleting self
    if (userId == req.session.user.id) {
      req.session.error_msg = 'You cannot delete your own account.';
      return res.redirect('/admin/users');
    }
    
    // Delete user
    const result = UserModel.deleteUser(userId);
    
    if (result) {
      req.session.success_msg = 'User has been deleted successfully!';
    } else {
      req.session.error_msg = 'Failed to delete user. Please try again.';
    }
    
    res.redirect('/admin/users');
  }
  
  /**
   * Display pages list
   */
  pages(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const pages = PageModel.getAllPages();
    
    res.render('pages/admin/pages/index', {
      title: 'Manage Pages - Admin Dashboard',
      pages
    });
  }
  
  /**
   * Display page creation form
   */
  createPage(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    res.render('pages/admin/pages/create', {
      title: 'Create Page - Admin Dashboard',
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Store a new page
   */
  storePage(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const { title, slug, content, status } = req.body;
    
    // Validate input
    const errors = {};
    
    if (!title) {
      errors.title = 'Title is required';
    }
    
    if (!slug) {
      errors.slug = 'Slug is required';
    } else if (!/^[a-z0-9-]+$/.test(slug)) {
      errors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { title, slug, content, status };
      return res.redirect('/admin/pages/create');
    }
    
    // Create page
    const pageData = {
      title,
      slug,
      content,
      status: status || 'draft'
    };
    
    const pageId = PageModel.createPage(pageData);
    
    if (pageId) {
      req.session.success_msg = 'Page has been created successfully!';
      res.redirect('/admin/pages');
    } else {
      req.session.form_errors = { 
        general: 'Failed to create page. Please try again.',
        slug: 'Slug may already be in use.'
      };
      req.session.form_data = { title, slug, content, status };
      res.redirect('/admin/pages/create');
    }
  }
  
  /**
   * Display page edit form
   */
  editPage(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const pageId = req.params.id;
    const page = PageModel.findById(pageId);
    
    if (!page) {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The page you are looking for does not exist.'
      });
    }
    
    res.render('pages/admin/pages/edit', {
      title: `Edit Page: ${page.title} - Admin Dashboard`,
      page,
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Update a page
   */
  updatePage(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const pageId = req.params.id;
    const { title, slug, content, status } = req.body;
    
    // Validate input
    const errors = {};
    
    if (!title) {
      errors.title = 'Title is required';
    }
    
    if (!slug) {
      errors.slug = 'Slug is required';
    } else if (!/^[a-z0-9-]+$/.test(slug)) {
      errors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { title, slug, content, status };
      return res.redirect(`/admin/pages/${pageId}/edit`);
    }
    
    // Update page
    const pageData = {
      title,
      slug,
      content,
      status: status || 'draft'
    };
    
    const result = PageModel.updatePage(pageId, pageData);
    
    if (result) {
      req.session.success_msg = 'Page has been updated successfully!';
      res.redirect('/admin/pages');
    } else {
      req.session.form_errors = { 
        general: 'Failed to update page. Please try again.',
        slug: 'Slug may already be in use.'
      };
      req.session.form_data = { title, slug, content, status };
      res.redirect(`/admin/pages/${pageId}/edit`);
    }
  }
  
  /**
   * Delete a page
   */
  deletePage(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const pageId = req.params.id;
    
    // Delete page
    const result = PageModel.deletePage(pageId);
    
    if (result) {
      req.session.success_msg = 'Page has been deleted successfully!';
    } else {
      req.session.error_msg = 'Failed to delete page. Please try again.';
    }
    
    res.redirect('/admin/pages');
  }
  
  /**
   * Display all bookings
   */
  bookings(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const bookings = BookingModel.getAllBookings();
    
    res.render('pages/admin/bookings/index', {
      title: 'Manage Bookings - Admin Dashboard',
      bookings
    });
  }
  
  /**
   * Display single booking
   */
  viewBooking(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const bookingId = req.params.id;
    const booking = BookingModel.findById(bookingId);
    
    if (!booking) {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The booking you are looking for does not exist.'
      });
    }
    
    res.render('pages/admin/bookings/view', {
      title: `Booking #${booking.id} - Admin Dashboard`,
      booking
    });
  }
  
  /**
   * Approve a booking
   */
  approveBooking(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const bookingId = req.params.id;
    const result = BookingModel.updateBookingStatus(bookingId, 'confirmed');
    
    if (result) {
      req.session.success_msg = 'Booking has been confirmed successfully!';
    } else {
      req.session.error_msg = 'Failed to confirm booking. Please try again.';
    }
    
    res.redirect('/admin/bookings');
  }
  
  /**
   * Reject a booking
   */
  rejectBooking(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const bookingId = req.params.id;
    const result = BookingModel.updateBookingStatus(bookingId, 'cancelled');
    
    if (result) {
      req.session.success_msg = 'Booking has been cancelled successfully!';
    } else {
      req.session.error_msg = 'Failed to cancel booking. Please try again.';
    }
    
    res.redirect('/admin/bookings');
  }
  
  /**
   * Display all donations
   */
  donations(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const donations = DonationModel.getAllDonations();
    
    res.render('pages/admin/donations/index', {
      title: 'Manage Donations - Admin Dashboard',
      donations
    });
  }
}

module.exports = new AdminController();