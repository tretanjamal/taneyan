/* Usulan perubahan dari guru: karya dan data diri baru berlaku di Taneyan setelah disetujui admin. */
Kerangka.dasbor(async function () {
  'use strict';
  const { esc, lalu, $ } = U, { kepala, main } = Dsb;
  const LABEL = { judul: 'Judul', jenjang: 'Jenjang', kelas: 'Fase', mapel: 'Mata pelajaran', topik: 'Topik', deskripsi: 'Deskripsi', tujuan: 'Tujuan pembelajaran', petunjuk: 'Petunjuk bermain', durasi: 'Durasi', sampul: 'Gambar sampul',
    nama: 'Nama lengkap', sekolah: 'Nama sekolah', kecamatan: 'Kecamatan', kontak: 'Nomor WhatsApp', email: 'Email belajar.id', kepegawaian: 'Status kepegawaian', nip: 'NIP atau NUPTK', foto: 'Foto' };
  const nilai = (n, v) => n === 'jenjang' ? (D.JENJANG[v] || {}).nama || v : n === 'kepegawaian' ? ({ asn: 'ASN (PNS atau PPPK)', non: 'Non-ASN' })[v] || v : v;
  const teks = (n, v) => { const t = nilai(n, v || ''); return t ? esc(t) : '<span class="bantu">Kosong</span>'; };
  const gambar = (g, n) => g ? `<img class="us-${n}" src="${esc(g)}" alt="">` : '<span class="bantu">Tidak ada</span>';
  let l = await S.minta('usulan', {});

  function kartu(u) {
    const tunggu = u.status === 'menunggu';
    const baris = Object.keys(u.data).map((n) => n === 'sampul' || n === 'foto'
      ? `<tr><th scope="row">${LABEL[n]}</th><td>${tunggu ? gambar(u.gambarLama, n) : 'Gambar lama'}</td><td>${tunggu ? gambar(u.gambarBaru, n) : 'Gambar baru'}</td></tr>`
      : `<tr><th scope="row">${LABEL[n] || esc(n)}</th><td class="us-lama">${teks(n, u.lama[n])}</td><td class="us-baru">${teks(n, u.data[n])}</td></tr>`).join('');
    const sasaran = u.jenis === 'karya' ? (u.karya ? `<a href="tinjau.html?id=${esc(u.sasaran)}">${esc(u.karya.judul)}</a>` : 'Karya sudah dihapus') : esc(u.guru.nama || 'Data diri guru');
    const putusan = `<p class="us-putusan ${u.status}">${ikon(u.status === 'disetujui' ? 'cek' : 'silang')}<span>${u.status === 'disetujui' ? 'Disetujui' : 'Ditolak'} oleh ${esc(u.oleh)} ${lalu(u.diputuskan)}${u.catatan ? `. Catatan: ${esc(u.catatan)}` : ''}</span></p>`;
    return `<article class="panel usulan" data-id="${esc(u.id)}"><p class="us-jenis">${u.jenis === 'karya' ? 'Perubahan karya' : 'Perubahan data diri'}</p><h2>${sasaran}</h2>
      <p class="bantu">${esc(u.guru.nama)}${u.guru.sekolah ? ', ' + esc(u.guru.sekolah) : ''}. Diajukan ${lalu(u.diajukan)}.</p>
      <div class="gulir"><table class="us-tabel"><thead><tr><th scope="col">Bagian</th><th scope="col">Sebelumnya</th><th scope="col">Diusulkan</th></tr></thead><tbody>${baris}</tbody></table></div>
      ${tunggu ? `<form class="us-putus" novalidate><label>Catatan untuk guru<textarea name="catatan" rows="2" maxlength="300" placeholder="Wajib diisi bila ditolak, misalnya alasan dan apa yang perlu diperbaiki"></textarea></label><p class="galat" role="alert" hidden></p>
        <div class="aksi"><button class="tbl" type="button" data-setuju="0">${ikon('silang')}Tolak</button><button class="tbl utama" type="button" data-setuju="1">${ikon('cek')}Setujui</button></div></form>` : putusan}</article>`;
  }

  function gambarHalaman() {
    const t = l.filter((u) => u.status === 'menunggu'), s = l.filter((u) => u.status !== 'menunggu');
    main.innerHTML = kepala('Usulan perubahan', 'Perubahan karya dan data diri yang diajukan guru. Baru berlaku di Taneyan setelah disetujui.')
      + (t.length ? t.map(kartu).join('') : '<section class="panel"><p class="bantu">Tidak ada usulan yang menunggu. Usulan baru dari guru akan muncul di sini.</p></section>')
      + (s.length ? `<details class="panel us-riwayat"><summary>Sudah diputuskan dalam 30 hari terakhir (${s.length})</summary>${s.map(kartu).join('')}</details>` : '');
    const b = document.querySelector('#menu a[href="usulan.html"]'), n = t.length;
    if (b) { let x = $('b', b); if (!n) { if (x) x.remove(); } else { if (!x) { x = document.createElement('b'); b.append(x); } x.textContent = n; } }
  }

  main.onclick = async (e) => {
    const b = e.target.closest('[data-setuju]'); if (!b) return;
    const f = b.closest('form'), g = $('.galat', f), setuju = b.dataset.setuju === '1', catatan = f.elements.catatan.value.trim(), tombol = f.querySelectorAll('button');
    g.hidden = true;
    if (!setuju && !catatan) { g.textContent = 'Tulis alasan penolakan agar guru tahu apa yang perlu diperbaiki.'; g.hidden = false; f.elements.catatan.focus(); return; }
    tombol.forEach((x) => { x.disabled = true; });
    try {
      l = await S.ubah('putuskanUsulan', { id: b.closest('[data-id]').dataset.id, setuju, catatan });
      U.pesan(setuju ? 'Perubahan disetujui dan sudah berlaku di Taneyan.' : 'Usulan ditolak. Guru bisa membaca alasannya di halaman akunnya.');
      gambarHalaman();
    } catch (x) { g.textContent = x.galat ? x.message : 'Belum berhasil. Coba lagi.'; g.hidden = false; tombol.forEach((y) => { y.disabled = false; }); }
  };
  gambarHalaman();
});
