/* Mengambil daftar satuan pendidikan Kabupaten Sampang dari Data Referensi Kemendikdasmen
   (referensi.data.kemendikdasmen.go.id) dan menulis js/data/sekolah.js.
   Jalankan bila ada sekolah baru, lalu node alat/bangun.mjs:  node alat/ambil-sekolah.mjs
   Untuk memakai hasil unduhan sebelumnya:                     node alat/ambil-sekolah.mjs --dari sekolah.json */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const H = 'https://referensi.data.kemendikdasmen.go.id/satpen/', KAB = '052700';
const teks = (s) => s.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
async function ambil(u) {
  for (let i = 0; i < 4; i++) {
    try { const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' } }); if (r.ok) return await r.text(); } catch (e) { /* coba lagi */ }
    await new Promise((o) => setTimeout(o, 2000));
  }
  throw new Error('Gagal mengambil ' + u);
}

async function unduh() {
  const kab = await ambil(`${H}dikdas/${KAB}/2`);
  const kec = [...kab.matchAll(/href="\/satpen\/dikdas\/(0527\d\d)\/3[^"]*">([^<]*)</g)].map((m) => [m[1], teks(m[2]).replace(/^Kec\.\s*/, '')]);
  if (kec.length !== 14) throw new Error('Jumlah kecamatan tidak 14: ' + kec.length);
  const hasil = [];
  for (const [kode, nama] of kec) for (const [jalur, jl] of [['dikdas', 'jf'], ['dikmen', 'jf'], ['paud', 'jf'], ['paud', 'jnf'], ['dikmas', 'jn']]) {
    const h = await ambil(`${H}${jalur}/${kode}/3?jalur=${jl}&status=all`);
    const tb = (h.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/) || [])[1] || '';
    const rows = [...tb.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => teks(c[1])));
    rows.forEach((c) => { if (c.length >= 7 && (jalur !== 'dikmas' || ['PKBM', 'SKB'].includes(c[3])) && !hasil.some((x) => x.npsn === c[1])) hasil.push({ npsn: c[1], nama: c[2], bentuk: c[3], status: c[4], kecamatan: nama }); });
    console.log(nama, jalur, jl, rows.length);
  }
  return hasil;
}

const dari = process.argv.indexOf('--dari');
const data = dari > 0 ? JSON.parse(fs.readFileSync(process.argv[dari + 1], 'utf8')) : await unduh();
const w = {};
new Function('window', fs.readFileSync(path.join(AKAR, 'js/data/master.js'), 'utf8'))(w);
const KEC = w.D.KECAMATAN, kunciKec = (k) => k.toLowerCase().replace(/[^a-z]/g, '');
const daftar = data.map((s) => {
  const i = KEC.findIndex((k) => kunciKec(k) === kunciKec(s.kecamatan));
  if (i < 0) throw new Error('Kecamatan tidak dikenal: ' + s.kecamatan);
  return [s.nama, s.bentuk, s.status === 'NEGERI' ? 1 : 0, i, s.npsn];
}).sort((a, b) => a[3] - b[3] || a[0].localeCompare(b[0], 'id', { numeric: true }));
const tgl = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); // WIB
fs.writeFileSync(path.join(AKAR, 'js/data/sekolah.js'), `/* Daftar satuan pendidikan Kabupaten Sampang dari Data Referensi Kemendikdasmen (referensi.data.kemendikdasmen.go.id), diambil ${tgl}.
   Dibuat oleh alat/ambil-sekolah.mjs, jangan diubah di sini. Baris: [nama, bentuk, negeri 1/0, indeks D.KECAMATAN, NPSN]. */
window.SEKOLAH = { diambil: '${tgl}', daftar: ${JSON.stringify(daftar)} };
`);
console.log(`${daftar.length} sekolah ditulis ke js/data/sekolah.js`);
