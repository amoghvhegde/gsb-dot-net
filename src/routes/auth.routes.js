/**
 * Authentication routes for Temple Management System
 */
const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/auth.controller');
const { checkNotAuth } = require('../middleware/auth.middleware');

// Login routes
router.get('/login', checkNotAuth, AuthController.login);
router.post('/login', checkNotAuth, AuthController.authenticate);

// Register routes
router.get('/register', checkNotAuth, AuthController.register);
router.post('/register', checkNotAuth, AuthController.store);

// Logout route
router.get('/logout', AuthController.logout);

// Forgot password routes
router.get('/forgot-password', checkNotAuth, AuthController.forgotPassword);
router.post('/forgot-password', checkNotAuth, AuthController.sendResetLink);

module.exports = router;