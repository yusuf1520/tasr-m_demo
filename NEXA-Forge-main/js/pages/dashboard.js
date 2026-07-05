/* NEXA Forge — Dashboard */

const dashboardPage = {
  render() {
    const S = window.nexaState;
    const total        = S.tasks.length;
    const completed    = S.tasks.filter(t => t.status === 'done').length;
    const inProg       = S.tasks.filter(t => t.status === 'in-progress').length;
    const todo         = S.tasks.filter(t => t.status === 'todo').length;
    const pct          = total ? Math.round((completed / total) * 100) : 0;
    const overdue      = S.tasks.filter(t => t.status !== 'done' && Utils.isOverdue(t.dueDate)).length;
    const activeMembers = S.members.filter(m => m.status !== 'offline').length;
    const todayStr     = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    const MONTHS       = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];

    const focusTasks = S.tasks
      .filter(t => t.status !== 'done')
      .sort((a, b) => {
        const pOrder = { high: 0, medium: 1, low: 2 };
        return (pOrder[a.priority] - pOrder[b.priority]) || (new Date(a.dueDate) - new Date(b.dueDate));
      })
      .slice(0, 3);

    const nextEvent = S.events
      .filter(e => new Date(e.date) >= new Date())
      .sort((a, b) => new Date(a.date) - new Date(b.date))[0];

    const weekDays = ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
    const weekVals = [2, 1, 4, 3, 2, 5, 1];
    const maxVal   = Math.max(...weekVals);
    const todayIdx = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;

    const barsHTML = weekVals.map((v, i) => `
      <div class="bar-col">
        <div class="bar-val">${v}</div>
        <div class="bar-fill${i === todayIdx ? ' today' : ''}" style="height:${Math.max((v / maxVal) * 100, 8)}%"></div>
        <div class="bar-lbl">${weekDays[i]}</div>
      </div>`).join('');

    const focusHTML = focusTasks.map(t => {
      const daysLeft = Math.ceil((new Date(t.dueDate) - new Date()) / 86400000);
      const urgency  = daysLeft < 0 ? 'urgent' : daysLeft <= 7 ? 'warn' : 'ok';
      const dotColor = t.priority === 'high' ? 'var(--accent-danger)' : t.priority === 'medium' ? 'var(--accent-warning)' : 'var(--accent-secondary)';
      const priClass = t.priority === 'high' ? 'pri-high' : t.priority === 'medium' ? 'pri-mid' : 'pri-low';
      const daysText = daysLeft < 0 ? `${Math.abs(daysLeft)}g geçti` : `${daysLeft} gün`;
      return `
        <div class="focus-item ${priClass}" onclick="navigate('tasks')">
          <div class="focus-dot" style="background:${dotColor}"></div>
          <div class="focus-text">${t.title}</div>
          <div class="focus-days ${urgency}">${daysText}</div>
        </div>`;
    }).join('');

    const teamHTML = S.members.map(m => {
      const maxTasks  = Math.max(...S.members.map(x => x.activeTasks), 1);
      const loadPct   = Math.round((m.activeTasks / maxTasks) * 100);
      const loadColor = loadPct >= 80 ? 'var(--accent-danger)' : loadPct >= 50 ? 'var(--accent-warning)' : 'var(--accent-primary)';
      const statusColor = m.status === 'online' ? 'var(--accent-secondary)' : m.status === 'busy' ? 'var(--accent-danger)' : 'var(--text-muted)';
      const mParts    = (m.name || m.email || '').trim().split(/\s+/).filter(Boolean);
      const shortName = mParts.length > 1 ? `${mParts[0]} ${mParts[1][0]}.` : (mParts[0] || (m.email || '').split('@')[0] || '?');
      return `
        <div class="tl-item">
          <div class="tl-avatar" style="${Utils.avatarStyle(m.color)}">${m.avatar}</div>
          <div class="tl-status" style="background:${statusColor}"></div>
          <div class="tl-name">${shortName}</div>
          <div class="tl-load">
            <div class="tl-bar-wrap">
              <div class="tl-bar-fill" style="width:${loadPct}%;background:${loadColor}"></div>
            </div>
            <span class="tl-num">${m.activeTasks}</span>
          </div>
        </div>`;
    }).join('');

    const eventHTML = nextEvent ? (() => {
      const d        = new Date(nextEvent.date);
      const daysLeft = Math.ceil((d - new Date()) / 86400000);
      const TYPE_LABELS = { deadline: 'Son tarih', meeting: 'Toplantı', milestone: 'Milestone' };
      return `
        <div class="ne-inner">
          <div class="ne-date-box">
            <div class="ne-day">${d.getDate()}</div>
            <div class="ne-mon">${MONTHS[d.getMonth()]}</div>
          </div>
          <div class="ne-info">
            <div class="ne-name">${nextEvent.title}</div>
            <div class="ne-type">${TYPE_LABELS[nextEvent.type] || nextEvent.type} &nbsp;·&nbsp; ${daysLeft} gün kaldı</div>
          </div>
          <div class="ne-badge">${nextEvent.type === 'deadline' ? 'Kritik' : nextEvent.type === 'milestone' ? 'Milestone' : 'Toplantı'}</div>
        </div>`;
    })() : `<div style="padding:var(--space-lg);text-align:center;color:var(--text-muted);font-size:13px">Yaklaşan etkinlik yok</div>`;

    const nIcons = { task: '📋', deadline: '⏰', milestone: '🏆', team: '👥', comment: '💬' };
    const activitiesHTML = S.notifications.slice(0, 4).map(n => `
      <div class="db-activity-row">
        <span class="db-activity-icon">${nIcons[n.type] || '🔔'}</span>
        <span class="db-activity-title">${n.title}</span>
        <span class="db-activity-time">${n.time}</span>
      </div>`).join('');

    const statCards = [
      { val: total,         lbl: 'Toplam Görev', icon: '📋', cls: 'purple' },
      { val: `${pct}%`,     lbl: 'Tamamlanan',   icon: '✓',  cls: 'teal'   },
      { val: activeMembers, lbl: 'Aktif Üye',    icon: '👥', cls: 'amber'  },
      { val: overdue,       lbl: 'Geciken',       icon: '⚠',  cls: 'red'    },
    ].map(s => `
      <div class="db-stat-card">
        <div class="db-stat-icon">${s.icon}</div>
        <div class="db-stat-val ${s.cls}">${s.val}</div>
        <div class="db-stat-lbl">${s.lbl}</div>
      </div>`).join('');

    return `
      <div class="db-header">
        <div class="db-header-left">
          <div class="db-header-title">${S.team.name}</div>
          <div class="db-header-sub">${todayStr}</div>
        </div>
        <div class="db-header-right">
          <span class="db-header-link" onclick="navigate('command-center')">Komuta Merkezi →</span>
        </div>
      </div>

      <div class="db-body">
        <div class="db-left">
          <div class="db-card">
            <div class="db-card-head">
              <span class="db-card-title">Haftalık aktivite</span>
              <span class="db-card-action">son 7 gün</span>
            </div>
            <div class="db-chart-area">
              <div class="bar-chart">${barsHTML}</div>
            </div>
          </div>

          <div class="db-card">
            <div class="db-card-head">
              <span class="db-card-title">Görev dağılımı</span>
              <span class="db-card-action" onclick="navigate('tasks')">detay →</span>
            </div>
            <div class="progress-rows">
              <div class="prog-row">
                <span class="prog-label">Yapılacak</span>
                <div class="prog-bar-wrap">
                  <div class="prog-bar-fill" id="pb-todo" style="width:0%;background:var(--accent-primary)"></div>
                </div>
                <span class="prog-val" style="color:var(--accent-primary)">${total ? Math.round((todo / total) * 100) : 0}%</span>
                <span class="prog-count">${todo}</span>
              </div>
              <div class="prog-row">
                <span class="prog-label">Devam ediyor</span>
                <div class="prog-bar-wrap">
                  <div class="prog-bar-fill" id="pb-prog" style="width:0%;background:var(--accent-warning)"></div>
                </div>
                <span class="prog-val" style="color:var(--accent-warning)">${total ? Math.round((inProg / total) * 100) : 0}%</span>
                <span class="prog-count">${inProg}</span>
              </div>
              <div class="prog-row">
                <span class="prog-label">Tamamlandı</span>
                <div class="prog-bar-wrap">
                  <div class="prog-bar-fill" id="pb-done" style="width:0%;background:var(--accent-secondary)"></div>
                </div>
                <span class="prog-val" style="color:var(--accent-secondary)">${pct}%</span>
                <span class="prog-count">${completed}</span>
              </div>
            </div>
          </div>

          <div class="db-card">
            <div class="db-card-head">
              <span class="db-card-title">Son Aktiviteler</span>
              <span class="db-card-action" onclick="navigate('notifications')">tümü →</span>
            </div>
            <div class="db-activities">
              ${activitiesHTML || '<div style="padding:var(--space-lg);text-align:center;color:var(--text-muted);font-size:13px">Aktivite yok</div>'}
            </div>
          </div>
        </div>

        <div class="db-right">
          <div class="db-stat-grid">
            ${statCards}
          </div>

          <div class="focus-card">
            <div class="focus-head">
              <div class="focus-head-title">Bugün odaklan</div>
            </div>
            ${focusHTML || '<div style="padding:var(--space-lg);text-align:center;color:var(--text-muted);font-size:13px">Bekleyen görev yok</div>'}
          </div>

          <div class="team-load-card">
            <div class="team-load-head">
              <div class="focus-head-title">Ekip yükü</div>
            </div>
            ${teamHTML}
          </div>

          <div class="next-event-card">${eventHTML}</div>
        </div>
      </div>
    `;
  },

  init() {
    const S         = window.nexaState;
    const total     = S.tasks.length;
    const completed = S.tasks.filter(t => t.status === 'done').length;
    const inProg    = S.tasks.filter(t => t.status === 'in-progress').length;
    const todo      = S.tasks.filter(t => t.status === 'todo').length;

    requestAnimationFrame(() => {
      const pbTodo = document.getElementById('pb-todo');
      const pbProg = document.getElementById('pb-prog');
      const pbDone = document.getElementById('pb-done');
      if (pbTodo) pbTodo.style.width = (total ? Math.round((todo / total) * 100) : 0) + '%';
      if (pbProg) pbProg.style.width = (total ? Math.round((inProg / total) * 100) : 0) + '%';
      if (pbDone) pbDone.style.width = (total ? Math.round((completed / total) * 100) : 0) + '%';
    });

    if (!window._nexaDataLoaded && nexaState.team.id) {
      (async () => {
        await window.loadTeamData();

        const { data: notifRows } = await window.sb
          .from('notifications')
          .select('*')
          .eq('user_id', nexaState.user.id)
          .order('created_at', { ascending: false })
          .limit(20);
        nexaState.notifications = (notifRows || []).map(n => ({
          id:      n.id,
          type:    n.type,
          title:   n.title,
          message: n.message || '',
          time:    new Date(n.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
          read:    n.read ?? false,
        }));

        window._nexaDataLoaded = true;
        renderPage('dashboard');
      })();
    }
  }
};
registerPage('dashboard', dashboardPage);
