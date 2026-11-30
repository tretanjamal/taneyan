(function () {
  'use strict';
  const a = Kerangka.dasbor(); if (!a) return;
  const { $, esc, opsi, tglPendek, param, alamat, jenis } = U, { J, JID, kepala, tabel, csv, main } = Dsb, PER = 12;
  const f = { q: param.get('q') || '', status: param.get('status') in D.STATUS ? param.get('status') : '', jenis: param.get('jenis') in J ? param.get('jenis') : '', jenjang: param.get('jenjang') in D.JENJANG ? param.get('jenjang') : '', kec: D.KECAMATAN.includes(param.get('kec')) ? param.get('kec') : '' };
  let hal = 0;
  main.innerHTML = kepala('Semua karya', '', `<button class="tbl" type="button" id="csv">${ikon('unduh')}Unduh data</button>`) + `<form class="saring-dasbor lima" id="sd" role="search"><label class="cari">Cari<input name="q" type="search" value="${esc(f.q)}" placeholder="Judul, guru, sekolah, atau kode"></label><label>Status<select name="status">${opsi(Object.entries(D.STATUS).map(([i, x]) => [i, x.nama]), f.status, 'Semua status')}</select></label><label>Jenis<select name="jenis">${opsi(JID.map((i) => [i, J[i].pendek]), f.jenis, 'Semua jenis')}</select></label><label>Jenjang<select name="jenjang">${opsi(Object.entries(D.JENJANG).map(([i, j]) => [i, j.nama]), f.jenjang, 'Semua jenjang')}</select></label><label>Kecamatan<select name="kec">${opsi(D.KECAMATAN, f.kec, 'Semua kecamatan')}</select></label></form><div id="tbl"></div>`;
  const t = $('#tbl'), fm = $('#sd');
  const saring = () => S.db.karya.filter((k) => (!f.status || k.status === f.status) && (!f.jenis || k.jenis === f.jenis) && (!f.jenjang || k.jenjang === f.jenjang) && (!f.kec || k.guru.kecamatan === f.kec) && (!f.q || [k.judul, k.mapel, k.guru.nama, k.guru.sekolah, S.bolehPeriksa(a, k) ? k.id : ''].join(' ').toLowerCase().includes(f.q.toLowerCase()))).sort((x, y) => y.tgl - x.tgl);
  function gambar() {
    const l = saring(), n = Math.max(1, Math.ceil(l.length / PER)); hal = Math.min(hal, n - 1);
    t.innerHTML = l.length ? `<section class="panel">${tabel(['Karya', 'Jenis', 'Guru dan sekolah', 'Kecamatan', 'Dikirim', ['Dipakai', 'ang'], 'Status'], l.slice(hal * PER, hal * PER + PER).map((k) => `<tr><th scope="row"><div class="sampul-kecil">${Grafis.sampul(k)}<span><a href="tinjau.html?id=${k.id}">${esc(k.judul)}</a><small>${esc(k.mapel)}, ${esc(k.kelas)}</small></span></div></th><td class="tak-patah">${jenis(k.jenis)}</td><td>${esc(k.guru.nama)}<small>${esc(k.guru.sekolah)}</small></td><td>${esc(k.guru.kecamatan)}</td><td class="tak-patah">${tglPendek(k.tgl)}</td><td class="ang">${k.dipakai}</td><td>${U.status(k.status)}</td></tr>`).join(''), 't-karya')}<div class="halaman-tabel"><p role="status">${hal * PER + 1} sampai ${Math.min(l.length, hal * PER + PER)} dari ${l.length} karya</p><div class="aksi"><button class="tbl" type="button" data-h="-1" ${hal ? '' : 'disabled'}>Sebelumnya</button><button class="tbl" type="button" data-h="1" ${hal < n - 1 ? '' : 'disabled'}>Berikutnya</button></div></div></section>` : '<div class="kosong"><h2>Tidak ada karya yang cocok</h2><p>Ubah kata kunci atau hapus salah satu saringan.</p></div>';
    alamat(f);
  }
  t.onclick = (e) => { const b = e.target.closest('[data-h]'); if (b) { hal += +b.dataset.h; gambar(); } };
  fm.onsubmit = (e) => e.preventDefault(); fm.oninput = (e) => { f[e.target.name] = e.target.value.trim(); hal = 0; gambar(); };
  $('#csv').onclick = () => csv(saring());
  gambar();
})();
