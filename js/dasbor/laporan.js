/* Laporan bulanan: ringkasan satu bulan yang siap dicetak atau disimpan sebagai PDF untuk dinas. */
Kerangka.dasbor(async function (a) {
  'use strict';
  const { $, esc, angka, opsi, param, alamat } = U, { J, JID, WARNA_JENJANG, WARNA_STATUS, donat, kepala, tabel, idGuru, main } = Dsb;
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
    + `<form class="saring-dasbor"><label>Bulan<select name="bulan">${opsi(daftar.map((k) => [k, namaBulan(k)]), bulan)}</select></label><label class="baris-radio lap-pilih"><input type="checkbox" name="lampiran"><span>Sertakan daftar karya sebagai lampiran</span></label></form><article class="laporan" id="laporan"></article>`;
  /* judul halaman menjadi nama berkas PDF */
  const judulAsli = document.title;
  addEventListener('beforeprint', () => { document.title = 'Laporan bulanan Taneyan ' + namaBulan(bulan); }); addEventListener('afterprint', () => { document.title = judulAsli; });
  $('#cetak').onclick = async () => { try { await document.fonts.ready; } catch (e) { /* abaikan */ } window.print(); };
  $('.saring-dasbor').onchange = (e) => { if (e.target.name === 'bulan') { bulan = e.target.value; alamat({ bulan }); } gambar(); };

  function pertamaGuru() { const m = new Map(); semua.forEach((k) => { const i = idGuru(k); if (!m.has(i) || k.tgl < m.get(i)) m.set(i, k.tgl); }); return m; }
  /* sekolah resmi yang sudah berkontribusi sampai batas waktu t (karya terakhir tiap guru sebelum t) */
  function sekolahSampai(t) {
    if (!sekolahSiap) return null;
    const g = new Map(); semua.filter((k) => k.tgl < t).forEach((k) => { const i = idGuru(k), x = g.get(i); if (!x || k.tgl > x.tgl) g.set(i, k); });
    return new Set([...g.values()].map((k) => Sekolah.cari(k.guru.sekolah, k.guru.kecamatan)).filter(Boolean));
  }
  const selisih = (n, l) => { const d = n - l, b = namaBulan(sebelum(bulan)).split(' ')[0]; return d === 0 ? `Sama dengan ${b}` : `${d > 0 ? 'Naik' : 'Turun'} ${angka(Math.abs(d))} dari ${b} (${angka(l)})`; };
  const jumlahMasuk = (k) => semua.filter((x) => dalam(x.tgl, k)).length, jumlahTerbit = (k) => semua.filter((x) => x.status === 'terbit' && dalam(x.tglTerbit, k)).length;

  /* batang tegak; angkanya ditulis langsung supaya terbaca di kertas. data: [[label, [angka per seri]]] */
  const SERI = [['Karya masuk', '#1F6FA8', jumlahMasuk], ['Karya terbit', '#D0951F', jumlahTerbit]];
  function batangTegak(data, warna, ket, rapat) {
    const L = 372, T = 178, alas = 150, maks = Math.max(1, ...data.flatMap((x) => x[1])), lebar = L / data.length, w = rapat ? lebar - 2.5 : Math.min(30, (lebar - 10) / warna.length), s = warna.length;
    const puncak = rapat ? data.findIndex((x) => x[1][0] === maks) : -1;
    return `<svg class="lap-grafik" viewBox="0 0 ${L} ${T}" role="img" aria-label="${esc(ket)}"><line x1="0" x2="${L}" y1="${alas + .5}" y2="${alas + .5}" stroke="#A9BBBD"/>${data.map(([t, n], i) => { const x = lebar * (i + .5); return n.map((v, k) => {
      const h = v ? Math.max(3, v / maks * 126) : 0, kx = x + (k - s / 2) * (w + 2) + 1, q = Math.min(rapat ? 2 : 4, h, w / 2);
      return (h ? `<path d="M${kx.toFixed(1)} ${alas}v${(q - h).toFixed(1)}q0 ${-q} ${q} ${-q}h${(w - 2 * q).toFixed(1)}q${q} 0 ${q} ${q}v${(h - q).toFixed(1)}z" fill="${warna[k]}"><title>${esc(t)}: ${v}</title></path>` : '') + (!rapat || (i === puncak && v) ? `<text class="nilai" x="${(kx + w / 2).toFixed(1)}" y="${(alas - h - 5).toFixed(1)}" text-anchor="middle">${angka(v)}</text>` : '');
    }).join('') + (!rapat || i % 7 === 0 || i === data.length - 1 && i % 7 > 2 ? `<text x="${x.toFixed(1)}" y="${alas + 18}" text-anchor="middle">${esc(t)}</text>` : ''); }).join('')}</svg>`;
  }
  const bulanTerakhir = () => { const l = [bulan]; while (l.length < 6 && l[0] > pertama) l.unshift(sebelum(l[0])); return l; };
  /* batang mendatar: [[nama, angka, keterangan]] */
  const batangDatar = (l, warna, kelas) => { const m = Math.max(1, ...l.map((x) => x[1])); return `<ul class="batang-kec ${kelas || ''}">${l.map(([t, n, k]) => `<li><span>${esc(t)}${k ? `<small>${esc(k)}</small>` : ''}</span><span class="bk-rel">${n ? `<i style="width:${n / m * 100}%;background:${warna}"></i>` : ''}</span><b>${angka(n)}</b></li>`).join('')}</ul>`; };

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
    const n = (l, f) => l.filter(f).length, tglIni = new Date().getDate(), hariBulan = new Date(akhir(bulan) - 1).getDate(), sampai = bulan === ini ? tglIni : hariBulan;
    const teraktif = kec.filter((r) => r.t).sort((p, q) => q.t - p.t)[0], persen = sAkhir && resmi ? (sAkhir.size / resmi * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) : '';
    const harian = Array.from({ length: hariBulan }, (_, i) => [String(i + 1), [0]]); masuk.forEach((k) => { harian[new Date(k.tgl).getDate() - 1][1][0]++; });
    const mapel = {}; terbit.forEach((k) => { mapel[k.mapel] = (mapel[k.mapel] || 0) + 1; }); const urutMapel = Object.entries(mapel).sort((p, q) => q[1] - p[1] || p[0].localeCompare(q[0]));
    const maksKec = Math.max(1, ...kec.map((r) => r.tot)), kelas = (v) => v === 0 ? 0 : Math.max(1, Math.ceil(v / maksKec * 4));
    const kotak = (i, v, k) => `<div><dt>${i}</dt><dd>${v}</dd><dd>${k}</dd></div>`;
    const kalimat = masuk.length || terbit.length
      ? `${angka(aktif)} guru mengirim ${angka(masuk.length)} karya dan ${angka(terbit.length)} karya diterbitkan.${teraktif ? ` Kecamatan ${teraktif.x} menerbitkan karya terbanyak, yaitu ${angka(teraktif.t)}.` : ''}` : 'Tidak ada karya yang dikirim atau diterbitkan pada bulan ini.';
    const lampiran = $('.saring-dasbor [name=lampiran]').checked;

    $('#laporan').innerHTML = `<header class="lap-kop"><img src="../aset/logo/lambang.svg" alt=""><div><strong>${esc(D.NAMA.nama)}</strong><span>${esc(D.NAMA.panjang)} ${esc(D.NAMA.wilayah)}</span></div><p>taneyan.com<br>Disusun ${dibuat}</p></header>
      <div class="lap-judul"><h2>Laporan Karya Guru ${namaBulan(bulan)}</h2><p>1 sampai ${sampai} ${namaBulan(bulan)}, ${D.KECAMATAN.length} kecamatan di Kabupaten Sampang</p></div>
      <dl class="lap-angka">${kotak('Karya masuk', angka(masuk.length), selisih(masuk.length, masukLalu))}${kotak('Karya terbit', angka(terbit.length), selisih(terbit.length, terbitLalu))}${kotak('Guru yang mengirim', angka(aktif), baru ? `${angka(baru)} baru pertama kali` : 'Tidak ada yang baru')}${kotak('Sekolah berkontribusi', sAkhir ? angka(sAkhir.size) : '…', sAkhir ? `${persen}% dari ${angka(resmi)} sekolah` : 'Memuat daftar sekolah')}${kotak('Total karya terbit', angka(kumulatif), bulan === ini ? 'Sampai hari ini' : 'Sampai akhir bulan')}${kotak('Cerita dari kelas', angka(cerita.length), angka(ceritaTampil) + ' sudah ditampilkan')}</dl>
      <p class="lap-kalimat">${kalimat}</p>
      <section class="lap-dua lap-utuh"><div><h3>Karya per bulan</h3>${Dsb.legenda(SERI.map((s) => [s[1], s[0]]))}${batangTegak(bulanTerakhir().map((b) => [namaBulan(b).slice(0, 3) + ' ' + b.slice(0, 4), SERI.map((s) => s[2](b))]), SERI.map((s) => s[1]), 'Karya masuk dan terbit per bulan')}</div>
        <div><h3>Karya masuk per tanggal</h3><ul class="legenda-grafik"><li>Angka di atas batang adalah hari terbanyak</li></ul>${batangTegak(harian, [SERI[0][1]], 'Karya masuk per tanggal', true)}</div></section>
      <section class="lap-utuh"><h3>Komposisi karya</h3><div class="tiga-donat">${donat('Jenis karya terbit', JID.map((i) => ({ t: J[i].nama, n: n(terbit, (k) => k.jenis === i), w: J[i].warna })), terbit.length, 'terbit')}${donat('Jenjang karya terbit', Object.keys(D.JENJANG).map((i) => ({ t: D.JENJANG[i].nama, n: n(terbit, (k) => k.jenjang === i), w: WARNA_JENJANG[i] })), terbit.length, 'terbit')}${donat('Hasil verifikasi', ['baru', 'terbit', 'revisi', 'ditolak'].map((i) => ({ t: D.STATUS[i].nama, n: n(masuk, (k) => k.status === i), w: WARNA_STATUS[i], ikon: D.STATUS[i].ikon })), masuk.length, 'masuk')}</div></section>
      <section class="lap-dua lap-utuh lap-baru"><div><h3>Peta total karya terbit</h3><div class="lap-ubin">${kec.map((r) => `<div class="r${kelas(r.tot)}" style="grid-column:${D.PETA[r.x][0]};grid-row:${D.PETA[r.x][1]}"><span>${r.x}</span><b>${r.tot}</b></div>`).join('')}</div><p class="lap-ket">Ubin disusun mendekati letak sebenarnya, utara di atas. Makin gelap, makin banyak karya.</p></div>
        <div><h3>Karya terbit bulan ini per kecamatan</h3>${batangDatar(kec.slice().sort((p, q) => q.t - p.t || p.x.localeCompare(q.x)).map((r) => [r.x, r.t]), '#24505F')}</div></section>
      <section class="lap-dua lap-utuh"><div><h3>Mata pelajaran karya terbit</h3>${urutMapel.length ? batangDatar(urutMapel.slice(0, 8), '#1D6B4F', 'lebar-nama') : '<p class="lap-ket">Belum ada karya terbit bulan ini.</p>'}${urutMapel.length > 8 ? `<p class="lap-ket">${urutMapel.length - 8} mata pelajaran lain memuat ${angka(urutMapel.slice(8).reduce((s, x) => s + x[1], 0))} karya.</p>` : ''}</div>
        <div><h3>Karya paling banyak dibuka</h3>${pakai.length ? batangDatar(pakai.map((k) => [k.judul, k.dilihat, k.guru.nama]), '#B8352F', 'lebar-nama') : '<p class="lap-ket">Belum ada kunjungan ke halaman karya.</p>'}</div></section>
      ${tant.length ? `<section class="lap-utuh"><h3>Karya terbit untuk tantangan</h3>${batangDatar(tant.map((t) => [t.judul, n(semua, (k) => k.tantangan === t.id && k.status === 'terbit'), `${U.tgl(t.mulai)} sampai ${U.tgl(t.selesai)}`]), '#D0951F', 'lebar-nama')}</section>` : ''}
      <div class="lap-utuh"><div class="lap-sah"><div><p>&nbsp;<br>Mengetahui,</p><div class="ttd"></div><span class="nama"></span><p>NIP</p></div><div><p>Sampang, ${dibuat}<br>Penyusun,</p><div class="ttd"></div><span class="nama">${esc(a.nama || a.pengguna)}</span></div></div>
      <p class="lap-catatan">Angka dihitung saat laporan disusun. Sekolah dicocokkan dengan Data Referensi Kemendikdasmen; satu guru dihitung di sekolah pada karya terakhirnya.</p></div>
      ${lampiran && terbit.length ? `<section class="lap-lampiran"><h3>Lampiran. Karya yang terbit pada ${namaBulan(bulan)}</h3>${tabel([['No.', 'no'], 'Judul', 'Jenis', 'Guru', 'Sekolah', 'Kecamatan'], terbit.sort((p, q) => p.tglTerbit - q.tglTerbit).map((k, i) => `<tr><td class="no">${i + 1}</td><th scope="row">${esc(k.judul)}</th><td>${J[k.jenis] ? J[k.jenis].pendek : ''}</td><td>${esc(k.guru.nama)}</td><td>${esc(k.guru.sekolah)}</td><td>${esc(k.guru.kecamatan)}</td></tr>`).join(''), 'lap-daftar')}</section>` : ''}`;
  }
  gambar();
});
