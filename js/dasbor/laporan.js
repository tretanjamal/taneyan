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
  /* judul halaman menjadi nama berkas PDF */
  const judulAsli = document.title;
  addEventListener('beforeprint', () => { document.title = 'Laporan bulanan Taneyan ' + namaBulan(bulan); }); addEventListener('afterprint', () => { document.title = judulAsli; });
  $('#cetak').onclick = async () => { try { await document.fonts.ready; } catch (e) { /* abaikan */ } window.print(); };
  $('.saring-dasbor').onchange = (e) => { bulan = e.target.value; alamat({ bulan }); gambar(); };

  function pertamaGuru() { const m = new Map(); semua.forEach((k) => { const i = idGuru(k); if (!m.has(i) || k.tgl < m.get(i)) m.set(i, k.tgl); }); return m; }
  /* sekolah resmi yang sudah berkontribusi sampai batas waktu t (karya terakhir tiap guru sebelum t) */
  function sekolahSampai(t) {
    if (!sekolahSiap) return null;
    const g = new Map(); semua.filter((k) => k.tgl < t).forEach((k) => { const i = idGuru(k), x = g.get(i); if (!x || k.tgl > x.tgl) g.set(i, k); });
    return new Set([...g.values()].map((k) => Sekolah.cari(k.guru.sekolah, k.guru.kecamatan)).filter(Boolean));
  }
  const selisih = (n, l) => { const d = n - l, b = namaBulan(sebelum(bulan)).split(' ')[0]; return d === 0 ? `Sama dengan ${b}` : `${d > 0 ? 'Naik' : 'Turun'} ${angka(Math.abs(d))} dari ${b} (${angka(l)})`; };
  const jumlahMasuk = (k) => semua.filter((x) => dalam(x.tgl, k)).length, jumlahTerbit = (k) => semua.filter((x) => x.status === 'terbit' && dalam(x.tglTerbit, k)).length;

  /* batang berpasangan, paling banyak enam bulan terakhir; angkanya ditulis langsung supaya terbaca di kertas */
  const SERI = [['Karya masuk', '#1F6FA8', jumlahMasuk], ['Karya terbit', '#D0951F', jumlahTerbit]];
  function grafik() {
    const l = [bulan]; while (l.length < 6 && l[0] > pertama) l.unshift(sebelum(l[0]));
    const L = 760, T = 190, alas = 158, data = l.map((b) => SERI.map((s) => s[2](b))), maks = Math.max(1, ...data.flat()), lebar = L / l.length, w = 34;
    return `<svg class="lap-grafik" viewBox="0 0 ${L} ${T}" role="img" aria-label="Karya masuk dan terbit per bulan. ${l.map((b, i) => `${namaBulan(b)}: masuk ${data[i][0]}, terbit ${data[i][1]}`).join('. ')}"><line x1="0" x2="${L}" y1="${alas}" y2="${alas}" stroke="#A9BBBD"/>${l.map((b, i) => { const x = lebar * (i + .5); return data[i].map((n, s) => { const t = n ? Math.max(3, n / maks * 128) : 0, kx = x + (s ? 1 : -w - 1), r = Math.min(4, t); return (t ? `<path d="M${kx} ${alas}v${r - t}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${t - r}z" fill="${SERI[s][1]}"/>` : '') + `<text class="nilai" x="${kx + w / 2}" y="${alas - t - 6}" text-anchor="middle">${angka(n)}</text>`; }).join('') + `<text x="${x}" y="${alas + 20}" text-anchor="middle">${namaBulan(b)}</text>`; }).join('')}</svg>`;
  }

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
    const n = (l, f) => l.filter(f).length, menunggu = n(masuk, (k) => k.status === 'baru'), hariAkhir = new Date(akhir(bulan) - 1).getDate(), [, , tgl] = new Date().toLocaleDateString('sv').split('-');
    const rentang = `1 sampai ${bulan === ini ? +tgl : hariAkhir} ${namaBulan(bulan)}`, teraktif = kec.filter((r) => r.m).sort((p, q) => q.m - p.m).slice(0, 3), persen = sAkhir && resmi ? (sAkhir.size / resmi * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) : '';
    const baris = (l) => l.map((x) => `<tr>${x.map((v, i) => (i ? `<td class="ang">${v}</td>` : `<th scope="row">${v}</th>`)).join('')}</tr>`).join('');
    const ringkasan = masuk.length
      ? `Selama ${namaBulan(bulan)}, ${angka(aktif)} guru mengirim ${angka(masuk.length)} karya, dan ${terbit.length ? angka(terbit.length) + ' karya diterbitkan' : 'belum ada karya yang diterbitkan'}. ${baru ? `Sebanyak ${angka(baru)} guru baru pertama kali mengirim karya. ` : ''}Kecamatan dengan kiriman terbanyak: ${teraktif.map((r) => `${r.x} (${angka(r.m)})`).join(', ')}.`
      : `Tidak ada karya baru yang dikirim selama ${namaBulan(bulan)}${terbit.length ? `, tetapi ${angka(terbit.length)} karya diterbitkan` : ''}.`;
    const jumlah = `Sampai ${bulan === ini ? 'laporan ini disusun' : 'akhir ' + namaBulan(bulan)}, Taneyan memuat ${angka(kumulatif)} karya terbit${sAkhir ? ` dari guru di ${angka(sAkhir.size)} sekolah, atau ${persen}% dari ${angka(resmi)} sekolah resmi di Kabupaten Sampang` : ''}.${menunggu ? ` Masih ada ${angka(menunggu)} karya kiriman bulan ini yang menunggu verifikasi.` : ''}`;
    let no = 0; const bab = (j) => `<h3>${++no}. ${j}</h3>`, kotak = (j, v, k) => `<div><dt>${j}</dt><dd>${v}</dd><dd>${k}</dd></div>`;

    $('#laporan').innerHTML = `<header class="lap-kop"><img src="../aset/logo/lambang.svg" alt=""><div><strong>${esc(D.NAMA.nama)}</strong><span>${esc(D.NAMA.panjang)} ${esc(D.NAMA.wilayah)}</span><span>taneyan.com</span></div></header>
      <div class="lap-judul"><h2>Laporan Bulanan Karya Guru</h2><p>Periode ${namaBulan(bulan)}</p></div>
      <dl class="lap-data"><dt>Rentang data</dt><dd>${rentang}</dd><dt>Wilayah</dt><dd>Kabupaten Sampang, ${D.KECAMATAN.length} kecamatan</dd><dt>Tanggal disusun</dt><dd>${dibuat}</dd><dt>Disusun oleh</dt><dd>${esc(a.nama || a.pengguna)}</dd></dl>
      <section>${bab('Ringkasan')}<p>${ringkasan} ${jumlah}</p>
        <dl class="lap-angka">${kotak('Karya masuk', angka(masuk.length), selisih(masuk.length, masukLalu))}${kotak('Karya terbit', angka(terbit.length), selisih(terbit.length, terbitLalu))}${kotak('Guru yang mengirim', angka(aktif), baru ? `${angka(baru)} baru pertama kali` : 'Tidak ada yang baru')}${kotak('Sekolah berkontribusi', sAkhir ? angka(sAkhir.size) : '…', sAkhir ? `Bertambah ${angka(sAkhir.size - sAwal.size)} bulan ini` : 'Memuat daftar sekolah')}${kotak('Total karya terbit', angka(kumulatif), bulan === ini ? 'Sampai hari ini' : 'Sampai akhir bulan')}${kotak('Cerita dari kelas', angka(cerita.length), angka(ceritaTampil) + ' sudah ditampilkan')}</dl></section>
      <section class="lap-utuh">${bab('Perkembangan per bulan')}${Dsb.legenda(SERI.map((s) => [s[1], s[0]]))}${grafik()}</section>
      <section>${bab('Rincian karya')}<div class="lap-dua"><div class="lap-utuh"><h4>Menurut jenis</h4>${tabel(['Jenis', ['Masuk', 'ang'], ['Terbit', 'ang']], baris(JID.map((i) => [J[i].nama, n(masuk, (k) => k.jenis === i), n(terbit, (k) => k.jenis === i)])))}</div>
        <div class="lap-utuh"><h4>Menurut jenjang</h4>${tabel(['Jenjang', ['Masuk', 'ang'], ['Terbit', 'ang']], baris(Object.keys(D.JENJANG).map((i) => [D.JENJANG[i].nama, n(masuk, (k) => k.jenjang === i), n(terbit, (k) => k.jenjang === i)])))}</div>
        <div class="lap-utuh"><h4>Hasil verifikasi karya yang masuk</h4>${tabel(['Keadaan', ['Jumlah', 'ang']], baris(Object.keys(D.STATUS).map((i) => [D.STATUS[i].nama, n(masuk, (k) => k.status === i)])))}</div>
        ${pakai.length ? `<div class="lap-utuh"><h4>Karya paling banyak dipakai</h4>${tabel(['Judul dan guru', ['Dipakai', 'ang']], pakai.map((k) => `<tr><td><b>${esc(k.judul)}</b><br>${esc(k.guru.nama)}</td><td class="ang">${angka(k.dilihat)}</td></tr>`).join(''))}</div>` : ''}</div></section>
      <section class="lap-utuh">${bab('Sebaran menurut kecamatan')}${tabel(['Kecamatan', ['Karya masuk', 'ang'], ['Karya terbit', 'ang'], ['Guru mengirim', 'ang'], ['Total terbit', 'ang'], ['Sekolah berkontribusi', 'ang']], baris(kec.map((r) => [r.x, r.m, r.t, r.g, r.tot, r.s == null ? '…' : r.s])) + `<tr class="jumlah"><th scope="row">Jumlah</th><td class="ang">${angka(masuk.length)}</td><td class="ang">${angka(terbit.length)}</td><td class="ang">${angka(aktif)}</td><td class="ang">${angka(kumulatif)}</td><td class="ang">${sAkhir ? angka(sAkhir.size) : '…'}</td></tr>`)}</section>
      ${tant.length ? `<section class="lap-utuh">${bab('Tantangan karya')}${tabel(['Tantangan', 'Periode', ['Karya terbit', 'ang'], ['Terpilih', 'ang']], tant.map((t) => `<tr><th scope="row">${esc(t.judul)}</th><td>${U.tgl(t.mulai)} sampai ${U.tgl(t.selesai)}</td><td class="ang">${n(semua, (k) => k.tantangan === t.id && k.status === 'terbit')}</td><td class="ang">${(t.terpilih || []).length}</td></tr>`).join(''))}</section>` : ''}
      <div class="lap-utuh"><p class="lap-catatan">Keadaan karya dan jumlah dipakai dihitung saat laporan disusun; jumlah dipakai adalah banyaknya kunjungan ke halaman karya sejak terbit. Karya contoh tidak dihitung. Sekolah dicocokkan dengan Data Referensi Kemendikdasmen${Sekolah.diambil() ? ` (diambil ${U.tgl(Sekolah.diambil())})` : ''}; satu guru dihitung di sekolah pada karya terakhirnya.</p>
      <div class="lap-sah"><div><p>&nbsp;<br>Mengetahui,</p><div class="ttd"></div><span class="nama"></span><p>NIP</p></div><div><p>Sampang, ${dibuat}<br>Penyusun,</p><div class="ttd"></div><span class="nama">${esc(a.nama || a.pengguna)}</span></div></div></div>
      ${terbit.length ? `<section class="lap-lampiran"><h3>Lampiran. Daftar karya yang terbit pada ${namaBulan(bulan)}</h3><p class="lap-ket">${angka(terbit.length)} karya, diurutkan menurut tanggal terbit.</p>${tabel([['No.', 'no'], 'Judul', 'Jenis', 'Guru', 'Sekolah', 'Kecamatan'], terbit.sort((p, q) => p.tglTerbit - q.tglTerbit).map((k, i) => `<tr><td class="no">${i + 1}</td><th scope="row">${esc(k.judul)}</th><td>${J[k.jenis] ? J[k.jenis].pendek : ''}</td><td>${esc(k.guru.nama)}</td><td>${esc(k.guru.sekolah)}</td><td>${esc(k.guru.kecamatan)}</td></tr>`).join(''), 'lap-daftar')}</section>` : ''}`;
  }
  gambar();
});
