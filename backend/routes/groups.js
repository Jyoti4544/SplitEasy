const express     = require('express');
const router      = express.Router();
const verifyToken = require('../middleware/auth');
const { getGroups, getGroupById, createGroup, getSettlements } = require('../controllers/groupController');

// All group routes are protected
router.get('/',                verifyToken, getGroups);
router.get('/:id',             verifyToken, getGroupById);
router.post('/',               verifyToken, createGroup);
router.get('/:id/settlements', verifyToken, getSettlements);

module.exports = router;
