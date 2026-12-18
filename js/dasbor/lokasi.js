/* Lokasi pengunjung: perkiraan kota dari jaringan internet, dijumlahkan per bulan. Tidak ada data perorangan. */
Kerangka.dasbor(async function () {
  'use strict';
  const { $, esc, angka, opsi, param, alamat, tgl } = U, { kepala, tabel, donat, batangTegak, main } = Dsb;
  const d = await S.minta('lokasi', {});
  /* nama provinsi dari Cloudflare berbahasa Inggris */
  const PROV = { 'East Java': 'Jawa Timur', 'West Java': 'Jawa Barat', 'Central Java': 'Jawa Tengah', Jakarta: 'DKI Jakarta', Yogyakarta: 'DI Yogyakarta', Banten: 'Banten', Bali: 'Bali', 'West Nusa Tenggara': 'Nusa Tenggara Barat', 'East Nusa Tenggara': 'Nusa Tenggara Timur',
    'North Sumatra': 'Sumatera Utara', 'West Sumatra': 'Sumatera Barat', 'South Sumatra': 'Sumatera Selatan', 'Riau Islands': 'Kepulauan Riau', 'Bangka–Belitung Islands': 'Kepulauan Bangka Belitung', 'Bangka-Belitung Islands': 'Kepulauan Bangka Belitung',
    'West Kalimantan': 'Kalimantan Barat', 'Central Kalimantan': 'Kalimantan Tengah', 'South Kalimantan': 'Kalimantan Selatan', 'East Kalimantan': 'Kalimantan Timur', 'North Kalimantan': 'Kalimantan Utara', 'North Sulawesi': 'Sulawesi Utara', 'Central Sulawesi': 'Sulawesi Tengah', 'South Sulawesi': 'Sulawesi Selatan', 'Southeast Sulawesi': 'Sulawesi Tenggara', 'West Sulawesi': 'Sulawesi Barat', 'North Maluku': 'Maluku Utara', 'West Papua': 'Papua Barat' };
  const prov = (w) => PROV[w] || PROV[w.replace(/^(Special Region of|Special Capital Region of|Daerah Istimewa) /, '')] || w;
  let namaNegara = (k) => k; try { const n = new Intl.DisplayNames(['id'], { type: 'region' }); namaNegara = (k) => { try { return n.of(k); } catch (e) { return k; } }; } catch (e) { /* tampil kodenya */ }
  const namaBulan = (b) => new Date(b + '-01T00:00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const jumlah = (o) => Object.values(o).reduce((a, b) => a + b, 0), MADURA = /^(Sampang|Bangkalan|Pamekasan|Sumenep)\b/i;
  /* kunjungan sebelum lokasi dicatat: hanya jumlahnya yang diketahui */
  const lamaTanpaLokasi = Math.max(0, d.pengunjung - Object.values(d.bulan).reduce((a, b) => a + jumlah(b), 0));
  /* warna provinsi tetap walau bulan diganti: urut dari semua catatan */
  const urutProv = (() => { const m = {}; Object.values(d.bulan).forEach((b) => Object.entries(b).forEach(([k, n]) => { const [g, w] = k.split('|'); if (g === 'ID' && w) m[prov(w)] = (m[prov(w)] || 0) + n; })); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 4).map((x) => x[0]); })();
  const WARNA_PROV = ['#1F6FA8', '#D0951F', '#0AA06E', '#6A4CE2'], ABU = '#8A9BA3';
  /* kunjungan per tanggal: satu bulan penuh, atau 30 hari terakhir */
  function harian(bulan) {
    const l = [], n = (t) => { const b = t.toLocaleDateString('sv'); return (d.harian[b.slice(0, 7)] || {})[b.slice(8)] || 0; };
    if (bulan) { const [y, m] = bulan.split('-').map(Number); for (let i = 1; i <= new Date(y, m, 0).getDate(); i++) l.push([String(i), [n(new Date(y, m - 1, i))]]); }
    else for (let i = 29; i >= 0; i--) { const t = new Date(); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() - i); l.push([t.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }), [n(t)]]); }
    return l;
  }
  const daftarBulan = Object.keys(d.bulan).sort().reverse();
  let bulan = daftarBulan.includes(param.get('bulan')) ? param.get('bulan') : '';

  main.innerHTML = kepala('Lokasi pengunjung', 'Dari kota mana saja Taneyan dibuka.') + (daftarBulan.length
    ? `<form class="saring-dasbor"><label>Bulan<select name="bulan">${opsi(daftarBulan.map((b) => [b, namaBulan(b)]), bulan, 'Semua bulan')}</select></label></form><div id="isi"></div>`
    : `<section class="panel"><h2>Belum ada catatan lokasi</h2><p>Lokasi mulai dicatat saat halaman portal dibuka. Kunjungan sebelum fitur ini dipasang tidak punya data lokasi.</p></section>`);
  if (!daftarBulan.length) return;
  $('.saring-dasbor').onchange = (e) => { bulan = e.target.value; alamat({ bulan }); gambar(); };

  function gambar() {
    const kota = new Map(), provinsi = new Map(), negara = new Map(); let total = 0, tahu = 0, id = 0, jatim = 0, madura = 0;
    const tambah = (m, k, n) => m.set(k, (m.get(k) || 0) + n);
    (bulan ? [bulan] : daftarBulan).forEach((b) => Object.entries(d.bulan[b]).forEach(([k, n]) => {
      const [g, w, t] = k.split('|'); total += n; if (!g) return; tahu += n; tambah(negara, namaNegara(g), n);
      if (g === 'ID') { id += n; if (w === 'East Java') { jatim += n; if (MADURA.test(t)) madura += n; } tambah(provinsi, w ? prov(w) : 'Provinsi tidak diketahui', n); }
      tambah(kota, t ? `${t}|${g === 'ID' ? prov(w) : namaNegara(g)}` : `Kota tidak diketahui|${g === 'ID' && w ? prov(w) : namaNegara(g)}`, n);
    }));
    const urut = (m) => [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])), persen = (n) => tahu ? (n / tahu * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%' : '0%';
    const batang = (l, maks = 12) => { const t = Math.max(1, ...l.map((x) => x[1])); return `<ul class="batang-kec batang-lokasi">${l.slice(0, maks).map(([k, n]) => { const [a, b] = k.split('|'); return `<li tabindex="0" data-tip="${esc(a)}|${b ? esc(b) + '|' : ''}${angka(n)} kunjungan, ${persen(n)}"><span>${esc(a)}${b ? `<small>${esc(b)}</small>` : ''}</span><span class="bk-rel"><i style="width:${n / t * 100}%;background:#24505F"></i></span><b>${angka(n)}</b></li>`; }).join('')}</ul>`; };
    const lk = urut(kota), lp = urut(provinsi), ln = urut(negara), teratas = lk.find((x) => !x[0].startsWith('Kota tidak'));
    const kpi = (j, v, k) => `<div><dt>${j}</dt><dd>${v}</dd><dd class="kpi-ket">${k}</dd></div>`;
    const prv = urutProv.map((p, i) => ({ t: p, n: provinsi.get(p) || 0, w: WARNA_PROV[i] })).filter((x) => x.n), semua = bulan ? total : total + lamaTanpaLokasi;
    const catatan = [{ t: 'Lokasi tercatat', n: tahu, w: '#0AA06E' }, { t: 'Lokasi tidak terbaca', n: total - tahu, w: '#D0951F' }].concat(bulan ? [] : [{ t: 'Kunjungan lama', sub: 'Sebelum lokasi dicatat', n: lamaTanpaLokasi, w: ABU }]);
    $('#isi').innerHTML = `<dl class="kpi kpi-empat">${kpi('Semua kunjungan', angka(semua), bulan ? namaBulan(bulan) : d.pengunjungSejak ? `Sejak ${tgl(d.pengunjungSejak)}` : 'Termasuk kunjungan lama')}${kpi('Lokasi tercatat', angka(tahu), `Sejak ${tgl(d.sejak)}`)}${kpi('Kota teratas', teratas ? esc(teratas[0].split('|')[0]) : 'Belum ada', teratas ? `${angka(teratas[1])} kunjungan` : '')}${kpi('Dari Madura', persen(madura), `${angka(madura)} kunjungan`)}</dl>
      <div class="tiga-donat lokasi-atas">${donat('Asal kunjungan', [{ t: 'Madura', n: madura, w: '#B8352F' }, { t: 'Jawa Timur lainnya', n: jatim - madura, w: '#1F6FA8' }, { t: 'Provinsi lain', n: id - jatim, w: '#D0951F' }, { t: 'Luar negeri', n: tahu - id, w: '#6A4CE2' }], tahu, 'kunjungan', 'kunjungan')}${donat('Provinsi', prv.concat({ t: 'Lainnya', n: id - prv.reduce((a, x) => a + x.n, 0), w: ABU }), id, 'kunjungan', 'kunjungan')}${donat('Kunjungan lama dan baru', catatan, semua, 'kunjungan', 'kunjungan')}</div>
      <div class="dua-kolom rata"><section class="panel"><h2>Kota terbanyak</h2>${lk.length ? batang(lk, 10) : '<p class="bantu">Belum ada lokasi yang tercatat.</p>'}</section><div><section class="panel"><h2>Kunjungan per hari</h2><p class="bantu">${bulan ? namaBulan(bulan) : '30 hari terakhir'}, dihitung sejak ${tgl(d.sejak)}. Angka di atas batang adalah hari teramai.</p>${batangTegak(harian(bulan), ['#24505F'], 'Kunjungan per hari', true)}</section>${ln.length > 1 ? `<section class="panel"><h2>Negara</h2>${batang(ln, 6)}</section>` : ''}</div></div>
      ${lk.length > 10 ? `<details class="panel"><summary>Semua kota (${angka(lk.length)})</summary>${tabel(['Kota', 'Provinsi atau negara', ['Kunjungan', 'ang'], ['Bagian', 'ang']], lk.map(([k, n]) => { const [a, b] = k.split('|'); return `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td><td class="ang">${angka(n)}</td><td class="ang">${persen(n)}</td></tr>`; }).join(''))}</details>` : ''}
      <section class="panel"><h2>Cara membaca angka ini</h2><p class="bantu">Lokasi adalah perkiraan dari jaringan internet, bukan dari GPS. Pengunjung yang memakai paket data sering tercatat di kota pusat operatornya, misalnya Surabaya, walaupun orangnya berada di Sampang. Kecamatan tidak bisa diketahui dengan cara ini. Pencatatan dimulai ${tgl(d.sejak)}; kota asal kunjungan sebelum itu tidak pernah disimpan, jadi kunjungan lama hanya tampil sebagai jumlah. Alamat IP pengunjung tidak disimpan.</p></section>`;
  }
  gambar();
});
