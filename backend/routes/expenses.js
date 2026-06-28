const express     = require('express');
const router      = express.Router();
const verifyToken = require('../middleware/auth');
const { addExpense, deleteExpense } = require('../controllers/expenseController');

router.post('/',    verifyToken, addExpense);
router.delete('/:id', verifyToken, deleteExpense);

module.exports = router;
