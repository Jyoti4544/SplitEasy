requireAuth();
loadSidebarUser();

function loadProfile() {
  const user = getUser();
  if (!user) return;

  const initials = (user.firstName[0] + user.lastName[0]).toUpperCase();
  document.getElementById('profileAvatar').textContent = initials;
  document.getElementById('profileName').textContent   = user.firstName + ' ' + user.lastName;
  document.getElementById('profileEmail').textContent  = user.email;
  document.getElementById('profileJoined').textContent = 'Member since ' + formatDate(user.createdAt);

  document.getElementById('firstName').value = user.firstName;
  document.getElementById('lastName').value  = user.lastName;
  document.getElementById('email').value     = user.email;
}

async function updateProfile() {
  const firstName = document.getElementById('firstName').value.trim();
  const lastName  = document.getElementById('lastName').value.trim();

  if (!firstName || !lastName) {
    showToast('Name cannot be empty', 'error'); return;
  }

  try {
    const data = await apiFetch('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({ firstName, lastName })
    });
    // Update local storage
    const user = getUser();
    user.firstName = firstName;
    user.lastName  = lastName;
    localStorage.setItem('user', JSON.stringify(user));
    loadSidebarUser();
    loadProfile();
    showToast('Profile updated successfully!');
  } catch (e) {}
}

async function changePassword() {
  const currentPassword = document.getElementById('currentPassword').value;
  const newPassword     = document.getElementById('newPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;

  if (!currentPassword || !newPassword || !confirmPassword) {
    showToast('Please fill all password fields', 'error'); return;
  }

  if (newPassword !== confirmPassword) {
    showToast('New passwords do not match', 'error'); return;
  }

  if (newPassword.length < 6) {
    showToast('Password must be at least 6 characters', 'error'); return;
  }

  try {
    await apiFetch('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword })
    });
    showToast('Password changed successfully!');
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value     = '';
    document.getElementById('confirmPassword').value = '';
  } catch (e) {}
}

loadProfile();
