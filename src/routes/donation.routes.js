/**
 * Donation routes for Temple Management System
 */
const express = require('express');
const router = express.Router();
const DonationController = require('../controllers/donation.controller');
const { checkAuth } = require('../middleware/auth.middleware');

// Donation routes
router.get('/', DonationController.index);
router.get('/now', checkAuth, DonationController.donate);
router.post('/process', checkAuth, DonationController.process);
router.get('/thankyou/:id', checkAuth, DonationController.thankyou);
router.get('/donors', DonationController.donors);

module.exports = router;