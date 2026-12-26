// เปลี่ยนเลขเวอร์ชันเมื่อแก้รายการไฟล์
const CACHE = 'kinraidee-v3';
const SHELL = ['./', 'style.css', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kinraidee-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !font) return;   // ข้อมูลร้านไปที่เครือข่ายตรง
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: !font });
    if (font && hit) return hit;
    try {
      const r = await fetch(e.request);                // เน็ตก่อน เพื่อให้ได้เวอร์ชันล่าสุด
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    } catch (err) {
      if (hit) return hit;
      if (e.request.mode === 'navigate') return c.match('./');
      throw err;
    }
  }));
});
