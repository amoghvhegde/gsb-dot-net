/**
 * Donation model for Temple Management System
 */
const db = require('../config/db.config');

class DonationModel {
  /**
   * Find donation by ID
   * @param {number} id - Donation ID
   * @returns {Object|null} - Donation object or null if not found
   */
  findById(id) {
    try {
      const stmt = db.prepare(`
        SELECT d.*, u.name as user_name, u.email as user_email 
        FROM donations d
        LEFT JOIN users u ON d.user_id = u.id
        WHERE d.id = ?
      `);
      return stmt.get(id) || null;
    } catch (error) {
      console.error('Error finding donation by ID:', error.message);
      return null;
    }
  }

  /**
   * Get all donations
   * @param {string} status - Filter by status (optional)
   * @returns {Array} - List of donations
   */
  getAllDonations(status = null) {
    try {
      let query = `
        SELECT d.*, u.name as user_name 
        FROM donations d
        LEFT JOIN users u ON d.user_id = u.id
      `;
      
      if (status) {
        query += ' WHERE d.status = ?';
        const stmt = db.prepare(query + ' ORDER BY d.donation_date DESC');
        return stmt.all(status) || [];
      } else {
        const stmt = db.prepare(query + ' ORDER BY d.donation_date DESC');
        return stmt.all() || [];
      }
    } catch (error) {
      console.error('Error getting all donations:', error.message);
      return [];
    }
  }

  /**
   * Get donations by user ID
   * @param {number} userId - User ID
   * @returns {Array} - List of donations
   */
  getDonationsByUserId(userId) {
    try {
      const stmt = db.prepare(`
        SELECT * FROM donations
        WHERE user_id = ?
        ORDER BY donation_date DESC
      `);
      return stmt.all(userId) || [];
    } catch (error) {
      console.error('Error getting donations by user ID:', error.message);
      return [];
    }
  }

  /**
   * Get top donors
   * @param {number} limit - Number of donors to return
   * @returns {Array} - List of top donors
   */
  getTopDonors(limit = 10) {
    try {
      const stmt = db.prepare(`
        SELECT u.name, SUM(d.amount) as total_amount 
        FROM donations d
        JOIN users u ON d.user_id = u.id
        WHERE d.status = 'completed'
        GROUP BY d.user_id
        ORDER BY total_amount DESC
        LIMIT ?
      `);
      return stmt.all(limit) || [];
    } catch (error) {
      console.error('Error getting top donors:', error.message);
      return [];
    }
  }

  /**
   * Create a new donation
   * @param {Object} donationData - Donation data
   * @returns {number|null} - New donation ID or null if failed
   */
  createDonation(donationData) {
    try {
      const { user_id, amount, purpose, payment_method, transaction_id, status = 'pending' } = donationData;
      
      const stmt = db.prepare(
        'INSERT INTO donations (user_id, amount, purpose, payment_method, transaction_id, status, donation_date, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime("now"), datetime("now"))'
      );
      
      const result = stmt.run(user_id, amount, purpose, payment_method, transaction_id, status);
      return result.lastInsertRowid;
    } catch (error) {
      console.error('Error creating donation:', error.message);
      return null;
    }
  }

  /**
   * Update a donation status
   * @param {number} id - Donation ID
   * @param {string} status - New status
   * @returns {boolean} - Success or failure
   */
  updateDonationStatus(id, status) {
    try {
      const stmt = db.prepare('UPDATE donations SET status = ? WHERE id = ?');
      const result = stmt.run(status, id);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error updating donation status:', error.message);
      return false;
    }
  }

  /**
   * Get total donations amount
   * @param {string} status - Filter by status (optional)
   * @returns {number} - Total donations amount
   */
  getTotalDonationsAmount(status = 'completed') {
    try {
      let query = 'SELECT SUM(amount) as total FROM donations';
      
      if (status) {
        query += ' WHERE status = ?';
        const stmt = db.prepare(query);
        const result = stmt.get(status);
        return result.total || 0;
      } else {
        const stmt = db.prepare(query);
        const result = stmt.get();
        return result.total || 0;
      }
    } catch (error) {
      console.error('Error getting total donations amount:', error.message);
      return 0;
    }
  }
}

module.exports = new DonationModel();