/* Isi halaman bagikan satu karya (k/<ID>/). Dipakai dua kali: alat/halaman-bagikan.mjs saat situs diterbitkan,
   dan functions/k/[[jalur]].js untuk karya yang terbit setelahnya. */
export const JENIS = { gim: 'Media Pembelajaran Interaktif', video: 'Video pembelajaran', rpm: 'Perencanaan pembelajaran mendalam' };
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const ringkas = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };

/* sama dengan U.namaRapi di js/inti/util.js, dicocokkan oleh alat/uji.mjs */
const GELAR = { PD: 'Pd', SI: 'Si', AG: 'Ag', GR: 'Gr', SOS: 'Sos', KOM: 'Kom', HUM: 'Hum', KES: 'Kes', PSI: 'Psi', SD: 'SD', PAUD: 'PAUD', AUD: 'AUD' };
export function namaRapi(s) {
  const [n, ...g] = String(s || '').trim().replace(/\s+/g, ' ').replace(/[\s.]+S,\s*Pd/i, ', S.Pd').split(',').map((x) => x.trim()), besar = n === n.toUpperCase(), kecil = n === n.toLowerCase();
  const nama = besar || kecil ? n.toLowerCase().replace(/(^|[\s.\-(])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) : n;
  return [nama, ...g.filter(Boolean).map((x) => x.replace(/\.\s+/g, '.').replace(/\.$/, '').split('.').map((y) => GELAR[y.toUpperCase()] || y).join('.'))].filter(Boolean).join(', ');
}

export function halamanKarya(k, SITUS, gambar) {
  const og = gambar ? `${SITUS}k/${k.id}/${gambar}` : `${SITUS}aset/gambar/halaman/bagikan.jpg`, tujuan = `${SITUS}halaman/karya?id=${k.id}`;
  const ket = ringkas(`${JENIS[k.jenis] || 'Karya'}, ${k.mapel} ${k.kelas}. Karya ${namaRapi(k.guru.nama)}, ${k.guru.sekolah}. ${k.deskripsi || ''}`, 190);
  return `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(k.judul)} | Taneyan</title>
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
<link rel="icon" href="${SITUS}aset/logo/favicon.svg" type="image/svg+xml">
<script>location.replace(${JSON.stringify(tujuan)});</script>
<style>body{font-family:system-ui,sans-serif;margin:0;display:grid;place-items:center;min-height:100vh;background:#F3F6F6;color:#0D2E3A;text-align:center;padding:24px}a{color:#0D2E3A;font-weight:700}</style>
</head><body><main><p>Membuka karya <b>${esc(k.judul)}</b>…</p><p><a href="${esc(tujuan)}">Buka karya</a></p></main></body></html>
`;
}
