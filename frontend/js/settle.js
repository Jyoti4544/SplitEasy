requireAuth();
loadSidebarUser();

const preGroupId = new URLSearchParams(window.location.search).get('id');

async function loadGroups() {
  const groups = await apiFetch('/groups');
  const sel = document.getElementById('groupSelect');
  groups.forEach(g => {
    sel.innerHTML += `<option value="${g.id}">${g.name}</option>`;
  });
  if (preGroupId) {
    sel.value = preGroupId;
    loadSettlements();
  }
}

async function loadSettlements() {
  const groupId = document.getElementById('groupSelect').value;
  if (!groupId) return;

  document.getElementById('settlementSection').style.display = 'block';

  try {
    const data = await apiFetch(`/groups/${groupId}/settlements`);
    renderSettlements(data.settlements);
  } catch (e) {}
}

function renderSettlements(settlements) {
  const list         = document.getElementById('settleList');
  const allSettledMsg = document.getElementById('allSettledMsg');
  const countBadge   = document.getElementById('settledCount');

  const pending  = settlements.filter(s => !s.settled);
  const done     = settlements.filter(s =>  s.settled);

  countBadge.textContent = `${done.length}/${settlements.length} settled`;

  if (!pending.length && !done.length) {
    list.innerHTML = '';
    allSettledMsg.style.display = 'block';
    return;
  }

  allSettledMsg.style.display = pending.length === 0 ? 'block' : 'none';

  list.innerHTML = settlements.map(s => `
    <div class="settle-item ${s.settled ? 'settled' : ''}">
      <div class="settle-flow">
        <div class="user-avatar" style="width:36px;height:36px;font-size:13px;background:var(--primary)">
          ${s.fromName[0].toUpperCase()}
        </div>
        <div>
          <strong>${s.fromName}</strong>
          <div style="font-size:12px;color:var(--text-muted)">pays</div>
        </div>
        <i class="fas fa-arrow-right arrow"></i>
        <div class="user-avatar" style="width:36px;height:36px;font-size:13px;background:var(--success)">
          ${s.toName[0].toUpperCase()}
        </div>
        <div>
          <strong>${s.toName}</strong>
          <div style="font-size:12px;color:var(--text-muted)">receives</div>
        </div>
      </div>

      <div style="display:flex;align-items:center;gap:14px">
        <span class="settle-amount">${formatRupee(s.amount)}</span>
        ${s.settled
          ? `<span class="badge badge-green"><i class="fas fa-check"></i> Settled</span>`
          : `<button class="btn btn-success btn-sm" onclick="markSettled('${s.id}')">
               <i class="fas fa-check"></i> Mark Settled
             </button>`
        }
      </div>
    </div>
  `).join('');
}

async function markSettled(settlementId) {
  try {
    await apiFetch(`/settlements/${settlementId}/settle`, { method: 'PUT' });
    showToast('Payment marked as settled!');
    loadSettlements();
  } catch (e) {}
}

loadGroups();
