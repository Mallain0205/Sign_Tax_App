import { defineConfig, type Plugin } from 'vite';
import { version } from './package.json';

// สร้าง sw.js ตอน build เพื่อให้รายชื่อไฟล์ตรงกับผลลัพธ์จริง
const serviceWorker = (): Plugin => ({
  name: 'service-worker',
  generateBundle(_, bundle) {
    const files = ['./', 'index.html', 'manifest.webmanifest', 'assets/icons/icon-192.png',
      'assets/icons/icon-512.png', ...Object.keys(bundle).filter(f => f !== 'index.html')];
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: `const CACHE = 'sign-tax-v${version}';
const FILES = ${JSON.stringify(files)};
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
` });
  }
});

export default defineConfig({ base: './', plugins: [serviceWorker()] });
