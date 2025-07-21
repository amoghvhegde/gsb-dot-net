/**
 * Pooja controller for Temple Management System
 */
const PoojaModel = require('../models/pooja.model');
const BookingModel = require('../models/booking.model');
const path = require('path');
const fs = require('fs');

class PoojaController {
  /**
   * Display poojas list
   */
  index(req, res) {
    const poojas = PoojaModel.getAllPoojas('active');
    
    res.render('pages/poojas/index', {
      title: 'Poojas - Temple Management System',
      poojas
    });
  }
  
  /**
   * Display single pooja
   */
  show(req, res) {
    const poojaId = req.params.id;
    const pooja = PoojaModel.findById(poojaId);
    
    if (!pooja || pooja.status !== 'active') {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The pooja you are looking for does not exist or is not available.'
      });
    }
    
    res.render('pages/poojas/show', {
      title: `${pooja.name} - Temple Management System`,
      pooja
    });
  }
  
  /**
   * Display booking form for a pooja
   */
  book(req, res) {
    // Check if user is logged in
    if (!req.session.user) {
      req.session.redirectUrl = `/poojas/${req.params.id}/book`;
      req.session.error_msg = 'Please log in to book a pooja';
      return res.redirect('/auth/login');
    }
    
    const poojaId = req.params.id;
    const pooja = PoojaModel.findById(poojaId);
    
    if (!pooja || pooja.status !== 'active') {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The pooja you are looking for does not exist or is not available.'
      });
    }
    
    res.render('pages/poojas/book', {
      title: `Book ${pooja.name} - Temple Management System`,
      pooja,
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Submit booking for a pooja
   */
  submitBooking(req, res) {
    // Check if user is logged in
    if (!req.session.user) {
      return res.redirect('/auth/login');
    }
    
    const poojaId = req.params.id;
    const { date, time, notes } = req.body;
    const userId = req.session.user.id;
    
    const pooja = PoojaModel.findById(poojaId);
    
    if (!pooja || pooja.status !== 'active') {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The pooja you are looking for does not exist or is not available.'
      });
    }
    
    // Validate input
    const errors = {};
    
    if (!date) {
      errors.date = 'Date is required';
    }
    
    if (!time) {
      errors.time = 'Time is required';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { date, time, notes };
      return res.redirect(`/poojas/${poojaId}/book`);
    }
    
    // Create booking
    const bookingData = {
      user_id: userId,
      pooja_id: poojaId,
      date,
      time,
      notes,
      status: 'pending'
    };
    
    const bookingId = BookingModel.createBooking(bookingData);
    
    if (bookingId) {
      req.session.success_msg = 'Your pooja booking has been submitted successfully! We will confirm your booking shortly.';
      res.redirect('/dashboard/bookings');
    } else {
      req.session.form_errors = { general: 'Failed to submit booking. Please try again.' };
      req.session.form_data = { date, time, notes };
      res.redirect(`/poojas/${poojaId}/book`);
    }
  }
  
  /**
   * Display admin poojas list
   */
  adminIndex(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const poojas = PoojaModel.getAllPoojas();
    
    res.render('pages/admin/poojas/index', {
      title: 'Manage Poojas - Admin Dashboard',
      poojas
    });
  }
  
  /**
   * Display pooja creation form
   */
  create(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    res.render('pages/admin/poojas/create', {
      title: 'Create Pooja - Admin Dashboard',
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Store a new pooja
   */
  store(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const { name, description, duration, price, status } = req.body;
    
    // Validate input
    const errors = {};
    
    if (!name) {
      errors.name = 'Name is required';
    }
    
    if (!price) {
      errors.price = 'Price is required';
    } else if (isNaN(parseFloat(price))) {
      errors.price = 'Price must be a number';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { name, description, duration, price, status };
      return res.redirect('/admin/poojas/create');
    }
    
    // Handle image upload
    let image = null;
    if (req.file) {
      image = `/uploads/poojas/${req.file.filename}`;
    }
    
    // Create pooja
    const poojaData = {
      name,
      description,
      duration,
      price: parseFloat(price),
      image,
      status: status || 'active'
    };
    
    const poojaId = PoojaModel.createPooja(poojaData);
    
    if (poojaId) {
      req.session.success_msg = 'Pooja has been created successfully!';
      res.redirect('/admin/poojas');
    } else {
      req.session.form_errors = { general: 'Failed to create pooja. Please try again.' };
      req.session.form_data = { name, description, duration, price, status };
      res.redirect('/admin/poojas/create');
    }
  }
  
  /**
   * Display pooja edit form
   */
  edit(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const poojaId = req.params.id;
    const pooja = PoojaModel.findById(poojaId);
    
    if (!pooja) {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The pooja you are looking for does not exist.'
      });
    }
    
    res.render('pages/admin/poojas/edit', {
      title: `Edit ${pooja.name} - Admin Dashboard`,
      pooja,
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Update a pooja
   */
  update(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const poojaId = req.params.id;
    const { name, description, duration, price, status } = req.body;
    
    // Validate input
    const errors = {};
    
    if (!name) {
      errors.name = 'Name is required';
    }
    
    if (!price) {
      errors.price = 'Price is required';
    } else if (isNaN(parseFloat(price))) {
      errors.price = 'Price must be a number';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { name, description, duration, price, status };
      return res.redirect(`/admin/poojas/${poojaId}/edit`);
    }
    
    // Handle image upload
    let image = null;
    if (req.file) {
      image = `/uploads/poojas/${req.file.filename}`;
      
      // Delete old image if exists
      const pooja = PoojaModel.findById(poojaId);
      if (pooja && pooja.image) {
        const oldImagePath = path.join(__dirname, '../../public', pooja.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
    }
    
    // Update pooja
    const poojaData = {
      name,
      description,
      duration,
      price: parseFloat(price),
      status: status || 'active'
    };
    
    // Only add image if a new one was uploaded
    if (image) {
      poojaData.image = image;
    }
    
    const result = PoojaModel.updatePooja(poojaId, poojaData);
    
    if (result) {
      req.session.success_msg = 'Pooja has been updated successfully!';
      res.redirect('/admin/poojas');
    } else {
      req.session.form_errors = { general: 'Failed to update pooja. Please try again.' };
      req.session.form_data = { name, description, duration, price, status };
      res.redirect(`/admin/poojas/${poojaId}/edit`);
    }
  }
  
  /**
   * Toggle pooja status
   */
  toggleStatus(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const poojaId = req.params.id;
    const result = PoojaModel.toggleStatus(poojaId);
    
    if (result) {
      req.session.success_msg = 'Pooja status has been updated successfully!';
    } else {
      req.session.error_msg = 'Failed to update pooja status. Please try again.';
    }
    
    res.redirect('/admin/poojas');
  }
  
  /**
   * Delete a pooja
   */
  delete(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const poojaId = req.params.id;
    
    // Get pooja to delete image if exists
    const pooja = PoojaModel.findById(poojaId);
    if (pooja && pooja.image) {
      const imagePath = path.join(__dirname, '../../public', pooja.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    
    // Delete pooja
    const result = PoojaModel.deletePooja(poojaId);
    
    if (result) {
      req.session.success_msg = 'Pooja has been deleted successfully!';
    } else {
      req.session.error_msg = 'Failed to delete pooja. Please try again.';
    }
    
    res.redirect('/admin/poojas');
  }
}

module.exports = new PoojaController();