/* NEXA Forge — Yönetim Paneli */

const ADMIN_PAGES = ['admin-overview', 'admin-teams', 'admin-members', 'admin-stats'];

function renderAdminSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;
  sidebar.innerHTML = `
    <div class="sidebar-logo">
      <div class="logo-icon">NF</div>
      <div class="logo-text">NEXA <span>Forge</span></div>
    </div>
    <nav class="sidebar-nav">
      <div class="nav-section">
        <span class="nav-section-label">Yönetim</span>
        <div class="nav-item ${getAdminPage()==='admin-overview'?'active':''}" data-admin-page="admin-overview">
          <span class="nav-icon">${Icons.home}</span><span>Genel Bakış</span>
        </div>
        <div class="nav-item ${getAdminPage()==='admin-teams'?'active':''}" data-admin-page="admin-teams">
          <span class="nav-icon">${Icons.team}</span><span>Takımlar</span>
        </div>
        <div class="nav-item ${getAdminPage()==='admin-members'?'active':''}" data-admin-page="admin-members">
          <span class="nav-icon">${Icons.user}</span><span>Üyeler</span>
        </div>
        <div class="nav-item ${getAdminPage()==='admin-stats'?'active':''}" data-admin-page="admin-stats">
          <span class="nav-icon">${Icons.zap}</span><span>İstatistikler</span>
        </div>
      </div>
    </nav>
    <div class="sidebar-footer">
      <div class="sidebar-user" id="admin-logout-btn" role="button" tabindex="0">
        <div class="u-avatar" style="background:linear-gradient(135deg,#6c63ff,#00d4aa)">G</div>
        <div style="flex:1;min-width:0">
          <div class="u-name">GÖKTİM Yönetici</div>
          <div class="u-role">Admin</div>
        </div>
        <span style="color:var(--text-muted)">${Icons.logOut}</span>
      </div>
    </div>
  `;

  sidebar.querySelectorAll('[data-admin-page]').forEach(el => {
    el.addEventListener('click', () => navigateAdmin(el.dataset.adminPage));
  });

  document.getElementById('admin-logout-btn')?.addEventListener('click', async () => {
    await window.sb.auth.signOut();
  });
}

function renderAdminHeader(page) {
  const titles = {
    'admin-overview': { title: 'Genel Bakış',  desc: 'Platform genelinde özet istatistikler' },
    'admin-teams':    { title: 'Takımlar',      desc: 'Tüm kayıtlı takımları görüntüle ve takip et' },
    'admin-members':  { title: 'Üyeler',        desc: 'Tüm platform üyeleri' },
    'admin-stats':    { title: 'İstatistikler', desc: 'Detaylı platform metrikleri' },
  };
  const meta = titles[page] || { title: 'Yönetim', desc: '' };
  const header = document.getElementById('header');
  if (!header) return;
  header.innerHTML = `
    <div class="header-title">
      <h1>${meta.title}</h1>
      <p>${meta.desc}</p>
    </div>
    <div class="header-actions">
      <span style="font-size:12px;color:var(--accent-primary);background:rgba(108,99,255,.1);padding:4px 12px;border-radius:var(--radius-full);border:1px solid rgba(108,99,255,.2)">
        🛡️ Yönetim Modu
      </span>
    </div>
  `;
}

function getAdminPage() {
  const hash = window.location.hash.replace('#', '');
  return ADMIN_PAGES.includes(hash) ? hash : 'admin-overview';
}

function navigateAdmin(page) {
  window.location.hash = page;
  document.querySelectorAll('.nav-item[data-admin-page]').forEach(el => {
    el.classList.toggle('active', el.dataset.adminPage === page);
  });
  renderAdminHeader(page);
  renderAdminPage(page);
}

async function renderAdminPage(page) {
  document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));

  let section = document.getElementById('page-' + page);
  if (!section) {
    section = document.createElement('section');
    section.className = 'page-section';
    section.id = 'page-' + page;
    document.getElementById('main-content').appendChild(section);
  }

  section.classList.add('active');

  if (page === 'admin-overview')    await renderAdminOverview(section);
  else if (page === 'admin-teams')   await renderAdminTeams(section);
  else if (page === 'admin-members') await renderAdminMembers(section);
  else if (page === 'admin-stats')   await renderAdminStatsPage(section);
}

