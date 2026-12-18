/* Taneyan, https://taneyan.com. Dibuat oleh Jamaluddin (https://yukmain.id/cv/), 2026. */
/* Service worker Taneyan: situs bisa dipasang di HP, lebih hemat kuota, dan tetap terbuka saat sinyal hilang.
   - Halaman: ambil dari jaringan dulu, bila gagal pakai salinan terakhir.
   - CSS, JS, gambar, dan huruf: pakai salinan (alamatnya berganti setiap versi baru).
   - Berkas karya (MPI, video, dokumen): diunduh sekali, lalu dibuka dari perangkat.
   - Detail dan sampul karya: dari jaringan dulu, salinan dipakai saat luring.
   - Karya yang disimpan guru ("Simpan di HP ini", permintaan bertanda simpan) masuk ke SIMPAN dan tidak pernah dibuang otomatis. */
const VERSI = new URL(self.location.href).searchParams.get('v') || '0';
const STATIS = 'taneyan-statis-' + VERSI, HALAMAN = 'taneyan-halaman', DATA = 'taneyan-data', BERKAS = 'taneyan-berkas', SIMPAN = 'taneyan-simpan';
const MAKS_BERKAS = 30, MAKS_DATA = 200;
const API = 'https://script.google.com/macros/s/';

/* Cloudflare Pages membuang akhiran .html dan index.html dari alamat. Salinan disimpan dengan alamat bersih supaya kedua
   bentuk cocok, dan di sana halaman langsung diminta dengan alamat bersih supaya tidak ada pengalihan tambahan. */
const CF = /(^|\.)(taneyan\.com|pages\.dev)$/.test(self.location.hostname);
const bersih = (u) => u.split(/[?#]/)[0].replace(/\/index\.html$/, '/').replace(/\.html$/, '');
const tujuan = (u) => (CF ? bersih(u) + new URL(u).search : u);
/* respons hasil pengalihan tidak boleh dipakai untuk membuka halaman, jadi yang disimpan isinya saja */
const simpanHalaman = async (c, u, r) => c.put(bersih(u), new Response(await r.blob(), { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));

self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(HALAMAN).then((c) => Promise.all(['./', './halaman/jelajah.html', './halaman/karya.html'].map(async (x) => {
  const u = new URL(x, self.registration.scope).href, r = await fetch(tujuan(u)); if (r.ok) await simpanHalaman(c, u, r);
}))).catch(() => {})); });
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
  let teks = await e.request.clone().text(), aksi = '', simpan = false, minta = e.request;
  try {
    const m = JSON.parse(teks); aksi = m.aksi; if (m.token) return fetch(e.request);
    /* tanda simpan dibuang sebelum dikirim, supaya kuncinya sama dengan permintaan biasa */
    if (m.simpan) { simpan = true; delete m.simpan; teks = JSON.stringify(m); minta = new Request(e.request.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: teks, redirect: 'follow', credentials: 'omit' }); }
  } catch (x) { return fetch(e.request); }
  if (!['karya', 'berkas', 'sampul', 'daftar'].includes(aksi)) return fetch(minta);
  const kunci = await kunciApi(teks), nama = aksi === 'berkas' ? BERKAS : DATA, c = await caches.open(nama), cs = await caches.open(SIMPAN);
  if (aksi === 'berkas') {
    const ada = (await c.match(kunci)) || (await cs.match(kunci));
    if (ada) { if (simpan) await cs.put(kunci, ada.clone()); return jsonSalinan(ada); }
  }
  try {
    const r = await fetch(minta);
    if (r.ok) {
      const salin = r.clone(), j = await r.clone().json().catch(() => null);
      if (j && j.ok) {
        if (simpan) await cs.put(kunci, salin.clone());
        e.waitUntil(c.put(kunci, salin).then(() => rapikan(nama, aksi === 'berkas' ? MAKS_BERKAS : MAKS_DATA)).catch(() => {}));
      }
    }
    return r;
  } catch (x) {
    const ada = (await c.match(kunci)) || (await cs.match(kunci));
    if (ada) return jsonSalinan(ada);
    throw x;
  }
}

async function halaman(e) {
  const c = await caches.open(HALAMAN);
  try {
    const t = tujuan(e.request.url), r = await fetch(t === e.request.url ? e.request : new Request(t, { redirect: 'manual', credentials: 'same-origin' }));
    if (r.ok) e.waitUntil(simpanHalaman(c, e.request.url, r.clone()));
    return r;
  } catch (x) {
    return (await c.match(bersih(e.request.url))) || (await c.match(self.registration.scope)) || Response.error();
  }
}

async function statis(e) {
  const c = await caches.open(STATIS), ada = await c.match(e.request);
  /* CSS dan JS tetap diperiksa di belakang layar: salinan yang keliru terganti pada pembukaan berikutnya */
  if (ada) { if (/\.(css|js)\?/.test(e.request.url)) e.waitUntil(fetch(e.request).then((r) => (r.ok ? c.put(e.request, r) : 0)).catch(() => {})); return ada; }
  const r = await fetch(e.request);
  if (r.ok || r.type === 'opaque') e.waitUntil(c.put(e.request, r.clone()));
  return r;
}

/* salinan statis isi karya: berkasnya tidak pernah berubah untuk satu nama, keterangannya diambil dari jaringan dulu */
async function isiKarya(e, berkas) {
  const c = await caches.open(berkas ? BERKAS : DATA), kunci = e.request.url.split('?')[0], ada = await c.match(kunci);
  if (berkas && ada) return ada;
  try {
    const r = await fetch(e.request);
    if (r.ok) e.waitUntil(c.put(kunci, r.clone()).then(() => rapikan(berkas ? BERKAS : DATA, berkas ? MAKS_BERKAS : MAKS_DATA)).catch(() => {}));
    return r;
  } catch (x) { if (ada) return ada; throw x; }
}

/* pustaka pembaca PDF: nama foldernya memuat versinya, jadi salinannya tetap dipakai saat situs berganti versi */
async function pustaka(e) {
  const c = await caches.open('taneyan-pustaka'), ada = await c.match(e.request); if (ada) return ada;
  const r = await fetch(e.request); if (r.ok) e.waitUntil(c.put(e.request, r.clone())); return r;
}

self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url);
  if (q.method === 'POST' && q.url.startsWith(API)) { e.respondWith(api(e)); return; }
  if (q.method !== 'GET' || q.headers.has('range')) return;
  if (q.mode === 'navigate' && u.origin === location.origin) { e.respondWith(halaman(e)); return; }
  const sendiri = u.origin === location.origin && u.pathname.startsWith(new URL(self.registration.scope).pathname);
  if (sendiri && /\/k\/\w+\/(isi-\d+|karya)\.json$/.test(u.pathname)) { e.respondWith(isiKarya(e, /isi-\d+/.test(u.pathname))); return; }
  if (sendiri && u.pathname.includes('/aset/pustaka/')) { e.respondWith(pustaka(e)); return; }
  if ((sendiri && /\.(css|js|svg|png|jpe?g|webp|woff2?)$/.test(u.pathname) && !u.pathname.endsWith('/sw.js')) || u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com') e.respondWith(statis(e));
});
