/* NEXA Forge — Command Palette */

let _cpOpen = false;

function openCommandPalette() {
  if (_cpOpen) return;
  _cpOpen = true;

  const overlay = document.createElement('div');
  overlay.id = 'cp-overlay';
  overlay.innerHTML = `
    <div id="cp-modal">
      <div id="cp-input-wrap">
        ${Icons.search}
        <input id="cp-input" placeholder="Görev, üye, sayfa ara…" autocomplete="off" spellcheck="false" />
        <span id="cp-esc">ESC</span>
      </div>
      <div id="cp-results"></div>
      <div id="cp-footer">
        <span><kbd>↑↓</kbd> gezin</span>
        <span><kbd>↵</kbd> seç</span>
        <span><kbd>ESC</kbd> kapat</span>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  setTimeout(() => overlay.classList.add('cp-visible'), 10);

  const input = document.getElementById('cp-input');
  input.focus();

  renderCPResults('');

  input.addEventListener('input', () => renderCPResults(input.value.trim()));
  overlay.addEventListener('click', e => { if (e.target === overlay) closeCommandPalette(); });
  document.addEventListener('keydown', _cpKeyHandler);
}

function closeCommandPalette() {
  if (!_cpOpen) return;
  _cpOpen = false;
  const overlay = document.getElementById('cp-overlay');
  if (overlay) {
    overlay.classList.remove('cp-visible');
    setTimeout(() => overlay.remove(), 150);
  }
  document.removeEventListener('keydown', _cpKeyHandler);
}

function _cpKeyHandler(e) {
  if (e.key === 'Escape') { closeCommandPalette(); return; }
  if (e.key === 'ArrowDown') { _cpMove(1);  e.preventDefault(); }
  if (e.key === 'ArrowUp')   { _cpMove(-1); e.preventDefault(); }
  if (e.key === 'Enter')     { _cpSelect(); }
}

function _cpMove(dir) {
  const items = document.querySelectorAll('.cp-item');
  if (!items.length) return;
  const active = document.querySelector('.cp-item.cp-active');
  let idx = active ? [...items].indexOf(active) + dir : dir === 1 ? 0 : items.length - 1;
  idx = Math.max(0, Math.min(items.length - 1, idx));
  items.forEach(i => i.classList.remove('cp-active'));
  items[idx].classList.add('cp-active');
  items[idx].scrollIntoView({ block: 'nearest' });
}

function _cpSelect() {
  const active = document.querySelector('.cp-item.cp-active');
  if (active) active.click();
}

function renderCPResults(query) {
  const S = window.nexaState;
  const q = query.toLowerCase();
  const results = [];

  const pages = [
    { label: 'Komuta Merkezi', page: 'command-center', icon: '⚡' },
    { label: 'Dashboard',      page: 'dashboard',      icon: '🏠' },
    { label: 'Görevler',       page: 'tasks',          icon: '📋' },
    { label: 'Takım',          page: 'team',           icon: '👥' },
    { label: 'Takvim',         page: 'calendar',       icon: '📅' },
    { label: 'Dökümanlar',     page: 'documents',      icon: '📁' },
    { label: 'Mağaza',         page: 'store',          icon: '🛒' },
    { label: 'Bildirimler',    page: 'notifications',  icon: '🔔' },
    { label: 'Ayarlar',        page: 'settings',       icon: '⚙️'  },
  ];
  pages.filter(p => !q || p.label.toLowerCase().includes(q))
    .forEach(p => results.push({ type: 'Sayfa', icon: p.icon, label: p.label, sub: '', action: () => { navigate(p.page); closeCommandPalette(); } }));

  S.tasks.filter(t => !q || t.title.toLowerCase().includes(q)).slice(0, 4)
    .forEach(t => results.push({ type: 'Görev', icon: t.priority === 'yuksek' ? '🔴' : t.priority === 'orta' ? '🟡' : '🟢', label: t.title, sub: Utils.priorityLabel(t.priority) + ' · ' + t.status, action: () => { navigate('tasks'); closeCommandPalette(); } }));

  S.members.filter(m => !q || m.name.toLowerCase().includes(q)).slice(0, 3)
    .forEach(m => results.push({ type: 'Üye', icon: '👤', label: m.name, sub: m.role, action: () => { navigate('team'); closeCommandPalette(); } }));

  S.documents.forEach(folder => (folder.children || [])
    .filter(f => !q || f.name.toLowerCase().includes(q)).slice(0, 2)
    .forEach(f => results.push({ type: 'Döküman', icon: '📄', label: f.name, sub: folder.name, action: () => { navigate('documents'); closeCommandPalette(); } })));

  const container = document.getElementById('cp-results');
  if (!container) return;

  if (!results.length) {
    container.innerHTML = `<div id="cp-empty">Sonuç bulunamadı</div>`;
    return;
  }

  const groups = {};
  results.forEach(r => { if (!groups[r.type]) groups[r.type] = []; groups[r.type].push(r); });

  let flatItems = [];
  Object.values(groups).forEach(g => g.forEach(item => flatItems.push(item)));

  const firstGroupKey = Object.keys(groups)[0];
  container.innerHTML = Object.entries(groups).map(([type, items]) => `
    <div class="cp-group-label">${type}</div>
    ${items.map((item, i) => `
      <div class="cp-item${type === firstGroupKey && i === 0 ? ' cp-active' : ''}" tabindex="-1">
        <span class="cp-item-icon">${item.icon}</span>
        <span class="cp-item-label">${item.label}</span>
        ${item.sub ? `<span class="cp-item-sub">${item.sub}</span>` : ''}
        <span class="cp-item-type">${type}</span>
      </div>`).join('')}
  `).join('');

  container.querySelectorAll('.cp-item').forEach((el, i) => {
    el.onclick = () => flatItems[i]?.action();
    el.addEventListener('mouseenter', () => {
      document.querySelectorAll('.cp-item').forEach(x => x.classList.remove('cp-active'));
      el.classList.add('cp-active');
    });
  });
}

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    _cpOpen ? closeCommandPalette() : openCommandPalette();
    return false;
  }
}, true);

window.openCommandPalette  = openCommandPalette;
window.closeCommandPalette = closeCommandPalette;
