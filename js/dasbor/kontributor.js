/* Akun guru (kontributor): daftar, kiriman lama menjadi akun, sandi sementara, dan pesan WhatsApp. */
Kerangka.dasbor(async function () {
  'use strict';
  const { $, $$, esc, angka, tgl } = U, { kepala, tabel, main } = Dsb;
  /* sandi sementara hanya dikirim server sekali; disimpan di tab ini sampai pesan WhatsApp terkirim */
  const SIMPAN = 'taneyan.sandiGuru', ambil = () => { try { return JSON.parse(sessionStorage.getItem(SIMPAN)) || {}; } catch (e) { return {}; } };
  const taruh = (o) => { try { sessionStorage.setItem(SIMPAN, JSON.stringify(o)); } catch (e) { /* abaikan */ } };
  const alamatAkun = new URL(U.ke('halaman/akun.html'), location.href).href;
  const pesan = (x, sandi, n) => `Assalamu'alaikum Bapak/Ibu ${x.nama},

Taneyan (Tempat Aneka Karya Pembelajaran) kini memakai akun guru.${n ? ` Semua karya yang pernah Bapak/Ibu kirim (${n} karya) sudah dikumpulkan dalam satu akun.` : ''}

Alamat: ${alamatAkun}
Nama pengguna: ${x.pengguna}
Kata sandi sementara: ${sandi}

Setelah masuk, Bapak/Ibu diminta membuat kata sandi sendiri. Di Akun saya, Bapak/Ibu bisa melengkapi data, memantau status karya, dan mengirim karya baru.

Salam,
Admin Taneyan`;
  const tautanWa = (x, sandi, n) => /^62\d{8,13}$/.test(x.kontak || '') ? `https://wa.me/${x.kontak}?text=${encodeURIComponent(pesan(x, sandi, n))}` : '';

  let data = await S.minta('kontributor', {}), cari = '';
  function gambar() {
    const s = ambil(), l = data.kontributor.filter((x) => !cari || (x.nama + ' ' + x.pengguna + ' ' + x.sekolah + ' ' + x.kecamatan).toLowerCase().includes(cari)).sort((a, b) => (b.terdaftar || 0) - (a.terdaftar || 0));
    const tunggu = data.kontributor.filter((x) => s[x.id]);
    const keadaan = (x) => !x.aktif ? ['s-ditolak', 'silang', 'Nonaktif'] : x.wajibGanti ? ['s-revisi', 'kunci', 'Belum ganti sandi'] : !x.lengkap ? ['s-baru', 'orang', 'Data belum lengkap'] : ['s-terbit', 'cek', 'Aktif'];
    main.innerHTML = kepala('Akun guru', 'Guru masuk ke akun untuk mengirim karya. Satu guru satu akun, semua karyanya terkumpul di sana.') +
      `${data.belumBerakun ? `<section class="panel sorot-panel"><h2>${angka(data.belumBerakun)} kiriman lama belum punya akun</h2><p>Kiriman dari sebelum ada akun dikelompokkan per guru menurut email belajar.id, atau nomor WhatsApp bila email kosong. Setiap guru mendapat satu akun berisi semua karyanya. Nama pengguna memakai email itu, dan kata sandi sementara dibuat acak untuk dikirim lewat WhatsApp. Karya tidak diubah atau dihapus.</p><button class="tbl utama" type="button" id="pindah">${ikon('orang')}Buatkan akun untuk kiriman lama</button></section>` : ''}
      ${tunggu.length ? `<section class="panel sorot-panel hijau"><h2>${ikon('wa')}${angka(tunggu.length)} guru menunggu pesan WhatsApp</h2><p class="bantu">Tekan tombol kirim, WhatsApp terbuka dengan pesan berisi nama pengguna dan kata sandi sementara. Kata sandi ini hanya tersimpan di tab ini, jadi kirim sebelum menutupnya. Bila terlanjur tertutup, buat sandi sementara baru.</p>${tabel(['Guru', ['Karya', 'ang'], 'Nama pengguna', 'Kirim'], tunggu.map((x) => { const u = tautanWa(x, s[x.id].sandi, x.karya); return `<tr><th scope="row">${esc(x.nama)}<small>${esc(x.sekolah)}</small></th><td class="ang">${angka(x.karya)}</td><td>${esc(x.pengguna)}</td><td>${u ? `<a class="tbl wa kecil" href="${u}" target="_blank" rel="noopener noreferrer" data-kabar="${x.id}">${ikon('wa')}Kirim pesan</a>` : `<span class="bantu">Nomor WhatsApp tidak sah. Sandi: <b>${esc(s[x.id].sandi)}</b></span>`}</td></tr>`; }).join(''))}</section>` : ''}
      <section class="panel"><div class="kepala-panel"><h2>Daftar akun guru (${angka(data.kontributor.length)})</h2><label class="cari-panel"><span class="sr">Cari guru</span><input type="search" id="cari" placeholder="Cari nama, sekolah, atau kecamatan" value="${esc(cari)}"></label></div>
      ${l.length ? tabel(['Guru', 'Nama pengguna', ['Karya', 'ang'], 'Status', 'Pesan WhatsApp', 'Tindakan'], l.map((x) => { const [k, i, t] = keadaan(x); return `<tr><th scope="row">${esc(x.nama)}<small>${esc([x.sekolah, x.kecamatan].filter(Boolean).join(', '))}</small></th><td>${esc(x.pengguna)}${x.google ? '<small>Tertaut Google</small>' : ''}</td><td class="ang"><a href="${U.ke('dasbor/karya.html', { q: x.nama })}">${angka(x.karya)}</a></td><td><span class="status ${k}">${ikon(i)}${t}</span></td><td>${x.pesanWa ? `<span class="bantu">Terkirim ${tgl(x.pesanWa)}</span>` : '<span class="bantu">Belum</span>'}</td><td><div class="aksi"><button class="tbl kecil" type="button" data-sandi="${x.id}">Sandi sementara</button><button class="tbl kecil" type="button" data-alih="${x.id}" data-jadi="${x.aktif ? '' : '1'}">${x.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button></div></td></tr>`; }).join('')) : `<p class="bantu">${data.kontributor.length ? 'Tidak ada yang cocok dengan pencarian.' : 'Belum ada akun guru.'}</p>`}</section>`;

    const cr = $('#cari'); cr.oninput = () => { cari = cr.value.trim().toLowerCase(); const p = cr.selectionStart; gambar(); const c2 = $('#cari'); c2.focus(); c2.setSelectionRange(p, p); };
    const pd = $('#pindah');
    if (pd) pd.onclick = async () => {
      if (!await U.tanya({ judul: 'Buatkan akun untuk kiriman lama?', isi: `${angka(data.belumBerakun)} kiriman akan ditautkan ke akun gurunya. Guru yang sudah punya akun dengan email yang sama langsung ditautkan tanpa akun baru.`, ya: 'Buatkan akun' })) return;
      let h;
      if (!await U.tekan(pd, 'Memproses…', async () => { h = await S.minta('pindahkanLama', {}); })) return;
      const s2 = ambil(); h.akun.forEach((x) => { if (x.sandi) s2[x.id] = { sandi: x.sandi }; }); taruh(s2);
      const baru = h.akun.filter((x) => x.sandi).length;
      U.pesan(`${angka(baru)} akun baru dibuat, ${angka(h.akun.length - baru)} ditautkan ke akun yang sudah ada.${h.lewati ? ` ${angka(h.lewati)} karya dilewati karena tanpa email dan WhatsApp.` : ''}`);
      data = await S.minta('kontributor', {}); gambar();
    };
    $$('[data-kabar]').forEach((a) => { a.addEventListener('click', () => {
      const id = a.dataset.kabar;
      S.minta('tandaiWa', { id }).then(() => { const s2 = ambil(); delete s2[id]; taruh(s2); const x = data.kontributor.find((y) => y.id === id); if (x) x.pesanWa = Date.now(); setTimeout(gambar, 400); }).catch(() => U.pesan('Pesan dibuka, tetapi tanda terkirim belum tersimpan.', true));
    }); });
    $$('[data-alih]').forEach((b) => { b.onclick = async () => {
      const v = !!b.dataset.jadi, x = data.kontributor.find((y) => y.id === b.dataset.alih);
      if (!v && !await U.tanya({ judul: 'Nonaktifkan akun guru ini?', isi: `${x.nama} tidak bisa masuk dan mengirim karya. Karyanya tetap tampil di portal.`, ya: 'Nonaktifkan', bahaya: true })) return;
      if (await U.tekan(b, 'Menyimpan…', () => S.minta('ubahKontributor', { id: x.id, aktif: v }))) { x.aktif = v; U.pesan(v ? 'Akun diaktifkan' : 'Akun dinonaktifkan'); gambar(); }
    }; });
    $$('[data-sandi]').forEach((b) => { b.onclick = async () => {
      const x = data.kontributor.find((y) => y.id === b.dataset.sandi);
      if (!await U.tanya({ judul: 'Buat kata sandi sementara?', isi: `Kata sandi ${x.nama} yang sekarang tidak berlaku lagi. Kata sandi baru dikirim lewat WhatsApp, lalu guru diminta menggantinya saat masuk.`, ya: 'Buat sandi sementara' })) return;
      let h;
      if (!await U.tekan(b, 'Membuat…', async () => { h = await S.minta('sandiKontributor', { id: x.id }); })) return;
      const s2 = ambil(); s2[x.id] = { sandi: h.sandi }; taruh(s2);
      Object.assign(x, { wajibGanti: true, pesanWa: 0, punyaSandi: true });
      gambar(); const p = $('.sorot-panel.hijau'); if (p) p.scrollIntoView({ block: 'start' });
    }; });
  }
  gambar();
});
