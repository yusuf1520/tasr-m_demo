# NEXA Forge — Claude Code Kılavuzu

## Proje Özeti
NEXA Forge, Türk üniversite ve lise yarışma toplulukları için yapay zeka destekli B2B SaaS operasyon platformudur. İki farklı kullanıcı tipi vardır: **Takım Üyeleri** (öğrenciler) ve **Yöneticiler** (GÖKTİM gibi topluluk yöneticileri).

## Kurucular
- **Eyüp Bingöl** — Teknik Kurucu
- **Yusuf Berat Çöplü** — Ürün & Operasyon

## Canlı URL
- Frontend: https://nexa-forge-six.vercel.app
- GitHub: https://github.com/Ziza-ru/NEXA-Forge
- Supabase URL: https://scznnlhlmmqcpiceheob.supabase.co

---

## Kullanıcı Tipleri

### 1. Takım Üyesi
- Normal kayıt/giriş
- Kendi takımını oluşturur veya davet koduyla katılır
- Takım paneline yönlendirilir

### 2. Yönetici (Admin)
- Login ekranında "Yönetim Girişi" seçeneğiyle giriş yapar
- Email bazlı admin kontrolü — `ADMIN_EMAILS` listesinde olan emailler admin
- Şu an için: `admin@goktim.com`
- Tüm takımları görebilen yönetim paneline yönlendirilir
- Admin `service_role` key ile RLS bypass eder

---

## Tech Stack
- **Frontend**: Vanilla HTML5, CSS3, Vanilla JS (ES6+)
- **Mimari**: SPA — tek `index.html`, JS ile sayfa geçişleri
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Deploy**: Vercel (otomatik GitHub push ile deploy)
- **Harici bağımlılık**: Sadece Supabase JS CDN + Fontshare (Clash Display)

---

## Supabase Tabloları

```sql
-- Kullanıcı profilleri
profiles (id, full_name, avatar, role, color, phone, university, bio)

-- Takımlar
teams (id, name, description, invite_code, created_by, founded, created_at, competition_date)

-- Takım üyeleri
team_members (id, team_id, user_id, role, joined_at)

-- Görevler
tasks (id, team_id, title, status, priority, assigned_to, due_date, tags, comments, checklist, created_by, created_at)

-- Etkinlikler
events (id, team_id, title, date, type, created_by, created_at)

-- Bildirimler
notifications (id, user_id, team_id, type, title, message, read, created_at)

-- Dökümanlar
documents (id, team_id, name, ext, size, author_id, storage_path, folder, created_at, type)

-- Aktivite logu
activity_log (id, team_id, user_id, action, target, meta, created_at)
```

### Önemli Kolon Notları
- `tasks.assigned_to` — assignee_id değil, assigned_to kullan
- `documents` — document_folders tablosu yok, folder text kolonu var
- `teams.competition_date` — yarışma tarihi, date tipinde, nullable
- `profiles` tablosunda `email` kolonu YOK — email için auth.users kullan

---

## RLS (Row Level Security)
Tüm tablolarda RLS aktif. Politika özeti:
- `tasks`, `events`, `documents`, `activity_log` → sadece kendi takımının verisi (team_members üzerinden)
- `notifications` → sadece kendi bildirimleri (user_id = auth.uid())
- `profiles` → herkes okuyabilir (isim/avatar için gerekli)
- `teams` → herkes okuyabilir (davet kodu ile katılmak için gerekli)
- `team_members` → `get_my_team_id()` security definer fonksiyonu ile kendi takımı
- Admin `service_role` key ile tüm RLS'yi bypass eder

### get_my_team_id() Fonksiyonu
```sql
CREATE OR REPLACE FUNCTION get_my_team_id()
RETURNS uuid LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT team_id FROM team_members WHERE user_id = auth.uid() LIMIT 1;
$$;
```

---

## Auth Akışı

### Login Ekranı (Aydınlık Tema)
- İki panel yan yana
- **Sol panel**: "Takım Girişi" — email + şifre
- **Sağ panel**: "Yönetim Girişi" — email + şifre
- Animasyonlu geçiş — aktif panel öne çıkar
- Kayıt sekmesi sadece takım girişinde görünür

