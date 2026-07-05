/* NEXA Forge — Kişisel Ana Menü */

registerPage('my-home', {
  render() {
    const S    = window.nexaState;
    const user = S.user;

    const myTasks = S.tasks
      .filter(t => t.assigneeId === user.id && t.status !== 'done')
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    const myDone  = S.tasks.filter(t => t.assigneeId === user.id && t.status === 'done').length;
    const myTotal = S.tasks.filter(t => t.assigneeId === user.id).length;
    const myPct   = myTotal ? Math.round((myDone / myTotal) * 100) : 0;

    const MONTHS = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];

    const upcomingEvents = S.events
      .filter(e => new Date(e.date) >= new Date())
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 3);

    const greetingHour = new Date().getHours();
    const greeting = greetingHour < 12 ? 'Günaydın' : greetingHour < 18 ? 'İyi günler' : 'İyi akşamlar';
    const firstName = (user.name || 'Kullanıcı').split(' ')[0];

    return `
      <div class="myhome-root">

        <div class="myhome-welcome">
          <div class="myhome-welcome-left">
            <div class="myhome-avatar">${user.avatar || '?'}</div>
            <div>
              <div class="myhome-greeting">${greeting}, ${firstName} 👋</div>
              <div class="myhome-role">${user.role || 'Üye'} · ${S.team.name || 'Takım'}</div>
            </div>
          </div>
          <button class="btn btn-primary" id="myhome-quick-task">${Icons.plus} Hızlı Görev Ekle</button>
        </div>

        <div class="myhome-stats">
          <div class="myhome-stat-card">
            <div class="myhome-stat-val" style="color:var(--accent-warning)">${myTasks.length}</div>
            <div class="myhome-stat-lbl">Aktif Görevim</div>
          </div>
          <div class="myhome-stat-card">
            <div class="myhome-stat-val" style="color:var(--accent-secondary)">${myDone}</div>
            <div class="myhome-stat-lbl">Tamamladım</div>
          </div>
          <div class="myhome-stat-card">
            <div class="myhome-stat-val" style="color:var(--accent-primary)">${myPct}%</div>
            <div class="myhome-stat-lbl">Tamamlama Oranım</div>
            <div class="progress-bar" style="margin-top:8px">
              <div class="progress-fill primary" id="myhome-progress" style="width:0%"></div>
            </div>
          </div>
          <div class="myhome-stat-card">
            <div class="myhome-stat-val" style="color:var(--accent-primary)">${S.members.length}</div>
            <div class="myhome-stat-lbl">Takım Üyesi</div>
          </div>
        </div>

        <div class="myhome-grid">
          <div class="myhome-panel">
            <div class="myhome-panel-head">
              <span>${Icons.tasks} Bana Atanan Görevler</span>
              <button class="btn btn-ghost btn-sm" onclick="navigate('tasks')">Tümü →</button>
            </div>
            ${myTasks.length === 0
              ? `<div class="empty-state" style="padding:var(--space-xl) 0">${Icons.check2}<h3>Tüm görevler tamamlandı!</h3><p>Yeni görev eklemek için Görev Panosu'na git</p></div>`
              : myTasks.slice(0, 6).map(t => {
                  const daysLeft = Math.ceil((new Date(t.dueDate) - new Date()) / 86400000);
                  const urgency  = daysLeft < 0 ? 'var(--accent-danger)' : daysLeft <= 3 ? 'var(--accent-danger)' : daysLeft <= 7 ? 'var(--accent-warning)' : 'var(--accent-secondary)';
                  const daysText = daysLeft < 0 ? `${Math.abs(daysLeft)}g geçti` : `${daysLeft}g`;
                  return `
                    <div class="myhome-task-row" data-task-id="${t.id}">
                      <div class="myhome-task-priority" style="background:${t.priority==='high'?'var(--accent-danger)':t.priority==='medium'?'var(--accent-warning)':'var(--accent-secondary)'}"></div>
                      <div class="myhome-task-info">
                        <div class="myhome-task-title">${t.title}</div>
                        <div class="myhome-task-meta">
                          <span class="badge priority-${t.priority}">${Utils.priorityLabel(t.priority)}</span>
                          ${t.checklist?.length ? `<span style="font-size:11px;color:var(--text-muted)">✓ ${t.checklist.filter(c=>c.done).length}/${t.checklist.length}</span>` : ''}
                        </div>
                      </div>
                      <div style="font-size:11px;font-weight:600;color:${urgency};font-family:var(--font-mono);flex-shrink:0">${daysText}</div>
                    </div>`;
                }).join('')
            }
          </div>

          <div style="display:flex;flex-direction:column;gap:var(--space-md)">

            <div class="myhome-panel">
              <div class="myhome-panel-head">
                <span>${Icons.calendar} Yaklaşan Etkinlikler</span>
                <button class="btn btn-ghost btn-sm" onclick="navigate('calendar')">Takvim →</button>
              </div>
              ${upcomingEvents.length === 0
                ? `<div style="text-align:center;color:var(--text-muted);font-size:13px;padding:var(--space-lg) 0">Yaklaşan etkinlik yok</div>`
                : upcomingEvents.map(e => {
                    const d = new Date(e.date);
                    const daysLeft = Math.ceil((d - new Date()) / 86400000);
                    const typeColor = e.type === 'deadline' ? 'var(--accent-danger)' : e.type === 'milestone' ? 'var(--accent-primary)' : 'var(--accent-secondary)';
                    return `
                      <div style="display:flex;align-items:center;gap:var(--space-md);padding:10px 0;border-bottom:1px solid var(--border-subtle)">
                        <div style="display:flex;flex-direction:column;align-items:center;min-width:32px">
                          <div style="font-family:var(--font-display);font-size:18px;font-weight:700;color:${typeColor};line-height:1">${d.getDate()}</div>
                          <div style="font-size:10px;color:var(--text-muted);text-transform:uppercase">${MONTHS[d.getMonth()]}</div>
                        </div>
                        <div style="flex:1;min-width:0">
                          <div style="font-size:13px;font-weight:500;color:var(--text-primary)">${e.title}</div>
                          <div style="font-size:11px;color:var(--text-muted);margin-top:2px">${daysLeft === 0 ? 'Bugün' : daysLeft === 1 ? 'Yarın' : daysLeft + ' gün kaldı'}</div>
                        </div>
                      </div>`;
                  }).join('')
              }
            </div>

            <div class="myhome-panel">
              <div class="myhome-panel-head">
                <span>${Icons.team} Takım Durumu</span>
                <button class="btn btn-ghost btn-sm" onclick="navigate('team')">Takım →</button>
              </div>
              ${S.members.slice(0, 4).map(m => `
                <div style="display:flex;align-items:center;gap:var(--space-sm);padding:8px 0;border-bottom:1px solid var(--border-subtle)">
                  <div class="avatar avatar-sm" style="${Utils.avatarStyle(m.color)}">${m.avatar}</div>
                  <div class="status-dot" style="background:${m.status==='online'?'var(--accent-secondary)':m.status==='busy'?'var(--accent-danger)':'var(--text-muted)'};width:6px;height:6px;border-radius:50%;flex-shrink:0"></div>
                  <div style="flex:1;min-width:0">
                    <div style="font-size:12px;font-weight:500;color:var(--text-primary)">${m.name.split(' ')[0]}</div>
                    <div style="font-size:11px;color:var(--text-muted)">${m.role}</div>
                  </div>
                  <div style="font-size:11px;color:var(--text-muted);font-family:var(--font-mono)">${m.activeTasks} görev</div>
                </div>`).join('')}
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
        renderPage('my-home');
      })();
      return;
    }

    const pct = (() => {
      const S = window.nexaState;
      const myDone  = S.tasks.filter(t => t.assigneeId === S.user.id && t.status === 'done').length;
      const myTotal = S.tasks.filter(t => t.assigneeId === S.user.id).length;
      return myTotal ? Math.round((myDone / myTotal) * 100) : 0;
    })();

    requestAnimationFrame(() => {
      const bar = document.getElementById('myhome-progress');
      if (bar) bar.style.width = pct + '%';
    });

    document.getElementById('myhome-quick-task')?.addEventListener('click', () => {
      if (!window.UserRole?.canAddTask()) {
        alert('Görev ekleme yetkiniz yok.');
        return;
      }
      navigate('tasks');
      setTimeout(() => openTaskModal(), 300);
    });

    document.querySelectorAll('.myhome-task-row').forEach(row => {
      row.addEventListener('click', () => {
        const task = window.nexaState.tasks.find(t => t.id === row.dataset.taskId || t.id === +row.dataset.taskId);
        if (task) { navigate('tasks'); setTimeout(() => openTaskDetailModal(task), 300); }
      });
    });
  }
});
