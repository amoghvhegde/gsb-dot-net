/**
 * Pooja model for Temple Management System
 */
const db = require('../config/db.config');

class PoojaModel {
  /**
   * Find pooja by ID
   * @param {number} id - Pooja ID
   * @returns {Object|null} - Pooja object or null if not found
   */
  findById(id) {
    try {
      const stmt = db.prepare('SELECT * FROM poojas WHERE id = ?');
      return stmt.get(id) || null;
    } catch (error) {
      console.error('Error finding pooja by ID:', error.message);
      return null;
    }
  }

  /**
   * Get all poojas
   * @param {string} status - Filter by status (optional)
   * @returns {Array} - List of poojas
   */
  getAllPoojas(status = null) {
    try {
      let stmt;
      
      if (status) {
        stmt = db.prepare('SELECT * FROM poojas WHERE status = ? ORDER BY name ASC');
        return stmt.all(status) || [];
      } else {
        stmt = db.prepare('SELECT * FROM poojas ORDER BY name ASC');
        return stmt.all() || [];
      }
    } catch (error) {
      console.error('Error getting all poojas:', error.message);
      return [];
    }
  }

  /**
   * Create a new pooja
   * @param {Object} poojaData - Pooja data
   * @returns {number|null} - New pooja ID or null if failed
   */
  createPooja(poojaData) {
    try {
      const { name, description, duration, price, image, status = 'active' } = poojaData;
      
      const stmt = db.prepare(
        'INSERT INTO poojas (name, description, duration, price, image, status, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime("now"))'
      );
      
      const result = stmt.run(name, description, duration, price, image, status);
      return result.lastInsertRowid;
    } catch (error) {
      console.error('Error creating pooja:', error.message);
      return null;
    }
  }

  /**
   * Update a pooja
   * @param {number} id - Pooja ID
   * @param {Object} poojaData - Pooja data to update
   * @returns {boolean} - Success or failure
   */
  updatePooja(id, poojaData) {
    try {
      const { name, description, duration, price, image, status } = poojaData;
      
      let query, params;
      
      if (image) {
        query = 'UPDATE poojas SET name = ?, description = ?, duration = ?, price = ?, image = ?, status = ? WHERE id = ?';
        params = [name, description, duration, price, image, status, id];
      } else {
        query = 'UPDATE poojas SET name = ?, description = ?, duration = ?, price = ?, status = ? WHERE id = ?';
        params = [name, description, duration, price, status, id];
      }
      
      const stmt = db.prepare(query);
      const result = stmt.run(...params);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error updating pooja:', error.message);
      return false;
    }
  }

  /**
   * Delete a pooja
   * @param {number} id - Pooja ID
   * @returns {boolean} - Success or failure
   */
  deletePooja(id) {
    try {
      const stmt = db.prepare('DELETE FROM poojas WHERE id = ?');
      const result = stmt.run(id);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error deleting pooja:', error.message);
      return false;
    }
  }

  /**
   * Toggle pooja status
   * @param {number} id - Pooja ID
   * @returns {boolean} - Success or failure
   */
  toggleStatus(id) {
    try {
      // First get the current status
      const pooja = this.findById(id);
      if (!pooja) return false;
      
      // Toggle status
      const newStatus = pooja.status === 'active' ? 'inactive' : 'active';
      
      const stmt = db.prepare('UPDATE poojas SET status = ? WHERE id = ?');
      const result = stmt.run(newStatus, id);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error toggling pooja status:', error.message);
      return false;
    }
  }
}

module.exports = new PoojaModel();