async function renderAdminOverview(section) {
  const [
    { data: teams },
    { data: members },
    { data: tasks },
  ] = await Promise.all([
    window.sb.from('teams').select('*'),
    window.sb.from('team_members').select('*'),
    window.sb.from('tasks').select('*'),
  ]);

  const totalTeams   = teams?.length || 0;
  const totalMembers = members?.length || 0;
  const totalTasks   = tasks?.length || 0;
  const doneTasks    = tasks?.filter(t => t.status === 'tamamlandi').length || 0;
  const activeTasks  = tasks?.filter(t => t.status === 'devam').length || 0;
  const pct          = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const today        = new Date().toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  section.innerHTML = `
    <div class="admin-welcome-banner">
      <div class="admin-welcome-left">
        <h2>GÖKTİM Yönetim Paneli</h2>
        <p>Platform genelinde anlık durum</p>
        <span class="admin-welcome-date">${today}</span>
      </div>
      <div class="admin-welcome-right">
        <div class="admin-big-stat">
          <div class="admin-big-stat-value" style="color:var(--accent-primary)">${totalTeams}</div>
          <div class="admin-big-stat-label">Kayıtlı Takım</div>
        </div>
        <div class="admin-big-stat">
          <div class="admin-big-stat-value" style="color:var(--accent-secondary)">${totalMembers}</div>
          <div class="admin-big-stat-label">Toplam Üye</div>
        </div>
      </div>
    </div>

    <div class="admin-stat-strip">
      <div class="admin-stat-card accent-purple">
        <div class="admin-stat-icon si-purple">${Icons.team}</div>
        <div class="admin-stat-body">
          <div class="admin-stat-value" style="color:var(--accent-primary)">${totalTeams}</div>
          <div class="admin-stat-label">Kayıtlı Takım</div>
          <div class="admin-stat-trend">Platform geneli</div>
        </div>
      </div>
      <div class="admin-stat-card accent-teal">
        <div class="admin-stat-icon si-teal">${Icons.user}</div>
        <div class="admin-stat-body">
          <div class="admin-stat-value" style="color:var(--accent-secondary)">${totalMembers}</div>
          <div class="admin-stat-label">Toplam Üye</div>
          <div class="admin-stat-trend">Tüm takımlarda</div>
        </div>
      </div>
      <div class="admin-stat-card accent-yellow">
        <div class="admin-stat-icon si-yellow">${Icons.tasks}</div>
        <div class="admin-stat-body">
          <div class="admin-stat-value" style="color:var(--accent-warning)">${activeTasks}</div>
          <div class="admin-stat-label">Aktif Görev</div>
          <div class="admin-stat-trend">${totalTasks} toplam görev</div>
        </div>
      </div>
      <div class="admin-stat-card accent-teal">
        <div class="admin-stat-icon si-teal">${Icons.check2}</div>
        <div class="admin-stat-body">
          <div class="admin-stat-value" style="color:var(--accent-secondary)">${pct}%</div>
          <div class="admin-stat-label">Tamamlanma Oranı</div>
          <div class="admin-stat-trend">${doneTasks} / ${totalTasks} görev</div>
        </div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-lg)">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Son Kaydolan Takımlar</div>
        </div>
        ${(teams || []).slice(-5).reverse().map(t => `
          <div style="display:flex;align-items:center;gap:var(--space-md);padding:10px 0;border-bottom:1px solid var(--border-subtle)">
            <div class="avatar avatar-sm" style="background:linear-gradient(135deg,#6c63ff,#9b59b6)">${t.name[0].toUpperCase()}</div>
            <div style="flex:1">
              <div style="font-size:13px;font-weight:600">${t.name}</div>
              <div style="font-size:11px;color:var(--text-muted)">${new Date(t.created_at).toLocaleDateString('tr-TR')}</div>
            </div>
            <span style="font-size:11px;color:var(--text-muted);font-family:var(--font-mono)">${t.invite_code}</span>
          </div>`).join('')}
      </div>
      <div class="card">
        <div class="card-header">
          <div class="card-title">Görev Durumu Dağılımı</div>
        </div>
        ${[
          { label: 'Yapılacak',    status: 'yapilacak',  color: 'var(--accent-primary)'   },
          { label: 'Devam Ediyor', status: 'devam',      color: 'var(--accent-warning)'   },
          { label: 'Tamamlandı',   status: 'tamamlandi', color: 'var(--accent-secondary)' },
        ].map(s => {
          const count = tasks?.filter(t => t.status === s.status).length || 0;
          const p = totalTasks ? Math.round((count / totalTasks) * 100) : 0;
          return `
            <div style="margin-bottom:var(--space-md)">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px">
                <span style="font-size:12px;color:var(--text-secondary)">${s.label}</span>
                <span style="font-size:12px;font-weight:600;color:${s.color}">${count} (${p}%)</span>
              </div>
              <div class="progress-bar"><div class="progress-fill" style="width:${p}%;background:${s.color}"></div></div>
            </div>`;
        }).join('')}
        <div class="progress-bar" style="margin-top:var(--space-md)">
          <div class="progress-fill success" style="width:${pct}%"></div>
        </div>
        <div style="font-size:11px;color:var(--text-muted);margin-top:6px">Genel tamamlanma: ${pct}%</div>
      </div>
    </div>
  `;
}