### Giriş Sonrası Yönlendirme
```javascript
const ADMIN_EMAILS = ['admin@goktim.com'];
if (ADMIN_EMAILS.includes(user.email)) {
  showAdminPanel();
} else {
  const hasTeam = await checkUserTeam();
  if (hasTeam) showTeamPanel();
  else showTeamSetup();
}
```

### Session
- `DOMContentLoaded`'da `getSession()` ile session kontrol edilir
- `onAuthStateChange` değil, `getSession` kullan

### Supabase Client (`js/supabase.js`)
```javascript
const { createClient } = supabase;
window.sb = createClient(
  'https://scznnlhlmmqcpiceheob.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNjem5ubGhsbW1xY3BpY2VoZW9iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3OTAwNzUsImV4cCI6MjA5NDM2NjA3NX0.MZqnyJg92r_5njjknOFI8m39KlLMDdIIdrB8o2Cq1bg'
);
```

---

## Tasarım Sistemi

### Fontlar
```css
--font-display: 'Clash Display', sans-serif;   /* Başlıklar, büyük sayılar */
--font-body:    'IBM Plex Sans', sans-serif;    /* Gövde metni */
--font-mono:    'DM Serif Display', serif;      /* Özel isimler, takım adları */
```
- Clash Display: Fontshare CDN
- DM Serif Display + IBM Plex Sans: Google Fonts

### Temalar
- **Koyu tema (dark)**: Panel içi varsayılan
- **Aydınlık tema (light)**: Login ekranı varsayılanı — henüz tam geliştirilmedi
- `document.documentElement.setAttribute('data-theme', 'light'|'dark')`
- Tema tercihi `localStorage`'a kaydedilir

### Koyu Tema Renkleri
```css
:root {
  --bg-primary:   #0a0a0f;
  --bg-secondary: #111118;
  --bg-tertiary:  #1a1a24;
  --accent-primary:   #6c63ff;
  --accent-secondary: #00d4aa;
  --accent-danger:    #ff4757;
  --accent-warning:   #ffa502;
  --text-primary:   #f0f0f8;
  --text-secondary: #8b8ba0;
  --text-muted:     #4a4a60;
  --border-subtle:  #1e1e2e;
  --border-default: #2a2a3e;
  --border-strong:  #3a3a55;
}
```

### Spacing & Radius
```css
--radius-sm: 6px; --radius-md: 12px; --radius-lg: 20px; --radius-full: 9999px;
--space-xs: 4px; --space-sm: 8px; --space-md: 16px;
--space-lg: 24px; --space-xl: 40px; --space-2xl: 64px;
--sidebar-width: 260px; --header-height: 64px;
--t-fast: 100ms ease-out; --t-base: 200ms ease-out; --t-page: 150ms ease-out;
```

---

## Dosya Yapısı
```
nexa-forge/
├── CLAUDE.md
├── index.html
├── assets/
│   ├── logo.svg               ← Alev ikonu (sidebar'da kullanılır)
│   └── background.svg         ← Arka plan görseli (şu an devre dışı)
├── scripts/
│   └── seed.js                ← Demo veri scripti (.gitignore'da)
├── css/
│   ├── variables.css
│   ├── reset.css
│   ├── layout.css
│   ├── components.css
│   ├── auth.css
│   ├── admin.css
│   ├── components/
│   │   └── command-palette.css
│   └── pages/
│       ├── dashboard.css
│       ├── tasks.css
│       ├── team.css
│       ├── calendar.css
│       ├── documents.css
│       ├── store.css
│       ├── notifications.css
│       ├── settings.css
│       ├── command-center.css
│       ├── activity-log.css
│       └── knowledge.css
└── js/
    ├── supabase.js
    ├── router.js
    ├── state.js
    ├── utils.js
    ├── components/
    │   ├── sidebar.js
    │   ├── header.js
    │   ├── modal.js
    │   └── command-palette.js
    └── pages/
        ├── auth.js
        ├── team-setup.js
        ├── my-home.js
        ├── admin/
        │   ├── admin-panel.js
        │   └── admin-teams.js
        ├── dashboard.js
        ├── tasks.js
        ├── team.js
        ├── calendar.js
        ├── documents.js
        ├── store.js
        ├── notifications.js
        ├── settings.js
        ├── command-center.js
        ├── activity-log.js
        └── knowledge.js
```

