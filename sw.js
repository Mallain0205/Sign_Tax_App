// เปลี่ยนเลขเวอร์ชันทุกครั้งที่ออกรุ่นใหม่
const CACHE = 'sign-tax-v1.0.5';
const FILES = ["./", "index.html", "assets/css/styles.css", "manifest.webmanifest", "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/js/accessibility.js", "assets/js/tabs.js", "assets/js/camera.js", "assets/js/measure.js", "assets/js/tax.js", "assets/js/install.js", "assets/js/main.js"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('sign-tax-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// ออนไลน์ใช้ไฟล์ล่าสุด ออฟไลน์ใช้ไฟล์ที่เก็บไว้
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match(e.request)));
});
