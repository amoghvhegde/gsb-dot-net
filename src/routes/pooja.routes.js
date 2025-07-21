/**
 * Pooja routes for Temple Management System
 */
const express = require('express');
const router = express.Router();
const PoojaController = require('../controllers/pooja.controller');
const { checkAuth } = require('../middleware/auth.middleware');

// Public pooja routes
router.get('/', PoojaController.index);
router.get('/:id', PoojaController.show);

// Booking routes
router.get('/:id/book', checkAuth, PoojaController.book);
router.post('/:id/book', checkAuth, PoojaController.submitBooking);

module.exports = router;