requireAuth();
loadSidebarUser();
document.getElementById('topDate').textContent = new Date().toDateString();

async function loadDashboard() {
  try {
    const groups = await apiFetch('/groups');

    document.getElementById('statGroups').textContent = groups.length;

    let totalExpenses = 0, youOwe = 0, owedToYou = 0;
    const user = getUser();

    groups.forEach(g => {
      totalExpenses += g.expenseCount || 0;
      youOwe      += g.youOwe      || 0;
      owedToYou   += g.owedToYou  || 0;
    });

    document.getElementById('statExpenses').textContent = totalExpenses;
    document.getElementById('statYouOwe').textContent   = formatRupee(youOwe);
    document.getElementById('statOwedToYou').textContent = formatRupee(owedToYou);

    renderGroups(groups);
  } catch (e) {}
}

function renderGroups(groups) {
  const grid = document.getElementById('groupsGrid');

  if (!groups.length) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--text-muted)">
        <i class="fas fa-users" style="font-size:48px;margin-bottom:16px;display:block;opacity:0.3"></i>
        <h3 style="margin-bottom:8px;color:var(--text-main)">No groups yet</h3>
        <p style="margin-bottom:20px;font-size:14px">Create your first group to start splitting bills</p>
        <a href="create-group.html" class="btn btn-primary">
          <i class="fas fa-plus"></i> Create Group
        </a>
      </div>`;
    return;
  }

  grid.innerHTML = groups.map(g => {
    const balanceText = g.youOwe > 0
      ? `<span class="balance-you-owe">You owe ${formatRupee(g.youOwe)}</span>`
      : g.owedToYou > 0
      ? `<span class="balance-owed-to-you">Owed ${formatRupee(g.owedToYou)}</span>`
      : `<span class="balance-settled">Settled ✓</span>`;

    const avatars = (g.members || []).slice(0, 4).map(m =>
      `<div class="av">${m.name[0].toUpperCase()}</div>`
    ).join('');

    return `
      <div class="group-card" onclick="window.location.href='group.html?id=${g.id}'">
        <div class="group-card-top">
          <div>
            <div class="group-name">${g.name}</div>
            <div class="group-meta">${g.members?.length || 0} members · ${g.expenseCount || 0} expenses</div>
          </div>
          <div class="group-icon"><i class="fas ${categoryIcon(g.category)}"></i></div>
        </div>
        <div class="group-card-bottom">
          <div class="group-total">
            <strong>${formatRupee(g.totalSpent || 0)}</strong>
            Total spent
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
            <div class="member-avatars">${avatars}</div>
            ${balanceText}
          </div>
        </div>
      </div>`;
  }).join('');
}

loadDashboard();
