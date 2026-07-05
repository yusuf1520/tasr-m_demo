/* NEXA Forge — Team Setup (oluştur / katıl akışı) */

function _showTeamSetup() {
  document.getElementById('team-setup-screen').style.display = 'flex';
}

function _hideTeamSetup() {
  document.getElementById('team-setup-screen').style.display = 'none';
}

function _showSetupMsg(msg, isSuccess = false) {
  const el = document.getElementById('team-setup-error');
  if (!el) return;
  el.textContent       = msg;
  el.style.display     = 'block';
  el.style.background  = isSuccess ? 'rgba(0,212,170,.1)'       : 'rgba(255,71,87,.1)';
  el.style.borderColor = isSuccess ? 'rgba(0,212,170,.3)'       : 'rgba(255,71,87,.3)';
  el.style.color       = isSuccess ? 'var(--accent-secondary)'  : 'var(--accent-danger)';
}

function _generateInviteCode() {
  const chars  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const part   = (n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `NXF-${part(4)}-${part(4)}`;
}

async function checkUserTeam() {
  const { data: { user } } = await window.sb.auth.getUser();
  if (!user) return false;

  /* Auth'tan gelen kullanıcı bilgilerini state'e yaz */
  const fullName = user.user_metadata?.full_name || '';
  nexaState.user.id    = user.id;
  nexaState.user.email = user.email;
  nexaState.user.name  = fullName || user.email;

  const nameParts = fullName
    ? fullName.split(' ')
    : [user.email.split('@')[0]];
  nexaState.user.avatar = nameParts.map(w => w[0]).join('').toUpperCase().slice(0, 2);

  /* Takım üyeliği var mı? */
  const { data: memberships, error } = await window.sb
    .from('team_members')
    .select('role, team_id')
    .eq('user_id', user.id)
    .limit(1);
  console.log('[checkUserTeam] memberships:', memberships, 'error:', error);

const membership = memberships?.[0] || null;
if (!membership) return false;

const { data: teamData } = await window.sb
    .from('teams')
    .select('id, name, description, invite_code')
    .eq('id', membership.team_id)
    .single();

if (!teamData) return false;
membership.teams = teamData;

  if (error || !membership) return false;

  /* State'e takım bilgilerini yaz */
  const t = membership.teams;
  nexaState.user.role      = membership.role;
  nexaState.user.teamId    = t.id;
  nexaState.team.id        = t.id;
  nexaState.currentTeamId  = t.id;
  nexaState.team.name      = t.name;
  nexaState.team.description = t.description || '';
  nexaState.team.inviteCode  = t.invite_code;
  if (t.founded) nexaState.team.founded = t.founded;

  return true;
}

document.addEventListener('DOMContentLoaded', () => {

  /* ── Takım Oluştur ── */
  document.getElementById('create-team-btn')?.addEventListener('click', async () => {
    const name = document.getElementById('team-name-input')?.value.trim();
    const desc = document.getElementById('team-desc-input')?.value.trim();

    if (!name) { _showSetupMsg('Takım adı gereklidir.'); return; }

    const btn = document.getElementById('create-team-btn');
    btn.textContent = 'Oluşturuluyor…';
    btn.disabled    = true;

    const { data: { user } } = await window.sb.auth.getUser();

    let inviteCode = _generateInviteCode();

    const { data: team, error: teamErr } = await window.sb
      .from('teams')
      .insert({ name, description: desc || '', invite_code: inviteCode, created_by: user.id })
      .select()
      .single();

    if (teamErr) {
      _showSetupMsg('Takım oluşturulamadı: ' + teamErr.message);
      btn.textContent = 'Takım Oluştur';
      btn.disabled    = false;
      return;
    }

    const { error: memberErr } = await window.sb
      .from('team_members')
      .insert({ team_id: team.id, user_id: user.id, role: 'Lider' });

    if (memberErr) {
      _showSetupMsg('Üyelik kaydedilemedi: ' + memberErr.message);
      btn.textContent = 'Takım Oluştur';
      btn.disabled    = false;
      return;
    }

    nexaState.user.role      = 'Lider';
    nexaState.user.teamId    = team.id;
    nexaState.team.id        = team.id;
    nexaState.currentTeamId  = team.id;
    nexaState.team.name      = team.name;
    nexaState.team.description = team.description;
    nexaState.team.inviteCode  = team.invite_code;

    _showSetupMsg('Takım oluşturuldu! Hoş geldiniz.', true);
    setTimeout(() => { _hideTeamSetup(); _startAppDashboard(); }, 900);
  });

  /* ── Davet Koduyla Katıl ── */
  document.getElementById('join-team-btn')?.addEventListener('click', async () => {
    const code = document.getElementById('invite-code-input')?.value.trim().toUpperCase();

    if (!code) { _showSetupMsg('Davet kodu gereklidir.'); return; }

    const btn = document.getElementById('join-team-btn');
    btn.textContent = 'Katılınıyor…';
    btn.disabled    = true;

    const { data: { user } } = await window.sb.auth.getUser();

    const { data: team, error: findErr } = await window.sb
      .from('teams')
      .select()
      .eq('invite_code', code)
      .maybeSingle();

    if (findErr || !team) {
      _showSetupMsg('Geçersiz davet kodu. Lütfen tekrar kontrol edin.');
      btn.textContent = 'Takıma Katıl';
      btn.disabled    = false;
      return;
    }

    /* Zaten üye mi? */
    const { data: existing } = await window.sb
      .from('team_members')
      .select('id')
      .eq('team_id', team.id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) {
      _showSetupMsg('Zaten bu takımın üyesisiniz.');
      btn.textContent = 'Takıma Katıl';
      btn.disabled    = false;
      return;
    }

    const { error: memberErr } = await window.sb
      .from('team_members')
      .insert({ team_id: team.id, user_id: user.id, role: 'Üye' });

    if (memberErr) {
      _showSetupMsg('Katılım sırasında hata oluştu: ' + memberErr.message);
      btn.textContent = 'Takıma Katıl';
      btn.disabled    = false;
      return;
    }

    nexaState.user.role      = 'Üye';
    nexaState.user.teamId    = team.id;
    nexaState.team.id        = team.id;
    nexaState.currentTeamId  = team.id;
    nexaState.team.name      = team.name;
    nexaState.team.description = team.description || '';
    nexaState.team.inviteCode  = team.invite_code;

    _showSetupMsg('Takıma katıldınız! Hoş geldiniz.', true);
    setTimeout(() => { _hideTeamSetup(); _startAppDashboard(); }, 900);
  });

  /* Enter ile katıl */
  document.getElementById('invite-code-input')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('join-team-btn')?.click();
  });
  document.getElementById('team-name-input')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('create-team-btn')?.click();
  });

  /* Çıkış Yap */
  document.getElementById('setup-logout-btn')?.addEventListener('click', async () => {
    await window.sb.auth.signOut();
  });
});

