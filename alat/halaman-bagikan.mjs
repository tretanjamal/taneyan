/* Membuat halaman bagikan untuk setiap karya terbit: k/<ID>/index.html dan gambar sampulnya.
   Halaman ini berisi judul, nama guru, dan sampul karya untuk pratinjau tautan di WhatsApp,
   lalu langsung membuka halaman karya.
   Dibuat juga salinan statis supaya pengunjung tidak menunggu Apps Script: data/daftar.json, k/<ID>/karya.json,
   dan semua gambar (sampul, foto guru, galeri, banner) dengan nama yang berganti setiap versi. Dijalankan saat situs diterbitkan (alat/terbit.mjs di Cloudflare Pages):
   node alat/halaman-bagikan.mjs <folder situs taneyan> [alamat situs] */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tanda } from './perlu-terbit.mjs';
import { halamanKarya } from './halaman-karya.mjs';

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KELUAR = path.resolve(process.argv[2] || AKAR);
const SITUS = (process.argv[3] || 'https://taneyan.com/').replace(/\/?$/, '/');
const API = /API_URL:\s*'([^']*)'/.exec(fs.readFileSync(path.join(AKAR, 'js/konfigurasi.js'), 'utf8'))[1];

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


/* cache daftar di server berumur 5 menit, jadi waktu salinan dihitung mundur */
const waktu = Date.now() - 3e5, daftar = await panggil('daftar', {});
const karya = (daftar.karya || []).filter((k) => k.status === 'terbit' && !k.contoh && /^[0-9A-Z]{4,12}$/.test(k.id));
const folder = path.join(KELUAR, 'k');
fs.rmSync(folder, { recursive: true, force: true });
fs.mkdirSync(path.join(folder, 'g'), { recursive: true });

async function perKelompok(l, ukuran, kerja) {
  const kel = []; for (let i = 0; i < l.length; i += ukuran) kel.push(l.slice(i, i + ukuran));
  await Promise.all([0, 1, 2].map(async () => { while (kel.length) await kerja(kel.shift()); }));
}

/* semua gambar publik: [id di tab Sampul, versi, karya pemilik sampul] */
const perlu = new Map(), versi = (v) => /^[\w-]{1,40}$/.test(v || '');
for (const k of karya) {
  if (versi(k.sampul)) perlu.set(k.id, [k.sampul, k.id]);
  if (versi(k.foto)) perlu.set(k.fotoId || k.id + '#foto', [k.foto]);
}
for (const x of daftar.galeri || []) if (versi(x.gambar)) perlu.set('G:' + x.id, [x.gambar]);
for (const x of daftar.testimoni || []) if (versi(x.foto)) perlu.set('T:' + x.id, [x.foto]);
const banner = (daftar.pengaturan || {}).banner; if (banner && versi(banner.gambar)) perlu.set('#banner', [banner.gambar]);
const gambar = {};
let punyaSampul = 0;
await perKelompok([...perlu], 20, async (kel) => {
  const d = await panggil('sampul', { ids: kel.map((x) => x[0]) });
  for (const [id, [v, milik]] of kel) {
    const m = /^data:image\/(webp|jpeg|png);base64,(.+)$/.exec(d[id] || ''); if (!m) continue;
    const isi = Buffer.from(m[2], 'base64'), akhir = m[1] === 'jpeg' ? 'jpg' : m[1], jalur = `k/g/${id.replace(/\W/g, '')}-${v}.${akhir}`;
    fs.writeFileSync(path.join(KELUAR, jalur), isi); gambar[id + '|' + v] = jalur;
    if (milik) { punyaSampul++; fs.mkdirSync(path.join(folder, milik), { recursive: true }); fs.writeFileSync(path.join(folder, milik, 'sampul.' + akhir), isi); }
  }
});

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
  fs.writeFileSync(path.join(dir, 'index.html'), halamanKarya(k, SITUS, gambar && 'sampul.' + gambar));
  n++;
}
/* berkas unggahan (kebanyakan gim HTML kecil) ikut disalin supaya karya langsung terbuka. Disimpan sebagai JSON, bukan halaman HTML,
   jadi tidak pernah berjalan di luar bingkai terkunci. Yang sudah ada di situs lama dipakai ulang; sisanya diambil dari server
   paling lama BATAS_BERKAS, yang belum sempat akan dibuka lewat server seperti biasa. */
const MAKS_STATIS = 16 * 1048576, BATAS_BERKAS = Date.now() + 150000;
const punyaBerkas = new Set();
async function salinBerkas(k) {
  const nama = `isi-${Number(k.tglTerbit) || 0}.json`; let teks = '';
  try { const r = await fetch(`${SITUS}k/${k.id}/${nama}`); if (r.ok) { teks = await r.text(); JSON.parse(teks); } } catch (e) { teks = ''; }
  if (!teks) {
    if (Date.now() > BATAS_BERKAS) return;
    const b = await panggil('berkas', { id: k.id }), isi = Buffer.from(b.data, 'base64'), html = isi.toString('utf8');
    /* teks HTML disimpan apa adanya karena jauh lebih kecil setelah dimampatkan */
    teks = JSON.stringify(/^text\/html/.test(b.tipe) && Buffer.from(html, 'utf8').equals(isi) ? { tipe: b.tipe, teks: html } : { tipe: b.tipe, data: b.data });
  }
  fs.writeFileSync(path.join(folder, k.id, nama), teks); punyaBerkas.add(k.id);
}

/* isi karya; dilewati bila backend belum mengenal aksi ini */
let isi = 0;
try {
  await perKelompok(karya, 30, async (kel) => {
    const d = await panggil('karyaBanyak', { ids: kel.map((k) => k.id) });
    const bk = kel.filter((k) => d[k.id] && d[k.id].isi.sumber === 'berkas' && (d[k.id].isi.berkas || {}).ukuran <= MAKS_STATIS);
    await Promise.all([0, 1].map(async () => { while (bk.length) { const k = bk.shift(); await salinBerkas(k).catch((e) => console.log(`Berkas ${k.id} dilewati: ${e.message}`)); } }));
    for (const k of kel) if (d[k.id]) { if (punyaBerkas.has(k.id)) d[k.id].statisBerkas = true; fs.writeFileSync(path.join(folder, k.id, 'karya.json'), JSON.stringify(Object.assign({}, k, d[k.id]))); isi++; }
  });
} catch (e) { console.log('Isi karya statis dilewati: ' + e.message); }
fs.mkdirSync(path.join(KELUAR, 'data'), { recursive: true });
fs.writeFileSync(path.join(KELUAR, 'data', 'daftar.json'), JSON.stringify({ t: waktu, tanda: tanda(daftar), d: daftar, gambar, halaman: karya.map((k) => k.id), isi: isi === karya.length }));
console.log(`Halaman bagikan: ${n} karya, ${punyaSampul} sampul, ${Object.keys(gambar).length} gambar, ${isi} isi karya, ${punyaBerkas.size} berkas.`);
