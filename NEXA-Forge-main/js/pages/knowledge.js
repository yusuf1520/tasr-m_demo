/* NEXA Forge — Bilgi Havuzu */

let _kbCat    = 0;
let _kbType   = '';
let _kbLevel  = '';
let _kbSearch = '';

registerPage('knowledge', {
  render() {
    const S  = window.nexaState;
    const kb = S.knowledgeBase;
    const totalResources = kb.resources.length;
    const savedCount     = kb.resources.filter(r => r.saved).length;
    const totalViews     = kb.resources.reduce((s, r) => s + r.views, 0);

    const catHTML = [
      `<div class="kb-cat-chip${_kbCat === 0 ? ' active' : ''}" data-cat="0">Tümü <span>${totalResources}</span></div>`
    ].concat(kb.categories.map(c =>
      `<div class="kb-cat-chip${_kbCat === c.id ? ' active' : ''}" data-cat="${c.id}">${c.icon} ${c.name} <span>${c.count}</span></div>`
    )).join('');

    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Bilgi Havuzu</h2>
          <p>Yarışma rehberleri, teknik dökümanlar ve topluluk kaynakları</p>
        </div>
        <div class="page-header-right">
          <button class="btn btn-primary" id="kb-btn-suggest">${Icons.plus} Kaynak Öner</button>
        </div>
      </div>

      <div class="kb-stats-bar">
        <div class="kb-stat"><span class="kb-stat-val">${totalResources}</span><span class="kb-stat-lbl">Kaynak</span></div>
        <div class="kb-stat-div"></div>
        <div class="kb-stat"><span class="kb-stat-val">${kb.categories.length}</span><span class="kb-stat-lbl">Kategori</span></div>
        <div class="kb-stat-div"></div>
        <div class="kb-stat"><span class="kb-stat-val">${(totalViews / 1000).toFixed(1)}K</span><span class="kb-stat-lbl">Toplam Görüntülenme</span></div>
        <div class="kb-stat-div"></div>
        <div class="kb-stat"><span class="kb-stat-val">${savedCount}</span><span class="kb-stat-lbl">Kaydedilenler</span></div>
      </div>

      <div class="kb-cat-bar">${catHTML}</div>

      <div class="kb-layout">
        <div class="kb-main">
          <div class="kb-toolbar">
            <div class="kb-search-wrap">
              ${Icons.search}
              <input class="kb-search-input" id="kb-search" placeholder="Kaynak ara…" value="${_kbSearch}" />
            </div>
            <select class="select" id="kb-filter-type" style="width:150px">
              <option value="">Tüm Türler</option>
              <option value="rehber"${_kbType === 'rehber' ? ' selected' : ''}>Rehber</option>
              <option value="teknik"${_kbType === 'teknik' ? ' selected' : ''}>Teknik</option>
              <option value="analiz"${_kbType === 'analiz' ? ' selected' : ''}>Analiz</option>
              <option value="sablon"${_kbType === 'sablon' ? ' selected' : ''}>Şablon</option>
            </select>
            <select class="select" id="kb-filter-level" style="width:150px">
              <option value="">Tüm Seviyeler</option>
              <option value="baslangic"${_kbLevel === 'baslangic' ? ' selected' : ''}>Başlangıç</option>
              <option value="orta"${_kbLevel === 'orta' ? ' selected' : ''}>Orta</option>
              <option value="ileri"${_kbLevel === 'ileri' ? ' selected' : ''}>İleri</option>
            </select>
          </div>
          <div class="kb-cards" id="kb-cards"></div>
        </div>
        <div class="kb-sidebar">
          <div class="kb-sidebar-card">
            <div class="kb-sidebar-title">🔥 En Çok Okunan</div>
            <div id="kb-popular"></div>
          </div>
          <div class="kb-sidebar-card" style="margin-top:var(--space-md)">
            <div class="kb-sidebar-title">🔖 Kaydettiklerim</div>
            <div id="kb-saved"></div>
          </div>
        </div>
      </div>
    `;
  },

  init() {
    renderKBCards();
    renderKBSidebar();

    document.querySelectorAll('.kb-cat-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        _kbCat = +chip.dataset.cat;
        renderKBCards();
        document.querySelectorAll('.kb-cat-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
      });
    });

    document.getElementById('kb-search')?.addEventListener('input', function() {
      _kbSearch = this.value.trim();
      renderKBCards();
    });

    document.getElementById('kb-filter-type')?.addEventListener('change', function() {
      _kbType = this.value;
      renderKBCards();
    });

    document.getElementById('kb-filter-level')?.addEventListener('change', function() {
      _kbLevel = this.value;
      renderKBCards();
    });

    document.getElementById('kb-btn-suggest')?.addEventListener('click', openKBSuggestModal);
  }
});

const TYPE_BADGES = {
  rehber: { label: 'Rehber', color: 'rgba(108,99,255,.15)', text: 'var(--accent-primary)'   },
  teknik: { label: 'Teknik', color: 'rgba(0,212,170,.15)',  text: 'var(--accent-secondary)' },
  analiz: { label: 'Analiz', color: 'rgba(255,165,2,.15)',  text: 'var(--accent-warning)'   },
  sablon: { label: 'Şablon', color: 'rgba(253,121,168,.15)',text: '#fd79a8'                 },
};

const LEVEL_BADGES = {
  baslangic: { label: 'Başlangıç', color: 'rgba(0,212,170,.1)',  text: 'var(--accent-secondary)' },
  orta:      { label: 'Orta',      color: 'rgba(255,165,2,.1)',   text: 'var(--accent-warning)'   },
  ileri:     { label: 'İleri',     color: 'rgba(255,71,87,.1)',   text: 'var(--accent-danger)'    },
};

function renderKBCards() {
  const S         = window.nexaState;
  const kb        = S.knowledgeBase;
  const container = document.getElementById('kb-cards');
  if (!container) return;

  let resources = [...kb.resources];
  if (_kbCat)    resources = resources.filter(r => r.catId === _kbCat);
  if (_kbType)   resources = resources.filter(r => r.type === _kbType);
  if (_kbLevel)  resources = resources.filter(r => r.level === _kbLevel);
  if (_kbSearch) resources = resources.filter(r =>
    r.title.toLowerCase().includes(_kbSearch.toLowerCase()) ||
    r.desc.toLowerCase().includes(_kbSearch.toLowerCase())
  );

  if (!resources.length) {
    container.innerHTML = `
      <div class="empty-state">
        ${Icons.file}
        <h3>Kaynak bulunamadı</h3>
        <p>Farklı filtre veya arama terimi deneyin</p>
      </div>`;
    return;
  }

  container.innerHTML = resources.map(r => {
    const cat   = kb.categories.find(c => c.id === r.catId);
    const type  = TYPE_BADGES[r.type]   || { label: r.type,  color: 'var(--bg-tertiary)', text: 'var(--text-secondary)' };
    const level = LEVEL_BADGES[r.level] || { label: r.level, color: 'var(--bg-tertiary)', text: 'var(--text-secondary)' };
    return `
      <div class="kb-card" data-res-id="${r.id}">
        <div class="kb-card-top">
          <div class="kb-card-badges">
            <span class="kb-badge" style="background:${type.color};color:${type.text}">${type.label}</span>
            <span class="kb-badge" style="background:${level.color};color:${level.text}">${level.label}</span>
            ${cat ? `<span class="kb-badge" style="background:var(--bg-tertiary);color:var(--text-muted)">${cat.icon} ${cat.name}</span>` : ''}
          </div>
          <button class="kb-save-btn${r.saved ? ' saved' : ''}" data-save="${r.id}" aria-label="Kaydet">
            ${r.saved ? '🔖' : '☆'}
          </button>
        </div>
        <div class="kb-card-title">${r.title}</div>
        <div class="kb-card-desc">${r.desc}</div>
        <div class="kb-card-footer">
          <span class="kb-card-author">✍️ ${r.author}</span>
          <span class="kb-card-meta">${Icons.clock} ${Utils.formatDate(r.date)}</span>
          <span class="kb-card-meta">👁 ${r.views.toLocaleString('tr-TR')}</span>
        </div>
      </div>`;
  }).join('');

  container.querySelectorAll('[data-save]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const res = kb.resources.find(r => r.id === +btn.dataset.save);
      if (res) {
        res.saved = !res.saved;
        btn.textContent = res.saved ? '🔖' : '☆';
        btn.classList.toggle('saved', res.saved);
        renderKBSidebar();
      }
    });
  });
}

function renderKBSidebar() {
  const kb = window.nexaState.knowledgeBase;

  const popularEl = document.getElementById('kb-popular');
  if (popularEl) {
    const popular = [...kb.resources].sort((a, b) => b.views - a.views).slice(0, 5);
    popularEl.innerHTML = popular.map((r, i) => `
      <div class="kb-mini-item">
        <span class="kb-mini-rank">${i + 1}</span>
        <div class="kb-mini-info">
          <div class="kb-mini-title">${r.title}</div>
          <div class="kb-mini-meta">👁 ${r.views.toLocaleString('tr-TR')}</div>
        </div>
      </div>`).join('');
  }

  const savedEl = document.getElementById('kb-saved');
  if (savedEl) {
    const saved = kb.resources.filter(r => r.saved);
    savedEl.innerHTML = saved.length
      ? saved.map(r => `
        <div class="kb-mini-item">
          <span style="font-size:14px">🔖</span>
          <div class="kb-mini-info">
            <div class="kb-mini-title">${r.title}</div>
            <div class="kb-mini-meta">${TYPE_BADGES[r.type]?.label || r.type}</div>
          </div>
        </div>`).join('')
      : `<div style="font-size:12px;color:var(--text-muted);padding:var(--space-sm) 0">Henüz kaynak kaydetmediniz</div>`;
  }
}

function openKBSuggestModal() {
  openModal({
    title: 'Kaynak Öner',
    content: `
      <div class="input-group">
        <label class="input-label">Kaynak Başlığı *</label>
        <input class="input" id="kb-suggest-title" placeholder="Kaynağın adını yazın…" />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-md)">
        <div class="input-group">
          <label class="input-label">Kategori</label>
          <select class="select" id="kb-suggest-cat">
            ${window.nexaState.knowledgeBase.categories.map(c =>
              `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('')}
          </select>
        </div>
        <div class="input-group">
          <label class="input-label">Tür</label>
          <select class="select" id="kb-suggest-type">
            <option value="rehber">Rehber</option>
            <option value="teknik">Teknik</option>
            <option value="analiz">Analiz</option>
            <option value="sablon">Şablon</option>
          </select>
        </div>
      </div>
      <div class="input-group">
        <label class="input-label">Açıklama</label>
        <textarea class="textarea" id="kb-suggest-desc" placeholder="Bu kaynak ne hakkında? Neden faydalı?"></textarea>
      </div>
      <div class="input-group">
        <label class="input-label">Link (opsiyonel)</label>
        <input class="input" id="kb-suggest-link" placeholder="https://…" />
      </div>
    `,
    footer: `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" id="kb-suggest-save">${Icons.check} Öner</button>
    `,
  });

  document.getElementById('kb-suggest-save')?.addEventListener('click', () => {
    const title = document.getElementById('kb-suggest-title')?.value.trim();
    if (!title) return;
    const kb  = window.nexaState.knowledgeBase;
    const cat = kb.categories.find(c => c.id === +document.getElementById('kb-suggest-cat').value);
    kb.resources.unshift({
      id:    Date.now(),
      catId: +document.getElementById('kb-suggest-cat').value,
      title,
      type:  document.getElementById('kb-suggest-type').value,
      level: 'baslangic',
      author: window.nexaState.user.name,
      date:  new Date().toISOString().split('T')[0],
      views: 0,
      saved: false,
      desc:  document.getElementById('kb-suggest-desc')?.value.trim() || '',
    });
    if (cat) cat.count++;
    closeModal();
    renderPage('knowledge');
  });
}
