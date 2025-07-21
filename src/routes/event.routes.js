/**
 * Event routes for Temple Management System
 */
const express = require('express');
const router = express.Router();
const EventController = require('../controllers/event.controller');
const { checkAuth } = require('../middleware/auth.middleware');

// Public event routes
router.get('/', EventController.index);
router.get('/:id', EventController.show);

// Booking routes
router.get('/:id/book', checkAuth, EventController.book);
router.post('/:id/book', checkAuth, EventController.submitBooking);

module.exports = router;