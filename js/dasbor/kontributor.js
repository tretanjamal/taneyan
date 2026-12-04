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
  /* email lewat Gmail di peramban, pesan sudah terisi; isi sama dengan pesan WhatsApp */
  const tautanSurel = (x, sandi, n) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.email || '') ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(x.email)}&su=${encodeURIComponent('Akun guru Taneyan')}&body=${encodeURIComponent(pesan(x, sandi, n))}` : '';
  const tautanWa = (x, sandi, n) => /^62\d{8,13}$/.test(x.kontak || '') ? `https://wa.me/${x.kontak}?text=${encodeURIComponent(pesan(x, sandi, n))}` : '';

  let data = await S.minta('kontributor', {}), cari = '', laporan = '';
  function gambar() {
    const s = ambil(), l = data.kontributor.filter((x) => !cari || (x.nama + ' ' + x.pengguna + ' ' + x.sekolah + ' ' + x.kecamatan).toLowerCase().includes(cari)).sort((a, b) => (b.terdaftar || 0) - (a.terdaftar || 0));
    const tunggu = data.kontributor.filter((x) => s[x.id]);
    const sahSurel = (x) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.email || '');
    const keSurel = data.kontributor.filter((x) => x.aktif && x.wajibGanti && !x.pesanWa && !x.google && sahSurel(x));
    const tanpaSandi = data.kontributor.filter((x) => x.aktif && x.wajibGanti && !x.pesanWa && !s[x.id] && !x.google);
    const keadaan = (x) => !x.aktif ? ['s-ditolak', 'silang', 'Nonaktif'] : x.wajibGanti ? ['s-revisi', 'kunci', 'Belum ganti sandi'] : !x.lengkap ? ['s-baru', 'orang', 'Data belum lengkap'] : ['s-terbit', 'cek', 'Aktif'];
    main.innerHTML = kepala('Akun guru', 'Guru masuk ke akun untuk mengirim karya. Satu guru satu akun, semua karyanya terkumpul di sana.') +
      `${laporan}${data.belumBerakun ? `<section class="panel sorot-panel"><h2>${angka(data.belumBerakun)} kiriman lama belum punya akun</h2><p>Kiriman dari sebelum ada akun dikelompokkan per guru menurut email belajar.id, atau nomor WhatsApp bila email kosong. Setiap guru mendapat satu akun berisi semua karyanya. Nama pengguna memakai email itu, dan kata sandi sementara dibuat acak untuk dikirim lewat WhatsApp. Karya tidak diubah atau dihapus.</p><button class="tbl utama" type="button" id="pindah">${ikon('orang')}Buatkan akun untuk kiriman lama</button></section>` : ''}
      ${keSurel.length ? (data.surel ? `<section class="panel sorot-panel hijau"><h2>${ikon('surat')}Kirim kata sandi lewat email ke ${angka(keSurel.length)} guru sekaligus</h2><p>Setiap guru menerima email berisi nama pengguna dan kata sandi sementara miliknya sendiri, dikirim otomatis dari Gmail pemilik Spreadsheet. Sisa kuota email hari ini: <b>${angka(data.sisaSurel)}</b>.${keSurel.length > data.sisaSurel ? ` Hari ini baru ${angka(data.sisaSurel)} yang bisa dikirim, sisanya tekan lagi besok.` : ''} Guru tanpa email tetap dikirimi lewat WhatsApp.</p><button class="tbl utama" type="button" id="surel-massal"${data.sisaSurel ? '' : ' disabled'}>${ikon('surat')}Kirim email ke ${angka(Math.min(keSurel.length, data.sisaSurel))} guru</button><p class="bantu" id="kemajuan-surel" role="status"></p></section>`
        : `<section class="panel"><h2>${ikon('surat')}Kirim email sekaligus</h2><p class="bantu">${angka(keSurel.length)} guru punya email tetapi belum menerima kata sandi. Untuk mengirim semuanya sekaligus secara otomatis, pasang berkas <b>Surel.gs</b> di Apps Script (lihat dokumen/pemasangan.md). Sementara itu, pakai tombol Kirim email per guru.</p></section>`) : ''}
      ${tanpaSandi.length ? `<section class="panel sorot-panel"><h2>${ikon('kunci')}${angka(tanpaSandi.length)} guru belum menerima kata sandi</h2><p>Akunnya sudah ada, tetapi kata sandi sementaranya belum tersimpan di tab ini, misalnya karena halaman tertutup atau proses pembuatan akun terlalu lama. Buat ulang kata sandi sementara untuk semuanya, lalu kirim lewat WhatsApp atau email satu per satu.</p><button class="tbl utama" type="button" id="sandi-massal">${ikon('kunci')}Buat sandi sementara untuk ${angka(tanpaSandi.length)} guru</button><p class="bantu" id="kemajuan" role="status"></p></section>` : ''}
      ${tunggu.length ? `<section class="panel sorot-panel hijau"><h2>${ikon('wa')}${angka(tunggu.length)} guru menunggu kata sandi</h2><p class="bantu">Tekan Kirim WhatsApp atau Kirim email. Pesan berisi nama pengguna dan kata sandi sementara sudah terisi, tinggal dikirim. Email dibuka di Gmail akun Google yang sedang masuk di peramban ini. Setelah terkirim, tekan Selesai. Kata sandi ini hanya tersimpan di tab ini, jadi kirim sebelum menutupnya. Bila terlanjur tertutup, buat sandi sementara baru.</p>${tabel(['Guru', ['Karya', 'ang'], 'Nama pengguna', 'Kirim'], tunggu.map((x) => { const u = tautanWa(x, s[x.id].sandi, x.karya), m = tautanSurel(x, s[x.id].sandi, x.karya); return `<tr><th scope="row">${esc(x.nama)}<small>${esc(x.sekolah)}</small></th><td class="ang">${angka(x.karya)}</td><td>${esc(x.pengguna)}</td><td><div class="aksi">${u ? `<a class="tbl wa kecil" href="${u}" target="_blank" rel="noopener noreferrer" data-kabar="${x.id}">${ikon('wa')}Kirim WhatsApp</a>` : ''}${m ? `<a class="tbl kecil" href="${m}" target="_blank" rel="noopener noreferrer" data-kabar="${x.id}">${ikon('surat')}Kirim email</a>` : ''}${u || m ? '' : `<span class="bantu">WhatsApp dan email tidak sah. Sandi: <b>${esc(s[x.id].sandi)}</b></span>`}${x.pesanWa ? `<button class="tbl kecil utama" type="button" data-selesai="${x.id}">${ikon('cek')}Selesai</button>` : ''}</div></td></tr>`; }).join(''))}</section>` : ''}
      <section class="panel"><div class="kepala-panel"><h2>Daftar akun guru (${angka(data.kontributor.length)})</h2><label class="cari-panel"><span class="sr">Cari guru</span><input type="search" id="cari" placeholder="Cari nama, sekolah, atau kecamatan" value="${esc(cari)}"></label></div>
      ${l.length ? tabel(['Guru', 'Nama pengguna', ['Karya', 'ang'], 'Status', 'Kata sandi dikirim', 'Tindakan'], l.map((x) => { const [k, i, t] = keadaan(x); return `<tr><th scope="row">${esc(x.nama)}<small>${esc([x.sekolah, x.kecamatan].filter(Boolean).join(', '))}</small></th><td>${esc(x.pengguna)}${x.google ? '<small>Tertaut Google</small>' : ''}</td><td class="ang"><a href="${U.ke('dasbor/karya.html', { q: x.nama })}">${angka(x.karya)}</a></td><td><span class="status ${k}">${ikon(i)}${t}</span></td><td>${x.pesanWa ? `<span class="bantu">Terkirim ${tgl(x.pesanWa)}</span>` : '<span class="bantu">Belum</span>'}</td><td><div class="aksi"><button class="tbl kecil" type="button" data-sandi="${x.id}">Sandi sementara</button><button class="tbl kecil" type="button" data-alih="${x.id}" data-jadi="${x.aktif ? '' : '1'}">${x.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button></div></td></tr>`; }).join('')) : `<p class="bantu">${data.kontributor.length ? 'Tidak ada yang cocok dengan pencarian.' : 'Belum ada akun guru.'}</p>`}</section>`;

    const cr = $('#cari'); cr.oninput = () => { cari = cr.value.trim().toLowerCase(); const p = cr.selectionStart; gambar(); const c2 = $('#cari'); c2.focus(); c2.setSelectionRange(p, p); };
    const pd = $('#pindah');
    if (pd) pd.onclick = async () => {
      if (!await U.tanya({ judul: 'Buatkan akun untuk kiriman lama?', isi: `${angka(data.belumBerakun)} kiriman akan ditautkan ke akun gurunya. Guru yang sudah punya akun dengan email yang sama langsung ditautkan tanpa akun baru.`, ya: 'Buatkan akun' })) return;
      let h;
      if (!await U.tekan(pd, 'Memproses…', async () => { h = await S.minta('pindahkanLama', {}, 330000); })) return;
      const s2 = ambil(); h.akun.forEach((x) => { if (x.sandi) s2[x.id] = { sandi: x.sandi }; }); taruh(s2);
      const baru = h.akun.filter((x) => x.sandi).length;
      U.pesan(`${angka(baru)} akun baru dibuat, ${angka(h.akun.length - baru)} ditautkan ke akun yang sudah ada.${h.lewati ? ` ${angka(h.lewati)} karya dilewati karena tanpa email dan WhatsApp.` : ''}`);
      data = await S.minta('kontributor', {}); gambar();
    };
    const em = $('#surel-massal');
    if (em) em.onclick = async () => {
      const daftar = keSurel.slice(0, data.sisaSurel);
      if (!await U.tanya({ judul: `Kirim email ke ${angka(daftar.length)} guru?`, isi: 'Setiap guru mendapat kata sandi sementara baru lewat email. Kata sandi lama dan yang belum terkirim di tab ini tidak berlaku lagi. Biarkan tab ini terbuka sampai selesai.', ya: 'Kirim email' })) return;
      em.disabled = true; let jadi = 0; const gagal = [];
      for (let i = 0; i < daftar.length; i += 10) {
        $('#kemajuan-surel').textContent = `Mengirim ${angka(Math.min(i + 10, daftar.length))} dari ${angka(daftar.length)}…`;
        try {
          const h = await S.minta('surelSandi', { ids: daftar.slice(i, i + 10).map((x) => x.id) }, 300000), s2 = ambil();
          h.hasil.forEach((x) => { if (x.ok) { jadi++; delete s2[x.id]; } else gagal.push(`${(data.kontributor.find((y) => y.id === x.id) || {}).nama || x.id}: ${x.pesan}`); });
          taruh(s2);
        } catch (e) { gagal.push(e.message); break; }
      }
      laporan = gagal.length ? `<section class="panel peringatan"><h2>${angka(jadi)} email terkirim, ${angka(gagal.length)} belum</h2><ul>${gagal.map((g) => `<li>${esc(g)}</li>`).join('')}</ul><p class="bantu">Yang belum terkirim bisa dicoba lagi, atau kirim lewat WhatsApp.</p></section>` : '';
      data = await S.minta('kontributor', {}); gambar(); window.scrollTo(0, 0);
      U.pesan(`${angka(jadi)} email kata sandi terkirim.`, !!gagal.length);
    };
    const sm = $('#sandi-massal');
    if (sm) sm.onclick = async () => {
      if (!await U.tanya({ judul: `Buat sandi sementara untuk ${angka(tanpaSandi.length)} guru?`, isi: 'Kata sandi lama mereka tidak berlaku lagi. Biarkan tab ini terbuka sampai selesai, lalu kirim lewat WhatsApp atau email ke tiap guru.', ya: 'Buat sandi sementara' })) return;
      sm.disabled = true; let jadi = 0, gagal = 0;
      for (const x of tanpaSandi) {
        $('#kemajuan').textContent = `Membuat ${angka(jadi + gagal + 1)} dari ${angka(tanpaSandi.length)}…`;
        try { const h = await S.minta('sandiKontributor', { id: x.id }); const s2 = ambil(); s2[x.id] = { sandi: h.sandi }; taruh(s2); Object.assign(x, { wajibGanti: true, pesanWa: 0, punyaSandi: true }); jadi++; } catch (e) { gagal++; }
      }
      U.pesan(`${angka(jadi)} sandi sementara dibuat.${gagal ? ` ${angka(gagal)} gagal, tekan tombolnya lagi.` : ''}`, !!gagal);
      gambar(); const p = $('.sorot-panel.hijau'); if (p) p.scrollIntoView({ block: 'start' });
    };
    $$('[data-kabar]').forEach((a) => { a.addEventListener('click', () => {
      const id = a.dataset.kabar;
      S.minta('tandaiWa', { id }).then(() => { const x = data.kontributor.find((y) => y.id === id); if (x && !x.pesanWa) { x.pesanWa = Date.now(); setTimeout(gambar, 400); } }).catch(() => U.pesan('Pesan dibuka, tetapi tanda terkirim belum tersimpan.', true));
    }); });
    $$('[data-selesai]').forEach((b) => { b.onclick = () => { const s2 = ambil(); delete s2[b.dataset.selesai]; taruh(s2); gambar(); }; });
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