async function renderAdminTeams(section) {
  const { data: teams }   = await window.sb.from('teams').select('*').order('created_at', { ascending: false });
  const { data: members } = await window.sb.from('team_members').select('*');
  const { data: tasks }   = await window.sb.from('tasks').select('*');

  section.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h2>Takımlar</h2>
        <p>${teams?.length || 0} kayıtlı takım</p>
      </div>
    </div>
    <div class="admin-team-grid">
      ${(teams || []).map(t => {
        const teamMembers = members?.filter(m => m.team_id === t.id) || [];
        const teamTasks   = tasks?.filter(tk => tk.team_id === t.id) || [];
        const done        = teamTasks.filter(tk => tk.status === 'tamamlandi').length;
        const pct         = teamTasks.length ? Math.round((done / teamTasks.length) * 100) : 0;
        return `
          <div class="admin-team-card" data-team-id="${t.id}" style="cursor:pointer">
            <div class="admin-team-card-top">
              <div class="avatar" style="width:56px;height:56px;border-radius:var(--radius-md);font-size:20px;background:linear-gradient(135deg,#6c63ff,#9b59b6)">${t.name[0].toUpperCase()}</div>
              <div class="admin-team-card-name">${t.name}</div>
              <div class="admin-team-card-desc">${t.description || 'Açıklama yok'}</div>
            </div>
            <hr class="admin-team-card-divider" />
            <div class="admin-team-card-stats">
              <div class="admin-team-stat">
                <div class="admin-team-stat-val" style="color:var(--accent-primary)">${teamMembers.length}</div>
                <div class="admin-team-stat-lbl">Üye</div>
              </div>
              <div class="admin-team-stat">
                <div class="admin-team-stat-val" style="color:var(--accent-warning)">${teamTasks.length}</div>
                <div class="admin-team-stat-lbl">Görev</div>
              </div>
              <div class="admin-team-stat">
                <div class="admin-team-stat-val" style="color:var(--accent-secondary)">${pct}%</div>
                <div class="admin-team-stat-lbl">Tamam</div>
              </div>
            </div>
            <div class="progress-bar">
              <div class="progress-fill success" style="width:${pct}%"></div>
            </div>
            <div class="admin-team-card-code">${t.invite_code}</div>
          </div>`;
      }).join('')}
    </div>
  `;

  section.querySelectorAll('.admin-team-card[data-team-id]').forEach(card => {
    card.addEventListener('click', () => {
      const team = (teams || []).find(t => t.id === card.dataset.teamId);
      if (team) renderAdminTeamDetail(section, team);
    });
  });
}

async function renderAdminTeamDetail(section, team) {
  section.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;padding:var(--space-xl);color:var(--text-muted)">Yükleniyor…</div>`;

  const [
    { data: rawMembers },
    { data: tasks },
    { data: events },
    { data: profiles },
  ] = await Promise.all([
    window.sb.from('team_members').select('*').eq('team_id', team.id),
    window.sb.from('tasks').select('*').eq('team_id', team.id),
    window.sb.from('events').select('*').eq('team_id', team.id),
    window.sb.from('profiles').select('*'),
  ]);

  const profileMap = {};
  (profiles || []).forEach(p => { profileMap[p.id] = p; });

  const members = (rawMembers || []).map(m => ({ ...m, profile: profileMap[m.user_id] || {} }));
  const done    = (tasks || []).filter(t => t.status === 'tamamlandi').length;
  const pct     = tasks?.length ? Math.round((done / tasks.length) * 100) : 0;

  const statusLabel = { yapilacak: 'Yapılacak', devam: 'Devam Ediyor', tamamlandi: 'Tamamlandı' };
  const statusColor = { yapilacak: 'var(--accent-primary)', devam: 'var(--accent-warning)', tamamlandi: 'var(--accent-secondary)' };
  const prioColor   = { yuksek: 'var(--accent-danger)', orta: 'var(--accent-warning)', dusuk: 'var(--accent-secondary)' };
  const prioLabel   = { yuksek: 'Yüksek', orta: 'Orta', dusuk: 'Düşük' };

  section.innerHTML = `
    <div style="display:flex;align-items:center;gap:var(--space-md);margin-bottom:var(--space-lg)">
      <button id="admin-team-back-btn" style="background:none;border:1px solid var(--border-default);border-radius:var(--radius-md);padding:8px 16px;color:var(--text-secondary);cursor:pointer;font-family:var(--font-body);font-size:13px;transition:all var(--t-base)">← Takımlara Dön</button>
      <div>
        <h2 style="font-size:20px;font-weight:700;color:var(--text-primary);margin:0 0 2px">${team.name}</h2>
        <span style="font-size:12px;color:var(--text-muted);font-family:var(--font-mono)">${team.invite_code}</span>
      </div>
    </div>

    <div class="admin-stat-strip" style="margin-bottom:var(--space-lg)">
      <div class="admin-stat-card accent-purple">
        <div class="admin-stat-icon si-purple">${Icons.user}</div>
        <div class="admin-stat-body">
          <div class="admin-stat-value" style="color:var(--accent-primary)">${members.length}</div>
          <div class="admin-stat-label">Üye Sayısı</div>
        </div>
      </div>
      <div class="admin-stat-card accent-yellow">
        <div class="admin-stat-icon si-yellow">${Icons.tasks}</div>
        <div class="admin-stat-body">
          <div class="admin-stat-value" style="color:var(--accent-warning)">${tasks?.length || 0}</div>
          <div class="admin-stat-label">Toplam Görev</div>
        </div>
      </div>
      <div class="admin-stat-card accent-teal">
        <div class="admin-stat-icon si-teal">${Icons.check2}</div>
        <div class="admin-stat-body">
          <div class="admin-stat-value" style="color:var(--accent-secondary)">${pct}%</div>
          <div class="admin-stat-label">Tamamlanma</div>
          <div class="admin-stat-trend">${done} / ${tasks?.length || 0} görev</div>
        </div>
      </div>
      <div class="admin-stat-card accent-purple">
        <div class="admin-stat-icon si-purple">${Icons.calendar}</div>
        <div class="admin-stat-body">
          <div class="admin-stat-value" style="color:var(--accent-primary)">${events?.length || 0}</div>
          <div class="admin-stat-label">Etkinlik</div>
        </div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-lg);margin-bottom:var(--space-lg)">
      <div class="card">
        <div class="card-header"><div class="card-title">Üyeler</div></div>
        ${members.map(m => {
          const name     = m.profile.full_name || m.user_id.slice(0, 8);
          const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
          const activeCnt = (tasks || []).filter(t => t.assignee_id === m.user_id && t.status !== 'tamamlandi').length;
          return `
            <div style="display:flex;align-items:center;gap:var(--space-md);padding:10px 0;border-bottom:1px solid var(--border-subtle)">
              <div class="avatar avatar-sm" style="background:linear-gradient(135deg,#6c63ff,#9b59b6)">${initials}</div>
              <div style="flex:1">
                <div style="font-size:13px;font-weight:600">${name}</div>
                <div style="font-size:11px;color:var(--text-muted)">${m.role}</div>
              </div>
              <span style="font-size:11px;color:var(--accent-warning)">${activeCnt > 0 ? activeCnt + ' aktif görev' : '—'}</span>
            </div>`;
        }).join('')}
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">Görevler</div></div>
        <div style="display:flex;flex-direction:column;gap:var(--space-sm);max-height:320px;overflow-y:auto">
          ${(tasks || []).map(t => {
            const assignee = t.assignee_id ? (profileMap[t.assignee_id]?.full_name || '—') : '—';
            return `
              <div style="padding:10px;background:var(--bg-primary);border-radius:var(--radius-md);border:1px solid var(--border-subtle)">
                <div style="font-size:13px;font-weight:600;margin-bottom:6px">${t.title}</div>
                <div style="display:flex;gap:var(--space-sm);flex-wrap:wrap;align-items:center">
                  <span style="font-size:11px;color:${statusColor[t.status] || 'var(--text-muted)'}">${statusLabel[t.status] || t.status}</span>
                  ${t.priority ? `<span style="font-size:11px;color:${prioColor[t.priority] || 'var(--text-muted)'}">${prioLabel[t.priority] || t.priority}</span>` : ''}
                  <span style="font-size:11px;color:var(--text-muted);margin-left:auto">${assignee}</span>
                </div>
              </div>`;
          }).join('')}
          ${!tasks?.length ? '<div style="color:var(--text-muted);font-size:13px;text-align:center;padding:var(--space-lg)">Görev yok</div>' : ''}
        </div>
      </div>
    </div>

    ${events?.length ? `
    <div class="card">
      <div class="card-header"><div class="card-title">Etkinlikler</div></div>
      <div style="display:flex;flex-direction:column;gap:var(--space-sm)">
        ${events.map(e => `
          <div style="display:flex;align-items:center;gap:var(--space-md);padding:8px 0;border-bottom:1px solid var(--border-subtle)">
            <div style="width:8px;height:8px;border-radius:50%;background:var(--accent-primary);flex-shrink:0"></div>
            <div style="flex:1;font-size:13px;font-weight:500">${e.title}</div>
            <span style="font-size:11px;color:var(--text-muted)">${new Date(e.date).toLocaleDateString('tr-TR')}</span>
            <span style="font-size:11px;color:var(--accent-secondary)">${e.type || ''}</span>
          </div>`).join('')}
      </div>
    </div>` : ''}
  `;

  section.querySelector('#admin-team-back-btn')?.addEventListener('click', () => {
    renderAdminTeams(section);
  });
}

