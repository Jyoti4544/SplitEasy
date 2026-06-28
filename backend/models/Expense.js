const db = require('../db');

const Expense = {

  // Add new expense
  async create(groupId, description, amount, paidBy, date) {
    const [result] = await db.query(
      'INSERT INTO expenses (group_id, description, amount, paid_by, date) VALUES (?, ?, ?, ?, ?)',
      [groupId, description, amount, paidBy, date]
    );
    return result.insertId;
  },

  // Add split entry for each member
  // amountOwed = total amount / number of members splitting
  async addSplit(expenseId, memberId, amountOwed) {
    await db.query(
      'INSERT INTO expense_splits (expense_id, member_id, amount_owed) VALUES (?, ?, ?)',
      [expenseId, memberId, amountOwed]
    );
  },

  // Delete an expense and its splits
  async delete(expenseId) {
    // First delete splits (child records)
    await db.query('DELETE FROM expense_splits WHERE expense_id = ?', [expenseId]);
    // Then delete expense (parent record)
    await db.query('DELETE FROM expenses WHERE id = ?', [expenseId]);
  },

  // Find expense by ID
  async findById(expenseId) {
    const [rows] = await db.query(
      'SELECT * FROM expenses WHERE id = ?',
      [expenseId]
    );
    return rows[0];
  }

};

module.exports = Expense;
