/* Service worker Taneyan: situs bisa dipasang di HP, lebih hemat kuota, dan tetap terbuka saat sinyal hilang.
   - Halaman: ambil dari jaringan dulu, bila gagal pakai salinan terakhir.
   - CSS, JS, gambar, dan huruf: pakai salinan (alamatnya berganti setiap versi baru).
   - Berkas karya (MPI, video, dokumen): diunduh sekali, lalu dibuka dari perangkat.
   - Detail dan sampul karya: dari jaringan dulu, salinan dipakai saat luring. */
const VERSI = new URL(self.location.href).searchParams.get('v') || '0';
const STATIS = 'taneyan-statis-' + VERSI, HALAMAN = 'taneyan-halaman', DATA = 'taneyan-data', BERKAS = 'taneyan-berkas';
const MAKS_BERKAS = 30, MAKS_DATA = 200;
const API = 'https://script.google.com/macros/s/';

self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(HALAMAN).then((c) => c.addAll(['./', './index.html', './halaman/jelajah.html', './halaman/karya.html']).catch(() => {}))); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('taneyan-statis-') && k !== STATIS).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function rapikan(nama, maks) {
  const c = await caches.open(nama), ks = await c.keys();
  for (let i = 0; i < ks.length - maks; i++) await c.delete(ks[i]);
}

async function kunciApi(teks) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(teks));
  return new Request(self.registration.scope + '__data/' + Array.from(new Uint8Array(h), (b) => b.toString(16).padStart(2, '0')).join(''));
}
const jsonSalinan = async (r) => new Response(await r.blob(), { headers: { 'Content-Type': 'application/json' } });

async function api(e) {
  const teks = await e.request.clone().text();
  let aksi = '';
  try { const m = JSON.parse(teks); aksi = m.aksi; if (m.token) return fetch(e.request); } catch (x) { return fetch(e.request); }
  if (!['karya', 'berkas', 'sampul'].includes(aksi)) return fetch(e.request);
  const kunci = await kunciApi(teks), nama = aksi === 'berkas' ? BERKAS : DATA, c = await caches.open(nama);
  if (aksi === 'berkas') { const ada = await c.match(kunci); if (ada) return jsonSalinan(ada); }
  try {
    const r = await fetch(e.request);
    if (r.ok) {
      const salin = r.clone();
      e.waitUntil(salin.clone().json().then((j) => j && j.ok ? c.put(kunci, salin).then(() => rapikan(nama, aksi === 'berkas' ? MAKS_BERKAS : MAKS_DATA)) : null).catch(() => {}));
    }
    return r;
  } catch (x) {
    const ada = await c.match(kunci);
    if (ada) return jsonSalinan(ada);
    throw x;
  }
}

async function halaman(e) {
  const c = await caches.open(HALAMAN);
  try {
    const r = await fetch(e.request);
    if (r.ok) e.waitUntil(c.put(e.request.url.split('?')[0], r.clone()));
    return r;
  } catch (x) {
    return (await c.match(e.request.url.split('?')[0])) || (await c.match('./index.html')) || Response.error();
  }
}

async function statis(e) {
  const c = await caches.open(STATIS), ada = await c.match(e.request);
  if (ada) return ada;
  const r = await fetch(e.request);
  if (r.ok || r.type === 'opaque') e.waitUntil(c.put(e.request, r.clone()));
  return r;
}

self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url);
  if (q.method === 'POST' && q.url.startsWith(API)) { e.respondWith(api(e)); return; }
  if (q.method !== 'GET' || q.headers.has('range')) return;
  if (q.mode === 'navigate' && u.origin === location.origin) { e.respondWith(halaman(e)); return; }
  const sendiri = u.origin === location.origin && u.pathname.startsWith(new URL(self.registration.scope).pathname);
  if ((sendiri && /\.(css|js|svg|png|jpe?g|webp|woff2?)$/.test(u.pathname) && !u.pathname.endsWith('/sw.js')) || u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com') e.respondWith(statis(e));
});
