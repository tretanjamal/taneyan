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
  const jumlah = (o) => Object.values(o).reduce((a, b) => a + b, 0), /* gerbang operator: pengunjung dari Sampang pun sering terbaca di sini */
    GERBANG = /^(Surabaya|(\w+ )?Jakarta)$/i;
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
    const kota = new Map(), provinsi = new Map(), negara = new Map(), kec = new Map(); let total = 0, id = 0, sampang = 0, jatim = 0, kabur = 0, asing = 0;
    const tambah = (m, k, n) => m.set(k, (m.get(k) || 0) + n);
    (bulan ? [bulan] : daftarBulan).forEach((b) => Object.entries(d.bulan[b]).forEach(([k, n]) => {
      const [g, w, t, akun] = k.split('|'); total += n; if (!g) { kabur += n; return; } tambah(negara, namaNegara(g), n);
      if (g !== 'ID') asing += n; else { id += n; tambah(provinsi, w ? prov(w) : 'Provinsi tidak diketahui', n); }
      if (g === 'ID' && t === 'Sampang') { sampang += n; tambah(kota, 'Kab. Sampang|Jawa Timur', n); if (akun && akun.length > 1) tambah(kec, akun.slice(1), n); return; }
      if (g === 'ID' && (!t || GERBANG.test(t))) { kabur += n; tambah(kota, `Kota tidak pasti|${t ? `Lewat jaringan ${t}` : prov(w) || 'Indonesia'}`, n); return; }
      if (g === 'ID' && w === 'East Java') jatim += n;
      tambah(kota, `${t || 'Kota tidak diketahui'}|${g === 'ID' ? prov(w) : namaNegara(g)}`, n);
    }));
    const urut = (m) => [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])), persen = (n) => total ? (n / total * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%' : '0%';
    const batang = (l, maks = 12) => { const t = Math.max(1, ...l.map((x) => x[1])); return `<ul class="batang-kec batang-lokasi">${l.slice(0, maks).map(([k, n]) => { const [a, b] = k.split('|'); return `<li tabindex="0" data-tip="${esc(a)}|${b ? esc(b) + '|' : ''}${angka(n)} kunjungan, ${persen(n)}"><span>${esc(a)}${b ? `<small>${esc(b)}</small>` : ''}</span><span class="bk-rel"><i style="width:${n / t * 100}%;background:${a === 'Kota tidak pasti' ? ABU : '#24505F'}"></i></span><b>${angka(n)}</b></li>`; }).join('')}</ul>`; };
    /* yang kotanya tidak pasti selalu di bawah, supaya urutan kotanya terbaca benar */
    const lk = urut(kota).sort((a, b) => a[0].startsWith('Kota tidak') - b[0].startsWith('Kota tidak')), lp = urut(provinsi), ln = urut(negara), lc = urut(kec);
    const kpi = (j, v, k) => `<div><dt>${j}</dt><dd>${v}</dd><dd class="kpi-ket">${k}</dd></div>`, luar = total - sampang - kabur;
    const prv = urutProv.map((p, i) => ({ t: p, n: provinsi.get(p) || 0, w: WARNA_PROV[i] })).filter((x) => x.n);
    $('#isi').innerHTML = `<dl class="kpi kpi-empat">${kpi('Semua kunjungan', angka(total), bulan ? namaBulan(bulan) : d.pengunjungSejak ? `Sejak ${tgl(d.pengunjungSejak)}` : 'Sejak awal')}${kpi('Dari Kab. Sampang', angka(sampang), persen(sampang))}${kpi('Dari luar Sampang', angka(luar), persen(luar))}${kpi('Kota tidak pasti', angka(kabur), `${persen(kabur)}, terbaca di kota operator`)}</dl>
      <div class="dua-kolom rata lokasi-atas">${donat('Asal kunjungan', [{ t: 'Kab. Sampang', n: sampang, w: '#B8352F' }, { t: 'Jawa Timur lainnya', n: jatim, w: '#1F6FA8' }, { t: 'Provinsi lain', n: luar - jatim - asing, w: '#D0951F' }, { t: 'Luar negeri', n: asing, w: '#6A4CE2' }, { t: 'Kota tidak pasti', n: kabur, w: ABU }], total, 'kunjungan', 'kunjungan')}${donat('Provinsi', prv.concat({ t: 'Lainnya', n: id - prv.reduce((a, x) => a + x.n, 0), w: ABU }), id, 'kunjungan', 'kunjungan')}</div>
      <div class="dua-kolom rata"><section class="panel"><h2>Kota terbanyak</h2>${lk.length ? batang(lk, 10) : '<p class="bantu">Belum ada lokasi yang tercatat.</p>'}</section><div><section class="panel"><h2>Kunjungan per hari</h2><p class="bantu">${bulan ? namaBulan(bulan) : '30 hari terakhir'}. Angka di atas batang adalah hari teramai.</p>${batangTegak(harian(bulan), ['#24505F'], 'Kunjungan per hari', true)}</section><section class="panel"><h2>Kecamatan di Sampang</h2>${lc.length ? `<p class="bantu">Dari akun guru yang sedang masuk.</p>${batang(lc, 14)}` : '<p class="bantu">Terisi saat guru yang sudah masuk membuka Taneyan.</p>'}</section>${ln.length > 1 ? `<section class="panel"><h2>Negara</h2>${batang(ln, 6)}</section>` : ''}</div></div>
      ${lk.length > 10 ? `<details class="panel"><summary>Semua kota (${angka(lk.length)})</summary>${tabel(['Kota', 'Provinsi atau negara', ['Kunjungan', 'ang'], ['Bagian', 'ang']], lk.map(([k, n]) => { const [a, b] = k.split('|'); return `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td><td class="ang">${angka(n)}</td><td class="ang">${persen(n)}</td></tr>`; }).join(''))}</details>` : ''}
      <section class="panel"><h2>Cara membaca angka ini</h2><ul class="bantu cara-lokasi"><li><b>Guru, kurator, dan admin yang sedang masuk</b> dihitung dari Kab. Sampang, dengan kecamatan menurut sekolah di akun gurunya.</li><li><b>Pengunjung lain</b> dibaca dari jaringan internetnya. Sambungan di Sampang sering keluar lewat kota operator, yaitu Surabaya atau Jakarta, jadi yang terbaca di sana masuk Kota tidak pasti.</li><li><b>Kunjungan sebelum ${tgl(d.sejak)}</b> dihitung dari Kab. Sampang dan dibagi ke tanggal sebelumnya menurut karya yang sudah terbit.</li><li>Alamat IP dan nama pengunjung tidak disimpan.</li></ul></section>`;
  }
  gambar();
});
