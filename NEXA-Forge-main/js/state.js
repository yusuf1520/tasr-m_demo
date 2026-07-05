/* NEXA Forge — Global State */

window.nexaState = {
  theme: localStorage.getItem('nexa-theme') || 'dark',

  user: {
    id: 1,
    name: 'Eyüp Binol',
    email: 'demo@nexaforge.io',
    role: 'Lider',
    avatar: 'EB',
    color: '#6c63ff',
    phone: '+90 500 000 0000',
    university: 'İTÜ Bilgisayar Mühendisliği',
    bio: 'Teknofest yarışmacısı, otonom sistemler araştırmacısı.',
  },

  team: {
    name: 'Teknofest 2026 Takımı',
    description: 'Otonom insansız kara aracı yarışması — TEKNOFEST & TÜBİTAK 2209-A',
    inviteCode: 'NXF-2026-TECH',
    founded: '2026-01-10',
  },

  members: [
    { id: 1, name: 'Eyüp Binol',    email: 'eyup@nexaforge.io',   role: 'Lider',     avatar: 'EB', color: '#6c63ff', activeTasks: 3, completedTasks: 5, status: 'online' },
    { id: 2, name: 'Ayşe Kaya',     email: 'ayse@nexaforge.io',   role: 'Üye',       avatar: 'AK', color: '#00d4aa', activeTasks: 5, completedTasks: 8, status: 'online' },
    { id: 3, name: 'Mehmet Demir',  email: 'mehmet@nexaforge.io', role: 'Üye',       avatar: 'MD', color: '#ffa502', activeTasks: 4, completedTasks: 6, status: 'busy'   },
    { id: 4, name: 'Zeynep Yılmaz', email: 'zeynep@nexaforge.io', role: 'Üye',       avatar: 'ZY', color: '#fd79a8', activeTasks: 2, completedTasks: 4, status: 'online' },
    { id: 5, name: 'Can Öztürk',    email: 'can@nexaforge.io',    role: 'Gözlemci',  avatar: 'CÖ', color: '#a29bfe', activeTasks: 1, completedTasks: 2, status: 'offline'},
  ],

  tasks: [
    { id: 1,  title: 'Navigasyon algoritması geliştir',    status: 'yapilacak',  priority: 'yuksek', assigneeId: 2, dueDate: '2026-05-20', tags: ['yazılım'],  comments: [], checklist: [] },
    { id: 2,  title: 'PCB tasarımını tamamla',             status: 'devam',      priority: 'yuksek', assigneeId: 3, dueDate: '2026-05-18', tags: ['donanım'],  comments: [], checklist: [] },
    { id: 3,  title: 'UI prototipi oluştur',               status: 'devam',      priority: 'orta',   assigneeId: 4, dueDate: '2026-05-22', tags: ['tasarım'],  comments: [], checklist: [] },
    { id: 4,  title: 'Eğitim veri seti hazırla',           status: 'devam',      priority: 'orta',   assigneeId: 5, dueDate: '2026-05-25', tags: ['veri'],     comments: [], checklist: [] },
    { id: 5,  title: 'Motor sürücü testi yap',             status: 'yapilacak',  priority: 'orta',   assigneeId: 3, dueDate: '2026-05-28', tags: ['donanım'],  comments: [], checklist: [] },
    { id: 6,  title: 'Teknik rapor taslağı hazırla',       status: 'yapilacak',  priority: 'dusuk',  assigneeId: 1, dueDate: '2026-06-01', tags: ['döküman'],  comments: [], checklist: [] },
    { id: 7,  title: 'Teknofest başvuru formu doldur',     status: 'yapilacak',  priority: 'yuksek', assigneeId: 1, dueDate: '2026-06-10', tags: ['yönetim'],  comments: [], checklist: [] },
    { id: 8,  title: 'Sensör kalibrasyonu',                status: 'tamamlandi', priority: 'yuksek', assigneeId: 3, dueDate: '2026-05-10', tags: ['donanım'],  comments: [], checklist: [] },
    { id: 9,  title: 'Proje gereksinim analizi',           status: 'tamamlandi', priority: 'orta',   assigneeId: 1, dueDate: '2026-05-05', tags: ['planlama'], comments: [], checklist: [] },
    { id: 10, title: 'Takım çalışma kuralları belirlendi', status: 'tamamlandi', priority: 'dusuk',  assigneeId: 1, dueDate: '2026-05-01', tags: ['yönetim'],  comments: [], checklist: [] },
  ],

  events: [
    { id: 1, title: 'Teknofest 2026 Başvuru Bitiş', date: '2026-06-15', type: 'deadline'  },
    { id: 2, title: 'TÜBİTAK Proje Teslimi',        date: '2026-07-01', type: 'deadline'  },
    { id: 3, title: 'Haftalık Sprint Toplantısı',    date: '2026-05-15', type: 'meeting'   },
    { id: 4, title: 'Proje Demo Günü',               date: '2026-06-20', type: 'milestone' },
    { id: 5, title: 'Haftalık Sprint Toplantısı',    date: '2026-05-22', type: 'meeting'   },
    { id: 6, title: 'PCB Sipariş Son Tarihi',        date: '2026-05-19', type: 'deadline'  },
    { id: 7, title: 'Haftalık Sprint Toplantısı',    date: '2026-05-29', type: 'meeting'   },
    { id: 8, title: 'Ara Değerlendirme Sunumu',      date: '2026-05-30', type: 'milestone' },
  ],

  documents: [
    { id: 1, name: 'Teknik Dokümanlar', type: 'folder', children: [
        { id: 11, name: 'Proje Gereksinim Analizi.pdf', ext: 'pdf',  size: '2.4 MB', date: '2026-05-05', authorId: 1 },
        { id: 12, name: 'Sistem Mimarisi.docx',          ext: 'docx', size: '1.1 MB', date: '2026-05-08', authorId: 2 },
        { id: 13, name: 'PCB Şematik v2.pdf',            ext: 'pdf',  size: '5.2 MB', date: '2026-05-11', authorId: 3 },
    ]},
    { id: 2, name: 'Tasarım Dosyaları', type: 'folder', children: [
        { id: 21, name: 'Araç 3D Modeli.stl', ext: 'stl',  size: '18.7 MB', date: '2026-05-07', authorId: 4 },
        { id: 22, name: 'UI Mockup v3.fig',    ext: 'fig',  size: '4.3 MB',  date: '2026-05-12', authorId: 4 },
    ]},
    { id: 3, name: 'Sunum & Raporlar', type: 'folder', children: [
        { id: 31, name: 'Teknofest Başvuru Sunumu.pptx', ext: 'pptx', size: '8.9 MB', date: '2026-05-03', authorId: 1 },
        { id: 32, name: 'Test Sonuçları Q1.xlsx',         ext: 'xlsx', size: '0.8 MB', date: '2026-05-10', authorId: 5 },
    ]},
  ],

  products: [
    { id: 1, name: 'Arduino Mega 2560',      category: 'Mikrodenetleyici',    price: 350,  stock: 15, emoji: '🔧', desc: 'ATmega2560 tabanlı mikrodenetleyici, 54 dijital I/O' },
    { id: 2, name: 'Raspberry Pi 4B (4GB)',  category: 'Tek Kart Bilgisayar', price: 1200, stock: 8,  emoji: '💻', desc: '4GB RAM, WiFi/BT dahil, 4K video çıkışı' },
    { id: 3, name: 'MPU-6050 IMU Sensörü',  category: 'Sensör',              price: 85,   stock: 32, emoji: '📡', desc: '6 eksenli ivmeölçer & jiroskop, I2C/SPI' },
    { id: 4, name: 'L298N Motor Sürücü',     category: 'Sürücü',             price: 45,   stock: 20, emoji: '⚡', desc: 'Çift H köprü DC motor sürücü, 2A kanal' },
    { id: 5, name: 'HC-SR04 Ultrasonik',     category: 'Sensör',              price: 35,   stock: 50, emoji: '🔊', desc: '2cm–400cm ölçüm aralığı, ±3mm hassasiyet' },
    { id: 6, name: 'LiPo 3S 5000mAh',       category: 'Güç',                 price: 450,  stock: 10, emoji: '🔋', desc: '11.1V, 50C deşarj kapasitesi, XT60 konnektör' },
    { id: 7, name: 'ROS2 Kamera Modülü',    category: 'Görüntü',             price: 780,  stock: 5,  emoji: '📷', desc: '1080p@60fps, geniş açı, ROS2 uyumlu driver' },
    { id: 8, name: 'Servo Motor MG996R',     category: 'Aktüatör',            price: 120,  stock: 25, emoji: '🔩', desc: '10kg/cm tork, metal dişli, 360° dönüş' },
  ],

  cart: [],

  notifications: [
    { id: 1, type: 'task',      title: 'Görev atandı',        message: '"PCB tasarımını tamamla" görevi Mehmet\'e atandı',           time: '2 saat önce',  read: false },
    { id: 2, type: 'deadline',  title: 'Yaklaşan son tarih',  message: '"Navigasyon algoritması" görevi 7 gün içinde bitiyor',        time: '5 saat önce',  read: false },
    { id: 3, type: 'team',      title: 'Yeni takım üyesi',    message: 'Can Öztürk takıma gözlemci olarak katıldı',                  time: '1 gün önce',   read: false },
    { id: 4, type: 'comment',   title: 'Yorum eklendi',       message: 'Ayşe Kaya "Navigasyon algoritması" görevine yorum ekledi',   time: '1 gün önce',   read: true  },
    { id: 5, type: 'milestone', title: 'Görev tamamlandı',    message: '"Sensör kalibrasyonu" başarıyla tamamlandı 🎯',              time: '3 gün önce',   read: true  },
    { id: 6, type: 'deadline',  title: 'Teknofest başvurusu', message: 'Teknofest 2026 başvuru tarihi 33 gün sonra bitiyor',         time: '5 gün önce',   read: true  },
  ],

  settings: {
    notifications: {
      taskAssigned:  true,
      taskDeadline:  true,
      teamActivity:  false,
      weeklyReport:  true,
    }
  },

  budget: {
    total:  5000,
    spent:  0,
    orders: [],
  },

  knowledgeBase: {
    categories: [
      { id: 1, name: 'İHA & Drone',          icon: '✈️', count: 8 },
      { id: 2, name: 'Robotik & Mekatronik', icon: '🤖', count: 6 },
      { id: 3, name: 'Yazılım & AI',         icon: '💻', count: 7 },
      { id: 4, name: 'Donanım & Elektronik', icon: '⚡', count: 5 },
      { id: 5, name: 'Proje Yönetimi',       icon: '📋', count: 4 },
      { id: 6, name: 'Sunum & Rapor',        icon: '📄', count: 5 },
    ],
    resources: [
      { id: 1,  catId: 1, title: 'İHA Uçuş Kontrolcüsü Seçim Rehberi',              type: 'rehber', level: 'orta',      author: 'NEXA Ekibi', date: '2026-04-10', views: 342,  saved: false, desc: 'Pixhawk, ArduPilot ve PX4 karşılaştırması. Hangi proje için hangisi kullanılır?' },
      { id: 2,  catId: 1, title: 'Teknofest İHA Kategorisi 2026 — Kazanan Proje Analizi', type: 'analiz', level: 'ileri', author: 'Topluluk',  date: '2026-03-22', views: 891,  saved: false, desc: 'Geçen yılın birinci takımının kullandığı mimari ve teknik kararlar.' },
      { id: 3,  catId: 1, title: 'PID Kontrol Algoritması — Pratik Ayar Rehberi',    type: 'rehber', level: 'orta',      author: 'NEXA Ekibi', date: '2026-02-15', views: 567,  saved: false, desc: 'Kp, Ki, Kd parametrelerini nasıl ayarlarsınız? Simülasyonla test etme.' },
      { id: 4,  catId: 1, title: 'GPS + IMU Sensör Füzyonu — Kalman Filtresi',       type: 'teknik', level: 'ileri',     author: 'Topluluk',  date: '2026-01-30', views: 423,  saved: false, desc: 'Çoklu sensör verisini birleştirerek konum hassasiyeti artırma.' },
      { id: 5,  catId: 2, title: 'Otonom Kara Aracı — Başlangıç Mimarisi',          type: 'rehber', level: 'baslangic', author: 'NEXA Ekibi', date: '2026-04-01', views: 612,  saved: false, desc: 'TÜBİTAK OTONOM kategorisi için temel sistem mimarisi ve bileşen seçimi.' },
      { id: 6,  catId: 2, title: 'ROS2 ile Robot Navigasyonu — Adım Adım',          type: 'rehber', level: 'orta',      author: 'Topluluk',  date: '2026-03-10', views: 445,  saved: false, desc: 'Nav2 stack kurulumu, harita oluşturma, otonom hareket planlaması.' },
      { id: 7,  catId: 3, title: 'YOLO v8 ile Nesne Tespiti — Yarışma Ortamı',      type: 'teknik', level: 'orta',      author: 'NEXA Ekibi', date: '2026-04-20', views: 734,  saved: false, desc: 'Gerçek zamanlı nesne tespiti için model eğitimi ve optimizasyon.' },
      { id: 8,  catId: 3, title: 'FastAPI ile Robot Backend — Production Rehberi',  type: 'rehber', level: 'orta',      author: 'NEXA Ekibi', date: '2026-03-05', views: 298,  saved: false, desc: 'Async endpoint, WebSocket, sensör veri akışı ve deployment.' },
      { id: 9,  catId: 4, title: 'PCB Tasarımı — KiCad ile Başlangıç',             type: 'rehber', level: 'baslangic', author: 'Topluluk',  date: '2026-02-20', views: 521,  saved: false, desc: 'Şematik çizim, PCB layout, DRC kuralları ve üretim dosyaları.' },
      { id: 10, catId: 4, title: 'Güç Elektroniği — Motor Sürücü Tasarımı',        type: 'teknik', level: 'ileri',     author: 'NEXA Ekibi', date: '2026-01-15', views: 387,  saved: false, desc: 'H-köprü, gate driver ve PWM kontrolü ile DC motor sürücü tasarımı.' },
      { id: 11, catId: 5, title: 'Teknofest Proje Takvimi — 12 Haftalık Plan',      type: 'rehber', level: 'baslangic', author: 'NEXA Ekibi', date: '2026-04-25', views: 1203, saved: false, desc: 'Başvurudan yarışma gününe kadar hafta hafta yapılması gerekenler.' },
      { id: 12, catId: 5, title: 'Takım İçi İletişim & Görev Dağılımı',            type: 'rehber', level: 'baslangic', author: 'Topluluk',  date: '2026-03-15', views: 678,  saved: false, desc: 'Etkili sprint planlaması, standart toplantı yapısı ve karar alma süreçleri.' },
      { id: 13, catId: 6, title: 'Teknofest Teknik Rapor Şablonu 2026',             type: 'sablon', level: 'baslangic', author: 'NEXA Ekibi', date: '2026-04-05', views: 1567, saved: false, desc: 'Jüri beklentilerine uygun, bölüm bölüm açıklamalı rapor şablonu.' },
      { id: 14, catId: 6, title: 'Sunum Teknikleri — Jüri Karşısında',             type: 'rehber', level: 'baslangic', author: 'Topluluk',  date: '2026-02-28', views: 934,  saved: false, desc: '5 dakikada projeyi anlatma, teknik soruları yanıtlama, demo yapma.' },
      { id: 15, catId: 3, title: 'Büyük Dil Modelleri — Yarışma Projelerinde Kullanım', type: 'teknik', level: 'orta', author: 'NEXA Ekibi', date: '2026-04-18', views: 445, saved: false, desc: 'GPT-4 ve Claude API entegrasyonu, prompt mühendisliği, maliyet optimizasyonu.' },
    ],
  },

  activityLog: [
    { id: 1, userId: 1, action: 'task_created', target: 'Teknofest başvuru formu doldur', time: '2026-05-14T08:32:00', meta: { priority: 'yuksek' } },
    { id: 2,  userId: 3, action: 'task_completed',  target: 'Sensör kalibrasyonu',              time: '2026-05-13T16:45:00', meta: {} },
    { id: 3,  userId: 2, action: 'task_assigned',   target: 'Navigasyon algoritması geliştir',  time: '2026-05-13T14:20:00', meta: { assignee: 'Ayşe Kaya' } },
    { id: 4,  userId: 4, action: 'doc_uploaded',    target: 'UI Mockup v3.fig',                 time: '2026-05-13T11:05:00', meta: { folder: 'Tasarım Dosyaları' } },
    { id: 5,  userId: 1, action: 'event_created',   target: 'Ara Değerlendirme Sunumu',         time: '2026-05-12T17:30:00', meta: { date: '2026-05-30' } },
    { id: 6,  userId: 3, action: 'task_started',    target: 'PCB tasarımını tamamla',           time: '2026-05-12T09:15:00', meta: {} },
    { id: 7,  userId: 5, action: 'member_joined',   target: 'Can Öztürk',                       time: '2026-05-11T13:00:00', meta: { role: 'Gözlemci' } },
    { id: 8,  userId: 2, action: 'task_commented',  target: 'Navigasyon algoritması geliştir',  time: '2026-05-11T10:30:00', meta: {} },
    { id: 9,  userId: 1, action: 'task_created',    target: 'Teknik rapor taslağı hazırla',     time: '2026-05-10T15:00:00', meta: { priority: 'dusuk' } },
    { id: 10, userId: 3, action: 'task_completed',  target: 'Motor sürücü testi',               time: '2026-05-10T11:20:00', meta: {} },
    { id: 11, userId: 4, action: 'doc_uploaded',    target: 'Araç 3D Modeli.stl',               time: '2026-05-09T16:00:00', meta: { folder: 'Tasarım Dosyaları' } },
    { id: 12, userId: 1, action: 'task_created',    target: 'Eğitim veri seti hazırla',         time: '2026-05-09T09:45:00', meta: {} },
    { id: 13, userId: 2, action: 'task_assigned',   target: 'UI prototipi oluştur',             time: '2026-05-08T14:10:00', meta: { assignee: 'Zeynep Yılmaz' } },
    { id: 14, userId: 1, action: 'event_created',   target: 'Teknofest 2026 Başvuru Bitiş',    time: '2026-05-07T10:00:00', meta: { date: '2026-06-15' } },
    { id: 15, userId: 3, action: 'task_started', target: 'Motor sürücü testi yap', time: '2026-05-06T08:30:00', meta: {} },
  ],
};

window.UserRole = {
  isLeader:    () => window.nexaState?.user?.teamRole === 'Lider',
  isAssistant: () => ['Yardımcı', 'Lider'].includes(window.nexaState?.user?.teamRole),
  isMember:    () => ['Üye', 'Yardımcı', 'Lider'].includes(window.nexaState?.user?.teamRole),
  isObserver:  () => window.nexaState?.user?.teamRole === 'Gözlemci',
  canDeleteTask:       () => window.UserRole.isAssistant(),
  canEditTask:         () => window.UserRole.isMember(),
  canAssignTask:       () => window.UserRole.isAssistant(),
  canDeleteDoc:        () => window.UserRole.isAssistant(),
  canDeleteEvent:      () => window.UserRole.isAssistant(),
  canAddTask:          () => window.UserRole.isMember(),
  canAddDoc:           () => window.UserRole.isMember(),
  canAddEvent:         () => window.UserRole.isMember(),
  canManageMembers:    () => window.UserRole.isLeader(),
  canEditTeamSettings: () => window.UserRole.isLeader(),
};
