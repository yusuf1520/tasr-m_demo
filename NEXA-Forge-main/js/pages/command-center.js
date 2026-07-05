/* NEXA Forge — Komuta Merkezi */

/*
 * Supabase SQL Editor'da çalıştır (bir kez):
 * ALTER TABLE teams ADD COLUMN IF NOT EXISTS competition_date date;
 */

registerPage('command-center', {
  render() {
    return `
      <div class="cc-root">
        <div class="cc-status-bar">
          <div class="cc-status-item">
            <div class="cc-live-dot"></div>
            <span>CANLI</span>
          </div>
          <div class="cc-status-divider"></div>
          <div class="cc-status-item">⚡ Kritik: <span id="cc-stat-critical">—</span></div>
          <div class="cc-status-divider"></div>
          <div class="cc-status-item">🔄 Devam: <span id="cc-stat-inprog">—</span></div>
          <div class="cc-status-divider"></div>
          <div class="cc-status-item">⚠️ Geciken: <span id="cc-stat-overdue">—</span></div>
          <div class="cc-status-divider"></div>
          <div class="cc-status-item">👥 Çevrimiçi: <span id="cc-stat-online">—</span></div>
          <div class="cc-status-divider"></div>
          <div class="cc-status-item">🔔 Bildirim: <span id="cc-stat-notif">—</span></div>
          <div style="margin-left:auto" class="cc-status-item">
            <span style="font-family:var(--font-mono);color:var(--accent-secondary)" id="cc-clock"></span>
          </div>
        </div>

        <div id="cc-banner" class="cc-banner"></div>

        <div class="cc-grid">
          <div class="cc-panel">
            <div class="cc-panel-header">
              <span class="cc-panel-title">⚡ Kritik Operasyonlar</span>
              <div style="display:flex;align-items:center;gap:8px">
                <button class="cc-quick-add-btn" id="cc-quick-add-btn">+ Hızlı Görev</button>
                <span class="cc-panel-badge" id="cc-task-count">0 görev</span>
              </div>
            </div>
            <div class="cc-panel-body" id="cc-tasks-body"></div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;min-height:0">
            <div class="cc-panel" style="flex:1;min-height:0">
              <div class="cc-panel-header">
                <span class="cc-panel-title">👥 Ekip Durumu</span>
                <span class="cc-panel-badge" id="cc-online-count">0 çevrimiçi</span>
              </div>
              <div class="cc-panel-body" id="cc-team-body"></div>
            </div>
            <div class="cc-panel" style="flex:1;min-height:0">
              <div class="cc-panel-header">
                <span class="cc-panel-title">📅 Kritik Tarihler</span>
                <span class="cc-panel-badge">14 gün</span>
              </div>
              <div class="cc-panel-body" id="cc-events-body"></div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;min-height:0">
            <div class="cc-panel" style="flex:1;min-height:0">
              <div class="cc-panel-header">
                <span class="cc-panel-title">🔔 Aktivite Akışı</span>
                <span class="cc-panel-badge" id="cc-unread-count">0 yeni</span>
              </div>
              <div class="cc-panel-body" id="cc-notif-body"></div>
            </div>
            <div class="cc-panel" style="flex:0 0 auto">
              <div class="cc-panel-header">
                <span class="cc-panel-title">📊 Anlık Metrikler</span>
              </div>
              <div class="cc-panel-body" id="cc-metrics-body"></div>
            </div>
          </div>
        </div>

      </div>
    `;
  },

  init() {
    if (!window._nexaDataLoaded) {
      (async () => {
        await window.loadTeamData();
        window._nexaDataLoaded = true;
        renderPage('command-center');
      })();
      return;
    }

    if (window._ccInterval) clearInterval(window._ccInterval);

    const S = window.nexaState;

    function _tick() {
      const el = document.getElementById('cc-clock');
      if (!el) { clearInterval(window._ccInterval); return; }
      const now  = new Date();
      const time = now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const date = now.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      el.textContent = `${time} · ${date}`;
    }
    _tick();
    window._ccInterval = setInterval(_tick, 1000);

    const critical = S.tasks.filter(t => t.priority === 'high' && t.status !== 'done').length;
    const inprog   = S.tasks.filter(t => t.status === 'in-progress').length;
    const overdue  = S.tasks.filter(t => t.status !== 'done' && Utils.isOverdue(t.dueDate)).length;
    const online   = S.members.filter(m => m.status === 'online').length;
    const unread   = S.notifications.filter(n => !n.read).length;

    document.getElementById('cc-stat-critical').textContent = critical;
    document.getElementById('cc-stat-inprog').textContent   = inprog;
    document.getElementById('cc-stat-overdue').textContent  = overdue;
    document.getElementById('cc-stat-online').textContent   = online;
    document.getElementById('cc-stat-notif').textContent    = unread;

    _renderCCBanner();
    _renderCCTasks();
    _renderCCTeam();
    _renderCCEvents();
    _renderCCNotifs();
    _renderCCMetrics();

    document.getElementById('cc-quick-add-btn')?.addEventListener('click', () => openTaskModal());
  },
});

