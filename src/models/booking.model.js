/**
 * Booking model for Temple Management System
 */
const db = require('../config/db.config');

class BookingModel {
  /**
   * Find booking by ID
   * @param {number} id - Booking ID
   * @returns {Object|null} - Booking object or null if not found
   */
  findById(id) {
    try {
      const stmt = db.prepare(`
        SELECT b.*, e.title as event_title, u.name as user_name, u.email as user_email 
        FROM bookings b
        LEFT JOIN events e ON b.event_id = e.id
        LEFT JOIN users u ON b.user_id = u.id
        WHERE b.id = ?
      `);
      return stmt.get(id) || null;
    } catch (error) {
      console.error('Error finding booking by ID:', error.message);
      return null;
    }
  }

  /**
   * Get all bookings
   * @param {string} status - Filter by status (optional)
   * @returns {Array} - List of bookings
   */
  getAllBookings(status = null) {
    try {
      let query = `
        SELECT b.*, e.title as event_title, u.name as user_name 
        FROM bookings b
        LEFT JOIN events e ON b.event_id = e.id
        LEFT JOIN users u ON b.user_id = u.id
      `;
      
      if (status) {
        query += ' WHERE b.status = ?';
        const stmt = db.prepare(query + ' ORDER BY b.booking_date DESC');
        return stmt.all(status) || [];
      } else {
        const stmt = db.prepare(query + ' ORDER BY b.booking_date DESC');
        return stmt.all() || [];
      }
    } catch (error) {
      console.error('Error getting all bookings:', error.message);
      return [];
    }
  }

  /**
   * Get bookings by user ID
   * @param {number} userId - User ID
   * @returns {Array} - List of bookings
   */
  getBookingsByUserId(userId) {
    try {
      const stmt = db.prepare(`
        SELECT b.*, e.title as event_title, e.event_date, e.event_time, e.location 
        FROM bookings b
        LEFT JOIN events e ON b.event_id = e.id
        WHERE b.user_id = ?
        ORDER BY b.booking_date DESC
      `);
      return stmt.all(userId) || [];
    } catch (error) {
      console.error('Error getting bookings by user ID:', error.message);
      return [];
    }
  }

  /**
   * Create a new booking
   * @param {Object} bookingData - Booking data
   * @returns {number|null} - New booking ID or null if failed
   */
  createBooking(bookingData) {
    try {
      const { user_id, event_id, notes, status = 'pending' } = bookingData;
      
      const stmt = db.prepare(
        'INSERT INTO bookings (user_id, event_id, notes, status, booking_date, created_at) VALUES (?, ?, ?, ?, datetime("now"), datetime("now"))'
      );
      
      const result = stmt.run(user_id, event_id, notes, status);
      return result.lastInsertRowid;
    } catch (error) {
      console.error('Error creating booking:', error.message);
      return null;
    }
  }

  /**
   * Update a booking status
   * @param {number} id - Booking ID
   * @param {string} status - New status
   * @returns {boolean} - Success or failure
   */
  updateBookingStatus(id, status) {
    try {
      const stmt = db.prepare('UPDATE bookings SET status = ? WHERE id = ?');
      const result = stmt.run(status, id);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error updating booking status:', error.message);
      return false;
    }
  }

  /**
   * Delete a booking
   * @param {number} id - Booking ID
   * @returns {boolean} - Success or failure
   */
  deleteBooking(id) {
    try {
      const stmt = db.prepare('DELETE FROM bookings WHERE id = ?');
      const result = stmt.run(id);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error deleting booking:', error.message);
      return false;
    }
  }
}

module.exports = new BookingModel();