/* Menyalin data master ke backend, menyiapkan backend untuk mode contoh, dan menaikkan versi.
   Jalankan setiap kali mengubah js/data/master.js, backend/Kode.gs, CSS, atau JS: node alat/bangun.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), f = (p) => path.join(AKAR, p);
const baca = (p) => fs.readFileSync(f(p), 'utf8'), tulis = (p, t) => fs.writeFileSync(f(p), t);

/* data master untuk pemeriksaan di server */
const w = {};
new Function('window', baca('js/data/master.js'))(w);
const D = w.D, master = { status: Object.keys(D.STATUS), jenis: Object.keys(D.JENIS), jenjang: Object.fromEntries(Object.entries(D.JENJANG).map(([k, v]) => [k, { kelas: v.kelas, mapel: v.mapel }])), kecamatan: D.KECAMATAN, dpl: D.DPL, alat: D.ALAT, lisensi: Object.keys(D.LISENSI), maksJudul: D.MAKS_JUDUL };
const gs = baca('backend/Kode.gs').replace(/(\/\* MASTER:awal[^\n]*\n)[\s\S]*?(\/\* MASTER:akhir \*\/)/, (_, a, b) => a + 'var MASTER = ' + JSON.stringify(master) + ';\n' + b);
tulis('backend/Kode.gs', gs);

/* mode contoh menjalankan Kode.gs yang sama; dibungkus teks supaya bisa dibuka langsung dari berkas */
tulis('js/contoh/kode.js', '/* Dibuat oleh alat/bangun.mjs dari backend/Kode.gs. Jangan diubah di sini. */\nwindow.KODE_GS = ' + JSON.stringify(gs + '\n' + baca('backend/Surel.gs')).replace(/</g, '\\u003c') + ';\n');

/* alamat server untuk functions/k, yang tidak bisa membaca js/konfigurasi.js */
tulis('alat/alamat-api.mjs', `/* Dibuat oleh alat/bangun.mjs dari js/konfigurasi.js. Jangan diubah di sini. */\nexport const API_URL = '${/API_URL:\s*'([^']*)'/.exec(baca('js/konfigurasi.js'))[1]}';\n`);

/* angka versi supaya peramban dan service worker memakai berkas terbaru */
const k = baca('js/konfigurasi.js'), v = Number(/VERSI: '(\d+)'/.exec(k)[1]) + 1;
tulis('js/konfigurasi.js', k.replace(/VERSI: '\d+'/, `VERSI: '${v}'`));
const html = ['index.html', ...fs.readdirSync(f('halaman')).map((x) => 'halaman/' + x), ...fs.readdirSync(f('dasbor')).map((x) => 'dasbor/' + x), 'aset/prompt/prompt-gambar.html'].filter((x) => x.endsWith('.html'));
for (const h of html) tulis(h, baca(h).replace(/((?:src|href)="[^"]*?\/?(?:css|js)\/[^"?]+\.(?:css|js))(?:\?v=\d+)?"/g, `$1?v=${v}"`));
console.log(`Versi ${v}, ${html.length} halaman, master ${Object.keys(master).length} bagian.`);
