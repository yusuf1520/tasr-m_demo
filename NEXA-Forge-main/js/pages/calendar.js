/* NEXA Forge — Takvim */

let _calYear  = 2026;
let _calMonth = 4; // 0-indexed → Mayıs
let _selectedDay = null;

registerPage('calendar', {
  render() {
    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Takvim</h2>
          <p>Etkinlikler, son tarihler ve toplantılar</p>
        </div>
        <div class="page-header-right">
          ${window.UserRole?.canAddEvent() !== false ? `<button class="btn btn-primary" id="btn-add-event">${Icons.plus} Etkinlik Ekle</button>` : ''}
        </div>
      </div>
      <div class="calendar-layout">
        <div>
          <div class="calendar-panel" id="calendar-main"></div>
          <div class="cal-legend">
            <div class="legend-item"><div class="legend-dot" style="background:var(--accent-danger)"></div>Son Tarih</div>
            <div class="legend-item"><div class="legend-dot" style="background:var(--accent-secondary)"></div>Toplantı</div>
            <div class="legend-item"><div class="legend-dot" style="background:var(--accent-primary)"></div>Milestone</div>
          </div>
        </div>
        <div class="events-panel" id="events-panel">
          <div class="events-title">Tüm Etkinlikler</div>
          <div id="events-list"></div>
        </div>
      </div>
    `;
  },

  init() {
    if (!window._nexaDataLoaded) {
      (async () => {
        await window.loadTeamData();
        window._nexaDataLoaded = true;
        renderPage('calendar');
      })();
      return;
    }
    renderCalendar(_calYear, _calMonth);
    renderEventsList(null);

    const addBtn = document.getElementById('btn-add-event');
    if (addBtn) {
      const newBtn = addBtn.cloneNode(true);
      addBtn.parentNode.replaceChild(newBtn, addBtn);
      newBtn.addEventListener('click', () => openAddEventModal());
    }
  }
});

function renderCalendar(year, month) {
  const DAYS   = ['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
  const MONTHS = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  const today  = new Date();

  const firstDay  = new Date(year, month, 1).getDay();
  const daysInMon = new Date(year, month + 1, 0).getDate();
  const daysInPrev= new Date(year, month, 0).getDate();

  const S = window.nexaState;

  const eventDates = {};
  S.events.forEach(ev => {
    const d = new Date(ev.date);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const key = d.getDate();
      eventDates[key] = (eventDates[key] || []).concat(ev);
    }
  });

  let daysHTML = DAYS.map(d => `<div class="cal-day-name">${d}</div>`).join('');

  for (let i = 0; i < firstDay; i++) {
    daysHTML += `<div class="cal-day other-month">${daysInPrev - firstDay + 1 + i}</div>`;
  }

  for (let d = 1; d <= daysInMon; d++) {
    const isToday    = today.getFullYear()===year && today.getMonth()===month && today.getDate()===d;
    const isSelected = _selectedDay === d;
    const hasEvents  = !!eventDates[d];
    let cls = 'cal-day';
    if (isToday)    cls += ' today';
    if (isSelected) cls += ' selected';
    if (hasEvents)  cls += ' has-events';
    daysHTML += `<div class="${cls}" data-day="${d}" role="button" tabindex="0" aria-label="${d} ${MONTHS[month]}">${d}</div>`;
  }

  const total = firstDay + daysInMon;
  const remaining = total % 7 === 0 ? 0 : 7 - (total % 7);
  for (let d = 1; d <= remaining; d++) {
    daysHTML += `<div class="cal-day other-month">${d}</div>`;
  }

  const calMain = document.getElementById('calendar-main');
  if (!calMain) return;
  calMain.innerHTML = `
    <div class="cal-nav">
      <button class="btn btn-icon btn-ghost" id="cal-prev" aria-label="Önceki ay">${Icons.chevronL}</button>
      <div class="cal-month">${MONTHS[month]} ${year}</div>
      <button class="btn btn-icon btn-ghost" id="cal-next" aria-label="Sonraki ay">${Icons.chevronR}</button>
    </div>
    <div class="cal-grid">${daysHTML}</div>
  `;

  document.getElementById('cal-prev')?.addEventListener('click', () => {
    _calMonth--;
    if (_calMonth < 0) { _calMonth = 11; _calYear--; }
    _selectedDay = null;
    renderCalendar(_calYear, _calMonth);
    renderEventsList(null);
  });

  document.getElementById('cal-next')?.addEventListener('click', () => {
    _calMonth++;
    if (_calMonth > 11) { _calMonth = 0; _calYear++; }
    _selectedDay = null;
    renderCalendar(_calYear, _calMonth);
    renderEventsList(null);
  });

  calMain.querySelectorAll('.cal-day[data-day]').forEach(el => {
    el.addEventListener('click', () => {
      _selectedDay = +el.dataset.day;
      renderCalendar(_calYear, _calMonth);
      renderEventsList(_selectedDay);
    });
    el.addEventListener('keydown', e => { if (e.key === 'Enter') el.click(); });
  });
}

function renderEventsList(day) {
  const S = window.nexaState;
  const list = document.getElementById('events-list');
  const titleEl = document.querySelector('.events-title');
  if (!list) return;

  const MONTHS_SHORT = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];

  let events;
  if (day) {
    const dateStr = `${_calYear}-${String(_calMonth+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    events = S.events.filter(e => e.date === dateStr);
    if (titleEl) titleEl.textContent = `${day} ${MONTHS_SHORT[_calMonth]} Etkinlikleri`;
  } else {
    events = [...S.events].sort((a,b) => new Date(a.date)-new Date(b.date));
    if (titleEl) titleEl.textContent = 'Tüm Etkinlikler';
  }

  if (!events.length) {
    list.innerHTML = `<div style="text-align:center;color:var(--text-muted);padding:var(--space-xl);font-size:13px">Bu gün etkinlik yok</div>`;
    return;
  }

  const TYPE_COLORS = { deadline: 'var(--accent-danger)', meeting: 'var(--accent-secondary)', milestone: 'var(--accent-primary)' };
  const TYPE_LABELS = { deadline: 'Son Tarih', meeting: 'Toplantı', milestone: 'Milestone' };

  list.innerHTML = events.map(ev => {
    const d = new Date(ev.date);
    return `
      <div class="event-item ev-${ev.type}" data-ev-id="${ev.id}">
        <div class="ev-dot" style="background:${TYPE_COLORS[ev.type] || 'var(--accent-primary)'}"></div>
        <div class="ev-info">
          <div class="ev-title">${ev.title}</div>
          <div class="ev-date">${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()} · ${TYPE_LABELS[ev.type]}</div>
        </div>
        ${window.UserRole?.canDeleteEvent() !== false ? `<button class="btn btn-icon-sm btn-ghost" aria-label="Sil" data-del-ev="${ev.id}" style="margin-left:auto;color:var(--text-muted)">${Icons.trash}</button>` : ''}
      </div>`;
  }).join('');

  list.querySelectorAll('[data-del-ev]').forEach(btn => {
    console.log('listener bağlandı:', btn.dataset.delEv);
    btn.addEventListener('click', e => {
      console.log('SİLME TIKLANDI:', btn.dataset.delEv);
      e.stopPropagation();
      const id = btn.dataset.delEv;
      const ev = S.events.find(x => x.id === id);
      if (!ev) return;
      confirmModal({
        title: 'Etkinliği Sil', danger: true,
        message: `"${ev.title}" etkinliğini silmek istediğinize emin misiniz?`,
        confirmLabel: 'Sil',
        onConfirm: async () => {
          console.log('deleting:', id);
          const { error } = await window.sb
            .from('events')
            .delete()
            .eq('id', id);

          if (error) { alert('Hata: ' + error.message); return; }
          await window.loadTeamData();
          renderCalendar(_calYear, _calMonth);
          renderEventsList(_selectedDay);
        }
      });
    });
  });
}

window.openAddEventModal = function openAddEventModal() {
  openModal({
    title: 'Etkinlik Ekle',
    content: `
      <div class="input-group">
        <label class="input-label">Etkinlik Adı *</label>
        <input class="input" id="ev-title" placeholder="Etkinlik başlığı…" />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-md)">
        <div class="input-group">
          <label class="input-label">Tarih *</label>
          <input class="input" type="date" id="ev-date" />
        </div>
        <div class="input-group">
          <label class="input-label">Tür</label>
          <select class="select" id="ev-type">
            <option value="deadline">Son Tarih</option>
            <option value="meeting" selected>Toplantı</option>
            <option value="milestone">Milestone</option>
          </select>
        </div>
      </div>
    `,
    footer: `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" id="save-event-btn">${Icons.check} Ekle</button>
    `,
  });

  console.log('save-event-btn:', document.getElementById('save-event-btn'));
  setTimeout(() => {
    const btn = document.getElementById('save-event-btn');
    console.log('save-event-btn after modal open:', btn);
    if (btn) {
      btn.addEventListener('click', async () => {
        console.log('SAVE CLICKED');
      });
    }
  }, 100);
  document.getElementById('save-event-btn')?.addEventListener('click', async () => {
    const title = document.getElementById('ev-title').value.trim();
    const date  = document.getElementById('ev-date').value;
    if (!title || !date) return;

    const { data, error } = await window.sb
      .from('events')
      .insert({
        team_id:    window.nexaState.currentTeamId,
        title,
        date,
        type:       document.getElementById('ev-type').value,
        created_by: window.nexaState.user.id,
      })
      .select()
      .single();

    console.log('inserted:', data, error);
    console.log('currentTeamId:', window.nexaState.currentTeamId);
    if (error) { alert('Hata: ' + error.message); return; }

    const teamId = window.nexaState.currentTeamId;

    const { data: freshEvents } = await window.sb
      .from('events')
      .select('*')
      .eq('team_id', teamId)
      .order('date', { ascending: true });

    window.nexaState.events = (freshEvents || []).map(e => ({
      id:    e.id,
      title: e.title,
      date:  e.date,
      type:  e.type,
    }));

    closeModal();
    renderCalendar(_calYear, _calMonth);
    renderEventsList(_selectedDay);
  });
}
