/* Cerita dari kelas: pengalaman guru memakai karya. Baru tampil di halaman karya setelah disetujui admin. */
Kerangka.dasbor(async function () {
  'use strict';
  const { esc, lalu, $ } = U, { kepala, main } = Dsb;
  let l = await S.minta('cerita', {});

  function kartu(c) {
    const karya = c.judul ? `<a href="tinjau.html?id=${esc(c.karya)}">${esc(c.judul)}</a>` : 'Karya sudah dihapus';
    const tombol = c.status === 'menunggu'
      ? `<button class="tbl" type="button" data-status="ditolak">${ikon('silang')}Tolak</button><button class="tbl utama" type="button" data-status="tampil">${ikon('cek')}Tampilkan</button>`
      : c.status === 'tampil' ? `<button class="tbl" type="button" data-status="ditolak">${ikon('silang')}Sembunyikan</button>` : `<button class="tbl" type="button" data-status="tampil">${ikon('cek')}Tampilkan</button>`;
    const ket = c.status === 'menunggu' ? `Dikirim ${lalu(c.dikirim)}` : `${c.status === 'tampil' ? 'Ditampilkan' : 'Ditolak'} oleh ${esc(c.oleh)} ${lalu(c.diputuskan)}`;
    return `<article class="panel kartu-cerita ${c.status}" data-id="${esc(c.id)}"><p class="us-jenis">Tentang karya ${karya}${c.guru ? ` oleh ${esc(c.guru)}` : ''}</p>
      <blockquote>${esc(c.isi)}</blockquote><p class="bantu"><b>${esc(c.nama)}</b>${c.sekolah ? ', ' + esc(c.sekolah) : ''}. ${ket}.</p>
      <div class="aksi">${tombol}</div></article>`;
  }

  function gambar() {
    const t = l.filter((c) => c.status === 'menunggu'), y = l.filter((c) => c.status === 'tampil'), x = l.filter((c) => c.status === 'ditolak');
    main.innerHTML = kepala('Cerita dari kelas', 'Guru lain menceritakan pengalamannya memakai karya di kelas. Cerita baru tampil di halaman karya setelah Anda setujui.')
      + `<h2 class="sub-dasbor">Menunggu persetujuan (${t.length})</h2>`
      + (t.length ? t.map(kartu).join('') : '<section class="panel"><p class="bantu">Tidak ada cerita yang menunggu. Cerita baru dari guru akan muncul di sini.</p></section>')
      + (y.length ? `<details class="panel us-riwayat"><summary>Sedang tampil (${y.length})</summary>${y.map(kartu).join('')}</details>` : '')
      + (x.length ? `<details class="panel us-riwayat"><summary>Ditolak dalam 60 hari terakhir (${x.length})</summary>${x.map(kartu).join('')}</details>` : '');
    const b = document.querySelector('#menu a[href="cerita.html"]'), n = t.length;
    if (b) { let e = $('b', b); if (!n) { if (e) e.remove(); } else { if (!e) { e = document.createElement('b'); b.append(e); } e.textContent = n; } }
  }

  main.onclick = async (e) => {
    const b = e.target.closest('[data-status]'); if (!b) return;
    const k = b.closest('[data-id]'), tombol = k.querySelectorAll('button'), st = b.dataset.status;
    tombol.forEach((x) => { x.disabled = true; });
    try {
      l = await S.ubah('putuskanCerita', { id: k.dataset.id, status: st });
      U.pesan(st === 'tampil' ? 'Cerita tampil di halaman karya.' : 'Cerita tidak ditampilkan.');
      gambar();
    } catch (x) { U.pesan(x.galat ? x.message : 'Belum berhasil. Coba lagi.'); tombol.forEach((y) => { y.disabled = false; }); }
  };
  gambar();
});
