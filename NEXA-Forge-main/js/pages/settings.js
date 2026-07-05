/* NEXA Forge — Ayarlar */

let _settingsTab = 'profil';

registerPage('settings', {
  render() {
    const S = window.nexaState;

    const tabs = [
      { id: 'profil',   label: '👤 Profil'      },
      ...(window.UserRole?.canEditTeamSettings() !== false ? [{ id: 'takim', label: '👥 Takım' }] : []),
      { id: 'bildirim', label: '🔔 Bildirimler' },
      { id: 'guvenlik', label: '🔒 Güvenlik'    },
    ];

    const navHTML = tabs.map(t => `
      <div class="sn-item${t.id === _settingsTab ? ' active' : ''}" data-stab="${t.id}" role="button" tabindex="0">
        ${t.label}
      </div>`).join('');

    return `
      <div class="page-header">
        <div class="page-header-left"><h2>Ayarlar</h2><p>Hesap ve takım tercihlerini yönet</p></div>
      </div>
      <div class="settings-layout">
        <div class="settings-nav">${navHTML}</div>
        <div id="settings-content"></div>
      </div>
    `;
  },

  init() {
    renderSettingsSection(_settingsTab);

    document.querySelectorAll('.sn-item[data-stab]').forEach(el => {
      el.addEventListener('click', () => {
        _settingsTab = el.dataset.stab;
        document.querySelectorAll('.sn-item').forEach(x => x.classList.remove('active'));
        el.classList.add('active');
        renderSettingsSection(_settingsTab);
      });
      el.addEventListener('keydown', e => { if (e.key === 'Enter') el.click(); });
    });
  }
});

