/* NEXA Forge — Admin Panel Shell */

const ADMIN_NAV = [
  { id: 'admin-overview',       label: 'Genel Bakış',  icon: '📊' },
  { id: 'admin-teams',          label: 'Takımlar',      icon: '👥' },
  { id: 'admin-members',        label: 'Üyeler',        icon: '👤' },
  { id: 'admin-stats',          label: 'İstatistikler', icon: '📈' },
  { id: 'admin-announcements',  label: 'Duyurular',       icon: '📢' },
  { id: 'admin-calendar',       label: 'Yarışma Takvimi', icon: '📅' },
  { id: 'admin-reports',        label: 'Raporlar',        icon: '📊' },
];

function renderAdminShell(activePageId) {
  const user    = window.nexaState?.user;
  const navHTML = ADMIN_NAV.map(n => `
    <div class="admin-nav-item${n.id === activePageId ? ' active' : ''}" data-page="${n.id}">
      <span class="admin-nav-icon">${n.icon}</span>
      <span class="admin-nav-label">${n.label}</span>
    </div>`).join('');

  return `
    <div class="admin-shell">
      <aside class="admin-sidebar">
        <div class="admin-brand">
          <div class="admin-brand-icon">NF</div>
          <div class="admin-brand-text">
            <div class="admin-brand-name">NEXA Forge</div>
            <div class="admin-brand-sub">Yönetim Paneli</div>
          </div>
        </div>
        <nav class="admin-nav">${navHTML}</nav>
        <div class="admin-sidebar-footer">
          <div class="admin-footer-user">
            <div class="admin-footer-avatar">${user?.avatar || 'AD'}</div>
            <div class="admin-footer-info">
              <div class="admin-footer-name">${user?.name || 'Admin'}</div>
              <div class="admin-footer-role">Yönetici</div>
            </div>
          </div>
          <button class="admin-logout-btn" id="admin-logout-btn" aria-label="Çıkış Yap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </button>
        </div>
      </aside>
      <div class="admin-main">
        <header class="admin-topbar">
          <div class="admin-topbar-title" id="admin-topbar-title">
            ${ADMIN_NAV.find(n => n.id === activePageId)?.label || 'Yönetim'}
          </div>
          <div class="admin-topbar-right">
            <span class="admin-topbar-badge">GÖKTİM Yöneticisi</span>
          </div>
        </header>
        <div class="admin-content" id="admin-content">
          <div class="admin-loading">Yükleniyor…</div>
        </div>
      </div>
    </div>
  `;
}

function showAdminPanel() {
  const authScreen = document.getElementById('auth-screen');
  const app        = document.getElementById('app');
  if (authScreen) authScreen.style.display = 'none';
  if (!app) return;
  window.nexaState.isAdmin = true;
  window.initTheme?.();
  app.innerHTML    = renderAdminShell('admin-overview');
  app.style.cssText = 'display:block;height:100vh;overflow:hidden';
  _bindAdminNav();

  const hash = window.location.hash.replace('#', '');
  if (hash && hash !== '') {
    const parts  = hash.split('/');
    const pageId = parts[0];
    const extra  = parts[1] || null;
    if (['admin-overview', 'admin-teams', 'admin-members', 'admin-stats', 'admin-team-detail', 'admin-announcements', 'admin-calendar', 'admin-reports'].includes(pageId)) {
      showAdminPage(pageId, extra);
      return;
    }
  }
  showAdminPage('admin-overview');
}

function showAdminPage(pageId, extra) {
  if (extra) {
    window.location.hash = `${pageId}/${extra}`;
  } else {
    window.location.hash = pageId;
  }

  document.querySelectorAll('.admin-nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === pageId);
  });
  const titleEl = document.getElementById('admin-topbar-title');
  if (titleEl) titleEl.textContent = ADMIN_NAV.find(n => n.id === pageId)?.label || 'Yönetim';

  const content = document.getElementById('admin-content');
  if (!content) return;
  content.innerHTML = '<div class="admin-loading">Yükleniyor…</div>';

  if      (pageId === 'admin-overview')       renderAdminOverview(content);
  else if (pageId === 'admin-teams')          renderAdminTeams(content);
  else if (pageId === 'admin-members')        renderAdminMembers(content);
  else if (pageId === 'admin-stats')          renderAdminStatsPage(content);
  else if (pageId === 'admin-team-detail')    renderAdminTeamDetail(content, extra);
  else if (pageId === 'admin-announcements')  renderAdminAnnouncements(content);
  else if (pageId === 'admin-calendar')       renderAdminCalendar(content);
  else if (pageId === 'admin-reports')        renderAdminReports(content);
}

function navigateAdmin(hash) {
  const page = (hash || '').replace('#', '');
  const adminPages = ['admin-overview', 'admin-teams', 'admin-members', 'admin-stats', 'admin-announcements', 'admin-calendar', 'admin-reports'];
  if (adminPages.includes(page)) showAdminPage(page);
}

function _bindAdminNav() {
  document.querySelectorAll('.admin-nav-item[data-page]').forEach(el => {
    el.addEventListener('click', () => showAdminPage(el.dataset.page));
  });
  document.getElementById('admin-logout-btn')?.addEventListener('click', async () => {
    await window.sb.auth.signOut();
    window.location.reload();
  });
}