async function loadTeamData() {
  const teamId = nexaState.currentTeamId || nexaState.team.id;
  if (!teamId) return;
  const sb = window.sb;

  const [
    { data: taskRows,   error: tErr  },
    { data: memberRows, error: mErr  },
    { data: eventRows,  error: eErr  },
    { data: teamRow,    error: teErr },
  ] = await Promise.all([
    sb.from('tasks').select('*').eq('team_id', teamId).order('created_at', { ascending: false }),
    sb.from('team_members').select('user_id, role').eq('team_id', teamId),
    sb.from('events').select('*').eq('team_id', teamId).order('date', { ascending: true }),
    sb.from('teams').select('*').eq('id', teamId).single(),
  ]);

  if (!tErr) {
    nexaState.tasks = (taskRows || []).map(t => ({
      id:         t.id,
      title:      t.title,
      status:     t.status,
      priority:   t.priority,
      assigneeId: t.assigned_to,
      dueDate:    t.due_date,
      tags:       Array.isArray(t.tags) ? t.tags : (t.tags ? [t.tags] : []),
      comments:   Array.isArray(t.comments)  ? t.comments  : [],
      checklist:  Array.isArray(t.checklist) ? t.checklist : [],
    }));
  }

  const myMembership = (memberRows || []).find(m => m.user_id === nexaState.user.id);
  nexaState.user.teamRole = myMembership?.role || 'Üye';

  if (!mErr && memberRows?.length) {
    const userIds = memberRows.map(m => m.user_id);
    const { data: profileRows } = await sb
      .from('profiles')
      .select('id, full_name')
      .in('id', userIds);
    const profileMap = {};
    (profileRows || []).forEach(p => { profileMap[p.id] = p; });

    const COLORS = ['#6c63ff', '#00d4aa', '#ffa502', '#fd79a8', '#a29bfe', '#ff6b9d', '#74b9ff'];
    nexaState.members = memberRows.map((m, i) => {
      const prof     = profileMap[m.user_id] || {};
      const isSelf   = nexaState.user.id === m.user_id;
      const name     = prof.full_name || (isSelf ? nexaState.user.name : m.user_id.slice(0, 8));
      const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '??';
      const actv     = nexaState.tasks.filter(t => t.assigneeId === m.user_id && t.status !== 'done').length;
      const done     = nexaState.tasks.filter(t => t.assigneeId === m.user_id && t.status === 'done').length;
      return {
        id:             m.user_id,
        name,
        email:          prof.email || (isSelf ? nexaState.user.email : ''),
        role:           m.role,
        avatar:         initials,
        color:          COLORS[i % COLORS.length],
        activeTasks:    actv,
        completedTasks: done,
        status:         'online',
      };
    });
  } else if (!mErr) {
    nexaState.members = [];
  }

  if (!eErr) {
    nexaState.events = (eventRows || []).map(e => ({
      id:    e.id,
      title: e.title,
      date:  e.date,
      type:  e.type,
    }));
  }

  if (!teErr && teamRow) {
    nexaState.team.name        = teamRow.name;
    nexaState.team.description = teamRow.description || '';
    nexaState.team.inviteCode  = teamRow.invite_code;
  }
}

window._showTeamSetup   = _showTeamSetup;
window._hideTeamSetup   = _hideTeamSetup;
window.checkUserTeam    = checkUserTeam;
window.loadTeamData     = loadTeamData;
window._nexaDataLoaded  = false;
