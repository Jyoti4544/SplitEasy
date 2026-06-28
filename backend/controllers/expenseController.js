const Expense    = require('../models/Expense');
const Settlement = require('../models/Settlement');

// ── ADD EXPENSE ──
async function addExpense(req, res) {
  try {
    const { groupId, description, amount, paidBy, date, splitAmong } = req.body;

    if (!groupId || !description || !amount || !paidBy || !splitAmong?.length) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Save the expense
    const expenseId = await Expense.create(groupId, description, amount, paidBy, date);

    // Calculate each person's share
    // Equal split: total amount / number of people splitting
    const amountOwed = parseFloat((amount / splitAmong.length).toFixed(2));

    // Save a split record for each member
    for (const memberId of splitAmong) {
      await Expense.addSplit(expenseId, memberId, amountOwed);
    }

    // Recalculate settlements whenever a new expense is added
    await Settlement.deleteByGroup(groupId);

    res.status(201).json({ message: 'Expense added successfully', id: expenseId });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

// ── DELETE EXPENSE ──
async function deleteExpense(req, res) {
  try {
    const expenseId = req.params.id;

    const expense = await Expense.findById(expenseId);
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    await Expense.delete(expenseId);

    // Recalculate settlements
    await Settlement.deleteByGroup(expense.group_id);

    res.json({ message: 'Expense deleted successfully' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

module.exports = { addExpense, deleteExpense };
