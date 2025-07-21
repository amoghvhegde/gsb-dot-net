/**
 * Event model for Temple Management System
 */
const db = require('../config/db.config');

class EventModel {
  /**
   * Find event by ID
   * @param {number} id - Event ID
   * @returns {Object|null} - Event object or null if not found
   */
  findById(id) {
    try {
      const stmt = db.prepare('SELECT * FROM events WHERE id = ?');
      return stmt.get(id) || null;
    } catch (error) {
      console.error('Error finding event by ID:', error.message);
      return null;
    }
  }

  /**
   * Get all events
   * @param {string} status - Filter by status (optional)
   * @returns {Array} - List of events
   */
  getAllEvents(status = null) {
    try {
      let stmt;
      
      if (status) {
        stmt = db.prepare('SELECT * FROM events WHERE status = ? ORDER BY event_date ASC');
        return stmt.all(status) || [];
      } else {
        stmt = db.prepare('SELECT * FROM events ORDER BY event_date ASC');
        return stmt.all() || [];
      }
    } catch (error) {
      console.error('Error getting all events:', error.message);
      return [];
    }
  }

  /**
   * Get upcoming events
   * @param {number} limit - Number of events to return (optional)
   * @returns {Array} - List of upcoming events
   */
  getUpcomingEvents(limit = null) {
    try {
      let query = 'SELECT * FROM events WHERE event_date >= date("now") AND status = "upcoming" ORDER BY event_date ASC';
      
      if (limit) {
        query += ' LIMIT ?';
        const stmt = db.prepare(query);
        return stmt.all(limit) || [];
      } else {
        const stmt = db.prepare(query);
        return stmt.all() || [];
      }
    } catch (error) {
      console.error('Error getting upcoming events:', error.message);
      return [];
    }
  }

  /**
   * Create a new event
   * @param {Object} eventData - Event data
   * @returns {number|null} - New event ID or null if failed
   */
  createEvent(eventData) {
    try {
      const { title, description, event_date, event_time, location, image, status = 'upcoming' } = eventData;
      
      const stmt = db.prepare(
        'INSERT INTO events (title, description, event_date, event_time, location, image, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, datetime("now"))'
      );
      
      const result = stmt.run(title, description, event_date, event_time, location, image, status);
      return result.lastInsertRowid;
    } catch (error) {
      console.error('Error creating event:', error.message);
      return null;
    }
  }

  /**
   * Update an event
   * @param {number} id - Event ID
   * @param {Object} eventData - Event data to update
   * @returns {boolean} - Success or failure
   */
  updateEvent(id, eventData) {
    try {
      const { title, description, event_date, event_time, location, image, status } = eventData;
      
      let query, params;
      
      if (image) {
        query = 'UPDATE events SET title = ?, description = ?, event_date = ?, event_time = ?, location = ?, image = ?, status = ? WHERE id = ?';
        params = [title, description, event_date, event_time, location, image, status, id];
      } else {
        query = 'UPDATE events SET title = ?, description = ?, event_date = ?, event_time = ?, location = ?, status = ? WHERE id = ?';
        params = [title, description, event_date, event_time, location, status, id];
      }
      
      const stmt = db.prepare(query);
      const result = stmt.run(...params);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error updating event:', error.message);
      return false;
    }
  }

  /**
   * Delete an event
   * @param {number} id - Event ID
   * @returns {boolean} - Success or failure
   */
  deleteEvent(id) {
    try {
      const stmt = db.prepare('DELETE FROM events WHERE id = ?');
      const result = stmt.run(id);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error deleting event:', error.message);
      return false;
    }
  }
}

module.exports = new EventModel();