requireAuth();
loadSidebarUser();

// Pre-select group if coming from group page
const preGroupId = new URLSearchParams(window.location.search).get('groupId');

// Set today's date
document.getElementById('expenseDate').value = new Date().toISOString().split('T')[0];

let groupMembers = [];

async function loadGroups() {
  const groups = await apiFetch('/groups');
  const sel = document.getElementById('groupSelect');
  groups.forEach(g => {
    sel.innerHTML += `<option value="${g.id}">${g.name}</option>`;
  });
  // Pre-select if groupId in URL
  if (preGroupId) {
    sel.value = preGroupId;
    loadGroupMembers();
  }
}

async function loadGroupMembers() {
  const groupId = document.getElementById('groupSelect').value;
  if (!groupId) return;

  const group  = await apiFetch(`/groups/${groupId}`);
  groupMembers = group.members;

  // Populate "Paid By"
  const paidBySel = document.getElementById('paidBy');
  paidBySel.innerHTML = '<option value="">-- Select who paid --</option>';
  groupMembers.forEach(m => {
    paidBySel.innerHTML += `<option value="${m.id}">${m.name}</option>`;
  });

  // Populate "Split Among" checkboxes (all checked by default)
  const splitDiv = document.getElementById('splitAmong');
  splitDiv.innerHTML = groupMembers.map(m => `
    <label class="member-check checked" id="check_${m.id}" onclick="toggleCheck('${m.id}')">
      <input type="checkbox" value="${m.id}" checked/>
      ${m.name}
    </label>
  `).join('');

  updateSplitPreview();
}

function toggleCheck(memberId) {
  const label = document.getElementById(`check_${memberId}`);
  const checkbox = label.querySelector('input');
  checkbox.checked = !checkbox.checked;
  label.classList.toggle('checked', checkbox.checked);
  updateSplitPreview();
}

function updateSplitPreview() {
  const amount  = parseFloat(document.getElementById('amount').value) || 0;
  const checked = document.querySelectorAll('#splitAmong input:checked');
  const count   = checked.length;

  const preview = document.getElementById('splitPreview');
  if (amount > 0 && count > 0) {
    document.getElementById('perPersonAmount').textContent = formatRupee(amount / count);
    preview.style.display = 'block';
  } else {
    preview.style.display = 'none';
  }
}

async function addExpense() {
  const groupId     = document.getElementById('groupSelect').value;
  const description = document.getElementById('description').value.trim();
  const amount      = parseFloat(document.getElementById('amount').value);
  const date        = document.getElementById('expenseDate').value;
  const paidBy      = document.getElementById('paidBy').value;
  const splitIds    = [...document.querySelectorAll('#splitAmong input:checked')].map(c => c.value);

  if (!groupId || !description || !amount || !paidBy || !splitIds.length) {
    showToast('Please fill all required fields', 'error'); return;
  }

  try {
    await apiFetch('/expenses', {
      method: 'POST',
      body: JSON.stringify({ groupId, description, amount, date, paidBy, splitAmong: splitIds })
    });
    showToast('Expense added successfully!');
    setTimeout(() => window.location.href = `group.html?id=${groupId}`, 1000);
  } catch (e) {}
}

loadGroups();
