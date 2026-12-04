/* Membuat halaman bagikan untuk setiap karya terbit: k/<ID>/index.html dan gambar sampulnya.
   Halaman ini berisi judul, nama guru, dan sampul karya untuk pratinjau tautan di WhatsApp,
   lalu langsung membuka halaman karya. Dijalankan saat situs diterbitkan (alur terbit repo yukmain):
   node alat/halaman-bagikan.mjs <folder situs taneyan> [alamat situs] */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KELUAR = path.resolve(process.argv[2] || AKAR);
const SITUS = (process.argv[3] || 'https://yukmain.id/taneyan/').replace(/\/?$/, '/');
const API = /API_URL:\s*'([^']*)'/.exec(fs.readFileSync(path.join(AKAR, 'js/konfigurasi.js'), 'utf8'))[1];
const w = {}; new Function('window', fs.readFileSync(path.join(AKAR, 'js/data/master.js'), 'utf8'))(w);
const D = w.D;

if (!API) { console.log('API_URL kosong, halaman bagikan dilewati.'); process.exit(0); }

async function panggil(aksi, isi) {
  for (let coba = 1; ; coba++) {
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ aksi }, isi)), redirect: 'follow' });
      const j = await r.json();
      if (!j.ok) throw new Error(j.pesan || j.galat);
      return j.data;
    } catch (e) { if (coba >= 3) throw e; await new Promise((s) => setTimeout(s, 2000 * coba)); }
  }
}

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ringkas = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };

const karya = ((await panggil('daftar', {})).karya || []).filter((k) => k.status === 'terbit' && !k.contoh && /^[0-9A-Z]{4,12}$/.test(k.id));
const folder = path.join(KELUAR, 'k');
fs.rmSync(folder, { recursive: true, force: true });
fs.mkdirSync(folder, { recursive: true });

/* sampul diambil berkelompok, disimpan apa adanya (WebP) */
const punyaSampul = karya.filter((k) => k.sampul);
for (let i = 0; i < punyaSampul.length; i += 20) {
  const kelompok = punyaSampul.slice(i, i + 20), d = await panggil('sampul', { ids: kelompok.map((k) => k.id) });
  for (const k of kelompok) {
    const m = /^data:image\/(webp|jpeg|png);base64,(.+)$/.exec(d[k.id] || '');
    if (!m) continue;
    fs.mkdirSync(path.join(folder, k.id), { recursive: true });
    fs.writeFileSync(path.join(folder, k.id, 'sampul.' + (m[1] === 'jpeg' ? 'jpg' : m[1])), Buffer.from(m[2], 'base64'));
  }
}

/* WhatsApp paling andal dengan JPEG: ubah bila Python + Pillow tersedia, bila tidak tetap WebP */
const ubah = spawnSync(process.platform === "win32" ? "python" : "python3", ['-c', `
import sys, glob, os
from PIL import Image
for f in glob.glob(os.path.join(sys.argv[1], '*', 'sampul.webp')) + glob.glob(os.path.join(sys.argv[1], '*', 'sampul.png')):
    im = Image.open(f).convert('RGB'); im.save(f.rsplit('.', 1)[0] + '.jpg', quality=85); os.remove(f)
`, folder], { encoding: 'utf8' });
if (ubah.status !== 0) console.log('Sampul tetap WebP (Pillow tidak tersedia).');

let n = 0;
for (const k of karya) {
  const dir = path.join(folder, k.id); fs.mkdirSync(dir, { recursive: true });
  const gambar = ['jpg', 'webp', 'png'].find((x) => fs.existsSync(path.join(dir, 'sampul.' + x)));
  const og = gambar ? `${SITUS}k/${k.id}/sampul.${gambar}` : `${SITUS}aset/gambar/halaman/bagikan.jpg`;
  const jenis = (D.JENIS[k.jenis] || {}).nama || 'Karya';
  const judul = `${k.judul} | Taneyan`;
  const ket = ringkas(`${jenis}, ${k.mapel} ${k.kelas}. Karya ${k.guru.nama}, ${k.guru.sekolah}. ${k.deskripsi || ''}`, 190);
  const tujuan = `${SITUS}halaman/karya.html?id=${k.id}`;
  fs.writeFileSync(path.join(dir, 'index.html'), `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(judul)}</title>
<meta name="description" content="${esc(ket)}">
<link rel="canonical" href="${esc(tujuan)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Taneyan">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="${esc(k.judul)}">
<meta property="og:description" content="${esc(ket)}">
<meta property="og:url" content="${SITUS}k/${k.id}/">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:alt" content="Sampul ${esc(k.judul)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../../aset/logo/favicon.svg" type="image/svg+xml">
<script>location.replace(${JSON.stringify(tujuan)});</script>
<style>body{font-family:system-ui,sans-serif;margin:0;display:grid;place-items:center;min-height:100vh;background:#F3F6F6;color:#0D2E3A;text-align:center;padding:24px}a{color:#0D2E3A;font-weight:700}</style>
</head><body><main><p>Membuka karya <b>${esc(k.judul)}</b>…</p><p><a href="${esc(tujuan)}">Buka karya</a></p></main></body></html>
`);
  n++;
}
console.log(`Halaman bagikan: ${n} karya, ${punyaSampul.length} sampul.`);
