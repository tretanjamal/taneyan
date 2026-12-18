/* Judul, keterangan, dan isi awal halaman karya, kreator, dan sekolah untuk mesin pencari dan pratinjau tautan.
   Ketiga halaman itu diisi JavaScript, jadi tanpa ini semuanya tampak berjudul sama bagi yang tidak menjalankan JavaScript.
   Saat situs diterbitkan, alat/halaman-bagikan.mjs menulis data/kepala/<halaman>-<id>.json. Saat halaman dibuka,
   functions/halaman/*.js menyisipkannya. Bila datanya tidak ada atau gagal dibaca, halaman diantar apa adanya. */
import { JENIS, esc, ringkas, namaRapi } from './halaman-karya.mjs';

const angka = (n) => Number(n || 0).toLocaleString('id-ID');
const daftar = (l) => `<ul>${l.map(([u, t]) => `<li><a href="${esc(u)}">${esc(t)}</a></li>`).join('')}</ul>`;
const remah = (SITUS, l) => ({ '@type': 'BreadcrumbList', itemListElement: l.map(([name, item], i) => Object.assign({ '@type': 'ListItem', position: i + 1, name }, item === undefined ? {} : { item: SITUS + item })) });
const tanggal = (x) => (Number(x) ? new Date(Number(x)).toISOString().slice(0, 10) : undefined);
const judulKarya = (k) => [k.judul, [k.mapel, k.kelas].filter(Boolean).join(' ')].filter(Boolean).join(', ');

/* karya: daftar karya terbit; sampul(k): alamat gambar; cariSekolah(nama, kecamatan): sekolah resmi atau null */
export function susunKepala(karya, SITUS, sampul, cariSekolah) {
  const h = {}, oleh = new Map(), dari = new Map();
  const tambah = (m, i, k) => { if (i) m.set(i, (m.get(i) || []).concat(k)); };
  karya.forEach((k) => { tambah(oleh, /^[\w-]{4,40}$/.test(k.kreator || '') && k.kreator, k); tambah(dari, cariSekolah(k.guru.sekolah, k.guru.kecamatan), k); });
  const baru = (l) => l.slice().sort((a, b) => b.tglTerbit - a.tglTerbit), kartu = (l) => l.map((k) => ['karya?id=' + k.id, judulKarya(k)]), akhir = (l) => Math.max(...l.map((k) => Number(k.tglTerbit) || 0));
  for (const k of karya) {
    const nama = namaRapi(k.guru.nama), alamat = `halaman/karya?id=${k.id}`;
    const ket = ringkas(`${JENIS[k.jenis] || 'Karya'} ${k.mapel} ${k.kelas} karya ${nama}, ${k.guru.sekolah}. ${k.deskripsi || ''}`, 160);
    h['karya-' + k.id] = { judul: judulKarya(k), ket, alamat, gambar: sampul(k), t: Number(k.tglTerbit) || 0, muat: `../k/${k.id}/karya.json?v=${k.tglTerbit}`,
      isi: `<h1>${esc(k.judul)}</h1><p>Karya ${oleh.has(k.kreator) ? `<a href="kreator?id=${esc(k.kreator)}">${esc(nama)}</a>` : esc(nama)}, ${esc(k.guru.sekolah)}, Kecamatan ${esc(k.guru.kecamatan)}</p><p>${esc(k.deskripsi)}</p>`,
      data: [{ '@type': 'LearningResource', name: k.judul, description: ringkas(k.deskripsi, 300), url: SITUS + alamat, image: sampul(k), inLanguage: 'id', isAccessibleForFree: true, learningResourceType: JENIS[k.jenis], about: k.topik || k.mapel, educationalLevel: k.kelas, datePublished: tanggal(k.tglTerbit),
        author: { '@type': 'Person', name: nama, affiliation: { '@type': 'School', name: k.guru.sekolah } }, publisher: { '@type': 'Organization', name: 'Taneyan', url: SITUS } },
      remah(SITUS, [['Beranda', ''], ['Karya', 'halaman/jelajah'], [k.judul]])] };
  }
  for (const [i, l] of oleh) {
    const b = baru(l), g = b[0].guru, nama = namaRapi(g.nama), mapel = [...new Set(b.map((k) => k.mapel))], alamat = `halaman/kreator?id=${i}`;
    h['kreator-' + i] = { judul: `${nama}, ${g.sekolah}`, ket: ringkas(`${angka(l.length)} karya pembelajaran ${nama}, guru ${g.sekolah}, Kecamatan ${g.kecamatan}, Kabupaten Sampang: ${mapel.join(', ')}.`, 160), alamat, gambar: sampul(b[0]), t: akhir(l),
      isi: `<h1>${esc(nama)}</h1><p>${esc(g.sekolah)}, Kecamatan ${esc(g.kecamatan)}</p>${daftar(kartu(b))}`,
      data: [{ '@type': 'ProfilePage', url: SITUS + alamat, mainEntity: { '@type': 'Person', name: nama, jobTitle: 'Guru', affiliation: { '@type': 'School', name: g.sekolah } } }] };
  }
  for (const [s, l] of dari) {
    const b = baru(l), guru = new Map(b.filter((k) => oleh.has(k.kreator)).map((k) => [k.kreator, namaRapi(k.guru.nama)])), alamat = `halaman/sekolah?npsn=${s.npsn}`;
    h['sekolah-' + s.npsn] = { judul: `${s.nama}, Kecamatan ${s.kecamatan}`, ket: ringkas(`${angka(l.length)} karya pembelajaran dari ${angka(guru.size)} guru ${s.nama}, Kecamatan ${s.kecamatan}, Kabupaten Sampang. NPSN ${s.npsn}.`, 160), alamat, gambar: sampul(b[0]), t: akhir(l),
      isi: `<h1>${esc(s.nama)}</h1><p>Kecamatan ${esc(s.kecamatan)}. NPSN ${esc(s.npsn)}</p>${daftar([...guru].map(([i, n]) => ['kreator?id=' + i, n]))}${daftar(kartu(b))}`,
      data: [{ '@type': 'School', name: s.nama, identifier: s.npsn, url: SITUS + alamat, address: { '@type': 'PostalAddress', addressLocality: s.kecamatan, addressRegion: 'Kabupaten Sampang, Jawa Timur', addressCountry: 'ID' } }] };
  }
  return h;
}

