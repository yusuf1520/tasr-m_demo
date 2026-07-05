/* NEXA Forge — Auth */

const ADMIN_EMAILS = ['admin@goktim.com'];


function _showAuthError(msg, isSuccess = false) {
  const el = document.getElementById('auth-error');
  if (!el) return;
  el.textContent       = msg;
  el.style.display     = 'block';
  el.style.background  = isSuccess ? 'rgba(0,212,170,.1)'  : 'rgba(255,71,87,.1)';
  el.style.borderColor = isSuccess ? 'rgba(0,212,170,.3)'  : 'rgba(255,71,87,.3)';
  el.style.color       = isSuccess ? 'var(--accent-secondary)' : 'var(--accent-danger)';
}

function _hideAuthError() {
  const el = document.getElementById('auth-error');
  if (el) el.style.display = 'none';
}

function _launchApp() {
  window.initTheme();
  const app = document.getElementById('app');
  if (app) app.style.display = 'flex';
  renderSidebar();
  renderHeader();
  if (!window.location.hash || window.location.hash === '#' || window.location.hash === '#dashboard') {
    window.location.hash = 'my-home';
  }
  renderPage(getPage());
}

function _startAppDashboard() {
  window.location.hash = 'dashboard';
  _launchApp();
}

function _showAuth() {
  const authScreen = document.getElementById('auth-screen');
  const app        = document.getElementById('app');
  if (authScreen) authScreen.style.display = 'flex';
  if (app)        app.style.display = 'none';
  window._nexaDataLoaded = false;
}

document.addEventListener('DOMContentLoaded', async () => {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('team-setup-screen').style.display = 'none';
  document.getElementById('app').style.display = 'none';

  document.body.insertAdjacentHTML('afterbegin',
    '<div id="app-loader" style="position:fixed;inset:0;background:var(--bg-primary);display:flex;align-items:center;justify-content:center;z-index:99999;font-family:var(--font-display);font-size:18px;color:var(--accent-primary)">NEXA Forge yükleniyor…</div>'
  );

  try {
    const { data: { session } } = await window.sb.auth.getSession();

    if (session?.user) {
      if (ADMIN_EMAILS.includes(session.user.email?.toLowerCase())) {
        window.nexaState.isAdmin = true;
        document.getElementById('app-loader')?.remove();
        showAdminPanel();
      } else {
        const hasTeam = await checkUserTeam();
        document.getElementById('app-loader')?.remove();
        if (hasTeam) {
          _launchApp();
        } else {
          _showTeamSetup();
        }
      }
    } else {
      document.getElementById('app-loader')?.remove();
      _showAuth();
    }
  } catch (e) {
    document.getElementById('app-loader')?.remove();
    _showAuth();
  }

  // Auth sekmeleri
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const name = tab.dataset.tab;
      document.getElementById('tab-login').style.display    = name === 'login'    ? '' : 'none';
      document.getElementById('tab-register').style.display = name === 'register' ? '' : 'none';
      _hideAuthError();
    });
  });

  // Login
  document.getElementById('login-btn')?.addEventListener('click', async () => {
    const email    = document.getElementById('login-email')?.value.trim();
    const password = document.getElementById('login-password')?.value;
    if (!email || !password) { _showAuthError('E-posta ve şifre gereklidir.'); return; }
    const btn = document.getElementById('login-btn');
    btn.textContent = 'Giriş yapılıyor…'; btn.disabled = true;
    const { error } = await window.sb.auth.signInWithPassword({ email, password });
    btn.textContent = 'Giriş Yap'; btn.disabled = false;
    if (error) {
      const msgs = {
        'Invalid login credentials': 'E-posta veya şifre hatalı.',
        'Email not confirmed':        'E-postanızı doğrulayın.',
        'Too many requests':          'Çok fazla deneme.',
      };
      _showAuthError(msgs[error.message] || error.message);
    } else {
      window.location.reload();
    }
  });

  // Register
  document.getElementById('register-btn')?.addEventListener('click', async () => {
    const name     = document.getElementById('reg-name')?.value.trim();
    const email    = document.getElementById('reg-email')?.value.trim();
    const password = document.getElementById('reg-password')?.value;
    if (!name || !email || !password) { _showAuthError('Tüm alanları doldurun.'); return; }
    if (password.length < 6) { _showAuthError('Şifre en az 6 karakter olmalıdır.'); return; }
    const btn = document.getElementById('register-btn');
    btn.textContent = 'Kaydediliyor…'; btn.disabled = true;
    const { error } = await window.sb.auth.signUp({ email, password, options: { data: { full_name: name } } });
    btn.textContent = 'Kayıt Ol'; btn.disabled = false;
    if (error) {
      const msgs = { 'User already registered': 'Bu e-posta zaten kayıtlı.' };
      _showAuthError(msgs[error.message] || error.message);
    } else {
      _showAuthError('Kayıt başarılı! Giriş yapılıyor…', true);
      setTimeout(() => window.location.reload(), 1000);
    }
  });

  // Admin panel geçiş
  document.getElementById('switch-to-admin-btn')?.addEventListener('click', () => {
    document.getElementById('auth-container').classList.add('admin-mode');
  });
  ['switch-to-team-btn', 'switch-to-team-btn2'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => {
      document.getElementById('auth-container').classList.remove('admin-mode');
    });
  });

  // Admin giriş
  document.getElementById('admin-login-btn')?.addEventListener('click', async () => {
    const email    = document.getElementById('admin-email')?.value.trim();
    const password = document.getElementById('admin-password')?.value;
    const err      = document.getElementById('admin-error');
    if (!email || !password) {
      if (err) { err.textContent = 'E-posta ve şifre gereklidir.'; err.style.display = 'block'; }
      return;
    }
    if (!ADMIN_EMAILS.includes(email.toLowerCase())) {
      if (err) { err.textContent = 'Bu hesap yönetici değil.'; err.style.display = 'block'; }
      return;
    }
    const btn = document.getElementById('admin-login-btn');
    btn.textContent = 'Giriş yapılıyor…'; btn.disabled = true;
    const { error } = await window.sb.auth.signInWithPassword({ email, password });
    btn.textContent = 'Yönetici Olarak Giriş Yap'; btn.disabled = false;
    if (error) {
      if (err) { err.textContent = 'E-posta veya şifre hatalı.'; err.style.display = 'block'; }
    } else {
      window.location.reload();
    }
  });

  // Enter kısayolları
  document.getElementById('login-password')?.addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('login-btn')?.click(); });
  document.getElementById('reg-password')?.addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('register-btn')?.click(); });
  document.getElementById('admin-password')?.addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('admin-login-btn')?.click(); });

  // Çıkış — auth state değişince login ekranına dön
  window.sb.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') window.location.reload();
  });
});

window._startAppDashboard = _startAppDashboard;
window._showAuth          = _showAuth;
window._launchApp         = _launchApp;
