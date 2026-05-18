// ElectroPro PWA Module
(function() {
  'use strict';

  const PWA = {
    swRegistration: null,
    deferredPrompt: null,
    isOnline: navigator.onLine,
    cachePrefix: 'ep_cache_',

    init() {
      this.registerServiceWorker();
      this.setupNetworkListeners();
      this.renderOfflineIndicator();
    },

    registerServiceWorker() {
      if (!('serviceWorker' in navigator)) return;
      navigator.serviceWorker.register('sw.js', { scope: '/electropro-vercel/' })
        .then((reg) => {
          this.swRegistration = reg;
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  this.showUpdateNotification();
                }
              });
            }
          });
        })
        .catch((err) => console.warn('[PWA] SW registration failed:', err));
    },

    showUpdateNotification() {
      const div = document.createElement('div');
      div.style.cssText = 'position:fixed;top:80px;left:50%;transform:translateX(-50%);z-index:9999;background:var(--success-500);color:white;padding:12px 24px;border-radius:var(--radius-md);font-weight:600;box-shadow:var(--shadow-lg);cursor:pointer;animation:toastIn 0.3s ease;';
      div.textContent = '🔄 Yeni versiyon mevcut. Sayfayı yenilemek için tıklayın. / New version available. Click to reload.';
      div.addEventListener('click', () => { window.location.reload(); });
      document.body.appendChild(div);
    },

    setupNetworkListeners() {
      window.addEventListener('online', () => { this.isOnline = true; this.updateOfflineBadge(); });
      window.addEventListener('offline', () => { this.isOnline = false; this.updateOfflineBadge(); });
    },

    renderOfflineIndicator() {
      const badge = document.createElement('div');
      badge.id = 'ep-offline-badge';
      badge.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:9999;background:var(--error-500);color:white;padding:6px 16px;border-radius:var(--radius-full);font-size:var(--text-xs);font-weight:600;opacity:0;transition:opacity 0.3s;pointer-events:none;';
      badge.textContent = '⚠️ Çevrimdışı / Offline';
      document.body.appendChild(badge);
      this.updateOfflineBadge();
    },

    updateOfflineBadge() {
      const badge = document.getElementById('ep-offline-badge');
      if (badge) badge.style.opacity = this.isOnline ? '0' : '1';
    }
  };

  window.ElectroProPWA = PWA;
  document.addEventListener('DOMContentLoaded', () => PWA.init());
})();
