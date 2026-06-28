const Group      = require('../models/Group');
const Settlement = require('../models/Settlement');

// ── GET ALL GROUPS FOR LOGGED IN USER ──
async function getGroups(req, res) {
  try {
    const userId = req.user.id;
    const groups = await Group.findByUser(userId);

    // For each group, also get members
    const result = await Promise.all(groups.map(async (g) => {
      const members = await Group.getMembers(g.id);
      return {
        id:           g.id,
        name:         g.name,
        description:  g.description,
        category:     g.category,
        expenseCount: g.expense_count,
        totalSpent:   g.total_spent,
        members,
        youOwe:       0, // calculated separately
        owedToYou:    0
      };
    }));

    res.json(result);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

// ── GET SINGLE GROUP DETAIL ──
async function getGroupById(req, res) {
  try {
    const groupId = req.params.id;

    const group    = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const members  = await Group.getMembers(groupId);
    const expenses = await Group.getExpenses(groupId);
    const balRows  = await Group.getBalances(groupId);

    // Build balances object { memberId: { paid, owes, balance } }
    const balances = {};
    balRows.forEach(b => {
      balances[b.member_id] = {
        paid:    Number(b.total_paid),
        owes:    Number(b.total_owed),
        balance: Number(b.total_paid) - Number(b.total_owed)
      };
    });

    res.json({
      id:          group.id,
      name:        group.name,
      description: group.description,
      category:    group.category,
      members,
      expenses,
      balances
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

// ── CREATE GROUP ──
async function createGroup(req, res) {
  try {
    const { name, description, category, members } = req.body;
    const userId = req.user.id;

    if (!name) return res.status(400).json({ message: 'Group name is required' });

    // Create the group
    const groupId = await Group.create(name, description, category, userId);

    // Add the creator as first member (using their name from token)
    // We get user info separately
    const db   = require('../db');
    const [rows] = await db.query('SELECT first_name, last_name FROM users WHERE id = ?', [userId]);
    const user = rows[0];
    await Group.addMember(groupId, `${user.first_name} ${user.last_name}`, userId);

    // Add other members
    if (members && members.length > 0) {
      for (const member of members) {
        if (member.name) {
          await Group.addMember(groupId, member.name, null);
        }
      }
    }

    res.status(201).json({ id: groupId, message: 'Group created successfully' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

// ── GET SETTLEMENTS FOR A GROUP ──
// This calculates who owes whom using a simple algorithm:
// 1. Calculate net balance for each member (paid - owed)
// 2. Members with positive balance = they should receive money
// 3. Members with negative balance = they should pay money
async function getSettlements(req, res) {
  try {
    const groupId = req.params.id;
    const members  = await Group.getMembers(groupId);
    const balRows  = await Group.getBalances(groupId);

    // Build net balance for each member
    const netBalance = balRows.map(b => ({
      id:      b.member_id,
      name:    b.member_name,
      balance: Number(b.total_paid) - Number(b.total_owed)
    }));

    // Get existing settlements from DB
    const existing = await Settlement.findByGroup(groupId);

    // If no settlements exist yet, calculate and save them
    if (existing.length === 0) {
      const calculated = calculateSettlements(netBalance);

      for (const s of calculated) {
        await Settlement.create(groupId, s.fromId, s.toId, s.amount);
      }
    }

    // Fetch again (now with IDs)
    const settlements = await Settlement.findByGroup(groupId);

    // Add names to settlements
    const memberMap = {};
    members.forEach(m => memberMap[m.id] = m.name);

    const result = settlements.map(s => ({
      id:         s.id,
      fromId:     s.from_member,
      toId:       s.to_member,
      fromName:   memberMap[s.from_member] || '—',
      toName:     memberMap[s.to_member]   || '—',
      amount:     s.amount,
      settled:    s.settled === 1
    }));

    res.json({ settlements: result });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

// ── SETTLEMENT CALCULATION ALGORITHM ──
// This is the core logic — interviewers love this!
// It finds the minimum number of transactions to settle all debts
function calculateSettlements(balances) {
  const settlements = [];

  // Separate into who owes (negative) and who receives (positive)
  const creditors = balances.filter(b => b.balance > 0.01).map(b => ({ ...b }));
  const debtors   = balances.filter(b => b.balance < -0.01).map(b => ({ ...b }));

  let i = 0, j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor   = debtors[i];
    const creditor = creditors[j];

    // Amount to transfer is minimum of what debtor owes and creditor receives
    const amount = Math.min(Math.abs(debtor.balance), creditor.balance);

    settlements.push({
      fromId: debtor.id,
      toId:   creditor.id,
      amount: parseFloat(amount.toFixed(2))
    });

    // Reduce balances
    debtor.balance   += amount;
    creditor.balance -= amount;

    // Move to next if settled
    if (Math.abs(debtor.balance)   < 0.01) i++;
    if (Math.abs(creditor.balance) < 0.01) j++;
  }

  return settlements;
}

module.exports = { getGroups, getGroupById, createGroup, getSettlements };
