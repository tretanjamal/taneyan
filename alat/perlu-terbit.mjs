/* Memeriksa apakah data Taneyan berubah sejak situs terakhir diterbitkan.
   Dijalankan berkala oleh .github/workflows/cek-data.yml: node alat/perlu-terbit.mjs   mencetak "ya" atau "tidak". */
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

/* angka kunjungan tidak ikut dihitung, karena selalu berubah dan selalu dibaca langsung */
export function tanda(d) {
  const x = { p: d.pengaturan, t: d.tantangan, g: d.galeri || [], ...(d.testimoni && d.testimoni.length ? { m: d.testimoni } : {}), k: (d.karya || []).map(({ dilihat, dipakai, ...k }) => k) };
  return createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 20);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const api = /API_URL:\s*'([^']*)'/.exec(fs.readFileSync(new URL('../js/konfigurasi.js', import.meta.url), 'utf8'))[1];
  const r = await (await fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: '{"aksi":"daftar"}' })).json();
  if (!r.ok) throw new Error(r.pesan || r.galat);
  const s = await fetch('https://taneyan.com/data/daftar.json?t=' + Date.now()).then((x) => (x.ok ? x.json() : {})).catch(() => ({}));
  console.log(s.tanda === tanda(r.data) ? 'tidak' : 'ya');
}