/* ─── Banner ──────────────────────────────────────────────── */

async function _renderCCBanner() {
  const S      = window.nexaState;
  const banner = document.getElementById('cc-banner');
  if (!banner) return;

  const total  = S.tasks.length;
  const done   = S.tasks.filter(t => t.status === 'done').length;
  const inProg = S.tasks.filter(t => t.status === 'in-progress').length;
  const pct    = total ? Math.round((done / total) * 100) : 0;

  banner.innerHTML = `
    <div class="cc-banner-card">
      ${_ccPieCardHTML(pct, 'var(--accent-secondary)', 'Görev Tamamlama')}
    </div>

    <div class="cc-banner-card cc-banner-countdown">
      <div class="cc-days-row">
        <span class="cc-days-num" id="cc-days-num">—</span>
        <button class="cc-edit-date-btn" id="cc-edit-date-btn" aria-label="Yarışma tarihini düzenle">${Icons.edit}</button>
      </div>
      <div class="cc-date-edit-wrap" id="cc-date-edit-wrap">
        <input class="input cc-date-input" id="cc-date-input" type="date" />
        <button class="btn btn-primary btn-sm" id="cc-date-save-btn">${Icons.check} Kaydet</button>
      </div>
      <div class="cc-banner-label">Yarışmaya Kalan Gün</div>
      <div class="cc-banner-sub" id="cc-days-sub">Yükleniyor…</div>
    </div>

    <div class="cc-banner-card">
      ${_ccPieCardHTML(pct, 'var(--accent-primary)', 'Toplam İlerleme')}
    </div>
  `;

  const teamId = S.team?.id || S.currentTeamId;
  let compDate = null;
  if (teamId) {
    const { data } = await window.sb
      .from('teams')
      .select('competition_date')
      .eq('id', teamId)
      .single();
    compDate = data?.competition_date || null;
    const inp = document.getElementById('cc-date-input');
    if (inp && compDate) inp.value = compDate;
  }
  _ccUpdateCountdown(compDate);
  _ccBindBannerEvents();
}

function _ccPieCardHTML(pct, color, label) {
  const angle = (pct / 100) * 360;
  const rad   = (angle - 90) * Math.PI / 180;
  const x     = 60 + 60 * Math.cos(rad);
  const y     = 60 + 60 * Math.sin(rad);
  const large = angle > 180 ? 1 : 0;
  const d     = pct === 0
    ? ''
    : pct === 100
    ? 'M60,0 A60,60 0 1,1 59.999,0 Z'
    : `M60,0 A60,60 0 ${large},1 ${x},${y} L60,60 Z`;
  return `
    <div style="display:flex;align-items:center;gap:var(--space-md)">
      <svg viewBox="0 0 120 120" style="width:120px;height:120px;flex-shrink:0;display:block">
        <circle cx="60" cy="60" r="60" fill="var(--border-default)"/>
        ${d ? `<path d="${d}" fill="${color}"/>` : ''}
      </svg>
      <div style="display:flex;flex-direction:column;gap:4px">
        <span style="font-size:28px;font-weight:700;line-height:1;color:${color};font-family:var(--font-display)">${pct}%</span>
        <span class="cc-banner-label">${label}</span>
      </div>
    </div>`;
}

