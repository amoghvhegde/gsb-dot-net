/**
 * Page model for Temple Management System
 */
const db = require('../config/db.config');

class PageModel {
  /**
   * Find page by ID
   * @param {number} id - Page ID
   * @returns {Object|null} - Page object or null if not found
   */
  findById(id) {
    try {
      const stmt = db.prepare('SELECT * FROM pages WHERE id = ?');
      return stmt.get(id) || null;
    } catch (error) {
      console.error('Error finding page by ID:', error.message);
      return null;
    }
  }

  /**
   * Find page by slug
   * @param {string} slug - Page slug
   * @returns {Object|null} - Page object or null if not found
   */
  findBySlug(slug) {
    try {
      const stmt = db.prepare('SELECT * FROM pages WHERE slug = ? AND status = "published"');
      return stmt.get(slug) || null;
    } catch (error) {
      console.error('Error finding page by slug:', error.message);
      return null;
    }
  }

  /**
   * Get all pages
   * @param {string} status - Filter by status (optional)
   * @returns {Array} - List of pages
   */
  getAllPages(status = null) {
    try {
      let query = 'SELECT * FROM pages';
      
      if (status) {
        query += ' WHERE status = ?';
        const stmt = db.prepare(query + ' ORDER BY created_at DESC');
        return stmt.all(status) || [];
      } else {
        const stmt = db.prepare(query + ' ORDER BY created_at DESC');
        return stmt.all() || [];
      }
    } catch (error) {
      console.error('Error getting all pages:', error.message);
      return [];
    }
  }

  /**
   * Create a new page
   * @param {Object} pageData - Page data
   * @returns {number|null} - New page ID or null if failed
   */
  createPage(pageData) {
    try {
      const { title, slug, content, status = 'draft' } = pageData;
      
      // Check if slug already exists
      const existingPage = this.findBySlug(slug);
      if (existingPage) {
        return null; // Slug already exists
      }
      
      const stmt = db.prepare(
        'INSERT INTO pages (title, slug, content, status, created_at) VALUES (?, ?, ?, ?, datetime("now"))'
      );
      
      const result = stmt.run(title, slug, content, status);
      return result.lastInsertRowid;
    } catch (error) {
      console.error('Error creating page:', error.message);
      return null;
    }
  }

  /**
   * Update a page
   * @param {number} id - Page ID
   * @param {Object} pageData - Page data to update
   * @returns {boolean} - Success or failure
   */
  updatePage(id, pageData) {
    try {
      const { title, slug, content, status } = pageData;
      
      // Check if slug already exists (except for this page)
      const stmt1 = db.prepare('SELECT id FROM pages WHERE slug = ? AND id != ?');
      const existingPage = stmt1.get(slug, id);
      
      if (existingPage) {
        return false; // Slug already exists
      }
      
      const stmt2 = db.prepare('UPDATE pages SET title = ?, slug = ?, content = ?, status = ? WHERE id = ?');
      const result = stmt2.run(title, slug, content, status, id);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error updating page:', error.message);
      return false;
    }
  }

  /**
   * Delete a page
   * @param {number} id - Page ID
   * @returns {boolean} - Success or failure
   */
  deletePage(id) {
    try {
      const stmt = db.prepare('DELETE FROM pages WHERE id = ?');
      const result = stmt.run(id);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error deleting page:', error.message);
      return false;
    }
  }
}

module.exports = new PageModel();