---

## Modüller

### TAKIM PANELİ (öğrenciler için)

#### 0. Kişisel Ana Menü (`#my-home`) — İLK SAYFA
- Kullanıcının kendi sayfası
- Kendine atanmış görevler, kişisel istatistikler, yaklaşan etkinlikler, hızlı görev ekle

#### 1. Dashboard (`#dashboard`)
- Takımın genel durumu
- Haftalık aktivite bar chart, görev dağılımı progress bar'lar, ekip yükü, odak görevler

#### 2. Görev Yönetimi (`#tasks`)
- Kanban board: Yapılacak / Devam Ediyor / Tamamlandı
- Drag & Drop (HTML5 API) — status Supabase'e yazılır
- Görev ekleme/güncelleme/silme Supabase'e yazılır
- Status değerleri: `todo`, `in-progress`, `done`
- Priority değerleri: `low`, `medium`, `high`, `critical`

#### 3. Takım Üyeleri (`#team`)
- 3 kolonlu kart grid
- Üye ekleme: davet kodu üzerinden yapılır, direkt ekleme yok
- "Davet Kodunu Kopyala" butonu var

#### 4. Takvim (`#calendar`)
- Aylık grid + etkinlik listesi
- Etkinlik ekleme/silme Supabase'e yazılır
- `window.openAddEventModal` — global export edilmiş

#### 5. Döküman Yönetimi (`#documents`)
- Sol panel: Supabase'den gelen unique folder değerleri
- Sağ panel: Seçili kategorinin dosyaları
- Dosya yükleme: Supabase Storage `documents` bucket'ına upload
- Dosya açma: `createSignedUrl` ile yeni sekmede açılır
- `window.openDocument(storagePath)` — global export
- `window.deleteDocument(id, storagePath)` — global export

#### 6. Komuta Merkezi (`#command-center`)
- NASA Mission Control tarzı
- Üstte 3 bölüm: pasta grafik (görev tamamlama) + yarışma gün sayacı + pasta grafik (toplam ilerleme)
- Yarışma tarihi `teams.competition_date`'den okunur, inline edit ile kaydedilir
- Alt bar kaldırıldı, "Hızlı Görev" butonu Kritik Operasyonlar başlığında

#### 7-11. Diğer sekmeler
- Mağaza, Bildirimler, Aktivite Günlüğü, Bilgi Havuzu, Ayarlar

---

### YÖNETİM PANELİ (admin@goktim.com için)

Admin girişi yapınca `showAdminPanel()` çağrılır, `#app` içeriği tamamen değişir.

#### Fonksiyonlar (admin-panel.js)
- `renderAdminShell(activePageId)` — sidebar + main area
- `showAdminPanel()` — shell render, hash'ten sayfa açar
- `showAdminPage(pageId, extra)` — URL hash günceller, içerik render eder
- `renderAdminOverview(el)` — platform geneli istatistikler
- `renderAdminMembers(el)` — tüm üyeler (iki ayrı sorgu: profiles + team_members)
- `renderAdminStatsPage(el)` — platform metrikleri
- `renderAdminAnnouncements(el)` + `sendAnnouncement()` — duyuru gönder
- `renderAdminCalendar(el)` — tüm takımların takvimi, ay navigasyonu hash ile
- `openAdminAddEventModal()` + `saveAdminEvent()` + `deleteAdminEvent(id)` — etkinlik yönetimi
- `renderAdminReports(el)` — haftalık trend, takım sıralaması, top üyeler

#### Fonksiyonlar (admin-teams.js)
- `renderAdminTeams(el)` — takım kartları grid (3 ayrı sorgu: teams, team_members, tasks)
- `renderAdminTeamDetail(el, teamId)` — takım detay sayfası