/* menyisipkan satu data kepala ke HTML halaman */
export function pasangKepala(html, x, SITUS) {
  const judul = `${x.judul} | Taneyan`, meta = (p, isi) => `<meta property="og:${p}" content="${esc(isi)}">\n`;
  const data = JSON.stringify({ '@context': 'https://schema.org', '@graph': x.data }).replace(/</g, '\\u003c');
  const kepala = `<link rel="canonical" href="${esc(SITUS + x.alamat)}">\n${meta('type', 'article')}${meta('site_name', 'Taneyan')}${meta('url', SITUS + x.alamat)}${meta('title', x.judul)}${meta('description', x.ket)}${meta('image', x.gambar)}<meta name="twitter:card" content="summary_large_image">\n${x.muat ? `<link rel="preload" as="fetch" crossorigin href="${esc(x.muat)}">\n` : ''}<script type="application/ld+json">${data}</script>\n</head>`;
  return html.replace(/<(?:meta property="og:|meta name="twitter:|link rel="canonical")[^>]*>\n?/g, '')
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(judul)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + esc(x.ket))
    .replace('</head>', () => kepala)
    .replace(/(id="wadah"[^>]*>)[\s\S]*?(<\/div>)/, (_, a, b) => `${a}<div class="awal">${x.isi}</div>${b}`);
}

/* pembuat Function untuk satu halaman; param: nama parameter alamat yang berisi id */
export const antar = (halaman, param) => async ({ request, next, env }) => {
  const r = await next();
  try {
    const u = new URL(request.url), id = u.searchParams.get(param) || '';
    if (r.status !== 200 || !/^[\w-]{4,40}$/.test(id)) return r;
    const d = await env.ASSETS.fetch(new URL(`/data/kepala/${halaman}-${id}.json`, u)); if (!d.ok) return r;
    const x = await d.json(), h = new Headers(r.headers); ['etag', 'last-modified', 'content-length'].forEach((n) => h.delete(n));
    if (u.hostname.endsWith('.pages.dev')) h.set('X-Robots-Tag', 'noindex');
    return new Response(pasangKepala(await r.clone().text(), x, 'https://taneyan.com/'), { status: 200, headers: h });
  } catch (e) { return r; }
};