async function renderAdminMembers(section) {
  const { data: members } = await window.sb.from('team_members').select('*');
  const { data: profiles } = await window.sb.from('profiles').select('*');
  const { data: teams }    = await window.sb.from('teams').select('id, name');

  const profileMap = {};
  (profiles || []).forEach(p => { profileMap[p.id] = p; });
  const teamMap = {};
  (teams || []).forEach(t => { teamMap[t.id] = t; });

  section.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h2>Üyeler</h2>
        <p>${members?.length || 0} kayıtlı üye</p>
      </div>
    </div>
    <div class="card" style="overflow:hidden;padding:0">
      <table class="file-table" style="width:100%">
        <thead>
          <tr>
            <th>Üye</th>
            <th>Takım</th>
            <th>Rol</th>
            <th>Katılım Tarihi</th>
          </tr>
        </thead>
        <tbody>
          ${(members || []).map(m => {
            const prof = profileMap[m.user_id] || {};
            const team = teamMap[m.team_id]    || {};
            const name = prof.full_name || m.user_id.slice(0, 8);
            const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
            const roleClass = m.role === 'Lider' ? 'role-lider' : m.role === 'Üye' ? 'role-uye' : 'role-gozlemci';
            return `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:var(--space-sm)">
                    <div class="avatar avatar-sm" style="background:linear-gradient(135deg,#6c63ff,#9b59b6)">${initials}</div>
                    <span style="font-weight:500">${name}</span>
                  </div>
                </td>
                <td style="color:var(--text-secondary)">${team.name || '—'}</td>
                <td><span class="badge ${roleClass}">${m.role}</span></td>
                <td style="color:var(--text-secondary);font-size:12px">${new Date(m.joined_at).toLocaleDateString('tr-TR')}</td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

async function renderAdminStatsPage(section) {
  const { data: tasks }   = await window.sb.from('tasks').select('*');
  const { data: teams }   = await window.sb.from('teams').select('*');
  const { data: members } = await window.sb.from('team_members').select('*');

  const byPriority = {
    yuksek: tasks?.filter(t => t.priority === 'yuksek').length || 0,
    orta:   tasks?.filter(t => t.priority === 'orta').length   || 0,
    dusuk:  tasks?.filter(t => t.priority === 'dusuk').length  || 0,
  };

  section.innerHTML = `
    <div class="page-header">
      <div class="page-header-left"><h2>İstatistikler</h2><p>Detaylı platform metrikleri</p></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-lg)">
      <div class="card">
        <div class="card-header"><div class="card-title">Görev Öncelik Dağılımı</div></div>
        ${[
          { label: 'Yüksek Öncelik', val: byPriority.yuksek, color: 'var(--accent-danger)'    },
          { label: 'Orta Öncelik',   val: byPriority.orta,   color: 'var(--accent-warning)'   },
          { label: 'Düşük Öncelik',  val: byPriority.dusuk,  color: 'var(--accent-secondary)' },
        ].map(s => {
          const total = tasks?.length || 1;
          const p = Math.round((s.val / total) * 100);
          return `
            <div style="margin-bottom:var(--space-md)">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px">
                <span style="font-size:12px;color:var(--text-secondary)">${s.label}</span>
                <span style="font-size:12px;font-weight:600;color:${s.color}">${s.val}</span>
              </div>
              <div class="progress-bar"><div class="progress-fill" style="width:${p}%;background:${s.color}"></div></div>
            </div>`;
        }).join('')}
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">Platform Özeti</div></div>
        <div style="display:flex;flex-direction:column;gap:var(--space-sm)">
          ${[
            { label: 'Toplam Takım',       val: teams?.length || 0,                                                           color: 'var(--accent-primary)'   },
            { label: 'Toplam Üye',         val: members?.length || 0,                                                         color: 'var(--accent-secondary)' },
            { label: 'Toplam Görev',       val: tasks?.length || 0,                                                           color: 'var(--accent-warning)'   },
            { label: 'Tamamlanan Görev',   val: tasks?.filter(t => t.status === 'tamamlandi').length || 0,                    color: 'var(--accent-secondary)' },
            { label: 'Devam Eden Görev',   val: tasks?.filter(t => t.status === 'devam').length || 0,                         color: 'var(--accent-warning)'   },
            { label: 'Ort. Üye / Takım',  val: teams?.length ? (members?.length / teams.length).toFixed(1) : 0,              color: 'var(--accent-primary)'   },
          ].map(s => `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border-subtle)">
              <span style="font-size:13px;color:var(--text-secondary)">${s.label}</span>
              <span style="font-size:15px;font-weight:700;color:${s.color}">${s.val}</span>
            </div>`).join('')}
        </div>
      </div>
    </div>
  `;
}

window.renderAdminSidebar = renderAdminSidebar;
window.renderAdminHeader  = renderAdminHeader;
window.renderAdminPage    = renderAdminPage;
window.navigateAdmin      = navigateAdmin;
window.getAdminPage       = getAdminPage;
