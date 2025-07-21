/**
 * Blog routes for Temple Management System
 */
const express = require('express');
const router = express.Router();
const BlogController = require('../controllers/blog.controller');
const { checkAuth } = require('../middleware/auth.middleware');

// Public blog routes
router.get('/', BlogController.index);
router.get('/:id', BlogController.show);

module.exports = router;