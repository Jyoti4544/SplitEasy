requireAuth();
loadSidebarUser();

// ===== CREATE GROUP PAGE =====
function addMemberRow() {
  const list = document.getElementById('membersList');
  if (!list) return;
  const row = document.createElement('div');
  row.className = 'member-row';
  row.style.cssText = 'display:flex;gap:10px;margin-bottom:10px';
  row.innerHTML = `
    <input type="text"  placeholder="Member name"      class="member-name"  style="flex:1"/>
    <input type="email" placeholder="Email (optional)" class="member-email" style="flex:1"/>
    <button onclick="this.parentElement.remove()" style="background:none;border:none;color:var(--danger);cursor:pointer;font-size:16px">
      <i class="fas fa-times"></i>
    </button>`;
  list.appendChild(row);
}

async function createGroup() {
  const name     = document.getElementById('groupName').value.trim();
  const desc     = document.getElementById('groupDesc').value.trim();
  const category = document.getElementById('groupCategory').value;

  if (!name) { showToast('Group name is required', 'error'); return; }

  // Collect members
  const memberRows  = document.querySelectorAll('.member-row');
  const members = [];
  memberRows.forEach(row => {
    const n = row.querySelector('.member-name').value.trim();
    const e = row.querySelector('.member-email').value.trim();
    if (n) members.push({ name: n, email: e });
  });

  try {
    const data = await apiFetch('/groups', {
      method: 'POST',
      body: JSON.stringify({ name, description: desc, category, members })
    });
    showToast('Group created successfully!');
    setTimeout(() => window.location.href = `group.html?id=${data.id}`, 1000);
  } catch (e) {}
}

// ===== GROUP DETAIL PAGE =====
const groupId = new URLSearchParams(window.location.search).get('id');

async function loadGroupDetail() {
  if (!groupId) return;

  try {
    const group = await apiFetch(`/groups/${groupId}`);

    document.getElementById('groupNameTitle').textContent = group.name;
    document.getElementById('groupNameH2').textContent    = group.name;
    document.getElementById('groupDescP').textContent     = group.description || '';
    document.getElementById('settleLink').href            = `settle.html?id=${groupId}`;

    // Summary
    const totalSpent = group.expenses.reduce((s, e) => s + Number(e.amount), 0);
    document.getElementById('totalSpent').textContent   = formatRupee(totalSpent);
    document.getElementById('totalMembers').textContent = group.members.length;
    document.getElementById('perPerson').textContent    = formatRupee(totalSpent / group.members.length || 0);

    // Members & Balances
    renderMembersTable(group.members, group.balances);

    // Expenses
    renderExpensesTable(group.expenses, group.members);

  } catch (e) {}
}

function renderMembersTable(members, balances = {}) {
  const tbody = document.getElementById('membersBody');
  if (!members.length) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="4">No members</td></tr>'; return;
  }
  tbody.innerHTML = members.map(m => {
    const b = balances[m.id] || { paid: 0, owes: 0, balance: 0 };
    const balClass = b.balance > 0 ? 'balance-owed-to-you' : b.balance < 0 ? 'balance-you-owe' : 'balance-settled';
    const balText  = b.balance > 0
      ? `Gets back ${formatRupee(b.balance)}`
      : b.balance < 0
      ? `Owes ${formatRupee(Math.abs(b.balance))}`
      : 'Settled ✓';
    return `
      <tr>
        <td><strong>${m.name}</strong></td>
        <td>${formatRupee(b.paid)}</td>
        <td>${formatRupee(b.owes)}</td>
        <td class="${balClass}">${balText}</td>
      </tr>`;
  }).join('');
}

function renderExpensesTable(expenses, members) {
  const tbody = document.getElementById('expensesBody');
  if (!expenses.length) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="6">No expenses yet. Add your first expense!</td></tr>'; return;
  }
  tbody.innerHTML = expenses.map(e => {
    const paidBy = members.find(m => m.id === e.paidBy)?.name || '—';
    const perPerson = formatRupee(e.amount / e.splitCount);
    return `
      <tr>
        <td><strong>${e.description}</strong></td>
        <td>${paidBy}</td>
        <td><strong>${formatRupee(e.amount)}</strong></td>
        <td>${perPerson}</td>
        <td>${formatDate(e.date)}</td>
        <td>
          <button class="btn btn-danger btn-sm" onclick="deleteExpense('${e.id}')">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>`;
  }).join('');
}

function goAddExpense() {
  window.location.href = `expense.html?groupId=${groupId}`;
}

async function deleteExpense(expenseId) {
  if (!confirm('Delete this expense?')) return;
  try {
    await apiFetch(`/expenses/${expenseId}`, { method: 'DELETE' });
    showToast('Expense deleted');
    loadGroupDetail();
  } catch (e) {}
}

// Run correct function based on page
if (document.getElementById('membersList')) {
  // create-group page — nothing auto to load
} else if (groupId) {
  loadGroupDetail();
}
