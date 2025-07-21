/**
 * Admin routes for Temple Management System
 */
const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/admin.controller');
const EventController = require('../controllers/event.controller');
const PoojaController = require('../controllers/pooja.controller');
const BlogController = require('../controllers/blog.controller');
const { checkAuth, checkAdmin } = require('../middleware/auth.middleware');

// Admin dashboard
router.get('/', checkAuth, checkAdmin, AdminController.index);

// Users management
router.get('/users', checkAuth, checkAdmin, AdminController.users);
router.get('/users/create', checkAuth, checkAdmin, AdminController.createUser);
router.post('/users/create', checkAuth, checkAdmin, AdminController.storeUser);
router.get('/users/:id', checkAuth, checkAdmin, AdminController.viewUser);
router.get('/users/:id/edit', checkAuth, checkAdmin, AdminController.editUser);
router.post('/users/:id/edit', checkAuth, checkAdmin, AdminController.updateUser);
router.get('/users/:id/delete', checkAuth, checkAdmin, AdminController.deleteUser);

// Pages management
router.get('/pages', checkAuth, checkAdmin, AdminController.pages);
router.get('/pages/create', checkAuth, checkAdmin, AdminController.createPage);
router.post('/pages/create', checkAuth, checkAdmin, AdminController.storePage);
router.get('/pages/:id/edit', checkAuth, checkAdmin, AdminController.editPage);
router.post('/pages/:id/edit', checkAuth, checkAdmin, AdminController.updatePage);
router.get('/pages/:id/delete', checkAuth, checkAdmin, AdminController.deletePage);

// Events management
router.get('/events', checkAuth, checkAdmin, EventController.adminIndex);
router.get('/events/create', checkAuth, checkAdmin, EventController.create);
router.post('/events/create', checkAuth, checkAdmin, EventController.store);
router.get('/events/:id/edit', checkAuth, checkAdmin, EventController.edit);
router.post('/events/:id/edit', checkAuth, checkAdmin, EventController.update);
router.get('/events/:id/delete', checkAuth, checkAdmin, EventController.delete);

// Poojas management
router.get('/poojas', checkAuth, checkAdmin, PoojaController.adminIndex);
router.get('/poojas/create', checkAuth, checkAdmin, PoojaController.create);
router.post('/poojas/create', checkAuth, checkAdmin, PoojaController.store);
router.get('/poojas/:id/edit', checkAuth, checkAdmin, PoojaController.edit);
router.post('/poojas/:id/edit', checkAuth, checkAdmin, PoojaController.update);
router.get('/poojas/:id/toggle', checkAuth, checkAdmin, PoojaController.toggleStatus);
router.get('/poojas/:id/delete', checkAuth, checkAdmin, PoojaController.delete);

// Blogs management
router.get('/blogs', checkAuth, checkAdmin, BlogController.adminIndex);
router.get('/blogs/:id', checkAuth, checkAdmin, BlogController.adminView);
router.get('/blogs/:id/approve', checkAuth, checkAdmin, BlogController.approve);
router.get('/blogs/:id/reject', checkAuth, checkAdmin, BlogController.reject);

// Bookings management
router.get('/bookings', checkAuth, checkAdmin, AdminController.bookings);
router.get('/bookings/:id', checkAuth, checkAdmin, AdminController.viewBooking);
router.get('/bookings/:id/approve', checkAuth, checkAdmin, AdminController.approveBooking);
router.get('/bookings/:id/reject', checkAuth, checkAdmin, AdminController.rejectBooking);

// Donations management
router.get('/donations', checkAuth, checkAdmin, AdminController.donations);

module.exports = router;