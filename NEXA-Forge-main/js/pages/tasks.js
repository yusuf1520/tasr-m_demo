/* NEXA Forge — Görev Yönetimi */

const tasksPage = {
  render() {
    console.log('tasks render - teamRole:', window.nexaState?.user?.teamRole, 'canAddTask:', window.UserRole?.canAddTask());
    const S = window.nexaState;
    const cols = [
      { id: 'todo',        label: 'Yapılacak',    color: 'var(--text-muted)',       dot: '#4a4a60' },
      { id: 'in-progress', label: 'Devam Ediyor', color: 'var(--accent-warning)',   dot: '#ffa502' },
      { id: 'done',        label: 'Tamamlandı',   color: 'var(--accent-secondary)', dot: '#00d4aa' },
    ];

    function taskCard(t) {
      const member   = Utils.getMemberById(t.assigneeId);
      const overdue  = t.status !== 'done' && Utils.isOverdue(t.dueDate);
      const tagsHTML = t.tags.map(tag => `<span class="tag">${tag}</span>`).join('');
      const totalCk  = (t.checklist || []).length;
      const doneCk   = (t.checklist || []).filter(i => i.done).length;
      const ckBadge  = totalCk > 0
        ? `<span style="font-size:10px;font-weight:600;padding:2px 7px;border-radius:9999px;border:1px solid ${doneCk===totalCk?'rgba(0,212,170,.25)':'var(--border-subtle)'};color:${doneCk===totalCk?'var(--accent-secondary)':'var(--text-secondary)'};background:${doneCk===totalCk?'rgba(0,212,170,.1)':'var(--bg-tertiary)'}">✓ ${doneCk}/${totalCk}</span>`
        : '';
      return `
        <div class="task-card" draggable="true" data-task-id="${t.id}" role="button" tabindex="0" aria-label="${t.title}">
          <div class="tc-header">
            <div class="tc-title">${t.title}</div>
            <span class="priority-${t.priority}">${Utils.priorityLabel(t.priority)}</span>
          </div>
          ${tagsHTML ? `<div class="tc-tags">${tagsHTML}</div>` : ''}
          <div class="tc-meta">
            ${member ? `<div class="tc-assignee"><div class="avatar avatar-xs" style="${Utils.avatarStyle(member.color)}">${member.avatar}</div>${member.name.split(' ')[0]}</div>` : '<div></div>'}
            <div style="display:flex;align-items:center;gap:6px">
              ${ckBadge}
              <div class="tc-date${overdue ? ' overdue' : ''}">${Icons.clock} ${Utils.formatDateShort(t.dueDate)}</div>
            </div>
          </div>
        </div>`;
    }

    const colsHTML = cols.map(col => {
      const tasks = S.tasks.filter(t => t.status === col.id);
      return `
        <div class="kanban-col">
          <div class="kanban-col-hdr">
            <div class="kanban-col-title">
              <span class="col-dot" style="background:${col.dot}"></span>
              <span>${col.label}</span>
            </div>
            <span class="col-count">${tasks.length}</span>
          </div>
          <div class="kanban-cards" id="kanban-${col.id}">
            ${tasks.map(taskCard).join('')}
          </div>
          ${window.UserRole?.canAddTask() !== false ? `<button class="add-task-btn" data-col="${col.id}" aria-label="Görev ekle">${Icons.plus} Görev ekle</button>` : ''}
        </div>`;
    }).join('');

    const members = S.members;
    const filterOpts = members.map(m => `<option value="${m.user_id || m.id}">${m.name}</option>`).join('');

    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Görev Panosu</h2>
          <p>${S.tasks.length} görev · ${S.tasks.filter(t=>t.status==='in-progress').length} devam ediyor</p>
        </div>
        <div class="page-header-right">
          ${window.UserRole?.canAddTask() !== false ? `<button class="btn btn-primary" id="btn-add-task" aria-label="Yeni görev oluştur">${Icons.plus} Yeni Görev</button>` : ''}
        </div>
      </div>

      <div class="tasks-toolbar">
        <div class="filter-chip active" data-filter="all">Tümü</div>
        <div class="filter-chip" data-filter="high">🔴 Yüksek</div>
        <div class="filter-chip" data-filter="medium">🟡 Orta</div>
        <div class="filter-chip" data-filter="low">🟢 Düşük</div>
        <div class="spacer"></div>
        <select class="select" id="filter-assignee" style="width:160px" aria-label="Kişiye göre filtrele">
          <option value="">Tüm Üyeler</option>
          ${filterOpts}
        </select>
      </div>

      <div class="kanban-board">${colsHTML}</div>
    `;
  },

  init() {
    const S = window.nexaState;

    document.getElementById('btn-add-task')?.addEventListener('click', () => openTaskModal());

    document.querySelectorAll('.add-task-btn').forEach(btn => {
      btn.addEventListener('click', () => openTaskModal(btn.dataset.col));
    });

    document.querySelectorAll('.task-card').forEach(card => {
      card.addEventListener('click', () => {
        const task = S.tasks.find(t => String(t.id) === card.dataset.taskId);
        if (task && window.UserRole?.canEditTask() !== false) openTaskDetailModal(task);
      });
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter') card.click();
      });
    });

    document.querySelectorAll('.filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        filterTasks(chip.dataset.filter, document.getElementById('filter-assignee')?.value);
      });
    });

    document.getElementById('filter-assignee')?.addEventListener('change', function() {
      const active = document.querySelector('.filter-chip.active');
      filterTasks(active?.dataset.filter || 'all', this.value);
    });

    document.querySelectorAll('.task-card').forEach(card => {
      card.addEventListener('dragstart', e => {
        e.dataTransfer.setData('taskId', card.dataset.taskId);
        card.classList.add('dragging');
      });
      card.addEventListener('dragend', () => card.classList.remove('dragging'));
    });

    document.querySelectorAll('.kanban-cards').forEach(col => {
      col.addEventListener('dragover', e => {
        e.preventDefault();
        col.classList.add('drag-over');
      });
      col.addEventListener('dragleave', e => {
        if (!col.contains(e.relatedTarget)) col.classList.remove('drag-over');
      });
      col.addEventListener('drop', async e => {
        e.preventDefault();
        const taskId    = e.dataTransfer.getData('taskId');
        const newStatus = col.id.replace('kanban-', '');
        col.classList.remove('drag-over');

        const { error } = await window.sb
          .from('tasks')
          .update({ status: newStatus })
          .eq('id', taskId);

        if (error) { alert('Hata: ' + error.message); return; }
        await window.loadTeamData();
        renderPage('tasks');
      });
    });

    if (!window._nexaDataLoaded && nexaState.team.id) {
      (async () => {
        await window.loadTeamData();
        window._nexaDataLoaded = true;
        renderPage('tasks');
      })();
    }
  }
};
registerPage('tasks', tasksPage);

function filterTasks(priority, assigneeId) {
  document.querySelectorAll('.task-card').forEach(card => {
    const task = window.nexaState.tasks.find(t => t.id === +card.dataset.taskId);
    console.log('task:', task, 'assigneeId:', assigneeId);
    if (!task) return;
    const matchP = !priority || priority === 'all' || task.priority === priority;
    const matchA = !assigneeId || String(task.assigneeId) === assigneeId;
    card.style.display = (matchP && matchA) ? '' : 'none';
  });
}

function openTaskModal(defaultStatus) {
  const S = window.nexaState;
  const canAssign  = window.UserRole?.canAssignTask() !== false;
  const memberOpts = canAssign
    ? S.members.map(m => `<option value="${m.id}">${m.name}</option>`).join('')
    : `<option value="${S.user.id}" selected>${S.user.name}</option>`;
  const statusOpts = [
    { v: 'todo',        l: 'Yapılacak'    },
    { v: 'in-progress', l: 'Devam Ediyor' },
    { v: 'done',        l: 'Tamamlandı'   },
  ].map(o => `<option value="${o.v}"${o.v === (defaultStatus || 'todo') ? ' selected' : ''}>${o.l}</option>`).join('');

  openModal({
    title: 'Yeni Görev',
    content: `
      <div class="input-group">
        <label class="input-label">Görev Başlığı *</label>
        <input class="input" id="task-title" placeholder="Görev başlığını yaz…" required />
      </div>
      <div class="form-row" style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-md)">
        <div class="input-group">
          <label class="input-label">Durum</label>
          <select class="select" id="task-status">${statusOpts}</select>
        </div>
        <div class="input-group">
          <label class="input-label">Öncelik</label>
          <select class="select" id="task-priority">
            <option value="high">🔴 Yüksek</option>
            <option value="medium" selected>🟡 Orta</option>
            <option value="low">🟢 Düşük</option>
          </select>
        </div>
      </div>
      <div class="form-row" style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-md)">
        <div class="input-group">
          <label class="input-label">Atanan Kişi</label>
          <select class="select" id="task-assignee" ${canAssign ? '' : 'disabled'}>${canAssign ? `<option value="">Seç…</option>` : ''}${memberOpts}</select>
        </div>
        <div class="input-group">
          <label class="input-label">Son Tarih</label>
          <input class="input" type="date" id="task-due" />
        </div>
      </div>
      <div class="input-group">
        <label class="input-label">Etiketler (virgülle ayır)</label>
        <input class="input" id="task-tags" placeholder="yazılım, donanım…" />
      </div>
    `,
    footer: `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" id="save-task-btn">${Icons.check} Kaydet</button>
    `,
  });

  document.getElementById('save-task-btn')?.addEventListener('click', async () => {
    const title       = document.getElementById('task-title').value.trim();
    if (!title) { document.getElementById('task-title').focus(); return; }
    const tags        = document.getElementById('task-tags').value
      .split(',').map(t => t.trim()).filter(Boolean);
    const statusVal   = document.getElementById('task-status').value;
    const priorityVal = document.getElementById('task-priority').value;
    const assigneeId  = document.getElementById('task-assignee').value || null;
    const dueDate     = document.getElementById('task-due').value || null;

    const { error } = await window.sb
      .from('tasks')
      .insert({
        team_id:     window.nexaState.currentTeamId,
        title,
        status:      statusVal,
        priority:    priorityVal,
        assigned_to: assigneeId || null,
        due_date:    dueDate || null,
        tags:        tags || [],
        created_by:  window.nexaState.user.id,
      });

    if (error) { alert('Hata: ' + error.message); return; }
    await window.loadTeamData();
    closeModal();
    renderPage('tasks');
  });
}

function openTaskDetailModal(task) {
  const S = window.nexaState;
  if (!task.comments)  task.comments  = [];
  if (!task.checklist) task.checklist = [];

  const canAssign  = window.UserRole?.canAssignTask() !== false;
  const canDelete  = window.UserRole?.canDeleteTask() !== false;
  const canEdit    = window.UserRole?.canEditTask()   !== false;
  const memberOpts = canAssign
    ? S.members.map(m => `<option value="${m.id}"${m.id === task.assigneeId ? ' selected' : ''}>${m.name}</option>`).join('')
    : `<option value="${task.assigneeId || S.user.id}" selected>${Utils.getMemberById(task.assigneeId)?.name || S.user.name}</option>`;
  const statusOpts = [
    { v: 'todo',        l: 'Yapılacak'    },
    { v: 'in-progress', l: 'Devam Ediyor' },
    { v: 'done',        l: 'Tamamlandı'   },
  ].map(o => `<option value="${o.v}"${o.v === task.status ? ' selected' : ''}>${o.l}</option>`).join('');

  function commentItem(c) {
    const author = Utils.getMemberById(c.authorId) || S.user;
    return `<div style="display:flex;gap:10px;padding:8px 0;border-bottom:1px solid var(--border-subtle)">
      <div style="width:30px;height:30px;border-radius:9999px;background:${author.color}22;color:${author.color};border:1.5px solid ${author.color}55;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;flex-shrink:0">${author.avatar}</div>
      <div style="flex:1;min-width:0">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:3px">
          <span style="font-size:12.5px;font-weight:600;color:var(--text-primary)">${author.name}</span>
          <span style="font-size:11px;color:var(--text-muted)">${c.time}</span>
        </div>
        <div style="font-size:12.5px;color:var(--text-secondary);line-height:1.5">${c.text}</div>
      </div>
    </div>`;
  }

  function checkItem(ci) {
    return `<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--border-subtle)">
      <input type="checkbox" class="check-toggle" data-id="${ci.id}" ${ci.done ? 'checked' : ''} style="width:15px;height:15px;accent-color:var(--accent-primary);cursor:pointer;flex-shrink:0" />
      <span style="flex:1;font-size:13px;${ci.done ? 'color:var(--text-muted);text-decoration:line-through' : 'color:var(--text-primary)'}">${ci.text}</span>
      <button class="check-del" data-id="${ci.id}" style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:13px;padding:2px 6px;border-radius:4px;line-height:1">✕</button>
    </div>`;
  }

  const sBase     = 'padding:6px 14px;border-radius:var(--radius-md);font-size:12.5px;font-weight:500;cursor:pointer;transition:all 200ms ease-out;border:1px solid ';
  const sActive   = sBase + 'var(--accent-primary);background:rgba(108,99,255,.12);color:var(--accent-primary)';
  const sInactive = sBase + 'var(--border-default);background:var(--bg-tertiary);color:var(--text-secondary)';

  const emptyComment   = '<p style="font-size:12.5px;color:var(--text-muted);text-align:center;padding:20px 0">Henüz yorum yok</p>';
  const emptyChecklist = '<p style="font-size:12.5px;color:var(--text-muted);text-align:center;padding:20px 0">Checklist boş</p>';

  openModal({
    title: 'Görevi Düzenle',
    size: 'lg',
    content: `
      <div class="input-group">
        <label class="input-label">Görev Başlığı</label>
        <input class="input" id="edit-task-title" value="${task.title}" />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-md)">
        <div class="input-group">
          <label class="input-label">Durum</label>
          <select class="select" id="edit-task-status">${statusOpts}</select>
        </div>
        <div class="input-group">
          <label class="input-label">Öncelik</label>
          <select class="select" id="edit-task-priority">
            <option value="high"${task.priority==='high'?' selected':''}>🔴 Yüksek</option>
            <option value="medium"${task.priority==='medium'?' selected':''}>🟡 Orta</option>
            <option value="low"${task.priority==='low'?' selected':''}>🟢 Düşük</option>
          </select>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-md)">
        <div class="input-group">
          <label class="input-label">Atanan Kişi</label>
          <select class="select" id="edit-task-assignee" ${canAssign ? '' : 'disabled'}>${canAssign ? `<option value="">—</option>` : ''}${memberOpts}</select>
        </div>
        <div class="input-group">
          <label class="input-label">Son Tarih</label>
          <input class="input" type="date" id="edit-task-due" value="${task.dueDate}" />
        </div>
      </div>
      <div style="margin-top:20px;border-top:1px solid var(--border-subtle);padding-top:16px">
        <div style="display:flex;gap:6px;margin-bottom:14px">
          <button id="tab-cmt-btn" style="${sActive}">💬 Yorumlar (${task.comments.length})</button>
          <button id="tab-chk-btn" style="${sInactive}">✓ Checklist (${task.checklist.length})</button>
        </div>
        <div id="tab-cmt-panel">
          <div id="comments-list" style="max-height:180px;overflow-y:auto">
            ${task.comments.length ? task.comments.map(commentItem).join('') : emptyComment}
          </div>
          <div style="display:flex;gap:8px;margin-top:10px">
            <input id="comment-input" class="input" placeholder="Yorum yaz…" style="flex:1" />
            <button id="cmt-send-btn" class="btn btn-primary btn-sm">Gönder</button>
          </div>
        </div>
        <div id="tab-chk-panel" style="display:none">
          <div id="checklist-list">
            ${task.checklist.length ? task.checklist.map(checkItem).join('') : emptyChecklist}
          </div>
          <div style="display:flex;gap:8px;margin-top:10px">
            <input id="checklist-input" class="input" placeholder="Alt görev ekle…" style="flex:1" />
            <button id="chk-add-btn" class="btn btn-primary btn-sm">Ekle</button>
          </div>
        </div>
      </div>
    `,
    footer: `
      ${canDelete ? `<button class="btn btn-danger btn-sm" id="delete-task-btn">${Icons.trash} Sil</button>` : ''}
      <div style="flex:1"></div>
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      ${canEdit ? `<button class="btn btn-primary" id="update-task-btn">${Icons.check} Güncelle</button>` : ''}
    `,
  });

  function refreshChecklist() {
    document.getElementById('checklist-list').innerHTML = task.checklist.length
      ? task.checklist.map(checkItem).join('')
      : emptyChecklist;
    document.getElementById('tab-chk-btn').textContent = `✓ Checklist (${task.checklist.length})`;
  }

  document.getElementById('tab-cmt-btn').addEventListener('click', () => {
    document.getElementById('tab-cmt-panel').style.display = '';
    document.getElementById('tab-chk-panel').style.display = 'none';
    document.getElementById('tab-cmt-btn').style.cssText = sActive;
    document.getElementById('tab-chk-btn').style.cssText = sInactive;
  });

  document.getElementById('tab-chk-btn').addEventListener('click', () => {
    document.getElementById('tab-cmt-panel').style.display = 'none';
    document.getElementById('tab-chk-panel').style.display = '';
    document.getElementById('tab-cmt-btn').style.cssText = sInactive;
    document.getElementById('tab-chk-btn').style.cssText = sActive;
  });

  document.getElementById('cmt-send-btn').addEventListener('click', () => {
    const input = document.getElementById('comment-input');
    const text  = input.value.trim();
    if (!text) return;
    task.comments.push({ id: Date.now(), text, authorId: S.user.id, time: 'Az önce' });
    input.value = '';
    const list = document.getElementById('comments-list');
    list.innerHTML = task.comments.map(commentItem).join('');
    list.scrollTop = list.scrollHeight;
    document.getElementById('tab-cmt-btn').textContent = `💬 Yorumlar (${task.comments.length})`;
  });

  document.getElementById('chk-add-btn').addEventListener('click', () => {
    const input = document.getElementById('checklist-input');
    const text  = input.value.trim();
    if (!text) return;
    task.checklist.push({ id: Date.now(), text, done: false });
    input.value = '';
    refreshChecklist();
  });

  document.getElementById('checklist-list').addEventListener('click', e => {
    const toggle = e.target.closest('.check-toggle');
    const del    = e.target.closest('.check-del');
    if (toggle) {
      const item = task.checklist.find(i => i.id === +toggle.dataset.id);
      if (item) { item.done = !item.done; refreshChecklist(); }
    }
    if (del) {
      task.checklist = task.checklist.filter(i => i.id !== +del.dataset.id);
      refreshChecklist();
    }
  });

  document.getElementById('update-task-btn')?.addEventListener('click', async () => {
    const title       = document.getElementById('edit-task-title').value.trim() || task.title;
    const statusVal   = document.getElementById('edit-task-status').value;
    const priorityVal = document.getElementById('edit-task-priority').value;
    const assigneeId  = document.getElementById('edit-task-assignee').value || null;
    const dueDate     = document.getElementById('edit-task-due').value || null;

    const { error } = await window.sb
      .from('tasks')
      .update({
        title,
        status:      statusVal,
        priority:    priorityVal,
        assigned_to: assigneeId || null,
        due_date:    dueDate || null,
        tags:        task.tags || [],
      })
      .eq('id', task.id);

    if (error) { alert('Hata: ' + error.message); return; }
    await window.loadTeamData();
    closeModal();
    renderPage('tasks');
  });

  const delBtn = document.getElementById('delete-task-btn');
  if (delBtn) delBtn.addEventListener('click', () => {
    confirmModal({
      title: 'Görevi Sil',
      message: `"${task.title}" görevini silmek istediğinize emin misiniz?`,
      confirmLabel: 'Sil', danger: true,
      onConfirm: async () => {
        const { error } = await window.sb
          .from('tasks')
          .delete()
          .eq('id', task.id);

        if (error) { alert('Hata: ' + error.message); return; }
        await window.loadTeamData();
        closeModal();
        renderPage('tasks');
      }
    });
  });
}
