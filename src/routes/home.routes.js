/**
 * Home routes for Temple Management System
 */
const express = require('express');
const router = express.Router();
const HomeController = require('../controllers/home.controller');

// Home page
router.get('/', HomeController.index);

// About page
router.get('/about', HomeController.about);

// Contact page
router.get('/contact', HomeController.contact);
router.post('/contact', HomeController.submitContact);

// Dynamic page
router.get('/page/:slug', HomeController.page);

module.exports = router;