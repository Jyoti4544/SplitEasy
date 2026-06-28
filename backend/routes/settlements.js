const express     = require('express');
const router      = express.Router();
const verifyToken = require('../middleware/auth');
const { markSettled } = require('../controllers/settlementController');

router.put('/:id/settle', verifyToken, markSettled);

module.exports = router;
