/**
 * Home controller for Temple Management System
 */
const PageModel = require('../models/page.model');
const EventModel = require('../models/event.model');
const PoojaModel = require('../models/pooja.model');
const DonationModel = require('../models/donation.model');

class HomeController {
  /**
   * Display home page
   */
  index(req, res) {
    // Get homepage content
    const homePage = PageModel.findBySlug('home');
    
    // Get upcoming events
    const upcomingEvents = EventModel.getUpcomingEvents(3);
    
    // Get active poojas
    const poojas = PoojaModel.getAllPoojas('active').slice(0, 3);
    
    // Get top donors
    const topDonors = DonationModel.getTopDonors(5);
    
    res.render('pages/home', {
      title: 'Temple Management System',
      homePage,
      upcomingEvents,
      poojas,
      topDonors
    });
  }
  
  /**
   * Display about page
   */
  about(req, res) {
    const aboutPage = PageModel.findBySlug('about-us');
    
    res.render('pages/about', {
      title: 'About Us - Temple Management System',
      aboutPage
    });
  }
  
  /**
   * Display contact page
   */
  contact(req, res) {
    const contactPage = PageModel.findBySlug('contact');
    
    res.render('pages/contact', {
      title: 'Contact Us - Temple Management System',
      contactPage,
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Submit contact form
   * Note: In a production environment, this would send an email or store in database
   * For this demo, it simply redirects back with a success message
   */
  submitContact(req, res) {
    const { name, email, subject, message } = req.body;
    
    // Validate input
    const errors = {};
    
    if (!name) {
      errors.name = 'Name is required';
    }
    
    if (!email || !email.includes('@')) {
      errors.email = 'Valid email is required';
    }
    
    if (!subject) {
      errors.subject = 'Subject is required';
    }
    
    if (!message) {
      errors.message = 'Message is required';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { name, email, subject, message };
      return res.redirect('/contact');
    }
    
    // Success
    req.session.success_msg = 'Your message has been sent. We will get back to you soon.';
    res.redirect('/contact');
  }
  
  /**
   * Display dynamic page by slug
   */
  page(req, res) {
    const slug = req.params.slug;
    const page = PageModel.findBySlug(slug);
    
    if (!page) {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The page you are looking for does not exist.'
      });
    }
    
    res.render('pages/dynamic', {
      title: `${page.title} - Temple Management System`,
      page
    });
  }
  
  /**
   * Display 404 page
   */
  notFound(req, res) {
    res.status(404).render('pages/error', {
      title: '404 Not Found',
      message: 'The page you are looking for does not exist.'
    });
  }
}

module.exports = new HomeController();