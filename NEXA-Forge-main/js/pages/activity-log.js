/* NEXA Forge — Aktivite Günlüğü */

registerPage('activity-log', {
  render() {
    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Aktivite Günlüğü</h2>
          <p>Tüm takım aktivitelerinin değiştirilemez kaydı</p>
        </div>
        <div class="page-header-right">
          <select class="select" id="al-filter-user" style="width:160px">
            <option value="">Tüm Üyeler</option>
            ${window.nexaState.members.map(m => `<option value="${m.id}">${m.name}</option>`).join('')}
          </select>
          <select class="select" id="al-filter-action" style="width:160px">
            <option value="">Tüm Aktiviteler</option>
            <option value="task_created">Görev Oluşturma</option>
            <option value="task_completed">Görev Tamamlama</option>
            <option value="task_assigned">Görev Atama</option>
            <option value="task_started">Göreve Başlama</option>
            <option value="task_commented">Yorum</option>
            <option value="doc_uploaded">Döküman Yükleme</option>
            <option value="event_created">Etkinlik Oluşturma</option>
            <option value="member_joined">Üye Katılımı</option>
          </select>
        </div>
      </div>
      <div class="al-layout">
        <div class="al-timeline" id="al-timeline"></div>
        <div class="al-sidebar">
          <div class="al-stats-card">
            <div class="al-stats-title">Aktivite Özeti</div>
            <div id="al-stats-body"></div>
          </div>
          <div class="al-stats-card" style="margin-top:var(--space-md)">
            <div class="al-stats-title">En Aktif Üyeler</div>
            <div id="al-members-body"></div>
          </div>
        </div>
      </div>
    `;
  },

  init() {
    renderActivityLog('', '');
    renderActivityStats();

    document.getElementById('al-filter-user')?.addEventListener('change', function() {
      renderActivityLog(this.value, document.getElementById('al-filter-action')?.value || '');
    });
    document.getElementById('al-filter-action')?.addEventListener('change', function() {
      renderActivityLog(document.getElementById('al-filter-user')?.value || '', this.value);
    });
  }
});

const ACTION_META = {
  task_created:   { icon: '＋', label: 'görev oluşturdu',    color: 'var(--accent-primary)'   },
  task_completed: { icon: '✓',  label: 'görevi tamamladı',   color: 'var(--accent-secondary)' },
  task_assigned:  { icon: '→',  label: 'görev atadı',        color: 'var(--accent-primary)'   },
  task_started:   { icon: '▶',  label: 'göreve başladı',     color: 'var(--accent-warning)'   },
  task_commented: { icon: '💬', label: 'yorum ekledi',       color: '#fd79a8'                 },
  doc_uploaded:   { icon: '↑',  label: 'döküman yükledi',    color: 'var(--accent-warning)'   },
  event_created:  { icon: '📅', label: 'etkinlik oluşturdu', color: 'var(--accent-primary)'   },
  member_joined:  { icon: '👥', label: 'takıma katıldı',     color: 'var(--accent-secondary)' },
};

function renderActivityLog(userId, action) {
  const S        = window.nexaState;
  const timeline = document.getElementById('al-timeline');
  if (!timeline) return;

  let logs = [...S.activityLog].sort((a, b) => new Date(b.time) - new Date(a.time));
  if (userId) logs = logs.filter(l => l.userId === +userId);
  if (action) logs = logs.filter(l => l.action === action);

  if (!logs.length) {
    timeline.innerHTML = `<div class="empty-state">${Icons.zap}<h3>Aktivite bulunamadı</h3><p>Filtreyi değiştirmeyi deneyin</p></div>`;
    return;
  }

  const groups = {};
  logs.forEach(log => {
    const d   = new Date(log.time);
    const key = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    if (!groups[key]) groups[key] = [];
    groups[key].push(log);
  });

  timeline.innerHTML = Object.entries(groups).map(([date, items]) => `
    <div class="al-date-group">
      <div class="al-date-label">${date}</div>
      ${items.map(log => {
        const member = Utils.getMemberById(log.userId);
        const meta   = ACTION_META[log.action] || { icon: '•', label: log.action, color: 'var(--text-muted)' };
        const time   = new Date(log.time).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
        return `
          <div class="al-item">
            <div class="al-item-left">
              <div class="al-dot" style="background:${meta.color};box-shadow:0 0 8px ${meta.color}44"></div>
              <div class="al-line"></div>
            </div>
            <div class="al-item-body">
              <div class="al-item-header">
                <div class="avatar avatar-sm" style="${Utils.avatarStyle(member?.color || '#6c63ff')}">${member?.avatar || '?'}</div>
                <span class="al-member-name">${member?.name || 'Bilinmeyen'}</span>
                <span class="al-action-label" style="color:${meta.color}">${meta.icon} ${meta.label}</span>
                <span class="al-target">"${log.target}"</span>
                <span class="al-time">${time}</span>
              </div>
              ${log.meta && Object.keys(log.meta).length ? `
                <div class="al-meta">
                  ${log.meta.priority ? `<span class="badge priority-${log.meta.priority}">${Utils.priorityLabel(log.meta.priority)}</span>` : ''}
                  ${log.meta.folder   ? `<span class="tag">${Icons.folder} ${log.meta.folder}</span>` : ''}
                  ${log.meta.role     ? `<span class="tag">${log.meta.role}</span>` : ''}
                  ${log.meta.date     ? `<span class="tag">${Icons.calendar} ${Utils.formatDate(log.meta.date)}</span>` : ''}
                </div>` : ''}
            </div>
          </div>`;
      }).join('')}
    </div>
  `).join('');
}

function renderActivityStats() {
  const S = window.nexaState;

  const actionCounts = {};
  S.activityLog.forEach(l => { actionCounts[l.action] = (actionCounts[l.action] || 0) + 1; });

  const statsBody = document.getElementById('al-stats-body');
  if (statsBody) {
    statsBody.innerHTML = Object.entries(ACTION_META).map(([key, meta]) => {
      const count = actionCounts[key] || 0;
      if (!count) return '';
      return `
        <div class="al-stat-row">
          <span class="al-stat-icon" style="color:${meta.color}">${meta.icon}</span>
          <span class="al-stat-label">${meta.label}</span>
          <span class="al-stat-val">${count}</span>
        </div>`;
    }).join('');
  }

  const memberCounts = {};
  S.activityLog.forEach(l => { memberCounts[l.userId] = (memberCounts[l.userId] || 0) + 1; });
  const sorted = Object.entries(memberCounts).sort((a, b) => b[1] - a[1]);

  const membersBody = document.getElementById('al-members-body');
  if (membersBody) {
    const maxCount = sorted[0]?.[1] || 1;
    membersBody.innerHTML = sorted.map(([uid, count]) => {
      const m = Utils.getMemberById(+uid);
      if (!m) return '';
      return `
        <div class="al-member-stat">
          <div class="avatar avatar-xs" style="${Utils.avatarStyle(m.color)}">${m.avatar}</div>
          <div class="al-member-stat-info">
            <div class="al-member-stat-name">${m.name.split(' ')[0]}</div>
            <div class="prog-bar-wrap" style="width:80px;height:3px;margin-top:3px">
              <div class="prog-bar-fill" style="width:${Math.round((count / maxCount) * 100)}%;background:${m.color}"></div>
            </div>
          </div>
          <span class="al-stat-val">${count}</span>
        </div>`;
    }).join('');
  }
}
