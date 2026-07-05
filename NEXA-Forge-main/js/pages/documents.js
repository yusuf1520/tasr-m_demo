/* NEXA Forge — Döküman Yönetimi */

const EXT_ICONS = {
  pdf: 'PDF', docx: 'DOC', pptx: 'PPT', xlsx: 'XLS', stl: 'STL', fig: 'FIG',
};

let _selectedFolder = 'Tümü';

function _getAllFiles() {
  return window.nexaState.documents || [];
}

registerPage('documents', {
  render() {
    const docs = window.nexaState.documents || [];
    const folders = ['Tümü', ...new Set(docs.map(d => d.folder || 'Diğer'))];

    const folderListHTML = folders.map(f => {
      const count = f === 'Tümü' ? docs.length : docs.filter(d => (d.folder || 'Diğer') === f).length;
      const isActive = _selectedFolder === f;
      return `
        <div class="docs-cat-item${isActive ? ' active' : ''}" data-folder="${f}">
          <span class="docs-cat-icon" style="color:var(--accent-warning)">${Icons.folder}</span>
          <span class="docs-cat-name">${f}</span>
          <span class="docs-cat-count">${count}</span>
        </div>`;
    }).join('');

    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Dökümanlar</h2>
          <p>Proje dosyalarını yönet ve paylaş</p>
        </div>
        <div class="page-header-right">
          ${window.UserRole?.canAddDoc() !== false ? `<button class="btn btn-primary" id="btn-upload">${Icons.upload} Dosya Yükle</button>` : ''}
        </div>
      </div>
      <div class="docs-layout-new">
        <div class="docs-cat-panel">
          <div class="docs-cat-title">Klasörler</div>
          ${folderListHTML}
        </div>
        <div class="docs-content-panel" id="docs-content"></div>
      </div>
    `;
  },

  init() {
    if (!window._nexaDocsLoaded) {
      (async () => {
        const { data: docs } = await window.sb
          .from('documents')
          .select('*')
          .eq('team_id', window.nexaState.currentTeamId);
        window.nexaState.documents = docs || [];
        window._nexaDocsLoaded = true;
        renderPage('documents');
      })();
      return;
    }

    renderDocsContent();

    document.querySelectorAll('.docs-cat-item[data-folder]').forEach(el => {
      el.addEventListener('click', () => {
        _selectedFolder = el.dataset.folder;
        document.querySelectorAll('.docs-cat-item').forEach(x => x.classList.remove('active'));
        el.classList.add('active');
        renderDocsContent();
      });
    });

    document.getElementById('btn-upload')?.addEventListener('click', () => {
      let _selectedFile = null;

      openModal({
        title: 'Dosya Yükle',
        content: `
          <div class="doc-upload-zone" id="doc-drop-zone">
            <div class="doc-upload-icon">📁</div>
            <div class="doc-upload-text">Dosyayı buraya sürükle veya <span class="doc-upload-link">seç</span></div>
            <div class="doc-upload-hint">Maks. 50MB</div>
            <input type="file" id="doc-file-input" style="display:none">
          </div>
          <div class="doc-selected-file" id="doc-selected-name" style="display:none">
            <span id="doc-file-name"></span>
          </div>
          <select class="modal-input" id="doc-folder">
            <option value="Teknik Dokümanlar">Teknik Dokümanlar</option>
            <option value="Tasarım Dosyaları">Tasarım Dosyaları</option>
            <option value="Raporlar">Raporlar</option>
            <option value="Toplantı Notları">Toplantı Notları</option>
            <option value="Diğer">Diğer</option>
          </select>
        `,
        footer: `
          <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
          <button class="btn btn-primary" id="confirm-upload">${Icons.upload} Yükle</button>
        `,
      });

      setTimeout(() => {
        const btn = document.getElementById('confirm-upload');
        if (btn) {
          const newBtn = btn.cloneNode(true);
          btn.parentNode.replaceChild(newBtn, btn);
          newBtn.addEventListener('click', async () => {
            const file = _selectedFile || document.getElementById('doc-file-input')?.files?.[0];
            if (!file) { alert('Dosya seçilmedi'); return; }

            newBtn.disabled    = true;
            newBtn.textContent = 'Yükleniyor…';

            const teamId = window.nexaState.currentTeamId;
            const userId = window.nexaState.user.id;
            const ext    = file.name.split('.').pop().toLowerCase();
            const path   = `${teamId}/${Date.now()}_${file.name}`;

            const { error: uploadError } = await window.sb.storage
              .from('documents')
              .upload(path, file);

            if (uploadError) {
              alert('Yükleme hatası: ' + uploadError.message);
              newBtn.disabled    = false;
              newBtn.textContent = 'Yükle';
              return;
            }

            const folderVal = document.getElementById('doc-folder')?.value || 'Diğer';
            const { error: dbError } = await window.sb
              .from('documents')
              .insert({
                team_id:      teamId,
                name:         file.name,
                ext:          ext,
                size:         (file.size / 1024).toFixed(1) + ' KB',
                author_id:    userId,
                storage_path: path,
                folder:       folderVal,
              });

            console.log('db insert error:', dbError);

            if (dbError) {
              alert('Kayıt hatası: ' + dbError.message);
              newBtn.disabled    = false;
              newBtn.textContent = 'Yükle';
              return;
            }

            window._nexaDocsLoaded = false;
            closeModal();
            renderPage('documents');
          });
        }
      }, 50);

      const dropZone  = document.getElementById('doc-drop-zone');
      const fileInput = document.getElementById('doc-file-input');

      function _setFile(file) {
        _selectedFile = file;
        const sel    = document.getElementById('doc-selected-name');
        const nameEl = document.getElementById('doc-file-name');
        if (sel)    sel.style.display = '';
        if (nameEl) nameEl.textContent = file.name;
      }

      dropZone?.addEventListener('click', () => fileInput?.click());
      dropZone?.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('dragging'); });
      dropZone?.addEventListener('dragleave', () => dropZone.classList.remove('dragging'));
      dropZone?.addEventListener('drop', e => {
        e.preventDefault();
        dropZone.classList.remove('dragging');
        const file = e.dataTransfer.files[0];
        if (file) _setFile(file);
      });
      fileInput?.addEventListener('change', () => {
        if (fileInput.files[0]) _setFile(fileInput.files[0]);
      });
    });
  }
});

function renderDocsContent() {
  const panel = document.getElementById('docs-content');
  if (!panel) return;

  const files = _selectedFolder === 'Tümü'
    ? (window.nexaState.documents || [])
    : (window.nexaState.documents || []).filter(d => (d.folder || 'Diğer') === _selectedFolder);

  const breadcrumb = _selectedFolder === 'Tümü'
    ? `<span>Tüm Dosyalar</span>`
    : `Klasörler › <span>${_selectedFolder}</span>`;

  const rowsHTML = files.map(d => {
    const ext         = (d.ext || '').toLowerCase();
    const storagePath = (d.storage_path || '').replace(/'/g, "\\'");
    return `
      <tr>
        <td>
          <div class="file-name-cell" style="cursor:pointer" onclick="openDocument('${storagePath}')">
            <div class="file-icon ${EXT_ICONS[ext] ? ext : 'other'}">${EXT_ICONS[ext] || Icons.file}</div>
            <div>
              <div style="font-weight:500;font-size:13px">${d.name}</div>
              <div style="font-size:11px;color:var(--text-muted)">${d.folder || 'Diğer'}</div>
            </div>
          </div>
        </td>
        <td class="file-size">${d.size || '—'}</td>
        <td class="file-date">${d.ext || '—'}</td>
        <td>
          <div class="file-actions">
            <button class="btn btn-icon-sm btn-ghost" aria-label="İndir" data-tip="İndir" onclick="openDocument('${storagePath}')">${Icons.download}</button>
            ${window.UserRole?.canDeleteDoc() !== false ? `<button class="btn btn-icon-sm btn-ghost" style="color:var(--accent-danger)" aria-label="Sil" data-tip="Sil" onclick="deleteDocument('${d.id}', '${storagePath}')">${Icons.trash}</button>` : ''}
          </div>
        </td>
      </tr>`;
  }).join('');

  panel.innerHTML = `
    <div class="docs-breadcrumb">${breadcrumb}</div>
    <div style="display:flex;align-items:center;justify-content:space-between;padding:var(--space-sm) var(--space-lg);border-bottom:1px solid var(--border-subtle)">
      <span style="font-size:12px;color:var(--text-muted)">${files.length} dosya</span>
    </div>
    ${files.length === 0
      ? `<div class="empty-state">${Icons.file}<h3>Dosya bulunamadı</h3><p>Bu klasörde henüz dosya yok</p></div>`
      : `<table class="file-table">
           <thead><tr><th>Dosya Adı</th><th>Boyut</th><th>Uzantı</th><th></th></tr></thead>
           <tbody>${rowsHTML}</tbody>
         </table>`
    }
  `;
}

window.openDocument = function(storagePath) {
  if (!storagePath) return;
  const { data } = window.sb.storage.from('documents').getPublicUrl(storagePath);
  window.open(data.publicUrl, '_blank');
};

window.deleteDocument = function(docId, storagePath) {
  const file = (window.nexaState.documents || []).find(d => String(d.id) === String(docId));
  if (!file) return;
  confirmModal({
    title: 'Dosyayı Sil', danger: true,
    message: `"${file.name}" dosyasını silmek istediğinize emin misiniz?`,
    confirmLabel: 'Sil',
    onConfirm: async () => {
      if (storagePath) {
        await window.sb.storage.from('documents').remove([storagePath]);
      }
      await window.sb.from('documents').delete().eq('id', docId);
      window.nexaState.documents = (window.nexaState.documents || []).filter(d => String(d.id) !== String(docId));
      window._nexaDocsLoaded = false;
      renderPage('documents');
    }
  });
};
