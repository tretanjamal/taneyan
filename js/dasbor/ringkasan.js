(function () {
  'use strict';
  const a = Kerangka.dasbor(); if (!a) return;
  const { $, esc, angka, tgl, lalu, ke } = U, { J, JID, kepala, tabel, legenda, periode, csv, main } = Dsb;
  let data = [];
  main.innerHTML = kepala('Ringkasan', `Keadaan per ${tgl(Date.now())}`, `<button class="tbl" type="button" id="cetak">${ikon('cetak')}Cetak laporan</button><button class="tbl" type="button" id="csv">${ikon('unduh')}Unduh data</button>`) + '<div id="saring"></div><div id="isi"></div>';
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
    const l = t.slice().sort((x, y) => y.dipakai - x.dipakai).slice(0, 8), m = Math.max(1, ...l.map((k) => k.dipakai));
    return l.length ? `<ul class="batang">${l.map((k) => `<li><a href="${ke('halaman/karya.html', { id: k.id })}" data-tip="${esc(k.judul)}|Dipakai ${k.dipakai} kali|${esc(k.mapel)}, ${esc(k.kelas)}"><span>${esc(k.judul)}</span><span class="batang-rel"><i style="width:${k.dipakai / m * 100}%"></i></span><b>${k.dipakai}</b></a></li>`).join('')}</ul>` : '<p class="bantu">Belum ada karya terbit pada saringan ini.</p>';
  }
  function matriks(t, jenjang) {
    const js = jenjang ? [jenjang] : Object.keys(D.JENJANG), mp = [...new Set(js.flatMap((j) => D.JENJANG[j].mapel))];
    return tabel(['Mata pelajaran', ...js.map((j) => [D.JENJANG[j].nama, 'tgh'])], mp.map((m) => `<tr><th scope="row">${m}</th>${js.map((j) => { if (!D.JENJANG[j].mapel.includes(m)) return '<td class="tak-ada"><span class="sr">Tidak ada mapel ini</span></td>'; const l = t.filter((k) => k.mapel === m && k.jenjang === j); return `<td class="sel r${Math.min(4, l.length)}" data-tip="${m}, ${D.JENJANG[j].nama}|${l.length ? l.length + ' karya terbit|' + JID.map((x) => J[x].pendek + ': ' + l.filter((k) => k.jenis === x).length).join('|') : 'Belum ada karya'}">${l.length || 'Kosong'}</td>`; }).join('')}</tr>`).join(''));
  }

  periode($('#saring'), (d, f) => {
    data = d;
    const n = (st) => d.filter((k) => k.status === st).length, terbit = d.filter((k) => k.status === 'terbit'), tunggu = d.filter((k) => k.status === 'baru').sort((x, y) => x.tgl - y.tgl);
    const guru = new Set(d.map((k) => k.guru.nama)).size, sekolah = new Set(d.map((k) => k.guru.sekolah)).size, kec = new Set(terbit.map((k) => k.guru.kecamatan)).size;
    const selesai = d.filter((k) => k.tglTerbit), rata = selesai.length ? selesai.reduce((t, k) => t + (k.tglTerbit - k.tgl), 0) / selesai.length / D.HARI : 0;
    const kpi = [['Karya masuk', angka(d.length), `${n('terbit')} terbit, ${n('revisi')} perlu revisi`], ['Menunggu verifikasi', angka(tunggu.length), tunggu.length ? `Paling lama ${lalu(tunggu[0].tgl)}` : 'Antrean kosong'], ['Guru berkontribusi', angka(guru), `Dari ${sekolah} sekolah`], ['Kecamatan terwakili', `${kec} dari 14`, kec < 14 ? `${14 - kec} belum punya karya terbit` : 'Semua sudah terwakili'], ['Dipakai di kelas', angka(terbit.reduce((t, k) => t + k.dipakai, 0)), 'Kali ditandai guru'], ['Waktu verifikasi', selesai.length ? rata.toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' hari' : 'Belum ada', 'Rata-rata kirim sampai terbit']];
    const lihat = a.peran === 'pimpinan';
    $('#isi').innerHTML = `<dl class="kpi">${kpi.map(([t, v, k]) => `<div><dt>${t}</dt><dd>${v}</dd><dd class="kpi-ket">${k}</dd></div>`).join('')}</dl>
      <div class="dua-kolom"><section class="panel dua"><h2>Karya masuk per bulan</h2>${legenda()}${tren(d)}</section><section class="panel"><h2>${lihat ? 'Menunggu verifikasi' : 'Perlu diperiksa'}</h2>${kecil(tunggu.filter((k) => lihat || S.bolehPeriksa(a, k)).slice(0, 4))}</section></div>
      <div class="dua-kolom"><section class="panel dua"><h2>Ketersediaan karya terbit per mata pelajaran</h2><p class="bantu">Sel “Kosong” menunjukkan mata pelajaran yang belum punya karya.</p>${matriks(terbit, f.jenjang)}</section><section class="panel"><h2>Paling sering dipakai</h2>${palingPakai(terbit)}</section></div>`;
  });
})();