async function renderAdminOverview(el) {
  const sb = window.sb;
  try {
    const [
      { data: teams },
      { data: allTasks },
      { count: memberCount },
      { data: recentActivity },
      { data: recentTeams },
    ] = await Promise.all([
      sb.from('teams').select('id, name, created_at'),
      sb.from('tasks').select('id, status, team_id, due_date, created_at'),
      sb.from('profiles').select('*', { count: 'exact', head: true }),
      sb.from('activity_log').select('action, target, created_at, team_id').order('created_at', { ascending: false }).limit(8),
      sb.from('teams').select('id, name, created_at').order('created_at', { ascending: false }).limit(5),
    ]);

    // ── Hesaplamalar ─────────────────────────────────────────
    const now         = new Date();
    const week7       = new Date(now); week7.setDate(week7.getDate() - 7);
    const teamCount   = (teams || []).length;
    const total       = (allTasks || []).length;
    const doneCount   = (allTasks || []).filter(t => t.status === 'done').length;
    const activeCount = total - doneCount;
    const donePct     = total ? Math.round((doneCount / total) * 100) : 0;

    const teamMap = {};
    (teams || []).forEach(t => { teamMap[t.id] = t.name; });

    const weekActCount = (recentActivity || []).filter(a => new Date(a.created_at) >= week7).length;

    // En aktif takım
    const actMap = {};
    (recentActivity || []).forEach(a => {
      if (a.team_id && new Date(a.created_at) >= week7)
        actMap[a.team_id] = (actMap[a.team_id] || 0) + 1;
    });
    let topTeamId = null, topTeamCount = 0;
    Object.entries(actMap).forEach(([tid, cnt]) => { if (cnt > topTeamCount) { topTeamId = tid; topTeamCount = cnt; } });
    const topTeamName = topTeamId ? (teamMap[topTeamId] || '—') : '—';

    // Risk takımı
    const today0 = new Date(now); today0.setHours(0, 0, 0, 0);
    const overdueMap = {};
    (allTasks || []).forEach(t => {
      if (t.status !== 'done' && t.due_date && new Date(t.due_date) < today0 && t.team_id)
        overdueMap[t.team_id] = (overdueMap[t.team_id] || 0) + 1;
    });
    let riskTeamId = null, riskCount = 0;
    Object.entries(overdueMap).forEach(([tid, cnt]) => { if (cnt > riskCount) { riskTeamId = tid; riskCount = cnt; } });
    const riskTeamName = riskTeamId ? (teamMap[riskTeamId] || '—') : '—';

    // Haftalık bar chart — son 7 gün
    const DAY_LABELS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    const dayCounts  = Array.from({ length: 7 }, (_, i) => {
      const d  = new Date(now); d.setDate(d.getDate() - (6 - i)); d.setHours(0, 0, 0, 0);
      const d1 = new Date(d); d1.setHours(23, 59, 59, 999);
      return (recentActivity || []).filter(a => { const t = new Date(a.created_at); return t >= d && t <= d1; }).length;
    });
    const maxDay = Math.max(...dayCounts, 1);

    // ── HTML ─────────────────────────────────────────────────

    const statsHTML = [
      { icon: '👥', label: 'Toplam Takım',     val: teamCount,        accentCls: 'accent-purple', iconCls: 'si-purple' },
      { icon: '👤', label: 'Toplam Üye',        val: memberCount ?? 0, accentCls: 'accent-teal',   iconCls: 'si-teal'   },
      { icon: '📋', label: 'Aktif Görev',        val: activeCount,      accentCls: 'accent-yellow', iconCls: 'si-yellow' },
      { icon: '⚡', label: 'Bu Hafta Aktivite',  val: weekActCount,     accentCls: 'accent-blue',   iconCls: 'si-blue'   },
    ].map(s => `
      <div class="admin-stat-card ${s.accentCls}">
        <div class="admin-stat-icon ${s.iconCls}">${s.icon}</div>
        <div class="admin-stat-body">
          <div class="admin-stat-value">${s.val}</div>
          <div class="admin-stat-label">${s.label}</div>
        </div>
      </div>`).join('');

    const row2HTML = `
      <div class="admin-row-3">
        <div class="admin-card" style="padding:var(--space-lg)">
          <div class="admin-section-head" style="margin-bottom:var(--space-md)">Platform Tamamlama</div>
          <div class="admin-overview-big-pct" style="color:var(--accent-secondary)">${donePct}%</div>
          <div class="admin-overview-pbar-wrap">
            <div class="admin-overview-pbar-fill" style="width:${donePct}%;background:var(--accent-secondary)"></div>
          </div>
          <div class="admin-overview-pbar-sub">${doneCount} görev tamamlandı / ${total} toplam</div>
        </div>
        <div class="admin-card" style="padding:var(--space-lg)">
          <div class="admin-section-head" style="margin-bottom:var(--space-md)">En Aktif Takım</div>
          <div class="admin-overview-card-name">${topTeamName}</div>
          <div class="admin-overview-card-sub">Bu hafta ${topTeamCount} aktivite</div>
          <span class="admin-overview-badge success">🏆 Bu hafta en aktif</span>
        </div>
        <div class="admin-card" style="padding:var(--space-lg)">
          <div class="admin-section-head" style="margin-bottom:var(--space-md)">Risk Takımı</div>
          <div class="admin-overview-card-name">${riskTeamName}</div>
          <div class="admin-overview-card-sub">${riskCount} geciken görev</div>
          ${riskTeamId
            ? '<span class="admin-overview-badge danger">⚠ Dikkat gerekiyor</span>'
            : '<span class="admin-overview-badge muted">Geciken görev yok</span>'
          }
        </div>
      </div>`;

    const barsHTML = dayCounts.map((v, i) => {
      const d   = new Date(now); d.setDate(d.getDate() - (6 - i));
      const dow = (d.getDay() + 6) % 7;
      const pct = Math.max((v / maxDay) * 100, 8);
      return `
        <div class="bar-col">
          <div class="bar-val">${v}</div>
          <div class="bar-fill${i === 6 ? ' today' : ''}" style="height:${pct}%"></div>
          <div class="bar-lbl">${DAY_LABELS[dow]}</div>
        </div>`;
    }).join('');

    const recentTeamsHTML = (recentTeams || []).length
      ? (recentTeams || []).map(t => {
          const ini  = t.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
          const date = new Date(t.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
          return `
            <div class="admin-overview-team-row" onclick="showAdminPage('admin-team-detail', '${t.id}')">
              <div class="admin-overview-team-avatar">${ini}</div>
              <div style="flex:1;min-width:0">
                <div style="font-size:13px;font-weight:600;color:var(--text-primary)">${t.name}</div>
                <div style="font-size:11px;color:var(--text-muted)">${date}</div>
              </div>
              <span style="font-size:14px;color:var(--text-muted)">›</span>
            </div>`;
        }).join('')
      : '<div class="admin-empty">Takım yok</div>';

    const ACT_COLORS = { create: 'var(--accent-secondary)', update: 'var(--accent-primary)', delete: 'var(--accent-danger)', join: 'var(--accent-warning)', upload: '#74b9ff' };
    const ACT_LABELS = { create: 'Oluşturuldu', update: 'Güncellendi', delete: 'Silindi', join: 'Katıldı', upload: 'Yüklendi' };
    const timelineHTML = (recentActivity || []).length
      ? (recentActivity || []).map(a => {
          const dotColor = ACT_COLORS[a.action] || 'var(--text-muted)';
          const lbl   = ACT_LABELS[a.action] || a.action || '—';
          const tname = teamMap[a.team_id] || '—';
          const time  = new Date(a.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
          return `
            <div class="admin-timeline-item">
              <div class="admin-timeline-dot" style="background:${dotColor}"></div>
              <div class="admin-timeline-body">
                <div class="admin-timeline-action">${lbl}${a.target ? ` — ${a.target}` : ''}</div>
                <div class="admin-timeline-target">${tname}</div>
              </div>
              <span class="admin-timeline-time">${time}</span>
            </div>`;
        }).join('')
      : '<div class="admin-empty">Aktivite kaydı yok</div>';

    el.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Genel Bakış</h2>
          <p>Platform genelinde anlık durum</p>
        </div>
      </div>
      <div class="admin-stat-strip">${statsHTML}</div>
      ${row2HTML}
      <div class="admin-row-2">
        <div class="admin-card">
          <div style="padding:var(--space-md) var(--space-lg) 0">
            <div class="admin-section-head">Haftalık Aktivite</div>
          </div>
          <div class="db-chart-area">
            <div class="bar-chart">${barsHTML}</div>
          </div>
        </div>
        <div class="admin-card">
          <div style="padding:var(--space-md) var(--space-lg);border-bottom:1px solid var(--border-subtle)">
            <div class="admin-section-head">Son Kaydolan Takımlar</div>
          </div>
          <div>${recentTeamsHTML}</div>
        </div>
      </div>
      <div class="admin-section" style="margin-bottom:0">
        <div class="admin-card">
          <div style="padding:var(--space-md) var(--space-lg);border-bottom:1px solid var(--border-subtle)">
            <div class="admin-section-head">Son Aktiviteler</div>
          </div>
          <div class="admin-timeline">${timelineHTML}</div>
        </div>
      </div>
    `;
  } catch (_) {
    el.innerHTML = '<div class="admin-empty">Veriler yüklenemedi.</div>';
  }
}

async function renderAdminMembers(el) {
  // Önce profiles'ı çek
  const { data: profiles, error: profError } = await window.sb
    .from('profiles')
    .select('id, full_name, role')
    .order('full_name');

  if (profError) throw profError;

  // Sonra team_members'ı çek
  const { data: memberships } = await window.sb
    .from('team_members')
    .select('user_id, role, team_id');

  const { data: teams } = await window.sb
    .from('teams')
    .select('id, name');

  const teamMap = {};
  (teams || []).forEach(t => { teamMap[t.id] = t.name; });

  // Her profil için takım bilgisini eşleştir
  const memberMap = {};
  (memberships || []).forEach(m => {
    memberMap[m.user_id] = {
      teamName: teamMap[m.team_id] || '—',
      teamRole: m.role || '—'
    };
  });

  const rows = (profiles || []).map(p => {
    const m = memberMap[p.id] || { teamName: '—', teamRole: '—' };
    const initials = (p.full_name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    return `
      <div class="admin-member-row">
        <div class="admin-member-avatar">${initials}</div>
        <div class="admin-member-info">
          <div class="admin-member-name">${p.full_name || '—'}</div>
        </div>
        <div class="admin-member-team">${m.teamName}</div>
        <div class="admin-member-role">${m.teamRole}</div>
      </div>
    `;
  }).join('') || '<div class="admin-empty">Üye bulunamadı</div>';

  el.innerHTML = `
    <div class="admin-page-header">
      <div class="admin-page-title">Üyeler</div>
      <div class="admin-page-sub">${(profiles || []).length} üye kayıtlı</div>
    </div>
    <div class="admin-card">
      <div class="admin-card-head">
        <span class="admin-card-title">Tüm Üyeler</span>
      </div>
      <div class="admin-member-list">${rows}</div>
    </div>
  `;
}

async function renderAdminStatsPage(el) {
  const sb = window.sb;
  try {
    const { data: tasks } = await sb.from('tasks').select('status, priority');

    const total   = (tasks || []).length;
    const statuses = { todo: 0, 'in-progress': 0, done: 0 };
    const priors   = { high: 0, medium: 0, low: 0 };
    (tasks || []).forEach(t => {
      if (statuses[t.status]  !== undefined) statuses[t.status]++;
      if (priors[t.priority]  !== undefined) priors[t.priority]++;
    });

    const statusLabels   = { todo: 'Yapılacak', 'in-progress': 'Devam Ediyor', done: 'Tamamlandı' };
    const statusColors   = { todo: 'var(--accent-primary)', 'in-progress': 'var(--accent-warning)', done: 'var(--accent-secondary)' };
    const priorityLabels = { high: 'Yüksek', medium: 'Orta', low: 'Düşük' };
    const priorityColors = { high: 'var(--accent-danger)', medium: 'var(--accent-warning)', low: 'var(--accent-secondary)' };

    const mkRows = (entries, labels, colors) => entries.map(([k, v]) => {
      const pct = total ? Math.round((v / total) * 100) : 0;
      return `
        <div class="prog-row">
          <span class="prog-label">${labels[k]}</span>
          <div class="prog-bar-wrap">
            <div class="prog-bar-fill" style="width:0%;background:${colors[k]}" data-w="${pct}"></div>
          </div>
          <span class="prog-val" style="color:${colors[k]}">${pct}%</span>
          <span class="prog-count">${v}</span>
        </div>`;
    }).join('');

    el.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h2>İstatistikler</h2>
          <p>Platform geneli görev dağılımı</p>
        </div>
      </div>
      <div class="admin-stats-grid">
        <div class="admin-card" style="padding:var(--space-lg)">
          <div class="admin-section-head" style="margin-bottom:var(--space-md)">Durum Dağılımı</div>
          <div class="progress-rows">${mkRows(Object.entries(statuses), statusLabels, statusColors)}</div>
        </div>
        <div class="admin-card" style="padding:var(--space-lg)">
          <div class="admin-section-head" style="margin-bottom:var(--space-md)">Öncelik Dağılımı</div>
          <div class="progress-rows">${mkRows(Object.entries(priors), priorityLabels, priorityColors)}</div>
        </div>
      </div>
    `;

    requestAnimationFrame(() => {
      el.querySelectorAll('.prog-bar-fill[data-w]').forEach(bar => {
        bar.style.width = bar.dataset.w + '%';
      });
    });
  } catch (_) {
    el.innerHTML = '<div class="admin-empty">Veriler yüklenemedi.</div>';
  }
}

async function renderAdminAnnouncements(el) {
  const { data: announcements } = await window.sb
    .from('notifications')
    .select('id, title, message, type, created_at, team_id, teams(name)')
    .eq('type', 'announcement')
    .order('created_at', { ascending: false })
    .limit(50);

  const { data: teams } = await window.sb
    .from('teams')
    .select('id, name')
    .order('name');

  const announcementRows = (announcements || []).map(a => `
    <div class="admin-announcement-row">
      <div class="admin-announcement-icon">📢</div>
      <div class="admin-announcement-info">
        <div class="admin-announcement-title">${a.title}</div>
        <div class="admin-announcement-message">${a.message || ''}</div>
        <div class="admin-announcement-meta">
          ${a.teams?.name ? `<span>${a.teams.name}</span> · ` : '<span>Tüm Takımlar</span> · '}
          <span>${new Date(a.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>
    </div>
  `).join('') || '<div class="admin-empty">Henüz duyuru gönderilmedi</div>';

  const teamOptions = `<option value="all">Tüm Takımlar</option>` +
    (teams || []).map(t => `<option value="${t.id}">${t.name}</option>`).join('');

  el.innerHTML = `
    <div class="admin-page-header">
      <div class="admin-page-title">Duyurular</div>
      <div class="admin-page-sub">Takımlara duyuru ve bildirim gönder</div>
    </div>

    <div class="admin-announcement-composer admin-card">
      <div class="admin-card-head">
        <span class="admin-card-title">Yeni Duyuru</span>
      </div>
      <div class="admin-composer-body">
        <div class="admin-composer-row">
          <label class="admin-composer-label">Hedef</label>
          <select class="admin-composer-select" id="ann-target">
            ${teamOptions}
          </select>
        </div>
        <div class="admin-composer-row">
          <label class="admin-composer-label">Başlık</label>
          <input class="admin-composer-input" id="ann-title" type="text" placeholder="Duyuru başlığı…" maxlength="100">
        </div>
        <div class="admin-composer-row">
          <label class="admin-composer-label">Mesaj</label>
          <textarea class="admin-composer-textarea" id="ann-message" placeholder="Duyuru içeriği…" rows="3" maxlength="500"></textarea>
        </div>
        <div class="admin-composer-footer">
          <span class="admin-composer-hint">Seçilen takımın tüm üyelerine bildirim olarak gönderilir</span>
          <button class="admin-send-btn" onclick="sendAnnouncement()">Gönder →</button>
        </div>
      </div>
    </div>

    <div class="admin-card" style="margin-top: var(--space-lg)">
      <div class="admin-card-head">
        <span class="admin-card-title">Gönderilen Duyurular</span>
        <span class="admin-card-action">${(announcements || []).length} duyuru</span>
      </div>
      <div class="admin-announcement-list">${announcementRows}</div>
    </div>
  `;
}

async function sendAnnouncement() {
  const targetEl  = document.getElementById('ann-target');
  const titleEl   = document.getElementById('ann-title');
  const messageEl = document.getElementById('ann-message');
  const btn       = document.querySelector('.admin-send-btn');

  const target  = targetEl?.value;
  const title   = titleEl?.value?.trim();
  const message = messageEl?.value?.trim();

  if (!title) { alert('Başlık boş olamaz'); return; }

  btn.disabled = true;
  btn.textContent = 'Gönderiliyor…';

  try {
    let userIds = [];
    if (target === 'all') {
      const { data: profiles } = await window.sb.from('profiles').select('id');
      userIds = (profiles || []).map(p => p.id);
    } else {
      const { data: members } = await window.sb
        .from('team_members')
        .select('user_id')
        .eq('team_id', target);
      userIds = (members || []).map(m => m.user_id);
    }

    const rows = userIds.map(uid => ({
      user_id: uid,
      team_id: target === 'all' ? null : target,
      type:    'announcement',
      title:   title,
      message: message || '',
      read:    false,
    }));

    if (rows.length > 0) {
      const { error } = await window.sb.from('notifications').insert(rows);
      if (error) throw error;
    }

    btn.textContent = '✓ Gönderildi';
    titleEl.value   = '';
    messageEl.value = '';
    setTimeout(() => showAdminPage('admin-announcements'), 1000);
  } catch (err) {
    alert('Hata: ' + err.message);
    btn.disabled    = false;
    btn.textContent = 'Gönder →';
  }
}

async function renderAdminCalendar(el) {
  const { data: events } = await window.sb
    .from('events')
    .select('id, title, date, type, team_id, teams(name)')
    .order('date', { ascending: true });

  const { data: teams } = await window.sb
    .from('teams')
    .select('id, name')
    .order('name');

  const TEAM_COLORS = [
    '#6c63ff','#00d4aa','#ffa502','#ff4757','#4fc3f7',
    '#a29bfe','#55efc4','#fdcb6e','#ff7675','#74b9ff',
  ];
  const teamColorMap = {};
  (teams || []).forEach((t, i) => { teamColorMap[t.id] = TEAM_COLORS[i % TEAM_COLORS.length]; });

  const now = new Date();
  let currentYear  = now.getFullYear();
  let currentMonth = now.getMonth();

  const hash = window.location.hash;
  const calMatch = hash.match(/admin-calendar\/(\d{4})-(\d{2})/);
  if (calMatch) {
    currentYear  = parseInt(calMatch[1]);
    currentMonth = parseInt(calMatch[2]) - 1;
  }

  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay  = new Date(currentYear, currentMonth + 1, 0);
  const startDow = (firstDay.getDay() + 6) % 7;
  const MONTHS   = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  const DAYS     = ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];

  const eventsByDay = {};
  (events || []).forEach(e => {
    const d = new Date(e.date);
    if (d.getFullYear() === currentYear && d.getMonth() === currentMonth) {
      const key = d.getDate();
      if (!eventsByDay[key]) eventsByDay[key] = [];
      eventsByDay[key].push(e);
    }
  });

  const totalCells = Math.ceil((startDow + lastDay.getDate()) / 7) * 7;
  let cellsHTML = '';
  for (let i = 0; i < totalCells; i++) {
    const dayNum   = i - startDow + 1;
    const isValid  = dayNum >= 1 && dayNum <= lastDay.getDate();
    const isToday  = isValid && dayNum === now.getDate() && currentMonth === now.getMonth() && currentYear === now.getFullYear();
    const dayEvents = isValid ? (eventsByDay[dayNum] || []) : [];

    const eventsHTML = dayEvents.slice(0, 3).map(e => `
      <div class="admin-cal-event ${e.type}" style="background:${teamColorMap[e.team_id] || 'var(--accent-primary)'}22;border-left:3px solid ${teamColorMap[e.team_id] || 'var(--accent-primary)'}">
        <span class="admin-cal-event-name">${e.title}</span>
        <span class="admin-cal-event-team">${e.teams?.name || ''}</span>
        <button class="admin-cal-event-delete" onclick="event.stopPropagation();deleteAdminEvent('${e.id}')">×</button>
      </div>`).join('');
    const moreHTML = dayEvents.length > 3 ? `<div class="admin-cal-more">+${dayEvents.length - 3} daha</div>` : '';

    cellsHTML += `
      <div class="admin-cal-cell ${!isValid ? 'empty' : ''} ${isToday ? 'today' : ''}">
        ${isValid ? `<div class="admin-cal-day-num ${isToday ? 'today' : ''}">${dayNum}</div>` : ''}
        ${eventsHTML}
        ${moreHTML}
      </div>`;
  }

  const upcoming = (events || []).filter(e => new Date(e.date) >= now).slice(0, 10);
  const TYPE_LABELS = { deadline: 'Son Tarih', meeting: 'Toplantı', milestone: 'Milestone' };

  const upcomingHTML = upcoming.map(e => {
    const d        = new Date(e.date);
    const daysLeft = Math.ceil((d - now) / 86400000);
    const color    = teamColorMap[e.team_id] || 'var(--accent-primary)';
    return `
      <div class="admin-upcoming-row">
        <div class="admin-upcoming-dot" style="background:${color}"></div>
        <div class="admin-upcoming-info">
          <div class="admin-upcoming-title">${e.title}</div>
          <div class="admin-upcoming-meta">${e.teams?.name || '—'} · ${TYPE_LABELS[e.type] || e.type}</div>
        </div>
        <div class="admin-upcoming-days ${daysLeft <= 7 ? 'urgent' : ''}">${daysLeft} gün</div>
        <button class="admin-upcoming-delete" onclick="deleteAdminEvent('${e.id}')">×</button>
      </div>`;
  }).join('') || '<div class="admin-empty">Yaklaşan etkinlik yok</div>';

  const legendHTML = (teams || []).map(t => `
    <div class="admin-cal-legend-item">
      <div class="admin-cal-legend-dot" style="background:${teamColorMap[t.id]}"></div>
      <span>${t.name}</span>
    </div>`).join('');

  const prevMonth = currentMonth === 0
    ? `${currentYear - 1}-12`
    : `${currentYear}-${String(currentMonth).padStart(2, '0')}`;
  const nextMonth = currentMonth === 11
    ? `${currentYear + 1}-01`
    : `${currentYear}-${String(currentMonth + 2).padStart(2, '0')}`;

  el.innerHTML = `
    <div class="admin-page-header">
      <div>
        <div class="admin-page-title">Yarışma Takvimi</div>
        <div class="admin-page-sub">Tüm takımların etkinlikleri</div>
      </div>
      <button class="admin-primary-btn" onclick="openAdminAddEventModal()">+ Etkinlik Ekle</button>
    </div>

    <div class="admin-calendar-layout">
      <div class="admin-calendar-main">
        <div class="admin-card">
          <div class="admin-card-head">
            <button class="admin-cal-nav" onclick="window.location.hash='admin-calendar/${prevMonth}';showAdminPage('admin-calendar')">←</button>
            <span class="admin-card-title">${MONTHS[currentMonth]} ${currentYear}</span>
            <button class="admin-cal-nav" onclick="window.location.hash='admin-calendar/${nextMonth}';showAdminPage('admin-calendar')">→</button>
          </div>
          <div class="admin-cal-grid">
            ${DAYS.map(d => `<div class="admin-cal-header-cell">${d}</div>`).join('')}
            ${cellsHTML}
          </div>
          <div class="admin-cal-legend">${legendHTML}</div>
        </div>
      </div>

      <div class="admin-calendar-side">
        <div class="admin-card">
          <div class="admin-card-head">
            <span class="admin-card-title">Yaklaşan Etkinlikler</span>
            <span class="admin-card-action">${upcoming.length} etkinlik</span>
          </div>
          <div class="admin-upcoming-list">${upcomingHTML}</div>
        </div>
      </div>
    </div>
  `;
}

function openAdminAddEventModal() {
  const existingModal = document.getElementById('admin-event-modal');
  if (existingModal) existingModal.remove();

  window.sb.from('teams').select('id, name').order('name').then(({ data: teams }) => {
    const teamOptions = (teams || []).map(t =>
      `<option value="${t.id}">${t.name}</option>`
    ).join('');

    const modal = document.createElement('div');
    modal.id = 'admin-event-modal';
    modal.className = 'admin-modal-overlay';
    modal.innerHTML = `
      <div class="admin-modal">
        <div class="admin-modal-head">
          <span class="admin-modal-title">Yeni Etkinlik</span>
          <button class="admin-modal-close" onclick="document.getElementById('admin-event-modal').remove()">×</button>
        </div>
        <div class="admin-modal-body">
          <div class="admin-composer-row">
            <label class="admin-composer-label">Takım</label>
            <select class="admin-composer-select" id="evt-team">
              ${teamOptions}
            </select>
          </div>
          <div class="admin-composer-row">
            <label class="admin-composer-label">Başlık</label>
            <input class="admin-composer-input" id="evt-title" type="text" placeholder="Etkinlik adı…">
          </div>
          <div class="admin-composer-row">
            <label class="admin-composer-label">Tarih</label>
            <input class="admin-composer-input" id="evt-date" type="date">
          </div>
          <div class="admin-composer-row">
            <label class="admin-composer-label">Tür</label>
            <select class="admin-composer-select" id="evt-type">
              <option value="meeting">Toplantı</option>
              <option value="deadline">Son Tarih</option>
              <option value="milestone">Milestone</option>
            </select>
          </div>
        </div>
        <div class="admin-modal-footer">
          <button class="admin-ghost-btn" onclick="document.getElementById('admin-event-modal').remove()">İptal</button>
          <button class="admin-send-btn" onclick="saveAdminEvent()">Kaydet</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
  });
}

async function saveAdminEvent() {
  const teamId = document.getElementById('evt-team')?.value;
  const title  = document.getElementById('evt-title')?.value?.trim();
  const date   = document.getElementById('evt-date')?.value;
  const type   = document.getElementById('evt-type')?.value;
  const btn    = document.querySelector('#admin-event-modal .admin-send-btn');

  if (!title || !date) { alert('Başlık ve tarih zorunlu'); return; }

  btn.disabled = true;
  btn.textContent = 'Kaydediliyor…';

  const { error } = await window.sb.from('events').insert({
    team_id:    teamId,
    title:      title,
    date:       date,
    type:       type,
    created_by: window.nexaState?.user?.id,
  });

  if (error) {
    alert('Hata: ' + error.message);
    btn.disabled = false;
    btn.textContent = 'Kaydet';
    return;
  }

  document.getElementById('admin-event-modal')?.remove();
  showAdminPage('admin-calendar');
}

async function deleteAdminEvent(eventId) {
  if (!confirm('Bu etkinliği silmek istediğine emin misin?')) return;
  const { error } = await window.sb.from('events').delete().eq('id', eventId);
  if (error) { alert('Hata: ' + error.message); return; }
  showAdminPage('admin-calendar');
}

async function renderAdminReports(el) {
  el.innerHTML = '<div class="admin-loading">Raporlar hazırlanıyor…</div>';

  const now = new Date();
  const weekAgo = new Date(now - 7 * 86400000).toISOString();
  const monthAgo = new Date(now - 30 * 86400000).toISOString();

  const [
    { data: teams },
    { data: allTasks },
    { data: members },
    { data: recentActivity },
  ] = await Promise.all([
    window.sb.from('teams').select('id, name'),
    window.sb.from('tasks').select('id, team_id, status, due_date, assigned_to, created_at'),
    window.sb.from('team_members').select('team_id, user_id, profiles(full_name)'),
    window.sb.from('activity_log').select('team_id, created_at').gte('created_at', monthAgo),
  ]);

  const total     = (allTasks || []).length;
  const done      = (allTasks || []).filter(t => t.status === 'done').length;
  const inProg    = (allTasks || []).filter(t => t.status === 'in-progress').length;
  const overdue   = (allTasks || []).filter(t => t.status !== 'done' && t.due_date && new Date(t.due_date) < now).length;
  const pct       = total ? Math.round((done / total) * 100) : 0;
  const weekTasks = (allTasks || []).filter(t => t.status === 'done' && t.created_at >= weekAgo).length;

  const weeks = [3, 2, 1, 0].map(weeksAgo => {
    const start = new Date(now - (weeksAgo + 1) * 7 * 86400000);
    const end   = new Date(now - weeksAgo * 7 * 86400000);
    const count = (allTasks || []).filter(t =>
      t.status === 'done' &&
      new Date(t.created_at) >= start &&
      new Date(t.created_at) < end
    ).length;
    return { label: `${weeksAgo === 0 ? 'Bu hafta' : weeksAgo === 1 ? 'Geçen hafta' : `${weeksAgo + 1} hafta önce`}`, count };
  });
  const maxWeek = Math.max(...weeks.map(w => w.count), 1);
  const weekBarsHTML = weeks.map((w, i) => `
    <div class="bar-col">
      <div class="bar-val">${w.count}</div>
      <div class="bar-fill${i === 3 ? ' today' : ''}" style="height:${Math.max((w.count / maxWeek) * 100, 8)}%"></div>
      <div class="bar-lbl" style="font-size:10px;white-space:nowrap">${w.label}</div>
    </div>
  `).join('');

  const teamStats = (teams || []).map(t => {
    const tTasks    = (allTasks || []).filter(tk => tk.team_id === t.id);
    const tTotal    = tTasks.length;
    const tDone     = tTasks.filter(tk => tk.status === 'done').length;
    const tOverdue  = tTasks.filter(tk => tk.status !== 'done' && tk.due_date && new Date(tk.due_date) < now).length;
    const tPct      = tTotal ? Math.round((tDone / tTotal) * 100) : 0;
    const tMembers  = (members || []).filter(m => m.team_id === t.id).length;
    const tActivity = (recentActivity || []).filter(a => a.team_id === t.id).length;
    return { ...t, tTotal, tDone, tOverdue, tPct, tMembers, tActivity };
  }).sort((a, b) => b.tPct - a.tPct);

  const best  = teamStats[0];
  const worst = teamStats[teamStats.length - 1];

  const tableRowsHTML = teamStats.map((t, i) => `
    <div class="admin-report-table-row">
      <div class="admin-report-rank ${i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''}">${i + 1}</div>
      <div class="admin-report-team-name">${t.name}</div>
      <div class="admin-report-cell">
        <div class="admin-report-mini-bar">
          <div class="admin-report-mini-fill" style="width:${t.tPct}%;background:${t.tPct >= 70 ? 'var(--accent-secondary)' : t.tPct >= 40 ? 'var(--accent-warning)' : 'var(--accent-danger)'}"></div>
        </div>
        <span style="color:${t.tPct >= 70 ? 'var(--accent-secondary)' : t.tPct >= 40 ? 'var(--accent-warning)' : 'var(--accent-danger)'};font-weight:600;font-size:13px">${t.tPct}%</span>
      </div>
      <div class="admin-report-cell center">${t.tTotal}</div>
      <div class="admin-report-cell center ${t.tOverdue > 0 ? 'danger' : ''}">${t.tOverdue}</div>
      <div class="admin-report-cell center">${t.tMembers}</div>
      <div class="admin-report-cell center">${t.tActivity}</div>
    </div>
  `).join('');

  const memberTaskMap = {};
  (allTasks || []).filter(t => t.status === 'done' && t.assigned_to).forEach(t => {
    memberTaskMap[t.assigned_to] = (memberTaskMap[t.assigned_to] || 0) + 1;
  });
  const topMembers = Object.entries(memberTaskMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([uid, count]) => {
      const member = (members || []).find(m => m.user_id === uid);
      const name   = member?.profiles?.full_name || '—';
      const team   = (teams || []).find(t => t.id === member?.team_id)?.name || '—';
      return { name, team, count };
    });

  const topMembersHTML = topMembers.map((m, i) => `
    <div class="admin-report-member-row">
      <div class="admin-report-rank ${i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''}">${i + 1}</div>
      <div class="admin-report-team-name">${m.name}</div>
      <div class="admin-report-cell">${m.team}</div>
      <div class="admin-report-cell center" style="color:var(--accent-secondary);font-weight:700">${m.count} görev</div>
    </div>
  `).join('') || '<div class="admin-empty">Veri yok</div>';

  el.innerHTML = `
    <div class="admin-page-header">
      <div class="admin-page-title">Raporlar</div>
      <div class="admin-page-sub">Platform geneli ve takım bazlı performans analizi</div>
    </div>

    <div class="admin-stat-grid" style="grid-template-columns: repeat(4,1fr); margin-bottom: var(--space-lg)">
      <div class="admin-stat-card teal">
        <div class="admin-stat-icon">✓</div>
        <div class="admin-stat-val">${weekTasks}</div>
        <div class="admin-stat-lbl">Bu Hafta Tamamlanan</div>
      </div>
      <div class="admin-stat-card purple">
        <div class="admin-stat-icon">📊</div>
        <div class="admin-stat-val">${pct}%</div>
        <div class="admin-stat-lbl">Platform Tamamlama</div>
      </div>
      <div class="admin-stat-card red">
        <div class="admin-stat-icon">⚠</div>
        <div class="admin-stat-val">${overdue}</div>
        <div class="admin-stat-lbl">Toplam Geciken</div>
      </div>
      <div class="admin-stat-card amber">
        <div class="admin-stat-icon">⚡</div>
        <div class="admin-stat-val">${inProg}</div>
        <div class="admin-stat-lbl">Devam Eden</div>
      </div>
    </div>

    <div class="admin-reports-row" style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-lg);margin-bottom:var(--space-lg)">
      <div class="admin-card">
        <div class="admin-card-head">
          <span class="admin-card-title">Haftalık Tamamlama Trendi</span>
          <span class="admin-card-action">son 4 hafta</span>
        </div>
        <div class="db-chart-area">
          <div class="bar-chart">${weekBarsHTML}</div>
        </div>
      </div>

      <div class="admin-card">
        <div class="admin-card-head">
          <span class="admin-card-title">Öne Çıkanlar</span>
        </div>
        <div style="padding:var(--space-lg);display:flex;flex-direction:column;gap:var(--space-md)">
          <div class="admin-report-highlight success">
            <div class="admin-report-highlight-icon">🏆</div>
            <div>
              <div class="admin-report-highlight-label">En İyi Performans</div>
              <div class="admin-report-highlight-val">${best?.name || '—'} — ${best?.tPct || 0}%</div>
            </div>
          </div>
          <div class="admin-report-highlight danger">
            <div class="admin-report-highlight-icon">⚠</div>
            <div>
              <div class="admin-report-highlight-label">Dikkat Gerektiren</div>
              <div class="admin-report-highlight-val">${worst?.name || '—'} — ${worst?.tPct || 0}%</div>
            </div>
          </div>
          <div class="admin-report-highlight info">
            <div class="admin-report-highlight-icon">📋</div>
            <div>
              <div class="admin-report-highlight-label">Toplam Görev</div>
              <div class="admin-report-highlight-val">${done} tamamlandı / ${total} toplam</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="admin-card" style="margin-bottom:var(--space-lg)">
      <div class="admin-card-head">
        <span class="admin-card-title">Takım Performans Sıralaması</span>
        <span class="admin-card-action">${teamStats.length} takım</span>
      </div>
      <div class="admin-report-table-header">
        <div class="admin-report-rank">#</div>
        <div class="admin-report-team-name">Takım</div>
        <div class="admin-report-cell">Tamamlama</div>
        <div class="admin-report-cell center">Görev</div>
        <div class="admin-report-cell center">Geciken</div>
        <div class="admin-report-cell center">Üye</div>
        <div class="admin-report-cell center">Aktivite</div>
      </div>
      ${tableRowsHTML || '<div class="admin-empty">Veri yok</div>'}
    </div>

    <div class="admin-card">
      <div class="admin-card-head">
        <span class="admin-card-title">En Çok Görev Tamamlayan Üyeler</span>
        <span class="admin-card-action">top 5</span>
      </div>
      <div class="admin-report-table-header">
        <div class="admin-report-rank">#</div>
        <div class="admin-report-team-name">İsim</div>
        <div class="admin-report-cell">Takım</div>
        <div class="admin-report-cell center">Tamamlanan</div>
      </div>
      ${topMembersHTML}
    </div>
  `;
}

window.showAdminPanel           = showAdminPanel;
window.showAdminPage            = showAdminPage;
window.navigateAdmin            = navigateAdmin;
window.renderAdminShell         = renderAdminShell;
window.renderAdminOverview      = renderAdminOverview;
window.renderAdminMembers       = renderAdminMembers;
window.renderAdminStatsPage     = renderAdminStatsPage;
window.renderAdminAnnouncements = renderAdminAnnouncements;
window.sendAnnouncement         = sendAnnouncement;
window.renderAdminCalendar      = renderAdminCalendar;
window.openAdminAddEventModal        = openAdminAddEventModal;
window.saveAdminEvent           = saveAdminEvent;
window.deleteAdminEvent         = deleteAdminEvent;
window.renderAdminReports       = renderAdminReports;
