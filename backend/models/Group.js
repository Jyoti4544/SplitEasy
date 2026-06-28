const db = require('../db');

const Group = {

  // Get all groups for a user
  async findByUser(userId) {
    const [rows] = await db.query(
      "SELECT g.id, g.name, g.description, g.category, g.created_at, COUNT(DISTINCT e.id) AS expense_count, COALESCE(SUM(e.amount), 0) AS total_spent FROM `groups` g JOIN group_members gm ON gm.group_id = g.id LEFT JOIN expenses e ON e.group_id = g.id WHERE gm.user_id = ? GROUP BY g.id ORDER BY g.created_at DESC",
      [userId]
    );
    return rows;
  },

  // Get single group by ID
  async findById(groupId) {
    const [groups] = await db.query(
      "SELECT * FROM `groups` WHERE id = ?",
      [groupId]
    );
    return groups[0];
  },

  // Create group
  async create(name, description, category, createdBy) {
    const [result] = await db.query(
      "INSERT INTO `groups` (name, description, category, created_by) VALUES (?, ?, ?, ?)",
      [name, description, category, createdBy]
    );
    return result.insertId;
  },

  // Get members of a group
  async getMembers(groupId) {
    const [rows] = await db.query(
      "SELECT gm.id, gm.name, gm.user_id FROM group_members gm WHERE gm.group_id = ?",
      [groupId]
    );
    return rows;
  },

  // Add member to group
  async addMember(groupId, name, userId = null) {
    const [result] = await db.query(
      "INSERT INTO group_members (group_id, name, user_id) VALUES (?, ?, ?)",
      [groupId, name, userId]
    );
    return result.insertId;
  },

  // Get expenses of a group
  async getExpenses(groupId) {
    const [rows] = await db.query(
      "SELECT e.id, e.description, e.amount, e.paid_by, e.date, COUNT(es.id) AS split_count FROM expenses e LEFT JOIN expense_splits es ON es.expense_id = e.id WHERE e.group_id = ? GROUP BY e.id ORDER BY e.date DESC",
      [groupId]
    );
    return rows;
  },

  // Get balances for each member
  // Balance = total paid - total owed
  async getBalances(groupId) {
    const [rows] = await db.query(
      "SELECT gm.id AS member_id, gm.name AS member_name, COALESCE(SUM(CASE WHEN e.paid_by = gm.id THEN e.amount ELSE 0 END), 0) AS total_paid, COALESCE(SUM(es.amount_owed), 0) AS total_owed FROM group_members gm LEFT JOIN expenses e ON e.paid_by = gm.id AND e.group_id = ? LEFT JOIN expense_splits es ON es.member_id = gm.id LEFT JOIN expenses e2 ON e2.id = es.expense_id AND e2.group_id = ? WHERE gm.group_id = ? GROUP BY gm.id",
      [groupId, groupId, groupId]
    );
    return rows;
  }

};

module.exports = Group;