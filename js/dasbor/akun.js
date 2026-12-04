Kerangka.dasbor(async function (a) {
  'use strict';
  const { $, $$, esc, opsi } = U, { kepala, tabel, main } = Dsb, daftar = await S.minta('akun', {});
  const tEmail = (x) => `<button class="tbl kecil" type="button" data-email="${esc(x.pengguna)}" data-nilai="${esc(x.email || '')}">Email Google</button>`;
  main.innerHTML = kepala('Akun petugas', 'Hanya akun di daftar ini yang bisa membuka dashboard. Isi email Google agar petugas bisa masuk dengan tombol Google.') +
    `<div class="dua-kolom"><section class="panel dua"><h2>Daftar akun</h2>${tabel(['Nama', 'Peran', 'Jenjang', 'Status', 'Tindakan'], daftar.map((x) => `<tr><th scope="row">${esc(x.nama)}<small>${esc(x.pengguna)}</small>${x.email ? `<small>Google: ${esc(x.email)}</small>` : ''}</th><td>${D.PERAN[x.peran].nama}</td><td>${x.peran === 'kurator' ? x.jenjang.map((j) => D.JENJANG[j].nama).join(', ') : 'Semua'}</td><td><span class="status ${x.aktif ? 's-terbit' : 's-ditolak'}">${ikon(x.aktif ? 'cek' : 'silang')}${x.aktif ? 'Aktif' : 'Nonaktif'}</span></td><td>${x.pengguna === a.pengguna ? `<div class="aksi"><span class="bantu">Akunmu</span>${tEmail(x)}</div>` : `<div class="aksi">${tEmail(x)}<button class="tbl kecil" type="button" data-alih="${esc(x.pengguna)}" data-jadi="${x.aktif ? '' : '1'}">${x.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button><button class="tbl kecil" type="button" data-sandi="${esc(x.pengguna)}">Sandi sementara</button></div>`}</td></tr>`).join(''))}</section>
    <form class="panel formulir" id="f-akun" novalidate><h2>Tambah akun</h2><label>Nama lengkap<input name="nama" maxlength="60" autocomplete="off"></label><label>Nama pengguna<input name="user" maxlength="30" autocomplete="off" autocapitalize="none"></label><label>Kata sandi sementara<input name="sandi" type="password" autocomplete="new-password"></label><label>Peran<select name="peran">${opsi(Object.entries(D.PERAN).map(([i, p]) => [i, p.nama]), 'kurator')}</select></label><p class="bantu" id="ket-peran">${D.PERAN.kurator.ket}</p><fieldset id="jj"><legend><strong>Jenjang yang diperiksa</strong></legend><div class="centang">${Object.entries(D.JENJANG).map(([i, j]) => `<label><input type="checkbox" name="jenjang" value="${i}">${j.nama}</label>`).join('')}</div></fieldset><p class="galat" role="alert" hidden></p><p class="bantu">Pemilik akun diminta mengganti kata sandi ini saat pertama masuk.</p><button class="tbl utama">Tambah akun</button></form></div>
    <section class="panel"><h2>Hak akses tiap peran</h2>${tabel(['Kemampuan', ['Admin', 'tgh'], ['Kurator', 'tgh'], ['Pimpinan', 'tgh']], [['Melihat ringkasan dan wilayah', 1, 1, 1], ['Mengunduh data dan mencetak laporan', 1, 1, 1], ['Melihat kontak pengirim dan kode lacak', 1, 'Sesuai jenjang', 0], ['Memeriksa dan menerbitkan karya', 1, 'Sesuai jenjang', 0], ['Menarik atau menghapus karya', 1, 0, 0], ['Mengatur akun dan pengaturan', 1, 0, 0]].map(([t, ...x]) => `<tr><th scope="row">${t}</th>${x.map((y) => `<td class="tgh">${y === 1 ? 'Ya' : y === 0 ? 'Tidak' : y}</td>`).join('')}</tr>`).join(''))}</section>`;
  $$('[data-alih]').forEach((b) => { b.onclick = async () => { const v = !!b.dataset.jadi; if (await U.tekan(b, 'Menyimpan…', () => S.minta('ubahAkun', { pengguna: b.dataset.alih, aktif: v }))) { U.titip(v ? 'Akun diaktifkan' : 'Akun dinonaktifkan'); location.reload(); } }; });
  $$('[data-email]').forEach((b) => { b.onclick = () => {
    const d = document.createElement('dialog');
    d.innerHTML = `<form method="dialog" class="formulir"><h2>Email Google</h2><p>Akun <strong>${esc(b.dataset.email)}</strong> bisa masuk dashboard dengan tombol Google memakai email ini. Kosongkan untuk mematikan.</p><label>Email Google<input name="email" type="email" value="${esc(b.dataset.nilai)}" autocomplete="off" autocapitalize="none" placeholder="nama@gmail.com"></label><p class="galat" role="alert" hidden></p><div class="aksi"><button class="tbl" type="button" data-tutup>Batal</button><button class="tbl utama" type="submit">Simpan</button></div></form>`;
    const f = $('form', d), g = $('.galat', f);
    $('[data-tutup]', d).onclick = () => d.close(); d.onclose = () => d.remove();
    f.onsubmit = async (e) => { e.preventDefault(); const sb = $('[type=submit]', f); g.hidden = true; sb.disabled = true; try { await S.minta('ubahAkun', { pengguna: b.dataset.email, email: f.elements.email.value.trim() }); U.titip('Email Google disimpan'); location.reload(); } catch (x) { sb.disabled = false; g.textContent = x.galat ? x.message : 'Belum berhasil. Coba lagi.'; g.hidden = false; } };
    document.body.append(d); d.showModal();
  }; });
  $$('[data-sandi]').forEach((b) => { b.onclick = async () => {
    if (!await U.tanya({ judul: 'Buat kata sandi sementara?', isi: `Kata sandi lama ${b.dataset.sandi} tidak berlaku lagi, dan pemiliknya diminta menggantinya saat masuk.`, ya: 'Buat sandi sementara' })) return;
    let h; const lama = b.innerHTML;
    if (!await U.tekan(b, 'Membuat…', async () => { h = await S.minta('sandiAkun', { pengguna: b.dataset.sandi }); })) return;
    b.disabled = false; b.innerHTML = lama;
    const d = document.createElement('dialog');
    d.innerHTML = `<h2>Kata sandi sementara</h2><p>Untuk <strong>${esc(b.dataset.sandi)}</strong>. Catat sekarang, karena tidak ditampilkan lagi.</p><p class="sandi-tampil">${esc(h.sandi)}</p><div class="aksi"><button class="tbl" type="button" data-salin>${ikon('salin')}Salin</button><button class="tbl utama" type="button" data-tutup>Selesai</button></div>`;
    $('[data-salin]', d).onclick = () => U.salin(h.sandi, 'Kata sandi disalin'); $('[data-tutup]', d).onclick = () => d.close(); d.onclose = () => location.reload();
    document.body.append(d); d.showModal();
  }; });
  const f = $('#f-akun'), e = f.elements, g = $('.galat', f);
  e.peran.onchange = () => { $('#ket-peran').textContent = D.PERAN[e.peran.value].ket; $('#jj').hidden = e.peran.value !== 'kurator'; };
  f.onsubmit = async (ev) => {
    ev.preventDefault(); const jj = $$('[name=jenjang]:checked', f).map((x) => x.value), b = $('button.utama', f), lama = b.innerHTML;
    g.hidden = true; b.disabled = true; b.textContent = 'Menyimpan…';
    try { await S.minta('tambahAkun', { nama: e.nama.value, pengguna: e.user.value, sandi: e.sandi.value, peran: e.peran.value, jenjang: jj }); U.titip('Akun ditambahkan'); location.reload(); } catch (x) { b.disabled = false; b.innerHTML = lama; g.textContent = x.galat ? x.message : 'Belum berhasil. Coba lagi.'; g.hidden = false; }
  };
});
