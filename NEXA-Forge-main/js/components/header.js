/* NEXA Forge — Header Component */

const PAGE_META = {
  'command-center': { title: 'Komuta Merkezi', desc: 'Gerçek zamanlı proje ve ekip durumu'    },
  dashboard:        { title: 'Dashboard',      desc: 'Takımının genel durumu ve özet bilgiler' },
  tasks:            { title: 'Görev Yönetimi', desc: 'Kanban board ile görevlerini yönet'      },
  team:             { title: 'Takım Üyeleri',  desc: 'Takım üyelerini ve rollerini yönet'      },
  calendar:         { title: 'Takvim',         desc: 'Etkinlikler, milestonelar ve son tarihler'},
  documents:        { title: 'Dökümanlar',     desc: 'Proje dosyalarını yönet ve paylaş'       },
  store:            { title: 'Mağaza',         desc: 'Yarışma ekipmanı ve parça satın al'      },
  notifications:    { title: 'Bildirimler',    desc: 'Takım aktivitesi ve hatırlatmalar'       },
  settings:         { title: 'Ayarlar',        desc: 'Profil ve takım tercihlerini güncelle'   },
};

let _searchDocListenerAdded = false;
let _fsListenerAdded        = false;

function _handleHeaderSearch(e) {
  const q = e.target.value.trim().toLowerCase();
  if (q.length < 2) { _closeSearchDrop(); return; }

  const S = window.nexaState;
  const results = [];

  S.tasks.forEach(t => {
    if (t.title.toLowerCase().includes(q))
      results.push({ label: t.title, category: 'Görev', page: 'tasks', icon: '📋' });
  });

  S.members.forEach(m => {
    if (m.name.toLowerCase().includes(q))
      results.push({ label: m.name, category: 'Üye', page: 'team', icon: '👤' });
  });

  S.documents.forEach(folder => {
    if (folder.name.toLowerCase().includes(q))
      results.push({ label: folder.name, category: 'Döküman', page: 'documents', icon: '📁' });
    (folder.children || []).forEach(file => {
      if (file.name.toLowerCase().includes(q))
        results.push({ label: file.name, category: 'Döküman', page: 'documents', icon: '📄' });
    });
  });

  _renderSearchDrop(results.slice(0, 6), e.target.closest('.header-search'));
}

function _renderSearchDrop(results, anchor) {
  _closeSearchDrop();
  const drop = document.createElement('div');
  drop.id = 'search-drop';
  drop.className = 'search-drop';

  if (!results.length) {
    drop.innerHTML = '<div class="search-drop-empty">Sonuç bulunamadı</div>';
  } else {
    drop.innerHTML = results.map(r => `
      <div class="search-drop-item" data-page="${r.page}">
        <span class="search-drop-icon">${r.icon}</span>
        <span class="search-drop-label">${r.label}</span>
        <span class="search-drop-cat">${r.category}</span>
      </div>`).join('');
  }

  anchor.appendChild(drop);

  drop.querySelectorAll('.search-drop-item').forEach(el => {
    el.addEventListener('click', () => {
      navigate(el.dataset.page);
      _closeSearchDrop();
    });
  });
}

function _closeSearchDrop() {
  const el = document.getElementById('search-drop');
  if (el) el.remove();
}

function renderHeader(page) {
  page = page || getPage();
  const teamName = window.nexaState?.team?.name || 'NEXA Forge';
  const meta   = PAGE_META[page] || { title: teamName, desc: '' };
  const unread = Utils.unreadNotifCount();
  const isCC   = page === 'command-center';

  document.getElementById('header').innerHTML = `
    <button class="hamburger" id="hamburger-btn" aria-label="Menüyü aç/kapat">
      <span></span><span></span><span></span>
    </button>
    <div class="header-title">
      <h1>${meta.title}</h1>
      <p>${meta.desc}</p>
    </div>
    <div class="header-actions">
      <div class="header-search" role="search" onclick="openCommandPalette()" style="cursor:pointer">
        ${Icons.search}
        <input type="text" placeholder="Ara… (Ctrl+K)" aria-label="Ara" id="header-search-input" readonly style="cursor:pointer" />
      </div>
      ${isCC ? `<button class="hdr-btn" id="fullscreen-btn" aria-label="Tam ekran" title="Tam Ekran" style="font-size:16px">⛶</button>` : ''}
      <button class="hdr-btn" aria-label="Bildirimler" onclick="navigate('notifications')" data-tip="Bildirimler">
        ${Icons.bell}
        ${unread > 0 ? '<span class="notif-dot"></span>' : ''}
      </button>
      <button class="hdr-btn" id="theme-toggle-btn" aria-label="Tema değiştir" data-tip="Tema değiştir">
        ${window.nexaState?.theme === 'light' ? Icons.moon : Icons.sun}
      </button>
      <button class="hdr-btn" aria-label="Ayarlar" onclick="navigate('settings')" data-tip="Ayarlar">
        ${Icons.settings}
      </button>
    </div>
  `;

  document.getElementById('hamburger-btn')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  const searchInput = document.getElementById('header-search-input');
  if (searchInput) {
    searchInput.addEventListener('keyup', _handleHeaderSearch);
    searchInput.addEventListener('keydown', e => { if (e.key === 'Escape') _closeSearchDrop(); });
  }

  if (!_searchDocListenerAdded) {
    document.addEventListener('click', e => {
      if (!e.target.closest('.header-search')) _closeSearchDrop();
    });
    _searchDocListenerAdded = true;
  }

  const themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) {
    themeBtn.onclick = () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      window.setTheme(current === 'dark' ? 'light' : 'dark');
      themeBtn.innerHTML = current === 'dark' ? Icons.moon : Icons.sun;
    };
  }

  const fsBtn = document.getElementById('fullscreen-btn');
  if (fsBtn) {
    fsBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
      } else {
        document.exitFullscreen();
      }
    });
  }

  if (!_fsListenerAdded) {
    document.addEventListener('fullscreenchange', () => {
      const btn = document.getElementById('fullscreen-btn');
      if (!btn) return;
      btn.textContent = document.fullscreenElement ? '⊡' : '⛶';
      btn.setAttribute('aria-label', document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekran');
    });
    _fsListenerAdded = true;
  }
}

function updateHeaderTitle(page) { renderHeader(page); }

window.renderHeader      = renderHeader;
window.updateHeaderTitle = updateHeaderTitle;
