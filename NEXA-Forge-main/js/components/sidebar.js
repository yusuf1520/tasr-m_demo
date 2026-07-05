/* NEXA Forge — Sidebar Component */

const NAV_ITEMS = [
  { id: 'my-home',        label: 'Ana Menü',       icon: 'home'     },
  { id: 'command-center', label: 'Komuta Merkezi', icon: 'zap'      },
  { id: 'dashboard',     label: 'Dashboard',    icon: 'grid'      },
  { id: 'tasks',         label: 'Görevler',     icon: 'tasks'     },
  { id: 'team',          label: 'Takım',        icon: 'team'      },
  { id: 'calendar',      label: 'Takvim',       icon: 'calendar'  },
  { id: 'documents',     label: 'Dökümanlar',   icon: 'documents' },
  { id: 'knowledge',     label: 'Bilgi Havuzu', icon: 'award'     },
  { id: 'store',         label: 'Mağaza',       icon: 'store'     },
  { id: 'notifications', label: 'Bildirimler',  icon: 'bell',     badge: true },
  { id: 'activity-log',  label: 'Aktivite Günlüğü', icon: 'zap'    },
  { id: 'settings',      label: 'Ayarlar',          icon: 'settings'  },
];

function renderSidebar() {
  const { user } = window.nexaState;
  const currentPage = window.getPage();
  const unread = window.Utils.unreadNotifCount();

  const navHTML = NAV_ITEMS.map(item => {
    if (item.id === 'command-center' && !window.UserRole?.isAssistant()) return '';
    const isActive = item.id === currentPage;
    const badgeHTML = (item.badge && unread > 0)
      ? `<span class="nav-badge">${unread}</span>` : '';
    return `
      <div class="nav-item${isActive ? ' active' : ''}" data-page="${item.id}" data-label="${item.label}" role="button" aria-label="${item.label}" tabindex="0">
        <span class="nav-icon">${Icons[item.icon]}</span>
        <span>${item.label}</span>
        ${badgeHTML}
      </div>`;
  }).join('');

  const { team } = window.nexaState;

  document.getElementById('sidebar').innerHTML = `
    <div class="sidebar-logo">
      <div class="sidebar-brand">
        <img src="assets/logo.svg" class="sidebar-logo-img" alt="logo">
        <div class="sidebar-brand-text">
          <span class="sidebar-brand-nexa">NEXA</span>
          <span class="sidebar-brand-forge">FORGE</span>
        </div>
      </div>
      <button class="collapse-btn" id="collapse-btn" aria-label="Sidebar daralt">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
    </div>
    <nav class="sidebar-nav" role="navigation" aria-label="Ana menü">
      <div class="nav-section">
        <span class="nav-section-label">Ana Menü</span>
        ${navHTML}
      </div>
    </nav>
    <div class="sidebar-footer">
      <div class="sidebar-user" role="button" tabindex="0" aria-label="Kullanıcı profili">
        <div class="u-avatar" style="${Utils.avatarStyle(user.color || '#6c63ff')}">${user.avatar || (user.email || 'K')[0].toUpperCase()}</div>
        <div style="flex:1;min-width:0">
          <div class="u-name">${user.name && user.name !== user.email ? user.name : (user.email || '').split('@')[0] || 'Kullanıcı'}</div>
          <div class="u-role">${user.role || 'Üye'}</div>
        </div>
      </div>
      <button class="btn btn-icon btn-ghost" id="sidebar-logout-btn" aria-label="Çıkış Yap" data-tip="Çıkış Yap" style="flex-shrink:0">
        ${Icons.logOut}
      </button>
    </div>
  `;

  bindSidebarEvents();

  const wasCollapsed = localStorage.getItem('sidebar-collapsed') === 'true';
  if (wasCollapsed) document.getElementById('sidebar')?.classList.add('collapsed');
}

function bindSidebarEvents() {
  document.querySelectorAll('.nav-item[data-page]').forEach(el => {
    el.addEventListener('click', () => navigate(el.dataset.page));
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') navigate(el.dataset.page); });
  });

  document.getElementById('collapse-btn')?.addEventListener('click', () => {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('collapsed');
    localStorage.setItem('sidebar-collapsed', sidebar.classList.contains('collapsed'));
  });

  document.getElementById('sidebar-logout-btn')?.addEventListener('click', async () => {
    await window.sb.auth.signOut();
    window.nexaState.isAdmin = false;
    window.location.reload();
  });
}

function updateSidebarActive(page) {
  document.querySelectorAll('.nav-item[data-page]').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
  const unread = window.Utils.unreadNotifCount();
  const badgeEl = document.querySelector('.nav-item[data-page="notifications"] .nav-badge');
  if (unread > 0 && !badgeEl) {
    const notifItem = document.querySelector('.nav-item[data-page="notifications"]');
    if (notifItem) notifItem.insertAdjacentHTML('beforeend', `<span class="nav-badge">${unread}</span>`);
  } else if (badgeEl) {
    if (unread > 0) badgeEl.textContent = unread;
    else badgeEl.remove();
  }
}

window.renderSidebar       = renderSidebar;
window.updateSidebarActive = updateSidebarActive;
