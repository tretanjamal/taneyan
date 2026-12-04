Kerangka.dasbor(async function (a) {
  'use strict';
  const { $, esc, angka, tgl, lalu, ke } = U, { J, JID, kepala, tabel, legenda, periode, csv, main } = Dsb;
  let data = [];
  main.innerHTML = kepala('Ringkasan', `Keadaan per ${tgl(Date.now())}`, `<button class="tbl" type="button" id="cetak">${ikon('cetak')}Cetak laporan</button><button class="tbl" type="button" id="csv">${ikon('unduh')}Unduh data</button>`) + (S.usulanMenunggu() ? `<p class="info-usulan">${ikon('ulang')}<span>${S.usulanMenunggu()} usulan perubahan dari guru menunggu persetujuan.</span><a class="tbl kecil" href="usulan.html">Periksa</a></p>` : '') + '<div id="saring"></div><div id="isi"></div>';
  $('#cetak').onclick = () => window.print(); $('#csv').onclick = () => csv(data);

  const skala = (m) => { const l = [1, 2, 4, 5, 8, 10, 15, 20, 25, 40, 50].find((s) => m / s <= 4) || Math.ceil(m / 4); return { l, maks: Math.max(l, Math.ceil(m / l) * l) }; };
  function tren(d) {
    const bln = [], now = new Date();
    for (let i = 5; i >= 0; i--) { const x = new Date(now.getFullYear(), now.getMonth() - i, 1); bln.push({ x, t: x.toLocaleDateString('id-ID', { month: 'short' }), p: x.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) }); }
    bln.forEach((b) => { const h = new Date(b.x.getFullYear(), b.x.getMonth() + 1, 1); b.n = JID.map((j) => d.filter((k) => k.jenis === j && k.tgl >= +b.x && k.tgl < +h).length); b.tot = b.n.reduce((x, y) => x + y, 0); });
    const sk = skala(Math.max(1, ...bln.map((b) => b.tot))), garis = []; for (let v = 0; v <= sk.maks; v += sk.l) garis.push(v);
    const puncak = (b) => { for (let i = 2; i >= 0; i--) if (b.n[i]) return i; return -1; };
    return `<div class="tren"><div class="tren-y" aria-hidden="true">${garis.map((v) => `<span style="bottom:${v / sk.maks * 100}%">${v}</span>`).join('')}</div><div class="tren-plot">${garis.map((v) => `<hr style="bottom:${v / sk.maks * 100}%">`).join('')}${bln.map((b) => `<div class="tren-kol" tabindex="0" role="img" aria-label="${b.p}: ${b.tot} karya" data-tip="${b.p}, ${b.tot} karya|${JID.map((j, i) => J[j].pendek + ': ' + b.n[i]).join('|')}"><div class="tumpuk" style="height:${b.tot / sk.maks * 100}%">${[2, 1, 0].map((i) => b.n[i] ? `<i class="${i === puncak(b) ? 'ujung' : ''}" style="flex:${b.n[i]};background:${J[JID[i]].warna}"></i>` : '').join('')}</div></div>`).join('')}</div><div class="tren-x" aria-hidden="true">${bln.map((b) => `<span>${b.t}</span>`).join('')}</div></div>
      <details class="lihat-tabel"><summary>Lihat sebagai tabel</summary>${tabel(['Bulan', ...JID.map((j) => [J[j].pendek, 'ang']), ['Jumlah', 'ang']], bln.map((b) => `<tr><th scope="row">${b.p}</th>${b.n.map((x) => `<td class="ang">${x}</td>`).join('')}<td class="ang">${b.tot}</td></tr>`).join(''))}</details>`;
  }
  const kecil = (l) => l.length ? `<ul class="daftar-kecil">${l.map((k) => `<li><a href="tinjau.html?id=${k.id}">${Grafis.sampul(k)}<span class="isi"><strong>${esc(k.judul)}</strong><span>${esc(k.guru.nama)}</span><span>Dikirim ${lalu(k.tgl)}</span></span></a></li>`).join('')}</ul>` : '<p class="bantu">Tidak ada karya yang menunggu. Karya baru akan muncul di sini.</p>';
  function palingPakai(t) {
    const v = (k) => k.dilihat || 0, l = t.slice().sort((x, y) => v(y) - v(x)).slice(0, 8), m = Math.max(1, ...l.map(v));
    return l.length ? `<ul class="batang">${l.map((k) => `<li><a href="${ke('halaman/karya.html', { id: k.id })}" data-tip="${esc(k.judul)}|Dipakai ${v(k)} kali|${esc(k.mapel)}, ${esc(k.kelas)}"><span>${esc(k.judul)}</span><span class="batang-rel"><i style="width:${v(k) / m * 100}%"></i></span><b>${v(k)}</b></a></li>`).join('')}</ul>` : '<p class="bantu">Belum ada karya terbit pada saringan ini.</p>';
  }
  function matriks(t, jenjang) {
    const js = jenjang ? [jenjang] : Object.keys(D.JENJANG), mp = [...new Set(js.flatMap((j) => D.JENJANG[j].mapel))];
    return tabel(['Mata pelajaran', ...js.map((j) => [D.JENJANG[j].nama, 'tgh'])], mp.map((m) => `<tr><th scope="row">${m}</th>${js.map((j) => { if (!D.JENJANG[j].mapel.includes(m)) return '<td class="tak-ada"><span class="sr">Tidak ada mapel ini</span></td>'; const l = t.filter((k) => k.mapel === m && k.jenjang === j); return `<td class="sel r${Math.min(4, l.length)}" data-tip="${m}, ${D.JENJANG[j].nama}|${l.length ? l.length + ' karya terbit|' + JID.map((x) => J[x].pendek + ': ' + l.filter((k) => k.jenis === x).length).join('|') : 'Belum ada karya'}">${l.length || 'Kosong'}</td>`; }).join('')}</tr>`).join(''));
  }

  /* grafik lingkaran: komposisi dengan jumlah dan persen di legenda (legenda sekaligus tabelnya) */
  const WARNA_JENJANG = { PAUD: '#6A4CE2', SD: '#0AA06E', SMP: '#EE7FAC' };
  const WARNA_STATUS = { baru: '#2F7DB5', terbit: '#1D8A5F', revisi: '#D0951F', ditolak: '#B8352F' }; // merah dan hijau tidak bersebelahan
  const persen = (v, t) => t ? Math.round(v / t * 100) : 0;
  function donat(judul, isi, total, ket) {
    const R = 42, K = 2 * Math.PI * R, ada = isi.filter((x) => x.n), celah = ada.length > 1 ? 1.6 : 0;
    let jalan = 0;
    const seg = ada.map((x) => { const pj = x.n / total * K, c = `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${x.w}" stroke-width="15" stroke-dasharray="${Math.max(0.01, pj - celah).toFixed(2)} ${K.toFixed(2)}" stroke-dashoffset="${(-jalan).toFixed(2)}" tabindex="0" data-tip="${esc(x.t)}|${angka(x.n)} karya, ${persen(x.n, total)}%${x.sub ? '|' + esc(x.sub) : ''}"><title>${esc(x.t)}: ${x.n} karya</title></circle>`; jalan += pj; return c; }).join('');
    return `<section class="panel donat"><h2>${judul}</h2><div class="donat-isi"><svg viewBox="0 0 120 120" role="img" aria-label="${judul}: ${ada.map((x) => `${x.t} ${x.n}`).join(', ') || 'belum ada data'}"><circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--garis2)" stroke-width="15"/><g transform="rotate(-90 60 60)">${seg}</g><text x="60" y="60" class="donat-angka">${angka(total)}</text><text x="60" y="76" class="donat-ket">${ket}</text></svg>
      <ul class="donat-legenda">${isi.map((x) => `<li${x.n ? '' : ' class="nol"'}><i style="background:${x.w}">${x.ikon ? ikon(x.ikon) : ''}</i><span>${esc(x.t)}${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span><b>${angka(x.n)}</b><em>${persen(x.n, total)}%</em></li>`).join('')}</ul></div></section>`;
  }
  /* karya atau kreator per kecamatan: batang mendatar, yang terbit dan yang belum bertumpuk */
  const W_TERBIT = '#1D6B4F', W_BELUM = '#A9C9BC';
  let ukur = 'karya';
  function perKecamatan(d) {
    const l = D.KECAMATAN.map((k) => {
      const x = d.filter((y) => y.guru.kecamatan === k), g = new Set(x.map(Dsb.idGuru)), gt = new Set(x.filter((y) => y.status === 'terbit').map(Dsb.idGuru));
      return { k, kn: x.length, kt: x.filter((y) => y.status === 'terbit').length, gn: g.size, gt: gt.size };
    });
    const kr = ukur === 'kreator', n = (x) => kr ? x.gn : x.kn, t = (x) => kr ? x.gt : x.kt, sat = kr ? 'kreator' : 'karya';
    l.sort((a, b) => n(b) - n(a) || t(b) - t(a) || a.k.localeCompare(b.k));
    const m = Math.max(1, ...l.map(n));
    const tip = (x) => kr ? `Kecamatan ${x.k}|${x.gn} kreator mengirim karya|${x.gt} punya karya terbit|${x.gn - x.gt} belum punya karya terbit|${x.kn} karya masuk` : `Kecamatan ${x.k}|${x.kn} karya masuk|${x.kt} terbit|${x.kn - x.kt} belum terbit|${x.gn} kreator`;
    return `${legenda(kr ? [[W_TERBIT, 'Punya karya terbit'], [W_BELUM, 'Belum ada yang terbit']] : [[W_TERBIT, 'Terbit'], [W_BELUM, 'Belum terbit']])}<ul class="batang-kec" aria-label="Jumlah ${sat} per kecamatan">${l.map((x) => `<li tabindex="0" data-tip="${tip(x)}"><span class="bk-nama">${x.k}</span><span class="bk-rel">${t(x) ? `<i style="width:${t(x) / m * 100}%;background:${W_TERBIT}"></i>` : ''}${n(x) - t(x) ? `<i style="width:${(n(x) - t(x)) / m * 100}%;background:${W_BELUM}"></i>` : ''}</span><b>${n(x)}</b></li>`).join('')}</ul>
      <details class="lihat-tabel"><summary>Lihat sebagai tabel</summary>${tabel(['Kecamatan', ['Karya masuk', 'ang'], ['Karya terbit', 'ang'], ['Kreator', 'ang'], ['Kreator dengan karya terbit', 'ang']], l.map((x) => `<tr><th scope="row">${x.k}</th><td class="ang">${x.kn}</td><td class="ang">${x.kt}</td><td class="ang">${x.gn}</td><td class="ang">${x.gt}</td></tr>`).join(''))}</details>`;
  }
  const saklarKec = () => `<div class="saklar" role="group" aria-label="Tampilkan">${[['karya', 'Jumlah karya'], ['kreator', 'Jumlah kreator']].map(([i, t]) => `<button type="button" data-ukur="${i}" aria-pressed="${ukur === i}">${t}</button>`).join('')}</div>`;
  function pasangSaklar(d) {
    const p = $('#panel-kec');
    p.onclick = (e) => { const b = e.target.closest('[data-ukur]'); if (!b || b.dataset.ukur === ukur) return; ukur = b.dataset.ukur; p.querySelectorAll('[data-ukur]').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#grafik-kec').innerHTML = perKecamatan(d); };
  }

  periode($('#saring'), (d, f) => {
    data = d;
    const n = (st) => d.filter((k) => k.status === st).length, terbit = d.filter((k) => k.status === 'terbit'), tunggu = d.filter((k) => k.status === 'baru').sort((x, y) => x.tgl - y.tgl);
    const guru = new Set(d.map(Dsb.idGuru)).size, sekolah = new Set(d.map((k) => k.guru.sekolah)).size, kec = new Set(terbit.map((k) => k.guru.kecamatan)).size;
    const selesai = d.filter((k) => k.tglTerbit), rata = selesai.length ? selesai.reduce((t, k) => t + (k.tglTerbit - k.tgl), 0) / selesai.length / D.HARI : 0;
    const kpi = [['Karya masuk', angka(d.length), `${n('terbit')} terbit, ${n('revisi')} perlu revisi`], ['Menunggu verifikasi', angka(tunggu.length), tunggu.length ? `Paling lama ${lalu(tunggu[0].tgl)}` : 'Antrean kosong'], ['Guru berkontribusi', angka(guru), `Dari ${sekolah} sekolah`], ['Kecamatan terwakili', `${kec} dari 14`, kec < 14 ? `${14 - kec} belum punya karya terbit` : 'Semua sudah terwakili'], ['Dipakai di kelas', angka(terbit.reduce((t, k) => t + (k.dilihat || 0), 0)), 'Dihitung dari kunjungan'], ['Waktu verifikasi', selesai.length ? rata.toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' hari' : 'Belum ada', 'Rata-rata kirim sampai terbit']];
    const lihat = a.peran === 'pimpinan';
    $('#isi').innerHTML = `<dl class="kpi">${kpi.map(([t, v, k]) => `<div><dt>${t}</dt><dd>${v}</dd><dd class="kpi-ket">${k}</dd></div>`).join('')}</dl>
      <div class="tiga-donat">${donat('Jenis karya', JID.map((j) => ({ t: J[j].nama, n: d.filter((k) => k.jenis === j).length, w: J[j].warna, sub: d.filter((k) => k.jenis === j && k.status === 'terbit').length + ' terbit' })), d.length, 'karya')}${donat('Jenjang', Object.keys(D.JENJANG).map((j) => ({ t: D.JENJANG[j].nama, n: d.filter((k) => k.jenjang === j).length, w: WARNA_JENJANG[j], sub: d.filter((k) => k.jenjang === j && k.status === 'terbit').length + ' terbit' })), d.length, 'karya')}${donat('Status pemeriksaan', ['baru', 'terbit', 'revisi', 'ditolak'].map((st) => ({ t: D.STATUS[st].nama, n: n(st), w: WARNA_STATUS[st], ikon: D.STATUS[st].ikon })), d.length, 'karya')}</div>
      <div class="dua-kolom"><section class="panel dua"><h2>Karya masuk per bulan</h2>${legenda()}${tren(d)}</section><section class="panel"><h2>${lihat ? 'Menunggu verifikasi' : 'Perlu diperiksa'}</h2>${kecil(tunggu.filter((k) => lihat || k.boleh).slice(0, 4))}</section></div>
      <div class="dua-kolom"><section class="panel dua" id="panel-kec"><div class="judul-panel"><h2>Karya dan kreator per kecamatan</h2>${saklarKec()}</div><p class="bantu">Diurutkan dari yang paling banyak. Kreator adalah guru yang mengirim karya. Arahkan kursor ke batang untuk rinciannya.</p><div id="grafik-kec">${perKecamatan(d)}</div></section><section class="panel"><h2>Paling sering dipakai</h2>${palingPakai(terbit)}</section></div>
      <section class="panel"><h2>Ketersediaan karya terbit per mata pelajaran</h2><p class="bantu">Sel “Kosong” menunjukkan mata pelajaran yang belum punya karya.</p>${matriks(terbit, f.jenjang)}</section>`;
    pasangSaklar(d);
  });
});
