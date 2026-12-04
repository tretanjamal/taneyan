/* Laporan bulanan: ringkasan satu bulan yang siap dicetak atau disimpan sebagai PDF untuk dinas. */
Kerangka.dasbor(async function (a) {
  'use strict';
  const { $, esc, angka, opsi, param, alamat } = U, { J, JID, kepala, tabel, idGuru, main } = Dsb;
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const kunciBulan = (t) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  const namaBulan = (k) => { const [y, m] = k.split('-'); return BULAN[m - 1] + ' ' + y; };
  const awal = (k) => { const [y, m] = k.split('-').map(Number); return new Date(y, m - 1, 1).getTime(); }, akhir = (k) => { const [y, m] = k.split('-').map(Number); return new Date(y, m, 1).getTime(); };
  const sebelum = (k) => { const [y, m] = k.split('-').map(Number); return kunciBulan(new Date(y, m - 2, 1)); };
  const dalam = (t, k) => t && t >= awal(k) && t < akhir(k);
  const semua = S.semua().filter((k) => !k.contoh);
  let sekolahSiap = false;
  Sekolah.muat().then(() => { sekolahSiap = true; gambar(); }).catch(() => {});

  /* bulan pertama ada karya sampai bulan ini */
  const ini = kunciBulan(Date.now()), pertama = semua.length ? kunciBulan(Math.min(...semua.map((k) => k.tgl))) : ini, daftar = [];
  for (let k = ini; k >= pertama && daftar.length < 60; k = sebelum(k)) daftar.push(k);
  let bulan = daftar.includes(param.get('bulan')) ? param.get('bulan') : ini;

  main.innerHTML = kepala('Laporan bulanan', 'Ringkasan satu bulan untuk dilaporkan ke dinas. Cetak langsung atau simpan sebagai PDF.', `<button class="tbl utama" type="button" id="cetak">${ikon('cetak')}Cetak atau simpan PDF</button>`)
    + `<form class="saring-dasbor"><label>Bulan<select name="bulan">${opsi(daftar.map((k) => [k, namaBulan(k)]), bulan)}</select></label></form><article class="laporan" id="laporan"></article>`;
  $('#cetak').onclick = () => window.print();
  $('.saring-dasbor').onchange = (e) => { bulan = e.target.value; alamat({ bulan }); gambar(); };

  function pertamaGuru() { const m = new Map(); semua.forEach((k) => { const i = idGuru(k); if (!m.has(i) || k.tgl < m.get(i)) m.set(i, k.tgl); }); return m; }
  /* sekolah resmi yang sudah berkontribusi sampai batas waktu t (karya terakhir tiap guru sebelum t) */
  function sekolahSampai(t) {
    if (!sekolahSiap) return null;
    const g = new Map(); semua.filter((k) => k.tgl < t).forEach((k) => { const i = idGuru(k), x = g.get(i); if (!x || k.tgl > x.tgl) g.set(i, k); });
    return new Set([...g.values()].map((k) => Sekolah.cari(k.guru.sekolah, k.guru.kecamatan)).filter(Boolean));
  }
  const selisih = (n, l) => { const d = n - l; return d === 0 ? 'Sama dengan bulan sebelumnya' : `${d > 0 ? 'Naik' : 'Turun'} ${angka(Math.abs(d))} dari bulan sebelumnya (${angka(l)})`; };

  function gambar() {
    const lalu = sebelum(bulan), masuk = semua.filter((k) => dalam(k.tgl, bulan)), terbit = semua.filter((k) => k.status === 'terbit' && dalam(k.tglTerbit, bulan));
    const masukLalu = semua.filter((k) => dalam(k.tgl, lalu)).length, terbitLalu = semua.filter((k) => k.status === 'terbit' && dalam(k.tglTerbit, lalu)).length;
    const pg = pertamaGuru(), baru = [...pg.values()].filter((t) => dalam(t, bulan)).length, aktif = new Set(masuk.map(idGuru)).size;
    const cerita = S.cerita().filter((c) => dalam(c.t, bulan)), ceritaTampil = cerita.filter((c) => c.status === 'tampil').length;
    const kumulatif = semua.filter((k) => k.status === 'terbit' && k.tglTerbit && k.tglTerbit < akhir(bulan)).length;
    const sAkhir = sekolahSampai(akhir(bulan)), sAwal = sekolahSampai(awal(bulan)), resmi = Sekolah.semua().length;
    const kec = D.KECAMATAN.map((x) => { const m = masuk.filter((k) => k.guru.kecamatan === x), t = terbit.filter((k) => k.guru.kecamatan === x); return { x, m: m.length, t: t.length, g: new Set(m.map(idGuru)).size, s: sAkhir ? [...sAkhir].filter((s) => s.kecamatan === x).length : null, tot: semua.filter((k) => k.guru.kecamatan === x && k.status === 'terbit' && k.tglTerbit < akhir(bulan)).length }; });
    const pakai = semua.filter((k) => k.status === 'terbit' && k.tglTerbit < akhir(bulan)).sort((p, q) => (q.dilihat || 0) - (p.dilihat || 0)).slice(0, 5).filter((k) => k.dilihat);
    const tant = S.tantangan().filter((t) => t.mulai <= bulan + '-31' && t.selesai >= bulan + '-01');
    const dibuat = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const n = (l, f) => l.filter(f).length;

    $('#laporan').innerHTML = `<header class="kop-laporan"><img src="../aset/logo/lambang.svg" alt="" width="56" height="56"><div><p>${esc(D.NAMA.nama)}, ${esc(D.NAMA.panjang)}</p><h2>Laporan bulan ${namaBulan(bulan)}</h2><p>Kabupaten Sampang. Disusun ${dibuat} oleh ${esc(a.nama || a.pengguna)}.</p></div></header>
      <dl class="kpi kpi-laporan"><div><dt>Karya masuk</dt><dd>${angka(masuk.length)}</dd><dd class="kpi-ket">${selisih(masuk.length, masukLalu)}</dd></div>
        <div><dt>Karya terbit</dt><dd>${angka(terbit.length)}</dd><dd class="kpi-ket">${selisih(terbit.length, terbitLalu)}</dd></div>
        <div><dt>Guru yang mengirim</dt><dd>${angka(aktif)}</dd><dd class="kpi-ket">${baru ? `${angka(baru)} di antaranya baru pertama kali` : 'Tidak ada kreator baru'}</dd></div>
        <div><dt>Sekolah berkontribusi</dt><dd>${sAkhir ? angka(sAkhir.size) : '…'}</dd><dd class="kpi-ket">${sAkhir ? `Dari ${angka(resmi)} sekolah resmi, bertambah ${angka(sAkhir.size - sAwal.size)} bulan ini` : 'Memuat daftar sekolah'}</dd></div>
        <div><dt>Total karya terbit</dt><dd>${angka(kumulatif)}</dd><dd class="kpi-ket">${bulan === ini ? 'Sampai hari ini' : 'Sampai akhir ' + namaBulan(bulan)}</dd></div>
        <div><dt>Cerita dari kelas</dt><dd>${angka(cerita.length)}</dd><dd class="kpi-ket">${angka(ceritaTampil)} sudah ditampilkan</dd></div></dl>
      <section class="panel"><h2>Hasil pemeriksaan karya yang masuk bulan ini</h2><p class="bantu">Keadaan saat laporan disusun.</p>
        ${tabel(['Keadaan', ['Jumlah', 'ang']], Object.keys(D.STATUS).map((s) => `<tr><th scope="row">${D.STATUS[s].nama}</th><td class="ang">${n(masuk, (k) => k.status === s)}</td></tr>`).join(''))}</section>
      <section class="panel"><h2>Per kecamatan</h2>${tabel(['Kecamatan', ['Masuk', 'ang'], ['Terbit', 'ang'], ['Guru mengirim', 'ang'], ['Total terbit', 'ang'], ['Sekolah berkontribusi', 'ang']], kec.map((r) => `<tr><th scope="row">${r.x}</th><td class="ang">${r.m}</td><td class="ang">${r.t}</td><td class="ang">${r.g}</td><td class="ang">${r.tot}</td><td class="ang">${r.s == null ? '…' : r.s}</td></tr>`).join('') + `<tr class="jumlah"><th scope="row">Jumlah</th><td class="ang">${masuk.length}</td><td class="ang">${terbit.length}</td><td class="ang">${aktif}</td><td class="ang">${kumulatif}</td><td class="ang">${sAkhir ? sAkhir.size : '…'}</td></tr>`)}</section>
      <div class="dua-kolom rata"><section class="panel"><h2>Per jenis karya</h2>${tabel(['Jenis', ['Masuk', 'ang'], ['Terbit', 'ang']], JID.map((j) => `<tr><th scope="row">${J[j].nama}</th><td class="ang">${n(masuk, (k) => k.jenis === j)}</td><td class="ang">${n(terbit, (k) => k.jenis === j)}</td></tr>`).join(''))}</section>
        <section class="panel"><h2>Per jenjang</h2>${tabel(['Jenjang', ['Masuk', 'ang'], ['Terbit', 'ang']], Object.keys(D.JENJANG).map((j) => `<tr><th scope="row">${D.JENJANG[j].nama}</th><td class="ang">${n(masuk, (k) => k.jenjang === j)}</td><td class="ang">${n(terbit, (k) => k.jenjang === j)}</td></tr>`).join(''))}</section></div>
      <section class="panel"><h2>Karya yang terbit bulan ini (${terbit.length})</h2>${terbit.length ? tabel(['Judul', 'Jenis', 'Guru', 'Sekolah', 'Kecamatan'], terbit.sort((p, q) => p.tglTerbit - q.tglTerbit).map((k) => `<tr><th scope="row">${esc(k.judul)}</th><td>${J[k.jenis] ? J[k.jenis].pendek : ''}</td><td>${esc(k.guru.nama)}</td><td>${esc(k.guru.sekolah)}</td><td>${esc(k.guru.kecamatan)}</td></tr>`).join('')) : '<p class="bantu">Tidak ada karya yang terbit bulan ini.</p>'}</section>
      ${pakai.length ? `<section class="panel"><h2>Karya paling banyak dipakai</h2><p class="bantu">Jumlah dibuka dan diunduh sejak terbit, dihitung sampai laporan disusun.</p>${tabel(['Judul', 'Guru', 'Kecamatan', ['Dipakai', 'ang']], pakai.map((k) => `<tr><th scope="row">${esc(k.judul)}</th><td>${esc(k.guru.nama)}</td><td>${esc(k.guru.kecamatan)}</td><td class="ang">${angka(k.dilihat)}</td></tr>`).join(''))}</section>` : ''}
      ${tant.length ? `<section class="panel"><h2>Tantangan karya</h2>${tabel(['Tantangan', 'Periode', ['Karya terbit', 'ang'], ['Terpilih', 'ang']], tant.map((t) => `<tr><th scope="row">${esc(t.judul)}</th><td>${U.tgl(t.mulai)} sampai ${U.tgl(t.selesai)}</td><td class="ang">${n(semua, (k) => k.tantangan === t.id && k.status === 'terbit')}</td><td class="ang">${(t.terpilih || []).length}</td></tr>`).join(''))}</section>` : ''}
      <p class="sumber-data">Karya contoh tidak dihitung. Sekolah dicocokkan dengan Data Referensi Kemendikdasmen (diambil ${Sekolah.diambil() ? U.tgl(Sekolah.diambil()) : '…'}); satu guru dihitung di sekolah pada karya terakhirnya.</p>`;
  }
  gambar();
});
