// ElectroPro App Core
// Theme, Auth, Toast, Modal, Demo Data, Utilities

const ThemeManager = {
  init() {
    const saved = localStorage.getItem('ep-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    return saved;
  },
  toggle() {
    const html = document.documentElement;
    const current = html.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('ep-theme', next);
    return next;
  }
};

const ToastManager = {
  container: null,
  ensureContainer() {
    if (!this.container || !this.container.parentNode) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      this.container.style.cssText = 'position:fixed;top:80px;right:24px;z-index:2000;display:flex;flex-direction:column;gap:12px;pointer-events:none;max-width:360px;';
      document.body.appendChild(this.container);
    }
  },
  show(msg, type = 'success', duration = 4000) {
    this.ensureContainer();
    const colors = { success: 'var(--success-500)', error: 'var(--error-500)', warning: 'var(--warning-500)', info: 'var(--info-500)' };
    const icons = { success: '✓', error: '✕', warning: '!', info: 'ℹ' };
    const titles = { success: 'Başarılı / Success', error: 'Hata / Error', warning: 'Uyarı / Warning', info: 'Bilgi / Info' };
    const toast = document.createElement('div');
    toast.style.cssText = `pointer-events:all;background:var(--bg-card);border:1px solid ${colors[type]};border-radius:12px;padding:14px 18px;display:flex;align-items:flex-start;gap:12px;box-shadow:var(--shadow-lg);animation:toastIn 0.3s ease-out;position:relative;overflow:hidden;`;
    toast.innerHTML = `
      <span style="flex-shrink:0;margin-top:2px;width:20px;height:20px;border-radius:50%;background:${colors[type]};color:white;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;">${icons[type]}</span>
      <div style="flex:1;">
        <div style="font-weight:600;font-size:var(--text-sm);">${titles[type]}</div>
        <div style="font-size:var(--text-sm);color:var(--text-muted);margin-top:2px;">${msg}</div>
      </div>
      <span style="flex-shrink:0;color:var(--text-muted);cursor:pointer;font-size:14px;" onclick="this.parentElement.remove()">✕</span>
      <div style="position:absolute;bottom:0;left:0;height:2px;background:${colors[type]};animation:progressBar ${duration}ms linear forwards;width:100%;"></div>
    `;
    this.container.appendChild(toast);
    setTimeout(() => { toast.style.animation = 'toastOut 0.3s ease-in forwards'; setTimeout(() => toast.remove(), 300); }, duration);
  }
};

const ModalManager = {
  open(id) {
    const modal = document.getElementById(id);
    if (modal) { modal.classList.add('active'); document.body.style.overflow = 'hidden'; }
  },
  close(id) {
    const modal = document.getElementById(id);
    if (modal) { modal.classList.remove('active'); document.body.style.overflow = ''; }
  }
};

const Auth = {
  TOKEN_KEY: 'kobipro_auth_token',
  USER_KEY: 'kobipro_user',
  isLoggedIn() { return !!localStorage.getItem(this.TOKEN_KEY); },
  getToken() { return localStorage.getItem(this.TOKEN_KEY); },
  getUser() {
    try { return JSON.parse(localStorage.getItem(this.USER_KEY) || '{}'); } catch { return {}; }
  },
  login(token, user) {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user || {}));
  },
  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    window.location.href = 'login.html?redirect=' + encodeURIComponent(location.pathname.split('/').pop());
  },
  guard() {
    if (!this.isLoggedIn()) {
      window.location.href = 'login.html?redirect=' + encodeURIComponent(location.pathname.split('/').pop());
      return false;
    }
    return true;
  }
};

