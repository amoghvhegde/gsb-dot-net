/**
 * User model for Temple Management System
 */
const db = require('../config/db.config');
const bcrypt = require('bcryptjs');

class UserModel {
  /**
   * Find user by ID
   * @param {number} id - User ID
   * @returns {Object|null} - User object or null if not found
   */
  findById(id) {
    try {
      const stmt = db.prepare('SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = ?');
      return stmt.get(id) || null;
    } catch (error) {
      console.error('Error finding user by ID:', error.message);
      return null;
    }
  }

  /**
   * Find user by email
   * @param {string} email - User email
   * @returns {Object|null} - User object or null if not found
   */
  findByEmail(email) {
    try {
      const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
      return stmt.get(email) || null;
    } catch (error) {
      console.error('Error finding user by email:', error.message);
      return null;
    }
  }

  /**
   * Validate login credentials
   * @param {string} email - User email
   * @param {string} password - User password (plain text)
   * @returns {Object|null} - User object without password or null if invalid
   */
  validateLogin(email, password) {
    try {
      const user = this.findByEmail(email);
      
      if (!user) {
        return null;
      }
      
      const isValid = bcrypt.compareSync(password, user.password);
      
      if (!isValid) {
        return null;
      }
      
      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      console.error('Error validating login:', error.message);
      return null;
    }
  }

  /**
   * Create a new user
   * @param {Object} userData - User data
   * @returns {number|null} - New user ID or null if failed
   */
  createUser(userData) {
    try {
      const { name, email, password, role = 'guest' } = userData;
      
      // Hash password
      const salt = bcrypt.genSaltSync(10);
      const hashedPassword = bcrypt.hashSync(password, salt);
      
      const stmt = db.prepare(
        'INSERT INTO users (name, email, password, role, created_at) VALUES (?, ?, ?, ?, datetime("now"))'
      );
      
      const result = stmt.run(name, email, hashedPassword, role);
      return result.lastInsertRowid;
    } catch (error) {
      console.error('Error creating user:', error.message);
      return null;
    }
  }

  /**
   * Update user information
   * @param {number} id - User ID
   * @param {Object} userData - User data to update
   * @returns {boolean} - Success or failure
   */
  updateUser(id, userData) {
    try {
      const { name, email, role } = userData;
      
      const stmt = db.prepare(
        'UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?'
      );
      
      const result = stmt.run(name, email, role, id);
      return result.changes > 0;
    } catch (error) {
      console.error('Error updating user:', error.message);
      return false;
    }
  }

  /**
   * Update user password
   * @param {number} id - User ID
   * @param {string} newPassword - New password (plain text)
   * @returns {boolean} - Success or failure
   */
  updatePassword(id, newPassword) {
    try {
      // Hash password
      const salt = bcrypt.genSaltSync(10);
      const hashedPassword = bcrypt.hashSync(newPassword, salt);
      
      const stmt = db.prepare('UPDATE users SET password = ? WHERE id = ?');
      const result = stmt.run(hashedPassword, id);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error updating password:', error.message);
      return false;
    }
  }

  /**
   * Get all users
   * @returns {Array} - List of all users without passwords
   */
  getAllUsers() {
    try {
      const stmt = db.prepare('SELECT id, name, email, role, created_at, updated_at FROM users ORDER BY created_at DESC');
      return stmt.all() || [];
    } catch (error) {
      console.error('Error getting all users:', error.message);
      return [];
    }
  }

  /**
   * Delete a user
   * @param {number} id - User ID
   * @returns {boolean} - Success or failure
   */
  deleteUser(id) {
    try {
      const stmt = db.prepare('DELETE FROM users WHERE id = ?');
      const result = stmt.run(id);
      
      return result.changes > 0;
    } catch (error) {
      console.error('Error deleting user:', error.message);
      return false;
    }
  }
}

module.exports = new UserModel();