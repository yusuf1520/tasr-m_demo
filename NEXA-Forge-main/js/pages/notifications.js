/* NEXA Forge — Bildirimler */

registerPage('notifications', {
  render() {
    return `
      <div class="notif-layout">
        <div class="page-header">
          <div class="page-header-left">
            <h2>Bildirimler</h2>
            <p id="notif-count-desc"></p>
          </div>
          <div class="page-header-right">
            <button class="btn btn-secondary" id="btn-mark-all">${Icons.check} Tümünü Okundu İşaretle</button>
            <button class="btn btn-ghost btn-sm" id="btn-clear-all" style="color:var(--accent-danger)">Tümünü Temizle</button>
          </div>
        </div>
        <div id="notif-list"></div>
      </div>
    `;
  },

  init() {
    renderNotifList();

    document.getElementById('btn-mark-all')?.addEventListener('click', () => {
      window.nexaState.notifications.forEach(n => n.read = true);
      renderNotifList();
      updateSidebarActive(getPage());
      renderHeader(getPage());
    });

    document.getElementById('btn-clear-all')?.addEventListener('click', () => {
      confirmModal({
        title: 'Bildirimleri Temizle', danger: true,
        message: 'Tüm bildirimleri silmek istediğinize emin misiniz?',
        confirmLabel: 'Temizle',
        onConfirm: () => {
          window.nexaState.notifications = [];
          renderNotifList();
          updateSidebarActive(getPage());
          renderHeader(getPage());
        }
      });
    });
  }
});

function renderNotifList() {
  const S    = window.nexaState;
  const list = document.getElementById('notif-list');
  const desc = document.getElementById('notif-count-desc');
  if (!list) return;

  const unread = S.notifications.filter(n => !n.read).length;
  if (desc) desc.textContent = `${unread} okunmamış · ${S.notifications.length} toplam`;

  const TYPE_ICONS = {
    task:      { emoji: '📋', bg: 'rgba(108,99,255,.15)' },
    deadline:  { emoji: '⏰', bg: 'rgba(255,71,87,.15)'  },
    team:      { emoji: '👥', bg: 'rgba(0,212,170,.15)'  },
    comment:   { emoji: '💬', bg: 'rgba(253,121,168,.15)'},
    milestone: { emoji: '🎯', bg: 'rgba(255,165,2,.15)'  },
  };

  if (!S.notifications.length) {
    list.innerHTML = `
      <div class="empty-state">
        ${Icons.bell}
        <h3>Bildirim yok</h3>
        <p>Yeni aktiviteler burada görünecek</p>
      </div>`;
    return;
  }

  const unreadItems = S.notifications.filter(n => !n.read);
  const readItems   = S.notifications.filter(n =>  n.read);

  function notifItemHTML(n) {
    const type = TYPE_ICONS[n.type] || { emoji: '🔔', bg: 'rgba(108,99,255,.15)' };
    return `
      <div class="notif-item${n.read ? '' : ' unread'}" data-notif-id="${n.id}" role="button" tabindex="0">
        <div class="notif-icon-wrap nt-${n.type}" style="background:${type.bg}">${type.emoji}</div>
        <div class="notif-body">
          <div class="notif-title">${n.title}</div>
          <div class="notif-message">${n.message}</div>
          <div class="notif-time">${Icons.clock} ${n.time}</div>
        </div>
        ${!n.read ? '<div class="unread-dot"></div>' : ''}
        <button class="btn btn-icon-sm btn-ghost" aria-label="Sil" data-del-notif="${n.id}" style="flex-shrink:0;margin-left:var(--space-sm);color:var(--text-muted)">${Icons.trash}</button>
      </div>`;
  }

  list.innerHTML = `
    ${unreadItems.length ? `<div class="notif-group-label">Okunmamış (${unreadItems.length})</div>${unreadItems.map(notifItemHTML).join('')}` : ''}
    ${readItems.length   ? `<div class="notif-group-label">Okunmuş</div>${readItems.map(notifItemHTML).join('')}` : ''}
  `;

  list.querySelectorAll('.notif-item[data-notif-id]').forEach(el => {
    el.addEventListener('click', e => {
      if (e.target.closest('[data-del-notif]')) return;
      const n = S.notifications.find(x => x.id === +el.dataset.notifId);
      if (n && !n.read) {
        n.read = true;
        renderNotifList();
        updateSidebarActive(getPage());
        renderHeader(getPage());
      }
    });
    el.addEventListener('keydown', e => { if (e.key === 'Enter') el.click(); });
  });

  list.querySelectorAll('[data-del-notif]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = +btn.dataset.delNotif;
      S.notifications = S.notifications.filter(n => n.id !== id);
      renderNotifList();
      updateSidebarActive(getPage());
      renderHeader(getPage());
    });
  });
}