const I18n = {
  currentLang: localStorage.getItem('ep-lang') || 'tr',
  texts: {},
  async load(lang) {
    this.currentLang = lang;
    localStorage.setItem('ep-lang', lang);
    document.documentElement.lang = lang;
    this.apply();
  },
  apply() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const txt = this.get(key);
      if (txt) {
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = txt;
        else if (el.hasAttribute('data-i18n-attr')) el.setAttribute(el.getAttribute('data-i18n-attr'), txt);
        else el.textContent = txt;
      }
    });
  },
  get(key) {
    const map = window.EP_I18N && window.EP_I18N[this.currentLang];
    return map ? map[key] || key : key;
  },
  toggle() {
    const next = this.currentLang === 'tr' ? 'en' : 'tr';
    this.load(next);
    return next;
  }
};

const Utils = {
  formatCurrency(amount, currency = '€') { return currency + amount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); },
  formatDate(date) { return new Date(date).toLocaleDateString('tr-TR'); },
  formatTime(date) { return new Date(date).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); },
  generateId(prefix = 'ID') { return prefix + '-' + Math.random().toString(36).substr(2, 6).toUpperCase(); },
  debounce(fn, ms) { let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); }; },
  escapeHtml(str) { const d = document.createElement('div'); d.textContent = str; return d.innerHTML; }
};