#### Admin Sekmeleri
1. Genel Bakış — platform özeti, highlight kartlar, trend chart, son aktiviteler
2. Takımlar — kart grid, tıklayınca detay
3. Takım Detayı — hero banner, görev dağılımı, üye yükü, etkinlikler, aktivite logu, öncelikli görevler
4. Üyeler — tüm platform üyeleri, takım/rol bilgisi
5. İstatistikler — görev/öncelik dağılımı, takım listesi
6. Duyurular — tüm takımlara veya seçili takıma bildirim gönder
7. Yarışma Takvimi — tüm takımların etkinlikleri, renk kodlu, etkinlik ekle/sil
8. Raporlar — haftalık trend, takım sıralaması, top 5 üye

#### Önemli Notlar
- Admin sayfaları `registerPage` pattern kullanmaz, direkt fonksiyon çağrısı
- URL hash: `#admin-overview`, `#admin-teams`, `#admin-team-detail/UUID` vb.
- Dashboard.js CSS class'ları admin'de de kullanılır: `bar-chart`, `bar-col`, `bar-fill`, `prog-row`, `focus-item`, `tl-item`
- Admin'e özgü stiller sadece `css/admin.css`'e yazılır

---

## SPA Navigasyon
```javascript
const TEAM_PAGES = ['command-center', 'my-home', 'dashboard', 'tasks', 'team',
  'calendar', 'documents', 'store', 'notifications', 'activity-log', 'knowledge', 'settings'];
const ADMIN_PAGES = ['admin-overview', 'admin-teams', 'admin-team-detail',
  'admin-members', 'admin-stats', 'admin-announcements', 'admin-calendar', 'admin-reports'];
```
- `registerPage(name, { render(), init() })` pattern
- F5'te hash'ten sayfa restore edilir (admin panelinde de)

---

## Global State (`js/state.js`)
```javascript
window.nexaState = {
  user: { id, name, email, role, avatar, color, phone, university, bio, teamId },
  team: { id, name, description, inviteCode, founded, competition_date },
  currentTeamId,
  isAdmin: false,
  theme: 'dark',
  members, tasks, events, documents,
  products, cart, notifications,
  activityLog,
  knowledgeBase: { categories, resources },
  settings: { notifications: { taskAssigned, taskDeadline, teamActivity, weeklyReport } },
}
```

---

## Bilinen Sorunlar & Geçici Çözümler
- **Cloudflare email-decode script**: HTML dosyasını claude.ai üzerinden indirince inject olur. Geçici çözüm: `.txt` olarak indir, uzantıyı `.html`'e çevir
- **Light theme CSS**: `[data-theme="light"]` bloğu `variables.css`'de `:root`'dan SONRA gelmeli
- **`_nexaDataLoaded` flag**: Sayfalar arası geçişte veri yeniden yüklenmesini önler. Yeni veri eklenince flag sıfırlanmalı
- **Listener birikme**: Modal içindeki butonlara `cloneNode` pattern'i ile listener bağla
- **Admin fonksiyon çakışması**: Admin'deki fonksiyonlar `openAdminXxx` prefix'i alır (örn: `openAdminAddEventModal`)

---

## Geliştirme Kuralları
- `window.nexaState` — global state
- `window.Utils` — yardımcı fonksiyonlar
- `window.Icons` — SVG string'leri
- `window.sb` — Supabase client (anon key)
- Türkçe içerik ve UI metni
- `console.log` bırakma (debug için eklenenler kaldırılmalı)
- Yeni sayfa CSS → `css/pages/*.css`
- Her dosya başına `/* NEXA Forge — [Modül] */` yorumu
- Harici kütüphane ekleme
- `node_modules/`, `scripts/seed.js`, `package-lock.json` `.gitignore`'da

---

## Demo Veriler
- 8 takım: Teknofest İHA, Roket, Elektrikli Araç, TÜBİTAK 2209-A/B, Robolig, ACM, Karma
- Takım başına 6-8 üye, 35-45 görev, 5-8 etkinlik
- Email formatı: `isim.soyisim.takimkodu@goktim.com`
- Şifre: `GokTim2026!`
- Admin: `admin@goktim.com` / `GokTim2026!`
