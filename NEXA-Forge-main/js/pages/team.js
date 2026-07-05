/* NEXA Forge — Takım Üyeleri */

const teamPage = {
  render() {
    const S = window.nexaState;

    function memberCard(m) {
      const total = m.activeTasks + m.completedTasks;
      const pct   = total ? Math.round((m.completedTasks / total) * 100) : 0;
      const roleClass = { Lider: 'role-lider', Üye: 'role-uye', Gözlemci: 'role-gozlemci' }[m.role] || 'badge-neutral';
      const statusLabel = { online: '🟢 Çevrimiçi', offline: '⚫ Çevrimdışı', busy: '🔴 Meşgul' }[m.status];
      return `
        <div class="member-card">
          <div class="mc-top">
            <div class="mc-avatar-wrap">
              <div class="avatar avatar-lg" style="${Utils.avatarStyle(m.color)}">${m.avatar}</div>
              <div class="mc-status-dot ${m.status}"></div>
            </div>
            <div class="mc-actions">
              ${window.UserRole?.canManageMembers() !== false ? `<button class="btn btn-icon-sm btn-ghost" aria-label="Düzenle" data-edit-member="${m.id}" data-tip="Düzenle">${Icons.edit}</button>` : ''}
              ${m.id !== S.user.id && window.UserRole?.canManageMembers() !== false ? `<button class="btn btn-icon-sm btn-ghost" style="color:var(--accent-danger)" aria-label="Çıkar" data-remove-member="${m.id}" data-tip="Çıkar">${Icons.trash}</button>` : ''}
            </div>
          </div>
          <div class="mc-name">${m.name}</div>
          <div style="display:flex;align-items:center;gap:var(--space-sm);margin-bottom:var(--space-md)">
            <span class="badge ${roleClass}">${m.role}</span>
            <span style="font-size:11px;color:var(--text-muted)">${statusLabel}</span>
          </div>
          <div class="mc-email">${Icons.mail} ${m.email}</div>
          <div class="mc-stats">
            <div class="mc-stat"><div class="mc-stat-val" style="color:var(--accent-warning)">${m.activeTasks}</div><div class="mc-stat-lbl">Aktif</div></div>
            <div class="mc-stat"><div class="mc-stat-val" style="color:var(--accent-secondary)">${m.completedTasks}</div><div class="mc-stat-lbl">Tamamlandı</div></div>
            <div class="mc-stat"><div class="mc-stat-val" style="color:var(--text-primary)">${total}</div><div class="mc-stat-lbl">Toplam</div></div>
          </div>
          <div class="mc-footer">
            <span style="font-size:11px;color:var(--text-muted)">Tamamlama oranı</span>
            <span style="font-size:13px;font-weight:700;color:var(--accent-secondary)">${pct}%</span>
          </div>
          <div class="progress-bar" style="margin-top:8px">
            <div class="progress-fill ${pct >= 70 ? 'success' : pct >= 40 ? 'warning' : 'danger'}" style="width:${pct}%"></div>
          </div>
        </div>`;
    }

    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Takım Üyeleri</h2>
          <p>${S.members.length} üye · ${S.members.filter(m=>m.status==='online').length} çevrimiçi</p>
        </div>
        <div class="page-header-right">
          ${window.UserRole?.canManageMembers() !== false ? `
          <div id="invite-chip" title="Kopyala" style="display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:var(--radius-full);background:var(--bg-tertiary);border:1px solid var(--border-default);font-family:var(--font-mono);font-size:12px;font-weight:600;color:var(--text-secondary);cursor:pointer;user-select:none;transition:color var(--t-base)">
            ${S.team.inviteCode || '…'}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          </div>
          <button class="btn btn-primary" id="btn-invite" aria-label="Davet kodunu kopyala">
            ${Icons.link} Davet Kodunu Kopyala
          </button>` : ''}
        </div>
      </div>
      <div class="team-grid">
        ${S.members.length
          ? S.members.map(memberCard).join('')
          : `<div style="grid-column:1/-1;padding:var(--space-2xl);text-align:center;color:var(--text-muted);font-size:14px">
               Henüz takım üyesi yok. Davet linki ile üye ekleyebilirsiniz.
             </div>`
        }
      </div>
    `;
  },

  init() {
    const S = window.nexaState;

    document.getElementById('btn-invite')?.addEventListener('click', () => {
      const inviteCode = window.nexaState.team.inviteCode;
      const btn = document.getElementById('btn-invite');
      navigator.clipboard.writeText(inviteCode).then(() => {
        btn.textContent = '✓ Kopyalandı';
        setTimeout(() => { btn.innerHTML = `${Icons.link} Davet Kodunu Kopyala`; }, 2000);
      });
    });

    document.getElementById('invite-chip')?.addEventListener('click', () => {
      const inviteCode = window.nexaState.team.inviteCode;
      const chip = document.getElementById('invite-chip');
      navigator.clipboard.writeText(inviteCode).then(() => {
        chip.style.color = 'var(--accent-secondary)';
        setTimeout(() => { chip.style.color = ''; }, 1500);
      });
    });

    document.querySelectorAll('[data-remove-member]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.removeMember;
        const m  = S.members.find(x => String(x.id) === id);
        if (!m) return;
        confirmModal({
          title: 'Üyeyi Çıkar',
          message: `<strong>${m.name}</strong> kişisini takımdan çıkarmak istediğinize emin misiniz?`,
          confirmLabel: 'Çıkar', danger: true,
          onConfirm: () => { S.members = S.members.filter(x => x.id !== id); renderPage('team'); }
        });
      });
    });

    document.querySelectorAll('[data-edit-member]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.editMember;
        const m  = S.members.find(x => String(x.id) === id);
        if (m) openEditMemberModal(m);
      });
    });

    if (!window._nexaDataLoaded && nexaState.team.id) {
      (async () => {
        await window.loadTeamData();
        window._nexaDataLoaded = true;
        renderPage('team');
      })();
    }
  }
};
registerPage('team', teamPage);


function openEditMemberModal(m) {
  openModal({
    title: 'Üyeyi Düzenle',
    content: `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-md)">
        <div class="input-group"><label class="input-label">Ad</label><input class="input" id="em-name" value="${m.name}" /></div>
        <div class="input-group"><label class="input-label">E-posta</label><input class="input" id="em-email" value="${m.email}" /></div>
      </div>
      <div class="input-group">
        <label class="input-label">Rol</label>
        <select class="select" id="em-role">
          <option value="Üye"${m.role==='Üye'?' selected':''}>Üye</option>
          <option value="Lider"${m.role==='Lider'?' selected':''}>Lider</option>
          <option value="Gözlemci"${m.role==='Gözlemci'?' selected':''}>Gözlemci</option>
        </select>
      </div>
    `,
    footer: `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" id="update-member-btn">${Icons.check} Kaydet</button>
    `,
  });

  document.getElementById('update-member-btn')?.addEventListener('click', () => {
    m.name  = document.getElementById('em-name').value.trim() || m.name;
    m.email = document.getElementById('em-email').value.trim() || m.email;
    m.role  = document.getElementById('em-role').value;
    closeModal();
    renderPage('team');
  });
}