function animateCounters() {
  document.querySelectorAll('.stat-value[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 1500;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = prefix + current.toLocaleString('tr-TR') + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

const DemoData = {
  company: { name: 'ElectroPro Elektrik BV', city: 'Brüksel', sector: 'Elektrik & Tesisat', staff: 14, dailyJobs: 12, monthlyRevenue: 28500 },
  customers: [
    { id: 1, name: 'Jan Wouters', email: 'jan.wouters@email.be', phone: '+32 470 12 34 56', address: 'Avenue Louise 145, 1050 Brüksel', type: 'Konut', visits: 5, spent: 1840 },
    { id: 2, name: 'Marie Dubois', email: 'marie.dubois@email.be', phone: '+32 471 23 45 67', address: 'Rue Neuve 32, 1000 Brüksel', type: 'Ticari', visits: 3, spent: 3200 },
    { id: 3, name: 'Piet Vermeulen', email: 'piet.vermeulen@email.be', phone: '+32 472 34 56 78', address: 'Koningstraat 88, 9000 Gent', type: 'Konut', visits: 8, spent: 2450 },
    { id: 4, name: 'Luc Laurent', email: 'luc.laurent@email.be', phone: '+32 473 45 67 89', address: 'Boulevard Anspach 12, 1000 Brüksel', type: 'Ticari', visits: 2, spent: 1800 },
    { id: 5, name: 'Sophie Dewitt', email: 'sophie.dewitt@email.be', phone: '+32 474 56 78 90', address: 'Naamsestraat 45, 3000 Leuven', type: 'Konut', visits: 4, spent: 950 },
    { id: 6, name: 'Anna Peeters', email: 'anna.peeters@email.be', phone: '+32 475 67 89 01', address: 'Grotestraat 21, 2000 Anvers', type: 'Konut', visits: 6, spent: 1680 },
    { id: 7, name: 'Thomas Janssens', email: 'thomas.janssens@email.be', phone: '+32 476 78 90 12', address: 'Chaussée de Waterloo 200, 1180 Brüksel', type: 'Ticari', visits: 3, spent: 4200 },
    { id: 8, name: 'Emma Maes', email: 'emma.maes@email.be', phone: '+32 477 89 01 23', address: 'Kouterstraat 15, 9000 Gent', type: 'Konut', visits: 2, spent: 650 },
    { id: 9, name: 'Lars Declercq', email: 'lars.declercq@email.be', phone: '+32 478 90 12 34', address: 'Place Flagey 5, 1050 Brüksel', type: 'Konut', visits: 7, spent: 2100 },
    { id: 10, name: 'Clara Smets', email: 'clara.smets@email.be', phone: '+32 479 01 23 45', address: 'Boulevard de la Woluwe 78, 1200 Brüksel', type: 'Ticari', visits: 4, spent: 2900 },
    { id: 11, name: 'Wim De Backer', email: 'wim@email.be', phone: '+32 480 11 22 33', address: 'Kerkstraat 9, 2000 Anvers', type: 'Konut', visits: 1, spent: 350 },
    { id: 12, name: 'Nadia Bouman', email: 'nadia@email.be', phone: '+32 481 22 33 44', address: 'Rue du Commerce 56, 1000 Brüksel', type: 'Ticari', visits: 5, spent: 5600 },
    { id: 13, name: 'Jef Martens', email: 'jef@email.be', phone: '+32 482 33 44 55', address: 'Kasteellaan 120, 9000 Gent', type: 'Konut', visits: 3, spent: 1200 },
    { id: 14, name: 'Eva Coppens', email: 'eva@email.be', phone: '+32 483 44 55 66', address: 'Avenue de Tervueren 340, 1150 Brüksel', type: 'Konut', visits: 2, spent: 780 },
    { id: 15, name: 'Bart De Vos', email: 'bart@email.be', phone: '+32 484 55 66 77', address: 'Industrielaan 12, 3001 Heverlee', type: 'Ticari', visits: 8, spent: 8900 }
  ],
  staff: [
    { id: 1, name: 'Mehmet Yılmaz', role: 'Admin', email: 'admin@electropro.com', phone: '+32 495 10 20 30', active: true, specialty: 'Elektrik Müdürü', experience: 15, jobsDone: 1240 },
    { id: 2, name: 'Jan De Smet', role: 'Manager', email: 'manager@electropro.com', phone: '+32 496 11 21 31', active: true, specialty: 'Tesisat Uzmanı', experience: 12, jobsDone: 980 },
    { id: 3, name: 'Ahmet Kaya', role: 'Elektrikçi', email: 'ahmet@electropro.com', phone: '+32 497 12 22 32', active: true, specialty: 'Ev Tesisatı', experience: 8, jobsDone: 650 },
    { id: 4, name: 'Pieter Janssens', role: 'Elektrikçi', email: 'pieter@electropro.com', phone: '+32 498 13 23 33', active: true, specialty: 'Endüstriyel', experience: 6, jobsDone: 520 },
    { id: 5, name: 'Fatih Demir', role: 'Tesisatçı', email: 'fatih@electropro.com', phone: '+32 499 14 24 34', active: true, specialty: 'Su Tesisatı', experience: 10, jobsDone: 780 },
    { id: 6, name: 'Luc Van den Berg', role: 'HVAC Teknikeri', email: 'luc@electropro.com', phone: '+32 490 15 25 35', active: true, specialty: 'Klima & Isıtma', experience: 9, jobsDone: 610 },
    { id: 7, name: 'Stijn Peeters', role: 'Çırak', email: 'stijn@electropro.com', phone: '+32 491 16 26 36', active: true, specialty: 'Genel Bakım', experience: 2, jobsDone: 120 },
    { id: 8, name: 'Mustafa Özdemir', role: 'Elektrikçi', email: 'mustafa@electropro.com', phone: '+32 492 17 27 37', active: true, specialty: 'Kablo Çekme', experience: 5, jobsDone: 430 },
    { id: 9, name: 'Koen Wouters', role: 'Tesisatçı', email: 'koen@electropro.com', phone: '+32 493 18 28 38', active: false, specialty: 'Gaz Tesisatı', experience: 7, jobsDone: 380 },
    { id: 10, name: 'Serkan Aydın', role: 'HVAC Teknikeri', email: 'serkan@electropro.com', phone: '+32 494 19 29 39', active: true, specialty: 'Kombi & Kazan', experience: 11, jobsDone: 720 }
  ],
  services: [
    { id: 1, name: 'Komple Ev Tesisatı', price: 850, duration: 480, category: 'Elektrik', revenue: 12750 },
    { id: 2, name: 'Priz & Anahtar Montajı', price: 65, duration: 60, category: 'Elektrik', revenue: 6240 },
    { id: 3, name: 'Su Kaçağı Tespiti', price: 120, duration: 90, category: 'Tesisat', revenue: 4560 },
    { id: 4, name: 'Kombi Bakımı', price: 150, duration: 120, category: 'HVAC', revenue: 5400 },
    { id: 5, name: 'Klima Montajı', price: 450, duration: 240, category: 'HVAC', revenue: 8100 },
    { id: 6, name: 'Elektrik Kontrolü', price: 95, duration: 75, category: 'Elektrik', revenue: 3420 },
    { id: 7, name: 'Boru Tamiri', price: 180, duration: 150, category: 'Tesisat', revenue: 4320 },
    { id: 8, name: 'LED Aydınlatma Kurulumu', price: 220, duration: 180, category: 'Elektrik', revenue: 3960 },
    { id: 9, name: 'Havalandırma Sistemi', price: 680, duration: 360, category: 'HVAC', revenue: 2720 },
    { id: 10, name: 'Paratoner Kurulumu', price: 1200, duration: 600, category: 'Elektrik', revenue: 2400 },
    { id: 11, name: 'Sıcak Su Tankı Tamiri', price: 280, duration: 180, category: 'Tesisat', revenue: 2240 },
    { id: 12, name: 'Akıllı Ev Sistemi', price: 1500, duration: 720, category: 'Elektrik', revenue: 4500 },
    { id: 13, name: 'Yangın Alarmı Kurulumu', price: 380, duration: 240, category: 'Elektrik', revenue: 1900 },
    { id: 14, name: 'Gider Temizliği', price: 90, duration: 60, category: 'Tesisat', revenue: 1620 },
    { id: 15, name: 'Isı Pompası Montajı', price: 2500, duration: 960, category: 'HVAC', revenue: 2500 }
  ],
  jobs: [
    { id: 'EP-2024-156', customer: 'Jan Wouters', service: 'Komple Ev Tesisatı', date: '18 May 2024', time: '09:00', staff: 'Ahmet K.', urgency: 'Acil', status: 'Devam Ediyor', amount: 850, address: 'Avenue Louise 145, 1050 Brüksel' },
    { id: 'EP-2024-155', customer: 'Marie Dubois', service: 'Klima Montajı', date: '18 May 2024', time: '14:00', staff: 'Luc V.d.B.', urgency: 'Standart', status: 'Planlandı', amount: 450, address: 'Rue Neuve 32, 1000 Brüksel' },
    { id: 'EP-2024-154', customer: 'Piet Vermeulen', service: 'Su Kaçağı Tespiti', date: '17 May 2024', time: '08:30', staff: 'Fatih D.', urgency: 'Acil', status: 'Tamamlandı', amount: 120, address: 'Koningstraat 88, 9000 Gent' },
    { id: 'EP-2024-153', customer: 'Luc Laurent', service: 'Priz & Anahtar Montajı', date: '17 May 2024', time: '11:00', staff: 'Mustafa Ö.', urgency: 'Standart', status: 'Tamamlandı', amount: 65, address: 'Boulevard Anspach 12, 1000 Brüksel' },
    { id: 'EP-2024-152', customer: 'Sophie Dewitt', service: 'Kombi Bakımı', date: '16 May 2024', time: '10:00', staff: 'Serkan A.', urgency: 'Planlı', status: 'Tamamlandı', amount: 150, address: 'Naamsestraat 45, 3000 Leuven' },
    { id: 'EP-2024-151', customer: 'Anna Peeters', service: 'Boru Tamiri', date: '16 May 2024', time: '15:00', staff: 'Fatih D.', urgency: 'Acil', status: 'Tamamlandı', amount: 180, address: 'Grotestraat 21, 2000 Anvers' },
    { id: 'EP-2024-150', customer: 'Thomas Janssens', service: 'Elektrik Kontrolü', date: '15 May 2024', time: '09:00', staff: 'Pieter J.', urgency: 'Standart', status: 'Tamamlandı', amount: 95, address: 'Chaussée de Waterloo 200, 1180 Brüksel' },
    { id: 'EP-2024-149', customer: 'Emma Maes', service: 'LED Aydınlatma Kurulumu', date: '15 May 2024', time: '13:30', staff: 'Ahmet K.', urgency: 'Planlı', status: 'Tamamlandı', amount: 220, address: 'Kouterstraat 15, 9000 Gent' },
    { id: 'EP-2024-148', customer: 'Lars Declercq', service: 'Komple Ev Tesisatı', date: '14 May 2024', time: '08:00', staff: 'Pieter J.', urgency: 'Standart', status: 'Tamamlandı', amount: 850, address: 'Place Flagey 5, 1050 Brüksel' },
    { id: 'EP-2024-147', customer: 'Clara Smets', service: 'Yangın Alarmı Kurulumu', date: '14 May 2024', time: '10:00', staff: 'Mustafa Ö.', urgency: 'Standart', status: 'Tamamlandı', amount: 380, address: 'Boulevard de la Woluwe 78, 1200 Brüksel' },
    { id: 'EP-2024-146', customer: 'Nadia Bouman', service: 'Akıllı Ev Sistemi', date: '13 May 2024', time: '09:00', staff: 'Ahmet K.', urgency: 'Planlı', status: 'Devam Ediyor', amount: 1500, address: 'Rue du Commerce 56, 1000 Brüksel' },
    { id: 'EP-2024-145', customer: 'Bart De Vos', service: 'Havalandırma Sistemi', date: '13 May 2024', time: '14:00', staff: 'Luc V.d.B.', urgency: 'Standart', status: 'Planlandı', amount: 680, address: 'Industrielaan 12, 3001 Heverlee' }
  ],
  inventory: [
    { id: 1, name: '3x2.5 mm² NYM Kablo', sku: 'KBL-001', category: 'Kablo', stock: 320, minStock: 50, unit: 'm', price: 2.40 },
    { id: 2, name: '5x16 mm² NYY Kablo', sku: 'KBL-002', category: 'Kablo', stock: 85, minStock: 20, unit: 'm', price: 8.90 },
    { id: 3, name: 'PVC Boru Ø20', sku: 'BOR-001', category: 'Boru', stock: 120, minStock: 30, unit: 'm', price: 1.80 },
    { id: 4, name: 'PVC Boru Ø32', sku: 'BOR-002', category: 'Boru', stock: 60, minStock: 15, unit: 'm', price: 3.20 },
    { id: 5, name: 'Junction Box 100x100', sku: 'JBX-001', category: 'Kutu', stock: 45, minStock: 10, unit: 'adet', price: 4.50 },
    { id: 6, name: 'Dijital Termostat', sku: 'THM-001', category: 'Termostat', stock: 18, minStock: 5, unit: 'adet', price: 65.00 },
    { id: 7, name: '32A Otomatik Sigorta', sku: 'BRK-001', category: 'Sigorta', stock: 28, minStock: 8, unit: 'adet', price: 12.50 },
    { id: 8, name: '63A Otomatik Sigorta', sku: 'BRK-002', category: 'Sigorta', stock: 12, minStock: 4, unit: 'adet', price: 24.90 },
    { id: 9, name: 'Topraklama Çubuğu', sku: 'GND-001', category: 'Topraklama', stock: 35, minStock: 10, unit: 'adet', price: 8.50 },
    { id: 10, name: 'Pirinç Dirsek Ø20', sku: 'FTG-001', category: 'Fittings', stock: 80, minStock: 20, unit: 'adet', price: 2.10 },
    { id: 11, name: 'Bakır Boru Ø15', sku: 'COP-001', category: 'Boru', stock: 55, minStock: 15, unit: 'm', price: 6.40 },
    { id: 12, name: 'Su Sayacı DN20', sku: 'MTR-001', category: 'Sayaç', stock: 8, minStock: 3, unit: 'adet', price: 45.00 },
    { id: 13, name: 'Multimetre Fluke 117', sku: 'TLM-001', category: 'Alet', stock: 6, minStock: 2, unit: 'adet', price: 189.00 },
    { id: 14, name: 'Boru Kesici Ø63', sku: 'TLM-002', category: 'Alet', stock: 4, minStock: 2, unit: 'adet', price: 35.00 },
    { id: 15, name: 'Kaynak Makinesi', sku: 'TLM-003', category: 'Alet', stock: 2, minStock: 1, unit: 'adet', price: 450.00 }
  ],
  equipment: [
    { id: 1, name: 'Servis Minibüs EP-01', type: 'Araç', status: 'Aktif', lastService: '12 May 2024', assigned: 'Ahmet K.', location: 'Brüksel' },
    { id: 2, name: 'Servis Minibüs EP-02', type: 'Araç', status: 'Aktif', lastService: '10 May 2024', assigned: 'Fatih D.', location: 'Gent' },
    { id: 3, name: 'Fluke 117 Multimetre #1', type: 'Ölçüm Aleti', status: 'Aktif', lastService: '15 May 2024', assigned: 'Ahmet K.', location: 'Brüksel' },
    { id: 4, name: 'Fluke 117 Multimetre #2', type: 'Ölçüm Aleti', status: 'Bakımda', lastService: '18 May 2024', assigned: 'Pieter J.', location: 'Atölye' },
    { id: 5, name: 'Boru Kesici #1', type: 'El Aleti', status: 'Aktif', lastService: '01 May 2024', assigned: 'Fatih D.', location: 'Gent' },
    { id: 6, name: 'Boru Kesici #2', type: 'El Aleti', status: 'Aktif', lastService: '01 May 2024', assigned: 'Serkan A.', location: 'Leuven' },
    { id: 7, name: 'Merdiven 4m Alüminyum', type: 'Ekipman', status: 'Aktif', lastService: '05 May 2024', assigned: 'Mustafa Ö.', location: 'Brüksel' },
    { id: 8, name: 'Kaynak Makinesi #1', type: 'Ağır Ekipman', status: 'Aktif', lastService: '20 Apr 2024', assigned: 'Luc V.d.B.', location: 'Atölye' },
    { id: 9, name: 'Termal Kamera FLIR', type: 'Ölçüm Aleti', status: 'Aktif', lastService: '08 May 2024', assigned: 'Jan De S.', location: 'Brüksel' },
    { id: 10, name: 'Kablo Çekme Makarası', type: 'Ekipman', status: 'Aktif', lastService: '01 May 2024', assigned: 'Ahmet K.', location: 'Brüksel' },
    { id: 11, name: 'Gider Açma Makinesi', type: 'Makine', status: 'Aktif', lastService: '15 Apr 2024', assigned: 'Fatih D.', location: 'Gent' },
    { id: 12, name: 'Vakum Pompası', type: 'HVAC', status: 'Bakımda', lastService: '18 May 2024', assigned: 'Serkan A.', location: 'Atölye' }
  ],
  quotes: [
    { id: 'QT-2024-045', customer: 'Jan Wouters', service: 'Komple Ev Tesisatı', materialCost: 420, laborCost: 430, total: 850, status: 'Onaylandı', date: '15 May 2024', validUntil: '15 Haz 2024' },
    { id: 'QT-2024-044', customer: 'Marie Dubois', service: 'Klima Montajı', materialCost: 280, laborCost: 170, total: 450, status: 'Bekliyor', date: '14 May 2024', validUntil: '14 Haz 2024' },
    { id: 'QT-2024-043', customer: 'Thomas Janssens', service: 'Akıllı Ev Sistemi', materialCost: 850, laborCost: 650, total: 1500, status: 'Onaylandı', date: '12 May 2024', validUntil: '12 Haz 2024' },
    { id: 'QT-2024-042', customer: 'Nadia Bouman', service: 'Yangın Alarmı Kurulumu', materialCost: 220, laborCost: 160, total: 380, status: 'Reddedildi', date: '10 May 2024', validUntil: '10 Haz 2024' },
    { id: 'QT-2024-041', customer: 'Bart De Vos', service: 'Paratoner Kurulumu', materialCost: 650, laborCost: 550, total: 1200, status: 'Onaylandı', date: '08 May 2024', validUntil: '08 Haz 2024' },
    { id: 'QT-2024-040', customer: 'Clara Smets', service: 'LED Aydınlatma Kurulumu', materialCost: 120, laborCost: 100, total: 220, status: 'Bekliyor', date: '07 May 2024', validUntil: '07 Haz 2024' },
    { id: 'QT-2024-039', customer: 'Lars Declercq', service: 'Havalandırma Sistemi', materialCost: 380, laborCost: 300, total: 680, status: 'Onaylandı', date: '05 May 2024', validUntil: '05 Haz 2024' },
    { id: 'QT-2024-038', customer: 'Anna Peeters', service: 'Kombi Bakımı', materialCost: 65, laborCost: 85, total: 150, status: 'Tamamlandı', date: '04 May 2024', validUntil: '04 Haz 2024' }
  ],
  maintenance: [
    { id: 1, customer: 'Jan Wouters', plan: 'Yıllık Bakım', services: ['Elektrik Kontrolü', 'Kombi Bakımı'], startDate: '01 Oca 2024', endDate: '31 Ara 2024', price: 380, status: 'Aktif', lastVisit: '15 Mar 2024', nextVisit: '15 Haz 2024' },
    { id: 2, customer: 'Marie Dubois', plan: 'Ticari Bakım', services: ['Elektrik Kontrolü', 'Klima Bakımı', 'Yangın Alarmı Testi'], startDate: '01 Şub 2024', endDate: '31 Oca 2025', price: 1200, status: 'Aktif', lastVisit: '01 May 2024', nextVisit: '01 Ağu 2024' },
    { id: 3, customer: 'Piet Vermeulen', plan: 'Yıllık Bakım', services: ['Elektrik Kontrolü', 'Su Tesisatı Kontrolü'], startDate: '01 Mar 2024', endDate: '29 Şub 2025', price: 450, status: 'Aktif', lastVisit: '01 Nis 2024', nextVisit: '01 Tem 2024' },
    { id: 4, customer: 'Thomas Janssens', plan: 'Premium Bakım', services: ['Elektrik Kontrolü', 'Kombi Bakımı', 'Klima Bakımı', 'Paratoner Kontrolü'], startDate: '01 Nis 2024', endDate: '31 Mar 2025', price: 1800, status: 'Aktif', lastVisit: '01 May 2024', nextVisit: '01 Ağu 2024' },
    { id: 5, customer: 'Bart De Vos', plan: 'Ticari Bakım', services: ['Elektrik Kontrolü', 'Havalandırma Kontrolü', 'Yangın Alarmı Testi'], startDate: '01 May 2024', endDate: '30 Nis 2025', price: 2400, status: 'Aktif', lastVisit: '15 May 2024', nextVisit: '15 Ağu 2024' },
    { id: 6, customer: 'Nadia Bouman', plan: 'Yıllık Bakım', services: ['Elektrik Kontrolü', 'Kombi Bakımı'], startDate: '01 Oca 2024', endDate: '31 Ara 2024', price: 420, status: 'İptal', lastVisit: '15 Şub 2024', nextVisit: '-' }
  ]
};

window.ThemeManager = ThemeManager;
window.ToastManager = ToastManager;
window.ModalManager = ModalManager;
window.Auth = Auth;
window.I18n = I18n;
window.Utils = Utils;
window.DemoData = DemoData;
window.showToast = ToastManager.show.bind(ToastManager);
window.animateCounters = animateCounters;

document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  if (typeof EP_I18N !== 'undefined') I18n.apply();
});
