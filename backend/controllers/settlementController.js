const Settlement = require('../models/Settlement');

// ── MARK SETTLEMENT AS SETTLED ──
async function markSettled(req, res) {
  try {
    const settlementId = req.params.id;
    await Settlement.markSettled(settlementId);
    res.json({ message: 'Marked as settled' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

module.exports = { markSettled };
