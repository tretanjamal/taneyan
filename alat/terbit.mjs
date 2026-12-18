/* Menyusun situs untuk Cloudflare Pages (taneyan.com) di folder _situs.
   Pengaturan di Cloudflare Pages:  Build command  node alat/terbit.mjs     Output directory  _situs
   Bila data dari Apps Script gagal diambil, penyusunan ikut gagal dengan sengaja: Cloudflare tetap memakai situs
   terbitan sebelumnya, jadi pengunjung tidak pernah mendapat situs tanpa salinan data. */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), KELUAR = path.join(AKAR, '_situs');
const SITUS = process.env.ALAMAT_SITUS || 'https://taneyan.com/';
/* hanya yang dipakai pengunjung; alat, backend, dan dokumen tidak ikut terbit */
const ISI = ['index.html', '404.html', 'favicon.ico', 'manifest.webmanifest', 'robots.txt', 'sitemap.xml', 'sw.js', 'aset', 'css', 'dasbor', 'halaman', 'js'];

fs.rmSync(KELUAR, { recursive: true, force: true });
fs.mkdirSync(KELUAR);
for (const x of ISI) fs.cpSync(path.join(AKAR, x), path.join(KELUAR, x), { recursive: true });

/* Gambar di k/g bernama menurut versinya, jadi aman disimpan lama. CSS dan JS hanya sebentar lalu diperiksa ulang di belakang layar:
   saat situs berganti versi, server Cloudflare sempat mengantar berkas lama untuk ?v= yang baru, dan itu tidak boleh tersimpan lama. */
fs.writeFileSync(path.join(KELUAR, '_headers'), `/css/*
  Cache-Control: public, max-age=300, stale-while-revalidate=604800
/js/*
  Cache-Control: public, max-age=300, stale-while-revalidate=604800
/k/g/*
  Cache-Control: public, max-age=31536000, immutable
/aset/*
  Cache-Control: public, max-age=86400
# alamat bawaan Cloudflare berisi situs yang sama, jadi tidak diindeks
https://taneyan.pages.dev/*
  X-Robots-Tag: noindex
https://:versi.taneyan.pages.dev/*
  X-Robots-Tag: noindex
`);
/* tautan lama yang disalin dengan /taneyan/ di depannya */
fs.writeFileSync(path.join(KELUAR, '_redirects'), '/taneyan /  301\n/taneyan/* /:splat 301\n');

/* functions/ hanya dijalankan untuk halaman bagikan dan tiga halaman yang judulnya disisipkan di server; gambar yang namanya berversi langsung diantar */
fs.writeFileSync(path.join(KELUAR, '_routes.json'), JSON.stringify({ version: 1, include: ['/k/*', '/lokasi', '/halaman/karya', '/halaman/kreator', '/halaman/sekolah'], exclude: ['/k/g/*'] }));

/* sampul JPEG untuk WhatsApp butuh Pillow; tanpa itu sampul tetap WebP */
const py = process.platform === 'win32' ? 'python' : 'python3';
if (spawnSync(py, ['-c', 'import PIL']).status !== 0) spawnSync(py, ['-m', 'pip', 'install', '--quiet', 'pillow'], { stdio: 'inherit' });

const r = spawnSync(process.execPath, [path.join(AKAR, 'alat/halaman-bagikan.mjs'), KELUAR, SITUS], { stdio: 'inherit' });
if (r.status !== 0 || !fs.existsSync(path.join(KELUAR, 'data/daftar.json'))) { console.error('Salinan data gagal dibuat, situs lama dipertahankan.'); process.exit(1); }

/* peta situs: halaman tetap dari sitemap.xml, ditambah setiap karya, kreator, dan sekolah yang berkarya */
const peta = path.join(KELUAR, 'sitemap.xml'), kepala = path.join(KELUAR, 'data/kepala');
const hari = (x) => (Number(x) ? `<lastmod>${new Date(Number(x)).toISOString().slice(0, 10)}</lastmod>` : '');
const isiPeta = fs.existsSync(kepala) ? fs.readdirSync(kepala).sort().map((x) => JSON.parse(fs.readFileSync(path.join(kepala, x), 'utf8'))) : [];
fs.writeFileSync(peta, fs.readFileSync(peta, 'utf8').replace('</urlset>', isiPeta.map((x) => `  <url><loc>${SITUS}${x.alamat}</loc>${hari(x.t)}</url>\n`).join('') + '</urlset>'));

console.log('Situs siap di _situs untuk ' + SITUS);
