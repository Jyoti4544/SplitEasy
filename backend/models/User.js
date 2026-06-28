const db = require('../db');

const User = {

  // Find user by email
  async findByEmail(email) {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0]; // return first result or undefined
  },

  // Find user by ID
  async findById(id) {
    const [rows] = await db.query(
      'SELECT id, first_name, last_name, email, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  },

  // Create new user
  async create(firstName, lastName, email, hashedPassword) {
    const [result] = await db.query(
      'INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)',
      [firstName, lastName, email, hashedPassword]
    );
    return result.insertId; // return new user's ID
  },

  // Update profile
  async update(id, firstName, lastName) {
    await db.query(
      'UPDATE users SET first_name = ?, last_name = ? WHERE id = ?',
      [firstName, lastName, id]
    );
  },

  // Update password
  async updatePassword(id, hashedPassword) {
    await db.query(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, id]
    );
  }

};

module.exports = User;
