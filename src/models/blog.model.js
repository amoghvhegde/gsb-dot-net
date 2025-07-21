/**
 * Blog model for Temple Management System
 */
const db = require('../config/db.config');

class BlogModel {
  /**
   * Find blog by ID
   * @param {number} id - Blog ID
   * @returns {Object|null} - Blog object or null if not found
   */
  findById(id) {
    try {
      const stmt = db.prepare(`
        SELECT b.*, u.name as author_name 
        FROM blogs b
        LEFT JOIN users u ON b.author_id = u.id
        WHERE b.id = ?
      `);
      return stmt.get(id) || null;
    } catch (error) {
      console.error('Error finding blog by ID:', error.message);
      return null;
    }
  }

  /**
   * Get all blogs
   * @param {string} status - Filter by status (optional)
   * @returns {Array} - List of blogs
   */
  getAllBlogs(status = null) {
    try {
      let query = `
        SELECT b.*, u.name as author_name 
        FROM blogs b
        LEFT JOIN users u ON b.author_id = u.id
      `;
      
      if (status) {
        query += ' WHERE b.status = ?';
        const stmt = db.prepare(query + ' ORDER BY b.created_at DESC');
        return stmt.all(status) || [];
      } else {
        const stmt = db.prepare(query + ' ORDER BY b.created_at DESC');
        return stmt.all() || [];
      }
    } catch (error) {
      console.error('Error getting all blogs:', error.message);
      return [];
    }
  }

  /**
   * Get blogs by author ID
   * @param {number} authorId - Author ID
   * @returns {Array} - List of blogs
   */
  getBlogsByAuthorId(authorId) {
    try {
      const stmt = db.prepare(`
        SELECT b.*, u.name as author_name 
        FROM blogs b
        LEFT JOIN users u ON b.author_id = u.id
        WHERE b.author_id = ?
        ORDER BY b.created_at DESC
      `);
      return stmt.all(authorId) || [];
    } catch (error) {
      console.error('Error getting blogs by author ID:', error.message);
      return [];
    }
  }

  /**
   * Create a new blog
   * @param {Object} blogData - Blog data
   * @returns {number|null} - New blog ID or null if failed
   */
  createBlog(blogData) {
    try {
      const { title, content, author_id, featured_image, status = 'draft' } = blogData;
      
      const stmt = db.prepare(
        'INSERT INTO blogs (title, content, author_id, featured_image, status, created_at) VALUES (?, ?, ?, ?, ?, datetime("now"))'
      );
      
      const result = stmt.run(title, content, author_id, featured_image, status);
      return result.lastInsertRowid;
    } catch (error) {
      console.error('Error creating blog:', error.message);
      return null;
    }
  }

  /**
   * Update a blog
   * @param {number} id - Blog ID
   * @param {Object} blogData - Blog data to update
   * @returns {boolean} - Success or failure
   */
  updateBlog(id, blogData) {
    try {
      const { title, content, featured_image, status } = blogData;
      
      let query, params;
      
      if (featured_image) {
        query = 'UPDATE blogs SET title = ?, content = ?, featured_image = ?, status = ? WHERE id = ?';
        params = [title, content, featured_image, status, id];
      } else {
        query = 'UPDATE blogs SET title = ?, content = ?, status = ? WHERE id = ?';
        params = [title, content, status, id];
      }
      
      const stmt = db.prepare(query);
      const result = stmt.run(...params);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error updating blog:', error.message);
      return false;
    }
  }

  /**
   * Delete a blog
   * @param {number} id - Blog ID
   * @returns {boolean} - Success or failure
   */
  deleteBlog(id) {
    try {
      const stmt = db.prepare('DELETE FROM blogs WHERE id = ?');
      const result = stmt.run(id);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error deleting blog:', error.message);
      return false;
    }
  }

  /**
   * Update blog status
   * @param {number} id - Blog ID
   * @param {string} status - New status
   * @returns {boolean} - Success or failure
   */
  updateBlogStatus(id, status) {
    try {
      const stmt = db.prepare('UPDATE blogs SET status = ? WHERE id = ?');
      const result = stmt.run(status, id);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error updating blog status:', error.message);
      return false;
    }
  }
}

module.exports = new BlogModel();