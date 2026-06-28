const db = require('../db');

const Settlement = {

  // Get all settlements for a group
  async findByGroup(groupId) {
    const [rows] = await db.query(
      'SELECT * FROM settlements WHERE group_id = ?',
      [groupId]
    );
    return rows;
  },

  // Create a settlement record
  async create(groupId, fromMember, toMember, amount) {
    const [result] = await db.query(
      'INSERT INTO settlements (group_id, from_member, to_member, amount, settled) VALUES (?, ?, ?, ?, false)',
      [groupId, fromMember, toMember, amount]
    );
    return result.insertId;
  },

  // Mark a settlement as settled
  async markSettled(settlementId) {
    await db.query(
      'UPDATE settlements SET settled = true WHERE id = ?',
      [settlementId]
    );
  },

  // Delete all settlements for a group (to recalculate)
  async deleteByGroup(groupId) {
    await db.query(
      'DELETE FROM settlements WHERE group_id = ? AND settled = false',
      [groupId]
    );
  }

};

module.exports = Settlement;
