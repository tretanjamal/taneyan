/* Menyambungkan situs ke Spreadsheet, lalu menerbitkannya.
   Pakai: node alat/sambung.mjs https://script.google.com/macros/s/XXXX/exec
   Tambahkan --tanpa-terbit untuk hanya memeriksa dan menyimpan alamat. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), url = (process.argv[2] || '').trim();
const berhenti = (p) => { console.error('\nBelum berhasil: ' + p); process.exit(1); };
if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) berhenti('alamat harus berbentuk https://script.google.com/macros/s/.../exec (bukan /dev, bukan alamat editor).');

async function kirim(isi) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(isi) }), t = await r.text();
  try { return JSON.parse(t); } catch (x) { berhenti('server tidak menjawab JSON. Di Terapkan > Kelola deployment, pastikan "Jalankan sebagai: Saya" dan "Yang memiliki akses: Siapa saja".'); }
}

const info = await kirim({ aksi: 'daftar' });
if (!info.ok) berhenti(info.pesan + ' Jalankan fungsi pasang di editor Apps Script, lalu coba lagi.');
if (!info.data.pengaturan || !Array.isArray(info.data.karya)) berhenti('alamat ini menjawab, tetapi bukan backend Taneyan. Periksa lagi alamatnya.');
console.log('Spreadsheet terbaca: ' + info.data.karya.length + ' karya terbit.');

/* Semua aksi dashboard yang tertulis di Kode.gs harus menolak permintaan tanpa login. */
const kode = fs.readFileSync(path.join(AKAR, 'backend/Kode.gs'), 'utf8');
const aksi = [...kode.match(/var DASBOR_ = \{([\s\S]*?)\};/)[1].matchAll(/(\w+): \[/g)].map((x) => x[1]);
for (const a of aksi) {
  const r = await kirim({ aksi: a });
  if (r.ok || r.galat !== 'sesi') berhenti('aksi "' + a + '" tidak tertutup sebagaimana mestinya. Tempel ulang Kode.gs lalu buat versi deployment baru.');
}
const asing = await kirim({ aksi: 'lacak', kode: 'ZZZZZZZZ' });
if (asing.ok || asing.galat !== 'tidak_ada') berhenti('pemeriksaan kode lacak tidak berjalan. Tempel ulang Kode.gs.');
console.log(aksi.length + ' aksi dashboard tertutup tanpa login: lulus.');

const config = path.join(AKAR, 'js/konfigurasi.js');
fs.writeFileSync(config, fs.readFileSync(config, 'utf8').replace(/API_URL: '[^']*'/, "API_URL: '" + url + "'"));
execFileSync('node', [path.join(AKAR, 'alat/bangun.mjs')], { stdio: 'inherit' });
console.log('Alamat disimpan di js/konfigurasi.js.');
if (process.argv.includes('--tanpa-terbit')) process.exit(0);

const jalan = (p, ...a) => execFileSync(p, a, { cwd: AKAR, stdio: 'inherit' });
jalan('git', 'add', 'js', 'backend', 'aset/prompt', '*.html');
jalan('git', 'commit', '-m', 'Sambungkan Taneyan ke Spreadsheet');
jalan('git', 'push');
jalan('gh', 'workflow', 'run', 'terbitkan.yml', '--repo', 'tretanjamal/yukmain');
console.log('\nSelesai. Taneyan aktif di https://yukmain.id/taneyan/ dalam 1 sampai 2 menit.');
