/* Akun guru: masuk, daftar (juga dengan Google), data diri, karya saya, dan kata sandi. */
Kerangka.publik(async function () {
  'use strict';
  const { $, $$, esc, opsi, ke, angka, tgl, lalu, param } = U, wadah = $('#wadah');
  /* hanya halaman portal sendiri yang boleh menjadi tujuan setelah masuk */
  const lanjut = ((param.get('lanjut') || '').match(/^(kirim|karya|lacak|jelajah)\.html([?#][\w=&.%#+-]*)?$/) || [''])[0];
  const galat = (f, t) => { const g = $('.galat', f); g.textContent = t || ''; g.hidden = !t; if (t) g.scrollIntoView({ block: 'nearest' }); };
  /* Video perkenalan berputar sendiri dengan suara begitu terlihat di layar. Peramban melarang suara bila pengunjung belum pernah
     mengeklik apa pun di situs ini; kalau begitu video berputar tanpa suara dulu, lalu suaranya menyala pada klik, ketukan, atau
     ketikan pertama di halaman. Tidak berputar sendiri bila pengguna memilih hemat data atau mengurangi gerakan.
     Bila dijeda atau dibisukan pengguna, pilihannya dibiarkan. */
  function putarVideo() {
    const b = $('#suara-video'), semua = $$('.video-kenal video'), hemat = (navigator.connection && navigator.connection.saveData) || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (hemat || !('IntersectionObserver' in window)) return;
    let mauSuara = true, ditahan = false; // ditahan: bisu karena larangan peramban, bukan pilihan pengguna
    const mainkan = (v) => {
      v.muted = !mauSuara || ditahan;
      v.play().catch((e) => { if (e.name !== 'NotAllowedError' || v.muted) return; ditahan = true; v.muted = true; v.play().catch(() => { /* tombol putar tetap ada */ }); });
    };
    semua.forEach((v) => {
      let sendiri = false, dijeda = false;
      v.addEventListener('playing', () => { dijeda = false; b.hidden = !v.muted; });
      v.addEventListener('pause', () => { if (!sendiri) dijeda = true; sendiri = false; });
      v.addEventListener('volumechange', () => { b.hidden = !v.muted; if (!v.muted) { mauSuara = true; ditahan = false; } else if (!ditahan) mauSuara = false; });
      v.addEventListener('ended', () => { b.hidden = true; });
      new IntersectionObserver((l) => {
        const tampak = l[l.length - 1].isIntersecting;
        if (tampak && v.paused && !dijeda && !v.ended) mainkan(v);
        else if (!tampak && !v.paused) { sendiri = true; v.pause(); }
      }, { threshold: 0.4 }).observe(v);
    });
    /* suara menyala dari awal video supaya penjelasannya utuh */
    const bunyikan = (v) => { v.muted = false; v.currentTime = 0; v.play().catch(() => {}); b.hidden = true; };
    const sentuhan = (e) => {
      if (e.key === 'Escape') return;
      ['click', 'keydown'].forEach((x) => document.removeEventListener(x, sentuhan, true));
      if (!ditahan || b.contains(e.target)) { ditahan = false; return; }
      const v = semua.find((x) => x.isConnected && !x.paused); ditahan = false; if (!v) return;
      /* klik pada videonya sendiri (jeda, layar penuh): cukup suaranya yang menyala, sesudah tombol video bekerja */
      if (v.contains(e.target)) setTimeout(() => { v.muted = false; }, 60); else bunyikan(v);
    };
    ['click', 'keydown'].forEach((x) => document.addEventListener(x, sentuhan, true));
    b.onclick = () => { const v = semua.find((x) => x.offsetParent); if (v) { bunyikan(v); v.focus(); } };
  }
  async function kirimForm(f, teks, kerja) {
    const b = $('[type=submit]', f), l = b.innerHTML; galat(f, ''); b.disabled = true; b.textContent = teks;
    try { await kerja(); } catch (e) { console.error(e); if (b.isConnected) { b.disabled = false; b.innerHTML = l; } galat(f, e.galat ? e.message : 'Belum berhasil. Coba lagi.'); }
  }
  const selesaiMasuk = (h) => { if (lanjut && h.profil && !h.profil.wajibGanti && h.profil.lengkap) location.href = lanjut; else tampil(); };

  async function tampil() {
    if (!S.kontributor()) return gerbang();
    let h;
    try { h = await S.saya(); } catch (e) { if (e.galat === 'sesi_kontributor') return gerbang(e.message); throw e; }
    if (h.profil.wajibGanti) return sandiBaru(h.profil);
    halamanAkun(h);
  }

  /* ---------- belum masuk: masuk atau daftar ---------- */
  function gerbang(pesan) {
    document.title = 'Masuk atau daftar, Taneyan';
    const awal = param.has('daftar') ? 'daftar' : 'masuk', kirim = lanjut.startsWith('kirim');
    wadah.innerHTML = `<div class="gerbang"><div class="gerbang-isi">
      <h1>${kirim ? 'Masuk untuk mengirim karya' : 'Akun guru'}</h1>
      <p class="bantu">${kirim ? 'Cukup sekali membuat akun. Data Bapak/Ibu tersimpan untuk kiriman berikutnya, dan semua karya terkumpul di satu halaman.' : 'Masuk untuk mengirim karya, memantau statusnya, dan memperbarui data diri.'}</p>
      ${pesan ? `<p class="info-draf">${esc(pesan)}</p>` : ''}
      <section class="panel-google" id="panel-google" aria-labelledby="j-google"${S.pengaturan().googleClientId && !S.contoh ? '' : ' hidden'}><h2 id="j-google">Masuk atau daftar dengan Google</h2><p>Paling mudah. Akun langsung jadi, tanpa membuat kata sandi. Utamakan email belajar.id.</p><div id="google" class="tombol-google"></div></section><p class="galat" id="g-google" role="alert" hidden></p>
      <div class="atau" id="atau"${S.pengaturan().googleClientId && !S.contoh ? '' : ' hidden'}><span>atau pakai nama pengguna</span></div>
      <div class="tab-akun" role="tablist" aria-label="Masuk atau daftar"><button role="tab" type="button" id="t-masuk" aria-controls="f-masuk">Masuk</button><button role="tab" type="button" id="t-daftar" aria-controls="f-daftar">Daftar akun baru</button></div>
      <form id="f-masuk" class="formulir" role="tabpanel" aria-labelledby="t-masuk" novalidate><div class="info-draf" id="info-taut" hidden></div><label>Nama pengguna atau email<input name="pengguna" autocomplete="username" autocapitalize="none" spellcheck="false" required></label><label>Kata sandi<input name="sandi" type="password" autocomplete="current-password" required></label><p class="galat" role="alert" hidden></p><button class="tbl utama" type="submit">Masuk</button><p class="bantu">Login tersimpan sampai Anda mengeklik Keluar.</p>
        <p class="bantu kecil">Pernah mengirim karya sebelum ada akun? Pilih <b>Lanjutkan dengan Google</b> dengan email belajar.id.</p></form>
      <form id="f-daftar" class="formulir" role="tabpanel" aria-labelledby="t-daftar" novalidate><label>Nama lengkap<input name="nama" autocomplete="name" maxlength="80" required></label><label>Nama pengguna<input name="pengguna" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="30" required><span class="bantu">Huruf kecil, angka, titik, atau garis bawah. Contoh: siti.aminah</span></label><label>Kata sandi<input name="sandi" type="password" autocomplete="new-password" required><span class="bantu">Paling sedikit 8 karakter.</span></label><label>Ulangi kata sandi<input name="ulang" type="password" autocomplete="new-password" required></label><p class="galat" role="alert" hidden></p><button class="tbl utama" type="submit">Buat akun</button></form>
    </div><figure class="gerbang-video"><div class="video-kenal"><video class="datar" controls muted playsinline preload="none" width="1280" height="720" poster="${U.akar}aset/video/kenalan-taneyan-datar.webp?3"><source src="${U.akar}aset/video/kenalan-taneyan-datar.mp4?3" type="video/mp4"></video><video class="tegak" controls muted playsinline preload="none" width="720" height="1280" poster="${U.akar}aset/video/kenalan-taneyan.webp?3"><source src="${U.akar}aset/video/kenalan-taneyan.mp4?3" type="video/mp4"></video><button class="tbl kecil" type="button" id="suara-video" hidden>Nyalakan suara</button></div><figcaption><strong>Baru kenal Taneyan?</strong>Tonton cara membuat akun dan mengirim karya, kurang dari 3 menit.</figcaption></figure></div>`;
    putarVideo();
    const pilih = (t) => ['masuk', 'daftar'].forEach((x) => { $('#t-' + x).setAttribute('aria-selected', x === t); $('#f-' + x).hidden = x !== t; });
    pilih(awal); $('#t-masuk').onclick = () => pilih('masuk'); $('#t-daftar').onclick = () => pilih('daftar');
    const fm = $('#f-masuk'), fd = $('#f-daftar');
    const panelGoogle = (ada) => { $('#panel-google').hidden = $('#atau').hidden = !ada; };
    let tunggu = null; // akun Google yang menunggu ditautkan setelah masuk dengan sandi
    const tautNanti = (t) => {
      tunggu = t; const i = $('#info-taut'); i.hidden = !t; panelGoogle(!t);
      if (!t) return;
      i.innerHTML = `Masuk sekali dengan nama pengguna dan kata sandi akun lama. Setelah itu <b>${esc(t.email)}</b> terhubung ke akun tersebut, dan berikutnya cukup <b>Lanjutkan dengan Google</b>. <button class="tautan" type="button" id="batal-taut">Batal</button>`;
      $('#batal-taut').onclick = () => tautNanti(null);
      pilih('masuk'); fm.elements.pengguna.focus();
    };
    fm.onsubmit = (e) => {
      e.preventDefault(); const u = fm.elements.pengguna.value.trim(), p = fm.elements.sandi.value;
      if (!u || !p) return galat(fm, 'Isi nama pengguna dan kata sandi.');
      kirimForm(fm, 'Memeriksa…', async () => {
        const h = await S.masukAkun(u, p, tunggu && tunggu.kred);
        if (h.google) {
          const t = h.google.ok ? 'Akun Google terhubung. Berikutnya cukup Lanjutkan dengan Google.' : h.google.pesan;
          if (lanjut && h.profil && !h.profil.wajibGanti && h.profil.lengkap) U.titip(t); else U.pesan(t, !h.google.ok);
        }
        selesaiMasuk(h);
      });
    };
    fd.onsubmit = (e) => {
      e.preventDefault(); const v = (n) => fd.elements[n].value, u = v('pengguna').trim().toLowerCase();
      const salah = !v('nama').trim() ? 'Isi nama lengkap.' : !/^[a-z0-9][a-z0-9._]{2,29}$/.test(u) ? 'Nama pengguna 3 sampai 30 karakter: huruf kecil, angka, titik, atau garis bawah.' : v('sandi').length < 8 ? 'Kata sandi paling sedikit 8 karakter.' : v('sandi') !== v('ulang') ? 'Kedua kata sandi belum sama.' : '';
      if (salah) return galat(fd, salah);
      kirimForm(fd, 'Membuat akun…', async () => { await S.daftarAkun({ nama: v('nama').trim(), pengguna: u, sandi: v('sandi') }); U.pesan('Akun dibuat. Lengkapi data diri agar bisa mengirim karya.'); tampil(); });
    };
    U.tombolGoogle($('#google'), 'continue_with', async (kred) => {
      const g = $('#g-google'); g.hidden = true;
      try {
        let h = await S.masukGoogle(kred);
        if (h.baru) {
          const p = await pilihAkun(h);
          if (p === 'punya') return tautNanti({ kred, email: h.email });
          if (p !== 'baru') return;
          h = await S.daftarAkun({ kredensial: kred });
        }
        selesaiMasuk(h);
      } catch (e) { g.textContent = e.galat ? e.message : 'Masuk dengan Google gagal. Coba lagi.'; g.hidden = false; }
    }).then((ada) => { if (!tunggu) panelGoogle(ada); }).catch(() => panelGoogle(false)); // tombol Google tidak wajib
  }

  /* Akun Google belum dikenal: tanyakan dulu apakah guru sudah punya akun, agar tidak terbuat akun ganda. */
  function pilihAkun(h) {
    return new Promise((ok) => {
      const d = document.createElement('dialog'), m = h.mirip || []; d.className = 'pilih-akun';
      d.innerHTML = `<h2>${m.length ? 'Sudah punya akun Taneyan?' : 'Baru pertama kali di Taneyan?'}</h2><p>Belum ada akun yang terhubung dengan <b>${esc(h.email)}</b>.</p>
        ${m.length ? `<p class="info-draf">Sepertinya Bapak/Ibu sudah punya akun: ${m.map((x) => `<b>${esc(x.akun)}</b>${x.sekolah ? ` (${esc(x.sekolah)})` : ''}`).join(', ')}. Pilih <b>Saya sudah punya akun</b> agar tidak menjadi dua akun.</p>` : '<p>Bila ya, pilih <b>Buat akun baru</b>.</p><p>Pilih <b>Saya sudah punya akun</b> hanya bila dulu sudah punya nama pengguna dan kata sandi. Akun Google disambungkan ke akun itu.</p>'}
        <div class="aksi"><button class="tbl" value="batal">Batal</button><button class="tbl ${m.length ? '' : 'utama'}" value="baru">Buat akun baru</button><button class="tbl ${m.length ? 'utama' : ''}" value="punya">Saya sudah punya akun</button></div>`;
      d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) d.close(b.value); });
      d.addEventListener('close', () => { ok(d.returnValue); d.remove(); });
      document.body.append(d); d.showModal();
    });
  }

  /* ---------- akun dari kiriman lama: wajib mengganti sandi sementara ---------- */
  function sandiBaru(p) {
    document.title = 'Buat kata sandi baru, Taneyan';
    wadah.innerHTML = `<div class="panel-akun sempit"><h1>Buat kata sandi baru</h1><p>Selamat datang, ${esc(p.nama)}. Akun ini dibuat dari karya yang pernah Bapak/Ibu kirim. Ganti kata sandi sementara dari admin dengan kata sandi milik sendiri.</p>
      <form id="f-sandi" class="formulir" novalidate><label>Kata sandi baru<input name="baru" type="password" autocomplete="new-password" required><span class="bantu">Paling sedikit 8 karakter.</span></label><label>Ulangi kata sandi baru<input name="ulang" type="password" autocomplete="new-password" required></label><p class="galat" role="alert" hidden></p><button class="tbl utama" type="submit">Simpan kata sandi</button></form>
      <p class="bantu kecil"><button class="tautan" type="button" id="keluar">Bukan akun Anda? Keluar</button></p></div>`;
    const f = $('#f-sandi');
    f.onsubmit = (e) => {
      e.preventDefault(); const b = f.elements.baru.value;
      if (b.length < 8) return galat(f, 'Kata sandi paling sedikit 8 karakter.');
      if (b !== f.elements.ulang.value) return galat(f, 'Kedua kata sandi belum sama.');
      kirimForm(f, 'Menyimpan…', async () => { await S.gantiSandiAkun('', b); U.pesan('Kata sandi disimpan.'); if (lanjut) location.href = lanjut; else tampil(); });
    };
    $('#keluar').onclick = () => { S.keluarAkun(); tampil(); };
  }

  /* ---------- sudah masuk ---------- */
  function halamanAkun(h) {
    const p = h.profil, d = Object.assign({}, p), terbit = h.karya.filter((k) => k.status === 'terbit');
    /* usulan perubahan: berlaku setelah disetujui admin */
    const usulan = h.usulan || [], usulanKarya = (id) => usulan.find((u) => u.jenis === 'karya' && u.sasaran === id), up = usulan.find((u) => u.jenis === 'profil');
    const infoUsulan = (u) => !u ? '' : u.status === 'menunggu' ? `<p class="ks-usulan">${ikon('jam')}<span>Perubahan dikirim ${lalu(u.diajukan)}, menunggu persetujuan admin. <button class="tautan" type="button" data-batal="${u.id}">Batalkan</button></span></p>`
      : u.status === 'ditolak' ? `<p class="ks-catatan"><b>Perubahan ditolak admin:</b> ${esc(u.catatan)}</p>` : `<p class="ks-usulan ok">${ikon('cek')}<span>Perubahan disetujui admin ${lalu(u.diputuskan)}.</span></p>`;
    if (up && up.status === 'menunggu') Object.keys(up.data).forEach((n) => { if (n !== 'foto') d[n] = up.data[n]; });
    let foto = '';
    document.title = 'Akun saya, Taneyan';
    const muka = (g) => g ? `<img src="${g}" alt="">` : esc(U.inisial(p.nama));
    const jumlah = (f) => h.karya.reduce((n, k) => n + (k[f] || 0), 0);
    const tx = (n, label, o) => `<div class="isian"><label for="a-${n}">${label}</label>${o.bantu ? `<p class="bantu">${o.bantu}</p>` : ''}<input id="a-${n}" name="${n}" value="${esc(d[n] || '')}" type="${o.tipe || 'text'}" maxlength="${o.maks || 80}" ${o.auto ? `autocomplete="${o.auto}"` : ''} ${o.contoh ? `placeholder="${esc(o.contoh)}"` : ''}></div>`;
    const daftar = h.karya.length ? `<ul class="karya-saya">${h.karya.map((k) => `<li>${Grafis.sampul(Object.assign({}, k, { contoh: false }))}<div class="ks-isi">${U.status(k.status)}<strong>${esc(k.judul)}</strong><span>${D.JENIS[k.jenis].tag}, ${esc(k.mapel)} ${esc(k.kelas)}. Dikirim ${tgl(k.tgl)}</span>${k.catatan ? `<p class="ks-catatan"><b>Catatan kurator:</b> ${esc(k.catatan)}</p>` : ''}${infoUsulan(usulanKarya(k.id))}</div>
        <div class="ks-aksi"><span class="ks-angka">${ikon('orang')}${angka(k.dilihat || 0)} kali dipakai</span>${k.cerita ? `<a class="ks-angka" href="${ke('halaman/karya.html', { id: k.id })}#cerita">${ikon('obrol')}${angka(k.cerita)} cerita dari kelas</a>` : ''}${k.tantangan ? `<a class="ks-angka" href="${ke('halaman/tantangan.html', { id: k.tantangan })}">${ikon((S.tantangan().find((t) => t.id === k.tantangan) || { terpilih: [] }).terpilih.includes(k.id) ? 'bintang' : 'bendera')}${(S.tantangan().find((t) => t.id === k.tantangan) || { terpilih: [] }).terpilih.includes(k.id) ? 'Terpilih di tantangan' : 'Ikut tantangan'}</a>` : ''}<span class="ks-kode">Kode lacak ${S.rapikanKode(k.kode)}</span>${k.status === 'terbit' ? `<a class="tbl kecil" href="${ke('halaman/karya.html', { id: k.id })}">Lihat</a><a class="tbl kecil" href="${ke('halaman/sertifikat.html', { id: k.id })}">${ikon('unduh')}Sertifikat</a>` : ''}${k.status === 'terbit' || k.status === 'baru' ? `<button class="tbl kecil" type="button" data-ubah="${k.id}">${ikon('setelan')}Ubah</button>` : ''}${k.status === 'revisi' ? `<a class="tbl kecil utama" href="${ke('halaman/kirim.html')}#revisi=${k.kode}">Perbaiki</a>` : ''}</div></li>`).join('')}</ul>`
      : `<div class="kosong kecil"><p>Belum ada karya. Karya yang Bapak/Ibu kirim akan muncul di sini beserta statusnya.</p>${p.lengkap ? `<a class="tbl utama" href="${ke('halaman/kirim.html')}">Kirim karya pertama</a>` : ''}</div>`;
    wadah.innerHTML = `<section class="profil-kepala"><span class="foto profil-foto" aria-hidden="true">${muka(p.fotoGambar)}</span><div><h1>${esc(p.nama)}</h1><p>${esc([p.sekolah, p.kecamatan && 'Kecamatan ' + p.kecamatan].filter(Boolean).join(', ') || 'Data sekolah belum diisi')}</p><p class="bantu">Masuk sebagai ${esc(p.pengguna)}${p.google ? ' (tertaut ke Google)' : ''}</p></div>
        <div class="profil-aksi">${p.lengkap ? `<a class="tbl utama" href="${ke('halaman/kirim.html')}">${ikon('kirim')}Kirim karya</a>` : ''}${terbit.length ? `<a class="tbl" href="${ke('halaman/kreator.html', { id: p.id })}">Halaman kreator saya</a>` : ''}<button class="tbl" type="button" id="keluar">${ikon('keluar')}Keluar</button></div></section>
      ${p.lengkap ? '' : '<p class="info-draf penting">Lengkapi data diri di bawah, termasuk foto, agar bisa mengirim karya.</p>'}
      <dl class="profil-angka"><div><dt>Karya</dt><dd>${angka(h.karya.length)}</dd></div><div><dt>Terbit</dt><dd>${angka(terbit.length)}</dd></div><div><dt>Dipakai di kelas</dt><dd>${angka(jumlah('dilihat'))}</dd></div></dl>
      <div class="akun-kisi"><section class="panel-akun" id="karya-saya"><h2>Karya saya</h2>${daftar}</section>
      <div><section class="panel-akun" id="data-diri"><h2>Data diri</h2>${p.lengkap ? '<p class="bantu">Perubahan data diri diperiksa admin dulu, lalu berlaku setelah disetujui.</p>' : ''}${infoUsulan(up)}<form id="f-profil" class="formulir-akun" novalidate>
        <div class="isian unggah-foto"><span class="foto besar" id="pra-foto">${p.fotoGambar ? `<img src="${p.fotoGambar}" alt="Foto saat ini">` : ikon('orang')}</span><div><label for="a-foto">Foto</label><p class="bantu">Foto wajah Bapak/Ibu Guru. Tampil di portal di samping nama.</p><input id="a-foto" type="file" accept="image/jpeg,image/png,image/webp"></div></div>
        ${tx('nama', 'Nama lengkap', { auto: 'name' })}
        <div class="isian"><label for="a-kecamatan">Kecamatan sekolah</label><select id="a-kecamatan" name="kecamatan">${opsi(D.KECAMATAN, d.kecamatan, 'Pilih')}</select></div>
        <div class="isian"><label for="a-jenjang">Jenjang sekolah</label><select id="a-jenjang">${opsi(Object.entries(D.JENJANG).map(([i, j]) => [i, j.nama]), '', 'Pilih')}</select></div>
        ${tx('sekolah', 'Nama sekolah', { auto: 'off', contoh: 'UPTD SDN Pamolaan 2', bantu: 'Pilih dari daftar resmi Dapodik. TK, SD, dan SMP negeri diawali UPTD, misalnya UPTD SDN Pamolaan 2. SMA, SMK, dan MA negeri tanpa UPTD, misalnya SMAN 1 Sampang. Sekolah swasta ditulis sesuai nama resminya, tanpa UPTD.' })}
        ${tx('kontak', 'Nomor WhatsApp', { tipe: 'tel', auto: 'tel', maks: 20, contoh: '081234567890' })}${tx('email', 'Email belajar.id', { tipe: 'email', auto: 'email', maks: 100, contoh: 'nama@guru.sd.belajar.id' })}
        <div class="isian"><label for="a-kepegawaian">Status kepegawaian</label><select id="a-kepegawaian" name="kepegawaian">${opsi([['asn', 'ASN (PNS atau PPPK)'], ['non', 'Non-ASN']], d.kepegawaian, 'Pilih')}</select></div>
        ${tx('nip', 'NIP atau NUPTK', { maks: 24, contoh: 'NIP 18 angka, NUPTK 16 angka' })}
        <p class="bantu">WhatsApp, email, dan NIP atau NUPTK hanya dilihat admin dan kurator, tidak tampil di portal. Perubahan nama, sekolah, dan foto ikut memperbarui semua karya Bapak/Ibu.</p>
        <p class="galat" role="alert" hidden></p><button class="tbl utama" type="submit">${p.lengkap ? 'Kirim perubahan ke admin' : 'Simpan data diri'}</button></form></section>
      <section class="panel-akun" id="akun-google" hidden><h2>Masuk dengan Google</h2>${p.google
        ? `<p>Akun ini sudah terhubung dengan Google. Bapak/Ibu bisa masuk dengan tombol <b>Lanjutkan dengan Google</b>${p.punyaSandi ? ' atau dengan nama pengguna dan kata sandi' : ''}.</p>${p.punyaSandi ? '<button class="tbl kecil" type="button" id="putus-google">Putuskan dari Google</button>' : ''}`
        : '<p class="bantu">Hubungkan akun Google, misalnya email belajar.id, agar bisa masuk tanpa mengetik kata sandi. Akun tetap satu dan semua karya tetap di sini.</p><div id="taut-google" class="tombol-google" hidden></div>'}<p class="galat" role="alert" hidden></p></section>
      <section class="panel-akun" id="sandi"><h2>${p.punyaSandi ? 'Ganti kata sandi' : 'Buat kata sandi'}</h2>${p.punyaSandi ? '' : '<p class="bantu">Akun ini masuk dengan Google. Buat kata sandi bila ingin bisa masuk juga dengan nama pengguna.</p>'}<form id="f-ganti" class="formulir" novalidate>${p.punyaSandi ? '<label>Kata sandi lama<input name="lama" type="password" autocomplete="current-password" required></label>' : ''}<label>Kata sandi baru<input name="baru" type="password" autocomplete="new-password" required></label><label>Ulangi kata sandi baru<input name="ulang" type="password" autocomplete="new-password" required></label><p class="galat" role="alert" hidden></p><button class="tbl" type="submit">Simpan kata sandi</button></form></section></div></div>`;

    $('#keluar').onclick = () => { S.keluarAkun(); U.pesan('Anda sudah keluar.'); tampil(); };
    const ag = $('#akun-google'), gg = $('.galat', ag);
    if (p.google) ag.hidden = !S.pengaturan().googleClientId && !p.punyaSandi;
    else U.tombolGoogle($('#taut-google'), 'continue_with', async (kred) => {
      galat(ag, '');
      try { await S.hubungkanGoogle(kred); U.pesan('Akun Google terhubung. Berikutnya cukup Lanjutkan dengan Google.'); tampil(); } catch (e) { galat(ag, e.galat ? e.message : 'Belum berhasil. Coba lagi.'); }
    }).then((ada) => { ag.hidden = !ada; }).catch(() => { /* tombol Google tidak wajib */ });
    if ($('#putus-google')) $('#putus-google').onclick = async () => {
      if (!await U.tanya({ judul: 'Putuskan dari Google?', isi: 'Setelah diputuskan, masuk hanya dengan nama pengguna dan kata sandi. Akun Google bisa dihubungkan lagi kapan saja.', ya: 'Putuskan' })) return;
      try { await S.putuskanGoogle(); U.pesan('Akun Google sudah diputuskan.'); tampil(); } catch (e) { galat(ag, e.galat ? e.message : 'Belum berhasil. Coba lagi.'); }
    };
    const fp = $('#f-profil');
    const isianSekolah = Sekolah.pasang($('#a-sekolah'), $('#a-kecamatan'), (v) => { d.sekolah = v; }, $('#a-jenjang'));
    fp.addEventListener('input', async (e) => {
      const t = e.target;
      if (t.id === 'a-foto') {
        const f = t.files[0]; if (!f) return;
        try { if (!/^image\/(jpeg|png|webp)$/.test(f.type)) throw 0; foto = await U.kecilkan(f, true); $('#pra-foto').innerHTML = `<img src="${foto}" alt="Foto baru">`; galat(fp, ''); } catch (x) { t.value = ''; galat(fp, 'Foto tidak bisa dibaca. Pilih berkas JPG, PNG, atau WebP yang lain.'); }
        return;
      }
      if (t.name) d[t.name] = t.value;
    });
    fp.onsubmit = (e) => {
      e.preventDefault();
      const ni = String(d.nip || '').replace(/[\s.-]/g, ''), em = String(d.email || '').trim();
      const salah = !String(d.nama || '').trim() ? 'Isi nama lengkap.' : !d.kecamatan ? 'Pilih kecamatan.' : !$('#a-jenjang').value ? 'Pilih jenjang sekolah.' : !String(d.sekolah || '').trim() ? 'Isi nama sekolah.'
        : !/^((?:\+?62|0|8)[\d\s-]{8,15})$/.test(String(d.kontak || '').trim()) ? 'Isi nomor WhatsApp yang aktif. Contoh: 081234567890.'
        : !/^[a-z0-9][a-z0-9._-]*@([a-z0-9-]+\.)*belajar\.id$/i.test(em) ? 'Isi email yang berakhiran belajar.id.'
        : !d.kepegawaian ? 'Pilih status kepegawaian.' : !(d.kepegawaian === 'non' ? /^\d{16}$/ : /^\d{18}$/).test(ni) ? (d.kepegawaian === 'non' ? 'NUPTK terdiri dari 16 angka.' : 'NIP terdiri dari 18 angka.')
        : !foto && !p.foto ? 'Pilih foto terlebih dahulu.' : '';
      if (salah) return galat(fp, salah);
      if (!isianSekolah.sah()) { $('#a-sekolah').focus(); return galat(fp, 'Pilih nama sekolah dari daftar resmi. Bila sekolah memang belum ada di daftar, centang pilihan di bawah isian nama sekolah.'); }
      const isi = { nama: d.nama, sekolah: d.sekolah, kecamatan: d.kecamatan, kontak: d.kontak, email: em, kepegawaian: d.kepegawaian, nip: ni };
      if (foto) isi.foto = foto;
      kirimForm(fp, 'Menyimpan…', async () => {
        const baru = await S.ubahProfil(isi);
        U.pesan(p.lengkap ? 'Perubahan data diri dikirim. Berlaku setelah disetujui admin.' : 'Data diri disimpan.');
        if (lanjut && baru.profil.lengkap) { location.href = lanjut; return; }
        halamanAkun(baru);
      });
    };
    const fg = $('#f-ganti');
    fg.onsubmit = (e) => {
      e.preventDefault(); const v = (n) => (fg.elements[n] || {}).value || '';
      if (p.punyaSandi && !v('lama')) return galat(fg, 'Isi kata sandi lama.');
      if (v('baru').length < 8) return galat(fg, 'Kata sandi baru paling sedikit 8 karakter.');
      if (v('baru') !== v('ulang')) return galat(fg, 'Kedua kata sandi baru belum sama.');
      kirimForm(fg, 'Menyimpan…', async () => { await S.gantiSandiAkun(v('lama'), v('baru')); U.pesan('Kata sandi diganti. Perangkat lain perlu masuk lagi.'); tampil(); });
    };
    wadah.onclick = (e) => { const b = e.target.closest('[data-ubah],[data-batal]'); if (!b) return; if (b.dataset.ubah) ubahKarya(h.karya.find((k) => k.id === b.dataset.ubah), usulanKarya(b.dataset.ubah)); else batalUsulan(b.dataset.batal); };
    if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
  }

  async function batalUsulan(id) {
    if (!await U.tanya({ judul: 'Batalkan usulan perubahan?', isi: 'Data tetap seperti yang tampil sekarang.', ya: 'Batalkan usulan' })) return;
    try { const h = await S.batalUsulan(id); U.pesan('Usulan perubahan dibatalkan.'); halamanAkun(h); } catch (e) { U.pesan(e.galat ? e.message : 'Belum berhasil. Coba lagi.', true); }
  }

  /* Ubah karya: dikirim ke admin sebagai usulan, karya di portal tetap sampai disetujui. */
  function ubahKarya(k, u) {
    const v = Object.assign({}, k, u && u.status === 'menunggu' ? u.data : {});
    let sampul = '';
    const isian = (n, label, o = {}) => `<div class="isian"><label for="u-${n}">${label}</label>${o.bantu ? `<p class="bantu">${o.bantu}</p>` : ''}${o.baris ? `<textarea id="u-${n}" name="${n}" rows="${o.baris}" maxlength="${o.maks}">${esc(v[n] || '')}</textarea>` : `<input id="u-${n}" name="${n}" maxlength="${o.maks}" value="${esc(v[n] || '')}">`}</div>`;
    const pl = (n, label, daftar, pilih) => `<div class="isian"><label for="u-${n}">${label}</label><select id="u-${n}" name="${n}">${opsi(daftar, pilih, 'Pilih')}</select></div>`;
    const fase = (j) => D.JENJANG[j].kelas.map((x) => [x, D.FASE_KET && D.FASE_KET[x] ? D.FASE_KET[x] : x]);
    const d = document.createElement('dialog'); d.className = 'ubah-karya'; d.setAttribute('aria-labelledby', 'u-judul-dialog');
    d.innerHTML = `<form class="formulir-akun" novalidate><h2 id="u-judul-dialog">Ubah karya</h2><p class="bantu">Perubahan dikirim ke admin. Karya di Taneyan tetap seperti sekarang sampai disetujui.${u && u.status === 'menunggu' ? ' Usulan sebelumnya yang belum diputuskan akan diganti.' : ''}</p>
      ${isian('judul', 'Judul karya', { maks: 80 })}<div class="kolom-isian">${pl('jenjang', 'Jenjang', Object.entries(D.JENJANG).map(([i, j]) => [i, j.nama]), v.jenjang)}${pl('kelas', 'Fase', fase(v.jenjang), v.kelas)}${pl('mapel', 'Mata pelajaran', D.JENJANG[v.jenjang].mapel, v.mapel)}</div>
      ${isian('topik', 'Topik atau materi', { maks: 80 })}${isian('deskripsi', 'Deskripsi singkat', { baris: 3, maks: 400 })}${isian('tujuan', 'Tujuan pembelajaran', { baris: 2, maks: 400 })}
      ${k.jenis === 'gim' && !k.bawaan ? isian('petunjuk', 'Petunjuk bermain', { baris: 3, maks: 600 }) : ''}${k.jenis === 'video' ? isian('durasi', 'Durasi video', { maks: 40 }) : ''}
      <div class="isian"><label for="u-sampul">Gambar sampul baru</label><p class="bantu">Biarkan kosong bila sampul tidak diganti.${u && u.status === 'menunggu' && u.data.sampul ? ' Sampul baru yang sudah diusulkan tetap dipakai.' : ''}</p><input id="u-sampul" type="file" accept="image/jpeg,image/png,image/webp"><img id="u-pra" class="u-pra" alt="Pratinjau sampul baru" hidden></div>
      <p class="galat" role="alert" hidden></p><div class="aksi"><button class="tbl" type="button" id="u-batal">Batal</button><button class="tbl utama" type="submit">Kirim ke admin</button></div></form>`;
    const f = $('form', d);
    f.addEventListener('change', async (e) => {
      const t = e.target;
      if (t.name === 'jenjang') { const m = D.JENJANG[t.value]; f.elements.kelas.innerHTML = opsi(fase(t.value), '', 'Pilih'); f.elements.mapel.innerHTML = opsi(m.mapel, m.mapel.length === 1 ? m.mapel[0] : '', 'Pilih'); }
      if (t.id === 'u-sampul') {
        const x = t.files[0], i = $('#u-pra', d); if (!x) return;
        try { if (!/^image\/(jpeg|png|webp)$/.test(x.type)) throw 0; sampul = await U.kecilkan(x); i.src = sampul; i.hidden = false; galat(f, ''); } catch (y) { t.value = ''; sampul = ''; i.hidden = true; galat(f, 'Gambar tidak bisa dibaca. Pilih berkas JPG, PNG, atau WebP yang lain.'); }
      }
    });
    f.onsubmit = (e) => {
      e.preventDefault();
      const n = (x) => f.elements[x] ? f.elements[x].value.trim() : '';
      const isi = { id: k.id, judul: n('judul'), jenjang: n('jenjang'), kelas: n('kelas'), mapel: n('mapel'), topik: n('topik'), deskripsi: n('deskripsi'), tujuan: n('tujuan'), petunjuk: n('petunjuk'), durasi: n('durasi') };
      const salah = !isi.judul ? 'Isi judul karya.' : !isi.kelas ? 'Pilih fase.' : !isi.mapel ? 'Pilih mata pelajaran.' : !isi.topik ? 'Isi topik atau materi.' : !isi.deskripsi ? 'Isi deskripsi singkat.' : !isi.tujuan ? 'Isi tujuan pembelajaran.' : '';
      if (salah) return galat(f, salah);
      if (sampul) isi.sampul = sampul;
      kirimForm(f, 'Mengirim…', async () => { const h = await S.ajukanUbahKarya(isi); d.close(); U.pesan('Perubahan dikirim. Tampil di Taneyan setelah disetujui admin.'); halamanAkun(h); });
    };
    $('#u-batal', d).onclick = () => d.close();
    d.addEventListener('close', () => d.remove());
    document.body.append(d); d.showModal();
  }

  await tampil();
}, document.getElementById('wadah'));
