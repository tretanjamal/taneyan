Kerangka.dasbor(async function (a) {
  'use strict';
  const { esc, lalu, jenis } = U, { kepala, main } = Dsb, l = Kerangka.antrean(), rev = S.semua().filter((k) => k.status === 'revisi' && k.boleh);
  main.innerHTML = kepala('Antrean verifikasi', 'Diurutkan dari yang paling lama menunggu.') +
    (l.length ? `<ul class="antrean">${l.map((k) => `<li><a href="tinjau.html?id=${k.id}">${Grafis.sampul(k)}<span class="antrean-isi">${jenis(k.jenis)}<strong>${esc(k.judul)}</strong><span>${esc(k.mapel)}, ${esc(k.kelas)}</span><span>${esc(k.guru.nama)}, ${esc(k.guru.sekolah)}</span></span><span class="antrean-waktu">${k.ulang ? '<b>Revisi</b>' : ''}Dikirim ${lalu(k.tgl)}</span><span class="tbl">Periksa</span></a></li>`).join('')}</ul>` : '<div class="kosong"><h2>Semua karya sudah diperiksa</h2><p>Karya baru dari guru akan muncul di sini.</p></div>') +
    (rev.length ? `<h2 class="sub">Menunggu perbaikan dari guru</h2><ul class="antrean">${rev.map((k) => `<li><a href="tinjau.html?id=${k.id}">${Grafis.sampul(k)}<span class="antrean-isi">${jenis(k.jenis)}<strong>${esc(k.judul)}</strong><span>${esc(k.guru.nama)}, ${esc(k.guru.sekolah)}</span></span>${U.status('revisi')}</a></li>`).join('')}</ul>` : '');
});