function _ccUpdateCountdown(dateStr) {
  const numEl = document.getElementById('cc-days-num');
  const subEl = document.getElementById('cc-days-sub');
  if (!numEl) return;

  if (!dateStr) {
    numEl.textContent = '—';
    numEl.className   = 'cc-days-num';
    if (subEl) subEl.textContent = 'Tarih belirlenmedi';
    return;
  }

  const days    = _ccDaysUntil(dateStr);
  const dateFmt = new Date(dateStr + 'T00:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  if (days < 0) {
    numEl.textContent = 'Tamamlandı';
    numEl.className   = 'cc-days-num cc-days-done';
  } else {
    numEl.textContent = String(days);
    numEl.className   = 'cc-days-num' + (days <= 30 ? ' cc-days-soon' : '');
  }
  if (subEl) subEl.textContent = dateFmt;
}

function _ccBindBannerEvents() {
  const editBtn  = document.getElementById('cc-edit-date-btn');
  const saveBtn  = document.getElementById('cc-date-save-btn');
  const editWrap = document.getElementById('cc-date-edit-wrap');

  editBtn?.addEventListener('click', () => {
    const visible = editWrap.classList.toggle('visible');
    if (visible) document.getElementById('cc-date-input')?.focus();
  });

  saveBtn?.addEventListener('click', async () => {
    const val    = document.getElementById('cc-date-input')?.value;
    if (!val) return;
    const teamId = window.nexaState.team?.id || window.nexaState.currentTeamId;
    if (!teamId) return;
    await window.sb.from('teams').update({ competition_date: val }).eq('id', teamId);
    _ccUpdateCountdown(val);
    document.getElementById('cc-date-edit-wrap')?.classList.remove('visible');
  });
}

/* ─── Görevler ────────────────────────────────────────────── */

function _renderCCTasks() {
  const S    = window.nexaState;
  const body = document.getElementById('cc-tasks-body');
  if (!body) return;

  const high    = S.tasks
    .filter(t => t.priority === 'high' && t.status !== 'done')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const ongoing = S.tasks
    .filter(t => t.status === 'in-progress' && t.priority !== 'high')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const all = [...high, ...ongoing];

  document.getElementById('cc-task-count').textContent = `${all.length} görev`;

  if (!all.length) {
    body.innerHTML = '<div class="cc-empty">Aktif kritik görev yok 🎉</div>';
    return;
  }

  let html = '';
  if (high.length) {
    html += '<span class="cc-section-label">Yüksek Öncelikli</span>';
    html += high.map(t => _ccTaskRowHTML(t, true)).join('');
  }
  if (ongoing.length) {
    html += '<span class="cc-section-label">Devam Ediyor</span>';
    html += ongoing.map(t => _ccTaskRowHTML(t, false)).join('');
  }
  body.innerHTML = html;

  body.querySelectorAll('.cc-task-row').forEach(row => {
    row.addEventListener('click', () => navigate('tasks'));
  });
}

function _ccTaskRowHTML(t, isCritical) {
  const assignee = window.nexaState.members.find(m => m.id === t.assigneeId);
  const days     = _ccDaysUntil(t.dueDate);
  const isOd     = days < 0;
  const rowClass = isOd || isCritical ? 'critical' : 'in-progress';
  const daysStr  = isOd ? `${Math.abs(days)}g geçti` : days === 0 ? 'Bugün' : `${days} gün`;
  const daysCls  = isOd ? 'overdue' : days <= 7 ? 'soon' : 'ok';
  const avStyle  = assignee
    ? `background:${assignee.color}22;color:${assignee.color}`
    : 'background:var(--bg-tertiary);color:var(--text-muted)';
  const avText   = assignee ? assignee.avatar : '?';

  return `
    <div class="cc-task-row ${rowClass}">
      <div class="cc-task-assignee" style="${avStyle}">${avText}</div>
      <span class="cc-task-name">${t.title}</span>
      <span class="cc-task-days ${daysCls}">${daysStr}</span>
    </div>`;
}

/* ─── Ekip ────────────────────────────────────────────────── */

