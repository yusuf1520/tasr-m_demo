/* NEXA Forge — Admin Teams */

async function renderAdminTeams(el) {
  el.innerHTML = '<div class="admin-loading">Yükleniyor…</div>';

  const { data: teams, error: e1 } = await window.sb.from('teams').select('id, name, description, created_at');
  if (e1) { el.innerHTML = `<div class="admin-error">${e1.message}</div>`; return; }

  const { data: members, error: e2 } = await window.sb.from('team_members').select('team_id');
  if (e2) { el.innerHTML = `<div class="admin-error">${e2.message}</div>`; return; }

  const { data: tasks, error: e3 } = await window.sb.from('tasks').select('team_id, status, due_date');
  if (e3) { el.innerHTML = `<div class="admin-error">${e3.message}</div>`; return; }

  const cards = (teams || []).map(t => {
    const memberCount = (members || []).filter(m => m.team_id === t.id).length;
    const teamTasks   = (tasks   || []).filter(tk => tk.team_id === t.id);
    const total    = teamTasks.length;
    const done     = teamTasks.filter(tk => tk.status === 'done').length;
    const pct      = total ? Math.round((done / total) * 100) : 0;
    const overdue  = teamTasks.filter(tk =>
      tk.status !== 'done' && tk.due_date && new Date(tk.due_date) < new Date()
    ).length;
    const initials = (t.name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

    return `
      <div class="admin-team-card" onclick="showAdminPage('admin-team-detail', '${t.id}')">
        <div class="admin-team-card-header">
          <div class="admin-team-card-avatar">${initials}</div>
          <div class="admin-team-card-arrow">→</div>
        </div>
        <div class="admin-team-card-name">${t.name}</div>
        <div class="admin-team-card-desc">${t.description || 'Açıklama yok'}</div>
        <div class="admin-team-progress">
          <div class="admin-team-progress-bar">
            <div class="admin-team-progress-fill" style="width:${pct}%"></div>
          </div>
          <span class="admin-team-progress-pct">${pct}%</span>
        </div>
        <div class="admin-team-card-footer">
          <span class="admin-team-badge">${memberCount} üye</span>
          <span class="admin-team-badge teal">${total} görev</span>
          ${overdue > 0 ? `<span class="admin-team-badge danger">${overdue} geciken</span>` : ''}
          <span class="admin-team-card-date">${new Date(t.created_at).toLocaleDateString('tr-TR')}</span>
        </div>
      </div>
    `;
  }).join('') || '<div class="admin-empty">Takım bulunamadı</div>';

  el.innerHTML = `
    <div class="admin-page-header">
      <div class="admin-page-title">Takımlar</div>
      <div class="admin-page-sub">${(teams || []).length} takım kayıtlı</div>
    </div>
    <div class="admin-card">
      <div class="admin-card-head">
        <span class="admin-card-title">Tüm Takımlar</span>
      </div>
      <div class="admin-team-grid">${cards}</div>
    </div>
  `;
}

async function renderAdminTeamDetail(el, teamId) {
  const sb    = window.sb;
  const DAY   = 86400000;
  const MONTHS = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
  const COLORS = ['#6c63ff','#00d4aa','#ffa502','#fd79a8','#a29bfe'];
  const PORDER = { high: 0, medium: 1, low: 2 };

  try {
    /* ── 1. Paralel Supabase çekimi ── */
    const [
      { data: teamRow },
      { data: memberRows },
      { data: taskRows },
      { data: eventRows },
      { data: activityRows },
    ] = await Promise.all([
      sb.from('teams').select('*').eq('id', teamId).single(),
      sb.from('team_members').select('user_id, role').eq('team_id', teamId),
      sb.from('tasks').select('*').eq('team_id', teamId),
      sb.from('events').select('*').eq('team_id', teamId)
        .gte('date', new Date().toISOString().slice(0, 10))
        .order('date', { ascending: true }).limit(5),
      sb.from('activity_log').select('*').eq('team_id', teamId)
        .order('created_at', { ascending: false }).limit(8),
    ]);

    const userIds = (memberRows || []).map(m => m.user_id);
    const { data: profileRows } = userIds.length
      ? await sb.from('profiles').select('id, full_name').in('id', userIds)
      : { data: [] };

    const profileMap = {};
    (profileRows || []).forEach(p => { profileMap[p.id] = p; });

    /* ── 2. Temel metrikler ── */
    const tasks   = taskRows   || [];
    const members = memberRows || [];
    const events  = eventRows  || [];
    const total   = tasks.length;
    const done    = tasks.filter(t => t.status === 'done').length;
    const inProg  = tasks.filter(t => t.status === 'in-progress').length;
    const todo    = tasks.filter(t => t.status === 'todo').length;
    const high    = tasks.filter(t => t.priority === 'high').length;
    const medium  = tasks.filter(t => t.priority === 'medium').length;
    const low     = tasks.filter(t => t.priority === 'low').length;
    const pct     = total ? Math.round((done / total) * 100) : 0;
    const overdue = tasks.filter(t => t.status !== 'done' && t.due_date && new Date(t.due_date) < new Date()).length;

    /* ── 3. Son 7 gün bar chart ── */
    const today    = new Date(); today.setHours(0, 0, 0, 0);
    const todayIdx = today.getDay() === 0 ? 6 : today.getDay() - 1;
    const weekDays = ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
    const weekVals = Array.from({ length: 7 }, (_, i) => {
      const start = new Date(today); start.setDate(today.getDate() - (6 - i));
      const end   = new Date(start); end.setDate(start.getDate() + 1);
      return tasks.filter(t => {
        const ts = new Date(t.created_at).getTime();
        return ts >= start.getTime() && ts < end.getTime();
      }).length;
    });
    const maxVal   = Math.max(...weekVals, 1);
    const barsHTML = weekVals.map((v, i) => `
      <div class="bar-col">
        <div class="bar-val">${v || ''}</div>
        <div class="bar-fill${i === todayIdx ? ' today' : ''}" style="height:${Math.max((v / maxVal) * 100, 8)}%"></div>
        <div class="bar-lbl">${weekDays[i]}</div>
      </div>`).join('');

    /* ── 4. Sağlık skoru ── */
    const recentActivity  = weekVals.reduce((a, b) => a + b, 0) > 0;
    const overdueRatio    = total > 0 ? overdue / total : 0;
    const completionScore = pct * 0.40;
    const overdueScore    = (1 - overdueRatio) * 40;
    const activityScore   = recentActivity ? 20 : 0;
    const healthScore     = Math.round(completionScore + overdueScore + activityScore);
    const healthCls       = healthScore >= 71 ? 'health-good' : healthScore >= 31 ? 'health-medium' : 'health-critical';
    const healthLabel     = healthScore >= 71 ? 'İyi' : healthScore >= 31 ? 'Orta' : 'Kritik';

    /* ── 5. Hero banner renkleri ── */
    const pctColor      = pct >= 71 ? 'clr-green' : pct >= 31 ? 'clr-yellow' : 'clr-red';
    const overdueColor  = overdue === 0 ? 'clr-green' : 'clr-red';
    const founded       = teamRow?.created_at
      ? new Date(teamRow.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
      : '—';

    /* ── 6. HTML bölümleri ── */

    /* Hero */
    const heroHTML = `
      <div class="admin-hero">
        <div class="admin-hero-left">
          <div class="admin-hero-name">${teamRow?.name || '—'}</div>
          ${teamRow?.description ? `<div class="admin-hero-desc">${teamRow.description}</div>` : ''}
          <div class="admin-hero-meta">
            <div class="admin-hero-meta-item">📅 <strong>${founded}</strong></div>
            ${teamRow?.invite_code ? `<div class="admin-hero-meta-item">🔑 <strong>${teamRow.invite_code}</strong></div>` : ''}
            <div class="admin-hero-meta-item">👥 <strong>${members.length} üye</strong></div>
          </div>
        </div>
        <div class="admin-hero-right">
          <div class="admin-hero-metric">
            <div class="admin-hero-metric-val clr-white">${members.length}</div>
            <div class="admin-hero-metric-lbl">Toplam Üye</div>
          </div>
          <div class="admin-hero-metric">
            <div class="admin-hero-metric-val clr-white">${total}</div>
            <div class="admin-hero-metric-lbl">Toplam Görev</div>
          </div>
          <div class="admin-hero-metric">
            <div class="admin-hero-metric-val ${pctColor}">${pct}%</div>
            <div class="admin-hero-metric-lbl">Tamamlama</div>
          </div>
          <div class="admin-hero-metric">
            <div class="admin-hero-metric-val ${overdueColor}">${overdue}</div>
            <div class="admin-hero-metric-lbl">Geciken</div>
          </div>
        </div>
      </div>`;

    /* Satır 1 — Görev Durumu kartı */
    const mkProgRow = (label, count, color, id) => {
      const p = total ? Math.round((count / total) * 100) : 0;
      return `
        <div class="prog-row">
          <span class="prog-label">${label}</span>
          <div class="prog-bar-wrap">
            <div class="prog-bar-fill" id="${id}" style="width:0%;background:${color}"></div>
          </div>
          <span class="prog-val" style="color:${color}">${p}%</span>
          <span class="prog-count">${count}</span>
        </div>`;
    };

    const statusCard = `
      <div class="admin-card" style="padding:var(--space-md) var(--space-lg)">
        <div class="db-card-head" style="padding:0 0 var(--space-sm)">
          <span class="db-card-title">Görev Durumu</span>
        </div>
        <div class="progress-rows" style="margin-bottom:var(--space-md)">
          ${mkProgRow('Yapılacak',    todo,   'var(--accent-primary)',   'adpb-todo')}
          ${mkProgRow('Devam Ediyor', inProg, 'var(--accent-warning)',   'adpb-prog')}
          ${mkProgRow('Tamamlandı',   done,   'var(--accent-secondary)', 'adpb-done')}
        </div>
        <div class="db-card-head" style="padding:var(--space-sm) 0">
          <span class="db-card-title" style="font-size:11px">Öncelik Dağılımı</span>
        </div>
        <div class="progress-rows">
          ${mkProgRow('Yüksek', high,   'var(--accent-danger)',    'adpb-high')}
          ${mkProgRow('Orta',   medium, 'var(--accent-warning)',   'adpb-med')}
          ${mkProgRow('Düşük',  low,    'var(--accent-secondary)', 'adpb-low')}
        </div>
      </div>`;

    /* Satır 1 — Haftalık Aktivite kartı */
    const activityCard = `
      <div class="admin-card" style="display:flex;flex-direction:column">
        <div class="db-card-head" style="padding:var(--space-md) var(--space-lg) var(--space-sm)">
          <span class="db-card-title">Haftalık Aktivite</span>
          <span class="db-card-action">son 7 gün</span>
        </div>
        <div class="db-chart-area" style="flex:1;padding:0 var(--space-md) var(--space-md)">
          <div class="bar-chart">${barsHTML}</div>
        </div>
      </div>`;

    /* Satır 1 — Sağlık Skoru kartı */
    const healthCard = `
      <div class="admin-card">
        <div class="db-card-head" style="padding:var(--space-md) var(--space-lg) 0">
          <span class="db-card-title">Sağlık Skoru</span>
        </div>
        <div class="admin-health-display">
          <div class="admin-health-num ${healthCls}">${healthScore}</div>
          <div class="admin-health-tag ${healthCls}">${healthLabel}</div>
        </div>
        <div class="admin-health-metrics">
          <div class="admin-health-metric-row">
            <span class="admin-health-metric-lbl">Tamamlama oranı</span>
            <span class="admin-health-metric-val">${pct}%</span>
          </div>
          <div class="admin-health-metric-row">
            <span class="admin-health-metric-lbl">Geciken görev</span>
            <span class="admin-health-metric-val" style="color:${overdue > 0 ? 'var(--accent-danger)' : 'var(--accent-secondary)'}">${overdue}</span>
          </div>
          <div class="admin-health-metric-row">
            <span class="admin-health-metric-lbl">Son 7 gün aktivite</span>
            <span class="admin-health-metric-val" style="color:${recentActivity ? 'var(--accent-secondary)' : 'var(--text-muted)'}">${recentActivity ? 'Var' : 'Yok'}</span>
          </div>
        </div>
      </div>`;

    /* Satır 2 — Üye tablosu */
    const memberLoads = members.map(m => ({
      ...m,
      actv: tasks.filter(t => t.assigned_to === m.user_id && t.status !== 'done').length,
      comp: tasks.filter(t => t.assigned_to === m.user_id && t.status === 'done').length,
    }));
    const maxLoad = Math.max(...memberLoads.map(m => m.actv), 1);

    const memberTableHTML = memberLoads.length ? memberLoads.map((m, i) => {
      const prof      = profileMap[m.user_id] || {};
      const name      = prof.full_name || prof.email || m.user_id.slice(0, 8);
      const initials  = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '??';
      const color     = COLORS[i % COLORS.length];
      const loadPct   = Math.round((m.actv / maxLoad) * 100);
      const loadColor = loadPct >= 80 ? 'var(--accent-danger)' : loadPct >= 50 ? 'var(--accent-warning)' : 'var(--accent-primary)';
      return `
        <div class="admin-member-table-row">
          <div class="admin-member-table-avatar" style="background:${color}22;color:${color}">${initials}</div>
          <div style="flex:1;min-width:0">
            <div class="admin-member-table-name">${name}</div>
            <div class="admin-member-table-role">${m.role || '—'}</div>
          </div>
          <div class="admin-member-table-stat">
            <div class="admin-member-table-stat-val" style="color:var(--accent-warning)">${m.actv}</div>
            <div class="admin-member-table-stat-lbl">Aktif</div>
          </div>
          <div class="admin-member-table-stat">
            <div class="admin-member-table-stat-val" style="color:var(--accent-secondary)">${m.comp}</div>
            <div class="admin-member-table-stat-lbl">Tamamlandı</div>
          </div>
          <div class="admin-member-load">
            <div class="admin-member-load-bar">
              <div class="admin-member-load-fill" style="width:${loadPct}%;background:${loadColor}"></div>
            </div>
            <div class="admin-member-load-pct">${loadPct}%</div>
          </div>
        </div>`;
    }).join('') : '<div class="admin-empty">Üye bulunamadı</div>';

    const memberTableCard = `
      <div class="admin-card">
        <div class="db-card-head" style="padding:var(--space-md) var(--space-lg)">
          <span class="db-card-title">Üye Detayları</span>
          <span style="font-size:12px;color:var(--text-muted)">${members.length} üye</span>
        </div>
        ${memberTableHTML}
      </div>`;

    /* Satır 2 — Etkinlikler + Aktivite logu (sağ kolon) */
    const eventsHTML = events.length ? events.map(e => {
      const d        = new Date(e.date);
      const daysLeft = Math.ceil((d - new Date()) / DAY);
      const typeColor = e.type === 'deadline' ? 'var(--accent-danger)' : e.type === 'milestone' ? 'var(--accent-primary)' : 'var(--accent-secondary)';
      const typeLbl   = e.type === 'deadline' ? 'Son Tarih' : e.type === 'milestone' ? 'Milestone' : 'Toplantı';
      return `
        <div class="admin-event-row">
          <div class="admin-event-date-box" style="color:${typeColor}">
            <div style="font-size:18px;font-weight:700;line-height:1">${d.getDate()}</div>
            <div style="font-size:10px;text-transform:uppercase">${MONTHS[d.getMonth()]}</div>
          </div>
          <div style="flex:1;min-width:0">
            <div style="font-size:13px;font-weight:500;color:var(--text-primary)">${e.title}</div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:2px">${daysLeft === 0 ? 'Bugün' : daysLeft === 1 ? 'Yarın' : daysLeft + ' gün kaldı'}</div>
          </div>
          <span class="tag" style="font-size:10px;border-color:${typeColor}22;color:${typeColor}">${typeLbl}</span>
        </div>`;
    }).join('') : '<div style="color:var(--text-muted);font-size:13px;padding:var(--space-md)">Yaklaşan etkinlik yok</div>';

    const ACT_COLORS = { create: 'var(--accent-secondary)', update: 'var(--accent-primary)', delete: 'var(--accent-danger)', join: 'var(--accent-warning)', upload: '#74b9ff' };
    const timelineHTML = (activityRows || []).length ? (activityRows || []).map(a => {
      const time = new Date(a.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      return `
        <div class="admin-timeline-item">
          <div class="admin-timeline-dot" style="background:${ACT_COLORS[a.action] || 'var(--accent-primary)'}"></div>
          <div class="admin-timeline-body">
            <div class="admin-timeline-action">${a.action || '—'}</div>
            ${a.target ? `<div class="admin-timeline-target">${a.target}</div>` : ''}
          </div>
          <div class="admin-timeline-time">${time}</div>
        </div>`;
    }).join('') : '<div style="color:var(--text-muted);font-size:13px;padding:var(--space-md)">Aktivite yok</div>';

    const rightColCard = `
      <div style="display:flex;flex-direction:column;gap:var(--space-md)">
        <div class="admin-card">
          <div class="db-card-head" style="padding:var(--space-md) var(--space-lg)">
            <span class="db-card-title">Yaklaşan Etkinlikler</span>
          </div>
          <div style="padding:0 var(--space-lg)">${eventsHTML}</div>
        </div>
        <div class="admin-card">
          <div class="db-card-head" style="padding:var(--space-md) var(--space-lg)">
            <span class="db-card-title">Aktivite Logu</span>
          </div>
          <div class="admin-timeline">${timelineHTML}</div>
        </div>
      </div>`;

    /* Satır 3 — Görev kartları */
    const STATUS_LABELS = { todo: 'Yapılacak', 'in-progress': 'Devam', done: 'Tamamlandı' };
    const STATUS_COLORS = { todo: 'var(--accent-primary)', 'in-progress': 'var(--accent-warning)', done: 'var(--accent-secondary)' };
    const PRI_LABELS    = { high: 'Yüksek', medium: 'Orta', low: 'Düşük' };
    const PRI_COLORS    = { high: 'var(--accent-danger)', medium: 'var(--accent-warning)', low: 'var(--accent-secondary)' };

    const priorityTasks = tasks
      .filter(t => t.status !== 'done')
      .sort((a, b) => (PORDER[a.priority] ?? 9) - (PORDER[b.priority] ?? 9) || new Date(a.due_date) - new Date(b.due_date))
      .slice(0, 6);

    const taskCardsHTML = priorityTasks.length ? priorityTasks.map(t => {
      const daysLeft   = t.due_date ? Math.ceil((new Date(t.due_date) - new Date()) / DAY) : null;
      const isOverdue  = daysLeft !== null && daysLeft < 0;
      const deadlineCls = isOverdue ? 'overdue' : daysLeft !== null && daysLeft <= 7 ? 'soon' : 'ok';
      const deadlineTxt = daysLeft === null ? '—' : isOverdue ? `${Math.abs(daysLeft)}g geçti` : daysLeft === 0 ? 'Bugün' : `${daysLeft} gün`;
      const deadlineDate = t.due_date ? new Date(t.due_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '—';
      const assignee   = profileMap[t.assigned_to];
      const assigneeName = assignee ? (assignee.full_name || assignee.email || '').split(' ')[0] : '—';
      const aInitials  = assignee ? (assignee.full_name || assignee.email || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : '?';
      const aColor     = assignee ? COLORS[assignee.id.charCodeAt(0) % COLORS.length] : '#888';
      const priColor   = PRI_COLORS[t.priority]  || 'var(--text-muted)';
      const priLabel   = PRI_LABELS[t.priority]   || t.priority || '—';
      const stColor    = STATUS_COLORS[t.status]  || 'var(--text-muted)';
      const stLabel    = STATUS_LABELS[t.status]  || t.status   || '—';
      return `
        <div class="admin-task-card${isOverdue ? ' overdue' : ` priority-${t.priority}`}">
          <div class="admin-task-card-title">${t.title}</div>
          <div class="admin-task-card-meta">
            <span class="badge" style="background:${priColor}22;color:${priColor};border-color:${priColor}44">${priLabel}</span>
            <span class="badge" style="background:${stColor}22;color:${stColor};border-color:${stColor}44">${stLabel}</span>
          </div>
          <div class="admin-task-card-footer">
            <div class="admin-task-assignee">
              <div class="admin-task-assignee-avatar" style="background:${aColor}22;color:${aColor}">${aInitials}</div>
              ${assigneeName}
            </div>
            <div>
              <div class="admin-task-deadline ${deadlineCls}">${deadlineTxt}</div>
              <div style="font-size:10px;color:var(--text-muted);text-align:right">${deadlineDate}</div>
            </div>
          </div>
        </div>`;
    }).join('') : '<div class="admin-empty" style="grid-column:1/-1">Bekleyen görev yok</div>';

    /* ── 7. Render ── */
    el.innerHTML = `
      <button class="admin-back-btn-inline" id="admin-back-btn" style="margin-bottom:var(--space-md)">← Takımlar</button>

      ${heroHTML}

      <div class="admin-row-3">
        ${statusCard}
        ${activityCard}
        ${healthCard}
      </div>

      <div class="admin-row-2">
        ${memberTableCard}
        ${rightColCard}
      </div>

      <div class="admin-card" style="padding:var(--space-lg);margin-bottom:var(--space-lg)">
        <div class="db-card-head" style="padding:0 0 var(--space-md)">
          <span class="db-card-title">Öncelikli Görevler</span>
          <span style="font-size:12px;color:var(--text-muted)">${priorityTasks.length} bekleyen görev</span>
        </div>
        <div class="admin-task-grid">${taskCardsHTML}</div>
      </div>
    `;

    document.getElementById('admin-back-btn')?.addEventListener('click', () => showAdminPage('admin-teams'));

    /* Animasyonlu progress bar'lar */
    requestAnimationFrame(() => {
      [
        ['adpb-todo', todo],
        ['adpb-prog', inProg],
        ['adpb-done', done],
        ['adpb-high', high],
        ['adpb-med',  medium],
        ['adpb-low',  low],
      ].forEach(([id, count]) => {
        const bar = document.getElementById(id);
        if (bar) bar.style.width = (total ? Math.round((count / total) * 100) : 0) + '%';
      });
    });
  } catch (_) {
    el.innerHTML = '<div class="admin-empty">Veriler yüklenemedi.</div>';
  }
}

window.renderAdminTeams      = renderAdminTeams;
window.renderAdminTeamDetail = renderAdminTeamDetail;