function renderSettingsSection(tab) {
  const content = document.getElementById('settings-content');
  if (!content) return;

  const S = window.nexaState;

  if (tab === 'profil') {
    content.innerHTML = `
      <div class="settings-card">
        <div class="sc-title">Profil Bilgileri</div>
        <div class="sc-subtitle">Kişisel bilgilerini güncelle</div>
        <div class="profile-avatar-edit">
          <div class="avatar avatar-xl" style="${Utils.avatarStyle(S.user.color)}">${S.user.avatar}</div>
          <div class="avatar-edit-btn">
            <div style="font-size:14px;font-weight:600">${S.user.name}</div>
            <div style="font-size:12px;color:var(--text-secondary);margin-bottom:var(--space-sm)">${S.user.role}</div>
            <button class="btn btn-secondary btn-sm">${Icons.edit} Fotoğrafı Değiştir</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-md)">
          <div class="input-group"><label class="input-label">Ad Soyad</label><input class="input" id="s-name" value="${S.user.name}" /></div>
          <div class="input-group"><label class="input-label">E-posta</label><input class="input" id="s-email" value="${S.user.email}" /></div>
          <div class="input-group"><label class="input-label">Telefon</label><input class="input" id="s-phone" value="${S.user.phone || ''}" placeholder="+90 500 000 0000" /></div>
          <div class="input-group"><label class="input-label">Üniversite</label><input class="input" id="s-uni" value="${S.user.university || ''}" placeholder="Üniversite adı" /></div>
        </div>
        <div class="input-group" style="margin-top:var(--space-md)">
          <label class="input-label">Biyografi</label>
          <textarea class="textarea" id="s-bio" placeholder="Kendinizi kısaca tanıtın…">${S.user.bio || ''}</textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;margin-top:var(--space-lg)">
          <button class="btn btn-primary" id="save-profile-btn">${Icons.check} Değişiklikleri Kaydet</button>
        </div>
      </div>
    `;

    document.getElementById('save-profile-btn')?.addEventListener('click', () => {
      S.user.name       = document.getElementById('s-name').value.trim()  || S.user.name;
      S.user.email      = document.getElementById('s-email').value.trim() || S.user.email;
      S.user.phone      = document.getElementById('s-phone').value.trim();
      S.user.university = document.getElementById('s-uni').value.trim();
      S.user.bio        = document.getElementById('s-bio').value.trim();
      S.user.avatar     = S.user.name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
      renderSidebar();
      updateSidebarActive(getPage());
      const btn = document.getElementById('save-profile-btn');
      if (btn) { btn.innerHTML = `${Icons.check} Kaydedildi!`; btn.classList.add('btn-success'); btn.classList.remove('btn-primary'); setTimeout(() => { btn.innerHTML = `${Icons.check} Değişiklikleri Kaydet`; btn.classList.remove('btn-success'); btn.classList.add('btn-primary'); }, 2000); }
    });

  } else if (tab === 'takim') {
    content.innerHTML = `
      <div class="settings-card">
        <div class="sc-title">Takım Bilgileri</div>
        <div class="sc-subtitle">Takımın genel ayarlarını güncelle</div>
        <div class="input-group"><label class="input-label">Takım Adı</label><input class="input" id="t-name" value="${S.team.name}" /></div>
        <div class="input-group"><label class="input-label">Açıklama</label><textarea class="textarea" id="t-desc">${S.team.description}</textarea></div>
        <div style="display:flex;justify-content:flex-end;margin-top:var(--space-lg)">
          <button class="btn btn-primary" id="save-team-btn">${Icons.check} Kaydet</button>
        </div>
      </div>
      <div class="settings-card">
        <div class="sc-title">Davet Linki</div>
        <div class="sc-subtitle">Bu kodu paylaşarak takıma üye ekleyebilirsin</div>
        <div class="invite-code">
          <span>${S.team.inviteCode}</span>
          <button class="btn btn-secondary btn-sm" id="copy-invite">${Icons.copy} Kopyala</button>
        </div>
      </div>
    `;

    document.getElementById('save-team-btn')?.addEventListener('click', () => {
      S.team.name        = document.getElementById('t-name').value.trim() || S.team.name;
      S.team.description = document.getElementById('t-desc').value.trim();
      const btn = document.getElementById('save-team-btn');
      if (btn) { btn.innerHTML = `${Icons.check} Kaydedildi!`; setTimeout(() => { btn.innerHTML = `${Icons.check} Kaydet`; }, 2000); }
    });

    document.getElementById('copy-invite')?.addEventListener('click', () => {
      Utils.copyToClipboard(`https://nexaforge.io/join/${S.team.inviteCode}`);
      const btn = document.getElementById('copy-invite');
      if (btn) { btn.innerHTML = `${Icons.check} Kopyalandı!`; setTimeout(() => { btn.innerHTML = `${Icons.copy} Kopyala`; }, 2000); }
    });

  } else if (tab === 'bildirim') {
    const ns = S.settings.notifications;
    function toggleRow(id, label, desc, checked) {
      return `
        <div class="toggle-row">
          <div>
            <div class="toggle-label">${label}</div>
            <div class="toggle-desc">${desc}</div>
          </div>
          <label class="toggle" aria-label="${label}">
            <input type="checkbox" id="toggle-${id}" ${checked ? 'checked' : ''} />
            <span class="toggle-slider"></span>
          </label>
        </div>`;
    }
    content.innerHTML = `
      <div class="settings-card">
        <div class="sc-title">Bildirim Tercihleri</div>
        <div class="sc-subtitle">Hangi bildirimleri almak istediğini seç</div>
        ${toggleRow('taskAssigned',  'Görev Atandı',          'Sana yeni bir görev atandığında bildir',      ns.taskAssigned)}
        ${toggleRow('taskDeadline',  'Son Tarih Hatırlatması','Görev tarihi yaklaştığında bildir',           ns.taskDeadline)}
        ${toggleRow('teamActivity',  'Takım Aktivitesi',      'Takım üyelerinin aktivitelerinden haberdar ol', ns.teamActivity)}
        ${toggleRow('weeklyReport',  'Haftalık Rapor',        'Her pazartesi haftalık özet gönder',          ns.weeklyReport)}
        <div style="display:flex;justify-content:flex-end;margin-top:var(--space-lg)">
          <button class="btn btn-primary" id="save-notif-btn">${Icons.check} Kaydet</button>
        </div>
      </div>
    `;

    document.getElementById('save-notif-btn')?.addEventListener('click', () => {
      ['taskAssigned','taskDeadline','teamActivity','weeklyReport'].forEach(k => {
        ns[k] = document.getElementById(`toggle-${k}`)?.checked ?? ns[k];
      });
      const btn = document.getElementById('save-notif-btn');
      if (btn) { btn.innerHTML = `${Icons.check} Kaydedildi!`; setTimeout(() => { btn.innerHTML = `${Icons.check} Kaydet`; }, 2000); }
    });

  } else if (tab === 'guvenlik') {
    content.innerHTML = `
      <div class="settings-card">
        <div class="sc-title">Şifre Değiştir</div>
        <div class="sc-subtitle">Hesabının güvenliği için düzenli olarak şifreni değiştir</div>
        <div class="input-group"><label class="input-label">Mevcut Şifre</label><input class="input" type="password" placeholder="••••••••" /></div>
        <div class="input-group"><label class="input-label">Yeni Şifre</label><input class="input" type="password" placeholder="••••••••" /></div>
        <div class="input-group"><label class="input-label">Şifreyi Onayla</label><input class="input" type="password" placeholder="••••••••" /></div>
        <div style="display:flex;justify-content:flex-end;margin-top:var(--space-lg)">
          <button class="btn btn-primary">${Icons.check} Şifreyi Güncelle</button>
        </div>
      </div>
      <div class="settings-card">
        <div class="sc-title" style="color:var(--accent-danger)">Tehlikeli Bölge</div>
        <div class="sc-subtitle">Bu işlemler geri alınamaz, dikkatli ol</div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding:var(--space-md) 0;border-bottom:1px solid var(--border-subtle)">
          <div><div style="font-size:13.5px;font-weight:500">Takımdan Ayrıl</div><div style="font-size:12px;color:var(--text-secondary);margin-top:2px">Takımdan ayrılırsın ancak hesabın kalır</div></div>
          <button class="btn btn-danger btn-sm">${Icons.logOut} Ayrıl</button>
        </div>
      </div>
    `;
  }
}