function _renderCCTeam() {
  const S    = window.nexaState;
  const body = document.getElementById('cc-team-body');
  if (!body) return;

  const onlineCount = S.members.filter(m => m.status === 'online').length;
  document.getElementById('cc-online-count').textContent = `${onlineCount} çevrimiçi`;

  body.innerHTML = S.members.map(m => `
    <div class="cc-member-row">
      <div class="cc-member-avatar" style="background:${m.color}22;color:${m.color}">${m.avatar}</div>
      <span class="cc-member-name">${m.name}</span>
      <span class="cc-member-role">${m.role}</span>
      <span class="cc-member-tasks">${m.activeTasks}</span>
      <span class="cc-online-dot ${m.status}"></span>
    </div>`).join('');
}

/* ─── Etkinlikler ─────────────────────────────────────────── */

function _renderCCEvents() {
  const S    = window.nexaState;
  const body = document.getElementById('cc-events-body');
  if (!body) return;

  const now   = new Date(); now.setHours(0, 0, 0, 0);
  const limit = new Date(now); limit.setDate(limit.getDate() + 14);

  const filtered = S.events
    .filter(e => { const d = new Date(e.date); return d >= now && d <= limit; })
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  if (!filtered.length) {
    body.innerHTML = '<div class="cc-empty">14 gün içinde etkinlik yok</div>';
    return;
  }

  body.innerHTML = `<div class="cc-event-list">${filtered.map(ev => {
    const days    = _ccDaysUntil(ev.date);
    const daysStr = days === 0 ? 'Bugün' : days === 1 ? 'Yarın' : `${days} gün`;
    const dateStr = new Date(ev.date).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' });
    return `
      <div class="cc-event-row ${ev.type}">
        <span class="cc-event-date">${dateStr}</span>
        <span class="cc-event-name">${ev.title}</span>
        <span class="cc-event-days">${daysStr}</span>
      </div>`;
  }).join('')}</div>`;
}

/* ─── Bildirimler ─────────────────────────────────────────── */

function _renderCCNotifs() {
  const S    = window.nexaState;
  const body = document.getElementById('cc-notif-body');
  if (!body) return;

  const notifs = S.notifications.slice(0, 6);
  const unread = notifs.filter(n => !n.read).length;
  document.getElementById('cc-unread-count').textContent = `${unread} yeni`;

  const nIcons = { task: '📋', deadline: '⏰', milestone: '🏆', team: '👥', comment: '💬' };
  body.innerHTML = notifs.map(n => `
    <div class="cc-notif-row${n.read ? '' : ' unread'}">
      <span class="cc-notif-icon">${nIcons[n.type] || '🔔'}</span>
      <div class="cc-notif-content">
        <div class="cc-notif-title">${n.title}</div>
        <div class="cc-notif-msg">${n.message}</div>
      </div>
      <span class="cc-notif-time">${n.time}</span>
    </div>`).join('');
}

/* ─── Metrikler ───────────────────────────────────────────── */

function _renderCCMetrics() {
  const S    = window.nexaState;
  const body = document.getElementById('cc-metrics-body');
  if (!body) return;

  const total    = S.tasks.length;
  const done     = S.tasks.filter(t => t.status === 'done').length;
  const pct      = total ? Math.round((done / total) * 100) : 0;
  const active   = S.members.filter(m => m.status !== 'offline').length;
  const now      = new Date(); now.setHours(0, 0, 0, 0);
  const upcoming = S.events.filter(e => new Date(e.date) >= now).length;

  body.innerHTML = [
    { label: 'Toplam Görev',       val: total     },
    { label: 'Tamamlanma %',       val: `${pct}%` },
    { label: 'Aktif Üye',          val: active    },
    { label: 'Yaklaşan Etkinlik',  val: upcoming  },
  ].map(r => `
    <div class="cc-metric-row">
      <span class="cc-metric-label">${r.label}</span>
      <span class="cc-metric-val">${r.val}</span>
    </div>`).join('');
}

/* ─── Yardımcı ────────────────────────────────────────────── */

function _ccDaysUntil(dateStr) {
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const d   = new Date(dateStr); d.setHours(0, 0, 0, 0);
  return Math.round((d - now) / 86400000);
}
