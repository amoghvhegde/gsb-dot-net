/**
 * Dashboard routes for Temple Management System
 */
const express = require('express');
const router = express.Router();
const DashboardController = require('../controllers/dashboard.controller');
const { checkAuth } = require('../middleware/auth.middleware');

// Dashboard home
router.get('/', checkAuth, DashboardController.index);

// User profile
router.get('/profile', checkAuth, DashboardController.profile);
router.post('/profile', checkAuth, DashboardController.updateProfile);

// Change password
router.get('/change-password', checkAuth, DashboardController.changePassword);
router.post('/change-password', checkAuth, DashboardController.updatePassword);

// User bookings
router.get('/bookings', checkAuth, DashboardController.bookings);

// User donations
router.get('/donations', checkAuth, DashboardController.donations);

module.exports = router;