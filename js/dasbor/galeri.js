/* Galeri kelas: foto pemanfaatan karya. Baru tampil di portal setelah disetujui admin. */
Kerangka.dasbor(async function () {
  'use strict';
  const { esc, lalu, $ } = U, { kepala, main } = Dsb;
  let l = await S.minta('galeri', {});

  function kartu(x) {
    const b = (st, i, t, k) => `<button class="tbl${k || ''}" type="button" data-status="${st}">${ikon(i)}${t}</button>`;
    const hapus = b('hapus', 'hapus', 'Hapus', ' bahaya-garis');
    const tombol = x.status === 'menunggu' ? hapus + b('ditolak', 'silang', 'Tolak') + b('tampil', 'cek', 'Tampilkan', ' utama') : x.status === 'tampil' ? hapus + b('ditolak', 'silang', 'Sembunyikan') : hapus + b('tampil', 'cek', 'Tampilkan');
    const ket = x.status === 'menunggu' ? `Dikirim ${lalu(x.dikirim)}` : `${x.status === 'tampil' ? 'Ditampilkan' : 'Ditolak'} oleh ${esc(x.oleh)} ${lalu(x.diputuskan)}`;
    return `<article class="panel kartu-galeri" data-id="${esc(x.id)}"><img data-sampul="G:${esc(x.id)}" data-versi="${esc(x.gambar)}" alt="Foto dari ${esc(x.nama)}" hidden>
      <div><p class="us-jenis">Karya ${x.judul ? `<a href="tinjau.html?id=${esc(x.karya)}">${esc(x.judul)}</a>` : 'sudah dihapus'}</p>${x.keterangan ? `<p>${esc(x.keterangan)}</p>` : ''}<p class="bantu"><b>${esc(x.nama)}</b>, ${esc(x.sekolah)}. ${ket}.</p><div class="aksi">${tombol}</div></div></article>`;
  }
  function gambar() {
    const t = l.filter((x) => x.status === 'menunggu'), y = l.filter((x) => x.status === 'tampil'), n = l.filter((x) => x.status === 'ditolak');
    main.innerHTML = kepala('Galeri kelas', 'Foto karya dipakai di ruang kelas. Foto baru tampil di portal setelah Anda setujui.')
      + `<h2 class="sub-dasbor">Menunggu persetujuan (${t.length})</h2>` + (t.length ? t.map(kartu).join('') : '<section class="panel"><p class="bantu">Tidak ada foto yang menunggu.</p></section>')
      + (y.length ? `<h2 class="sub-dasbor">Sedang tampil (${y.length})</h2>${y.map(kartu).join('')}` : '')
      + (n.length ? `<details class="panel us-riwayat"><summary>Ditolak dalam 60 hari terakhir (${n.length})</summary>${n.map(kartu).join('')}</details>` : '');
    const b = document.querySelector('#menu a[href="galeri.html"]');
    if (b) { let e = $('b', b); if (!t.length) { if (e) e.remove(); } else { if (!e) { e = document.createElement('b'); b.append(e); } e.textContent = t.length; } }
  }
  main.onclick = async (e) => {
    const b = e.target.closest('[data-status]'); if (!b) return;
    const id = b.closest('[data-id]').dataset.id, st = b.dataset.status;
    if (st === 'hapus' && !await U.tanya({ judul: 'Hapus foto ini?', isi: 'Foto dibuang dari Spreadsheet dan tidak bisa dikembalikan.', ya: 'Hapus foto', bahaya: true })) return;
    if (await U.tekan(b, 'Menyimpan…', async () => { l = await S.ubah('putuskanGaleri', { id, status: st }); })) { U.pesan({ tampil: 'Foto tampil di galeri.', ditolak: 'Foto tidak ditampilkan.', hapus: 'Foto dihapus.' }[st]); gambar(); }
  };
  gambar();
});
