// เปลี่ยนเลขเวอร์ชันทุกครั้งที่ออกรุ่นใหม่
const CACHE = 'sign-tax-v1.0.0';
const FILES = ["./", "index.html", "css/styles.css", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "js/accessibility.js", "js/tabs.js", "js/camera.js", "js/measure.js", "js/tax.js", "js/main.js"];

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
