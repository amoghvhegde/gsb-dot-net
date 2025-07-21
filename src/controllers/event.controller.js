/**
 * Event controller for Temple Management System
 */
const EventModel = require('../models/event.model');
const BookingModel = require('../models/booking.model');
const path = require('path');
const fs = require('fs');

class EventController {
  /**
   * Display events list
   */
  index(req, res) {
    const events = EventModel.getAllEvents('upcoming');
    
    res.render('pages/events/index', {
      title: 'Events - Temple Management System',
      events
    });
  }
  
  /**
   * Display single event
   */
  show(req, res) {
    const eventId = req.params.id;
    const event = EventModel.findById(eventId);
    
    if (!event) {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The event you are looking for does not exist.'
      });
    }
    
    res.render('pages/events/show', {
      title: `${event.title} - Temple Management System`,
      event
    });
  }
  
  /**
   * Display booking form for an event
   */
  book(req, res) {
    // Check if user is logged in
    if (!req.session.user) {
      req.session.redirectUrl = `/events/${req.params.id}/book`;
      req.session.error_msg = 'Please log in to book an event';
      return res.redirect('/auth/login');
    }
    
    const eventId = req.params.id;
    const event = EventModel.findById(eventId);
    
    if (!event) {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The event you are looking for does not exist.'
      });
    }
    
    res.render('pages/events/book', {
      title: `Book ${event.title} - Temple Management System`,
      event,
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Submit booking for an event
   */
  submitBooking(req, res) {
    // Check if user is logged in
    if (!req.session.user) {
      return res.redirect('/auth/login');
    }
    
    const eventId = req.params.id;
    const { notes } = req.body;
    const userId = req.session.user.id;
    
    const event = EventModel.findById(eventId);
    
    if (!event) {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The event you are looking for does not exist.'
      });
    }
    
    // Create booking
    const bookingData = {
      user_id: userId,
      event_id: eventId,
      notes,
      status: 'pending'
    };
    
    const bookingId = BookingModel.createBooking(bookingData);
    
    if (bookingId) {
      req.session.success_msg = 'Your booking has been submitted successfully! We will confirm your booking shortly.';
      res.redirect('/dashboard/bookings');
    } else {
      req.session.form_errors = { general: 'Failed to submit booking. Please try again.' };
      req.session.form_data = { notes };
      res.redirect(`/events/${eventId}/book`);
    }
  }
  
  /**
   * Display admin events list
   */
  adminIndex(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const events = EventModel.getAllEvents();
    
    res.render('pages/admin/events/index', {
      title: 'Manage Events - Admin Dashboard',
      events
    });
  }
  
  /**
   * Display event creation form
   */
  create(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    res.render('pages/admin/events/create', {
      title: 'Create Event - Admin Dashboard',
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Store a new event
   */
  store(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const { title, description, event_date, event_time, location, status } = req.body;
    
    // Validate input
    const errors = {};
    
    if (!title) {
      errors.title = 'Title is required';
    }
    
    if (!event_date) {
      errors.event_date = 'Event date is required';
    }
    
    if (!location) {
      errors.location = 'Location is required';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { title, description, event_date, event_time, location, status };
      return res.redirect('/admin/events/create');
    }
    
    // Handle image upload
    let image = null;
    if (req.file) {
      image = `/uploads/events/${req.file.filename}`;
    }
    
    // Create event
    const eventData = {
      title,
      description,
      event_date,
      event_time,
      location,
      image,
      status: status || 'upcoming'
    };
    
    const eventId = EventModel.createEvent(eventData);
    
    if (eventId) {
      req.session.success_msg = 'Event has been created successfully!';
      res.redirect('/admin/events');
    } else {
      req.session.form_errors = { general: 'Failed to create event. Please try again.' };
      req.session.form_data = { title, description, event_date, event_time, location, status };
      res.redirect('/admin/events/create');
    }
  }
  
  /**
   * Display event edit form
   */
  edit(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const eventId = req.params.id;
    const event = EventModel.findById(eventId);
    
    if (!event) {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The event you are looking for does not exist.'
      });
    }
    
    res.render('pages/admin/events/edit', {
      title: `Edit ${event.title} - Admin Dashboard`,
      event,
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Update an event
   */
  update(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const eventId = req.params.id;
    const { title, description, event_date, event_time, location, status } = req.body;
    
    // Validate input
    const errors = {};
    
    if (!title) {
      errors.title = 'Title is required';
    }
    
    if (!event_date) {
      errors.event_date = 'Event date is required';
    }
    
    if (!location) {
      errors.location = 'Location is required';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { title, description, event_date, event_time, location, status };
      return res.redirect(`/admin/events/${eventId}/edit`);
    }
    
    // Handle image upload
    let image = null;
    if (req.file) {
      image = `/uploads/events/${req.file.filename}`;
      
      // Delete old image if exists
      const event = EventModel.findById(eventId);
      if (event && event.image) {
        const oldImagePath = path.join(__dirname, '../../public', event.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
    }
    
    // Update event
    const eventData = {
      title,
      description,
      event_date,
      event_time,
      location,
      status: status || 'upcoming'
    };
    
    // Only add image if a new one was uploaded
    if (image) {
      eventData.image = image;
    }
    
    const result = EventModel.updateEvent(eventId, eventData);
    
    if (result) {
      req.session.success_msg = 'Event has been updated successfully!';
      res.redirect('/admin/events');
    } else {
      req.session.form_errors = { general: 'Failed to update event. Please try again.' };
      req.session.form_data = { title, description, event_date, event_time, location, status };
      res.redirect(`/admin/events/${eventId}/edit`);
    }
  }
  
  /**
   * Delete an event
   */
  delete(req, res) {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      req.session.error_msg = 'Access denied. Admin privileges required.';
      return res.redirect('/');
    }
    
    const eventId = req.params.id;
    
    // Get event to delete image if exists
    const event = EventModel.findById(eventId);
    if (event && event.image) {
      const imagePath = path.join(__dirname, '../../public', event.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    
    // Delete event
    const result = EventModel.deleteEvent(eventId);
    
    if (result) {
      req.session.success_msg = 'Event has been deleted successfully!';
    } else {
      req.session.error_msg = 'Failed to delete event. Please try again.';
    }
    
    res.redirect('/admin/events');
  }
}

module.exports = new EventController();