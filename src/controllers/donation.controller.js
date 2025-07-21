/**
 * Donation controller for Temple Management System
 */
const DonationModel = require('../models/donation.model');

class DonationController {
  /**
   * Display donation page
   */
  index(req, res) {
    const totalDonations = DonationModel.getTotalDonationsAmount();
    const topDonors = DonationModel.getTopDonors(10);
    
    res.render('pages/donations/index', {
      title: 'Donations - Temple Management System',
      totalDonations,
      topDonors
    });
  }
  
  /**
   * Display donation form
   */
  donate(req, res) {
    // Check if user is logged in
    if (!req.session.user) {
      req.session.redirectUrl = '/donate/now';
      req.session.error_msg = 'Please log in to make a donation';
      return res.redirect('/auth/login');
    }
    
    res.render('pages/donations/donate', {
      title: 'Make a Donation - Temple Management System',
      errors: req.session.form_errors || {},
      formData: req.session.form_data || {}
    });
    
    // Clear form data and errors
    req.session.form_errors = null;
    req.session.form_data = null;
  }
  
  /**
   * Process donation
   */
  process(req, res) {
    // Check if user is logged in
    if (!req.session.user) {
      return res.redirect('/auth/login');
    }
    
    const { amount, purpose, payment_method } = req.body;
    const userId = req.session.user.id;
    
    // Validate input
    const errors = {};
    
    if (!amount) {
      errors.amount = 'Amount is required';
    } else if (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      errors.amount = 'Amount must be a positive number';
    }
    
    if (!payment_method) {
      errors.payment_method = 'Payment method is required';
    }
    
    if (Object.keys(errors).length > 0) {
      req.session.form_errors = errors;
      req.session.form_data = { amount, purpose, payment_method };
      return res.redirect('/donate/now');
    }
    
    // Generate a random transaction ID
    // In a real application, this would come from a payment gateway
    const transaction_id = `TXN${Date.now()}${Math.floor(Math.random() * 10000)}`;
    
    // Create donation
    const donationData = {
      user_id: userId,
      amount: parseFloat(amount),
      purpose,
      payment_method,
      transaction_id,
      status: 'completed' // In a real application, this might be 'pending' until payment confirmation
    };
    
    const donationId = DonationModel.createDonation(donationData);
    
    if (donationId) {
      req.session.success_msg = 'Your donation has been processed successfully! Thank you for your generosity.';
      res.redirect(`/donate/thankyou/${donationId}`);
    } else {
      req.session.form_errors = { general: 'Failed to process donation. Please try again.' };
      req.session.form_data = { amount, purpose, payment_method };
      res.redirect('/donate/now');
    }
  }
  
  /**
   * Display thank you page after donation
   */
  thankyou(req, res) {
    const donationId = req.params.id;
    const donation = DonationModel.findById(donationId);
    
    if (!donation || donation.user_id !== req.session.user.id) {
      return res.status(404).render('pages/error', {
        title: '404 Not Found',
        message: 'The donation you are looking for does not exist.'
      });
    }
    
    res.render('pages/donations/thankyou', {
      title: 'Thank You - Temple Management System',
      donation
    });
  }
  
  /**
   * Display donors list
   */
  donors(req, res) {
    const topDonors = DonationModel.getTopDonors(50);
    
    res.render('pages/donations/donors', {
      title: 'Our Donors - Temple Management System',
      topDonors
    });
  }
}

module.exports = new DonationController();