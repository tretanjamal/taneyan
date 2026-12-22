/* Taneyan, https://taneyan.com. Dibuat oleh Jamaluddin (https://yukmain.id/cv/), 2026. */
/* Kepala dan kaki portal, serta menu dan penjaga akses dashboard. */
(function () {
  'use strict';
  const { ke, esc, $, akar } = U, aktif = document.body.dataset.halaman || '';
  /* tombol masuk guru: berbingkai, beda dari tautan menu; setelah masuk berisi inisial dan nama depan */
  const tombolAkun = () => { const k = S.kontributor(), n = k && k.profil && k.profil.nama ? k.profil.nama : '';
    return `<a class="tombol-akun${k ? ' masuk' : ''}" href="${ke('halaman/akun.html')}"${aktif === 'akun' ? ' aria-current="page"' : ''}>${k ? `<span class="inisial-akun" aria-hidden="true">${esc(U.inisial(n || 'G'))}</span>Akun saya` : `${ikon('orang')}Masuk / Daftar`}</a>`; };
  const logo = (terang) => `<img src="${akar}aset/logo/lambang${terang ? '-terang' : ''}.svg" alt="" width="42" height="42"><span><strong>${D.NAMA.nama}</strong><span>${D.NAMA.panjang}</span></span>`;
  const taut = (l) => l.map(([id, href, t]) => `<a href="${ke(href)}"${aktif === id ? ' aria-current="page"' : ''}>${t}</a>`).join('');

  /* gambar buatan sendiri menutupi ilustrasi bawaan bila berkasnya ada */
  const pasangAset = (el) => el.insertAdjacentHTML('beforeend', Grafis.gambarAset(el.dataset.gambar)), aset = U.$$('[data-gambar]');
  /* baru diunduh saat hampir terlihat, supaya tidak berebut dengan sampul karya */
  if ('IntersectionObserver' in window) { const p = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { p.unobserve(x.target); pasangAset(x.target); } }), { rootMargin: '500px 0px' }); aset.forEach((el) => p.observe(el)); } else aset.forEach(pasangAset);

  /* menu bawah di HP */
  const bawah = (l, utama) => `<nav class="menu-bawah" aria-label="Menu bawah">${l.map(([id, href, t, i, n]) => `<a href="${ke(href)}"${aktif === id ? ' aria-current="page"' : ''}${id === utama ? ' class="tengah"' : ''}><span>${ikon(i)}${n ? `<b>${n}</b>` : ''}</span>${t}</a>`).join('')}</nav>`;

  function pasangMenu() {
    const t = $('.tbl-menu'); if (!t) return;
    const m = document.getElementById(t.getAttribute('aria-controls'));
    t.onclick = () => { const b = t.getAttribute('aria-expanded') !== 'true'; t.setAttribute('aria-expanded', b); m.classList.toggle('buka', b); };
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.classList.contains('buka')) { t.click(); t.focus(); } });
  }

  /* ---------- portal ---------- */
  const kepala = document.getElementById('kepala');
  /* bilah atas hanya muncul untuk pengumuman dari Pengaturan atau mode contoh */
  if (kepala) {
    kepala.innerHTML = `<div class="bilah" id="bilah"${S.contoh ? '' : ' hidden'}><div class="lebar"><p id="bilah-teks">${S.contoh ? 'Demo usulan. Semua nama guru, sekolah, dan angka hanya contoh.' : ''}</p>${S.contoh && Api.sambung ? '<button type="button" id="keluar-contoh">Keluar dari mode contoh</button>' : ''}</div></div>
      <div class="kepala-utama"><div class="lebar"><a class="merek" aria-label="Taneyan, beranda" href="${ke('index.html')}">${logo()}</a><form class="cari-kepala" action="${ke('halaman/jelajah.html')}" role="search"><label class="sr" for="cari-kepala">Cari karya</label><input id="cari-kepala" name="q" type="search" placeholder="Cari karya" autocomplete="off" enterkeyhint="search" value="${aktif === 'jelajah' ? esc(U.param.get('q') || '') : ''}"><button aria-label="Cari karya">${ikon('cari')}</button></form><button class="tbl-menu" type="button" aria-expanded="false" aria-controls="nav">${ikon('menu')}<span class="sr">Menu</span></button>
      <nav id="nav" aria-label="Utama">${taut([['beranda', 'index.html', 'Beranda'], ['jelajah', 'halaman/jelajah.html', 'Jelajahi karya'], ['panduan', 'halaman/panduan.html', 'Panduan'], ['tentang', 'halaman/tentang.html', 'Tentang'], ['lacak', 'halaman/lacak.html', 'Lacak karya']])}${tombolAkun()}<a class="tbl utama" href="${ke('halaman/kirim.html')}">${ikon('kirim')}Kirim karya</a></nav></div></div>`;
    const kc = document.getElementById('keluar-contoh'); if (kc) kc.onclick = () => Api.keluarContoh();
    const kaki = document.getElementById('kaki');
    kaki.innerHTML = `<div class="lebar kaki-kisi"><div><a class="merek" aria-label="Taneyan, beranda" href="${ke('index.html')}">${logo(true)}</a><p>Wadah bersama karya pembelajaran guru PAUD, SD, SMP, SMA/SMK/MA, dan PKBM di Kabupaten Sampang.</p><p class="kaki-buat"><img src="${ke('aset/gambar/halaman/jamaluddin.webp')}" width="36" height="36" alt="" loading="lazy" decoding="async"><span>Dikembangkan oleh <a href="https://yukmain.id/cv/" target="_blank" rel="noopener">Jamaluddin</a></span></p></div>
      <nav aria-label="Karya"><h2>Karya</h2>${Object.entries(D.JENIS).map(([i, j]) => `<a href="${ke('halaman/jelajah.html', { jenis: i })}">${j.nama}</a>`).join('')}<a href="${ke('halaman/jelajah.html')}">Semua karya</a><a href="${ke('halaman/sekolah.html')}">Sekolah yang berkarya</a><a href="${ke('halaman/galeri.html')}">Galeri kelas</a></nav>
      <nav aria-label="Untuk guru"><h2>Untuk guru</h2>${taut([['', 'halaman/kirim.html', 'Kirim karya'], ['', 'halaman/akun.html', 'Akun guru'], ['', 'halaman/tantangan.html', 'Tantangan karya'], ['', 'halaman/lacak.html', 'Lacak karya'], ['', 'halaman/panduan.html', 'Panduan pengiriman']])}</nav>
      <nav aria-label="Tentang"><h2>Tentang</h2>${taut([['', 'halaman/tentang.html', 'Tentang Taneyan'], ['', 'halaman/privasi.html', 'Kebijakan privasi']])}</nav></div>
      <div class="kaki-bawah"><div class="lebar"><p>© ${new Date().getFullYear()} Taneyan. Hak cipta <span class="pc">setiap </span>karya milik <span class="pc">guru </span>pembuatnya<span class="pc"> dan dipakai sesuai izin yang dipilih</span>.</p><p>Didukung <a href="https://yukmain.id/">Yuk Main</a>, game edukasi <span class="pc">gratis untuk </span>PAUD sampai SMA</p><button type="button" class="tbl pasang-aplikasi" id="pasang-aplikasi" hidden>${ikon('unduh')}Pasang aplikasi Taneyan</button>${S.contoh ? '<p>Mode contoh: data tersimpan di perangkat ini saja.</p>' : ''}</div></div>`;
    document.body.insertAdjacentHTML('beforeend', bawah([['beranda', 'index.html', 'Beranda', 'rumah'], ['jelajah', 'halaman/jelajah.html', 'Jelajah', 'cari'], ['kirim', 'halaman/kirim.html', 'Kirim', 'kirim'], ['lacak', 'halaman/lacak.html', 'Lacak', 'jam'], ['akun', 'halaman/akun.html', 'Akun', 'orang']], 'kirim'));
    pasangMenu();
    /* aplikasi: bisa dipasang di HP, hemat kuota, tetap terbuka saat sinyal hilang (sw.js) */
    if ('serviceWorker' in navigator && !S.contoh && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      addEventListener('load', () => navigator.serviceWorker.register(U.akar + 'sw.js?v=' + KONFIG.VERSI, { scope: U.akar }).catch(() => {}));
      let ajak = null; const tp = document.getElementById('pasang-aplikasi');
      /* ajakan memasang: muncul sekali tiap kunjungan, tidak lagi setelah terpasang */
      const simpan = (n, k, v) => { try { if (v === undefined) return n.getItem(k); n.setItem(k, v); } catch (x) { return null; } };
      const mandiri = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
      if (mandiri) simpan(localStorage, 'taneyan.terpasang', '1');
      const terpasang = () => mandiri || simpan(localStorage, 'taneyan.terpasang') === '1';
      const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      function ajakan() {
        if (terpasang() || simpan(sessionStorage, 'taneyan.ajak') || document.querySelector('dialog[open]')) return;
        simpan(sessionStorage, 'taneyan.ajak', '1');
        const d = document.createElement('dialog'); d.className = 'ajak-pasang'; d.setAttribute('aria-labelledby', 'ajak-judul');
        d.innerHTML = `<img src="${akar}aset/logo/ikon-192.png" alt="" width="56" height="56"><div><h2 id="ajak-judul">Pasang aplikasi Taneyan</h2>
          <p>Buka Taneyan langsung dari ${matchMedia('(max-width: 900px)').matches ? 'layar utama HP' : 'desktop'}, lebih hemat kuota, dan karya yang pernah dibuka tetap bisa dilihat saat sinyal hilang.</p>
          ${ajak ? '' : '<p class="ajak-ios">Ketuk tombol <b>Bagikan</b> di bawah layar Safari, lalu pilih <b>Tambah ke Layar Utama</b>.</p>'}
          <div class="aksi">${ajak ? '<button class="tbl utama" value="pasang">Pasang</button><button class="tbl" value="nanti">Nanti saja</button>' : '<button class="tbl utama" value="sudah">Sudah saya pasang</button><button class="tbl" value="nanti">Nanti saja</button>'}</div></div>`;
        d.addEventListener('click', async (e) => {
          const b = e.target.closest('button'); if (!b && e.target !== d) return;
          d.close();
          if (b && b.value === 'sudah') simpan(localStorage, 'taneyan.terpasang', '1');
          if (b && b.value === 'pasang' && ajak) { ajak.prompt(); await ajak.userChoice.catch(() => {}); ajak = null; if (tp) tp.hidden = true; }
        });
        d.addEventListener('close', () => d.remove());
        document.body.append(d); d.showModal();
      }
      addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ajak = e; if (tp) tp.hidden = false; setTimeout(ajakan, 2500); });
      addEventListener('appinstalled', () => { simpan(localStorage, 'taneyan.terpasang', '1'); if (tp) tp.hidden = true; U.pesan('Taneyan sudah terpasang.'); });
      if (tp) tp.onclick = async () => { if (!ajak) return; ajak.prompt(); await ajak.userChoice.catch(() => {}); ajak = null; tp.hidden = true; };
      /* Safari di iPhone dan iPad tidak punya tombol pasang otomatis, jadi diberi petunjuk */
      if (ios && !mandiri) setTimeout(ajakan, 2500);
    }
  }
  /* pengumuman dari Pengaturan tampil setelah data dimuat */
  const pengumuman = () => { const t = S.pengaturan().pengumuman, el = document.getElementById('bilah-teks'); if (t && el) { el.textContent = t; document.getElementById('bilah').hidden = false; } };
  const publik = (kerja, wadah) => U.jalankan(async () => { await S.muatPublik(); pengumuman(); S.kunjung(); setTimeout(() => { const r = S.segarkanAkun(); if (r) r.catch(() => { /* dicoba lagi di kunjungan berikutnya */ }); }, 5000); if (S.basi) U.pesan('Server sedang tidak terjangkau. Yang tampil adalah data terakhir di perangkat ini.', true); await kerja(); }, wadah);

  /* ---------- dashboard ---------- */
  const MENU = [
    ['', [['ringkasan', 'index.html', 'Ringkasan', 'ringkasan', ['admin', 'kurator', 'pimpinan']], ['antrean', 'antrean.html', 'Antrean verifikasi', 'periksa', ['admin', 'kurator']], ['karya', 'karya.html', 'Semua karya', 'daftar', ['admin', 'kurator', 'pimpinan']], ['wilayah', 'wilayah.html', 'Wilayah', 'peta', ['admin', 'kurator', 'pimpinan']], ['sekolah', 'sekolah.html', 'Sebaran sekolah', 'sekolah', ['admin', 'kurator', 'pimpinan']], ['laporan', 'laporan.html', 'Laporan bulanan', 'cetak', ['admin', 'kurator', 'pimpinan']], ['lokasi', 'lokasi.html', 'Lokasi pengunjung', 'bola', ['admin']]]],
    ['Pengelolaan', [['pilihan', 'pilihan.html', 'Pilihan kurator', 'bintang', ['admin']], ['usulan', 'usulan.html', 'Usulan perubahan', 'ulang', ['admin']], ['cerita', 'cerita.html', 'Cerita dari kelas', 'obrol', ['admin']], ['galeri', 'galeri.html', 'Galeri kelas', 'gambar', ['admin']], ['tantangan', 'tantangan.html', 'Tantangan karya', 'bendera', ['admin']], ['testimoni', 'testimoni.html', 'Testimoni', 'kutip', ['admin']], ['kontributor', 'kontributor.html', 'Akun guru', 'orang', ['admin']], ['akun', 'akun.html', 'Akun petugas', 'kunci', ['admin']], ['pengaturan', 'pengaturan.html', 'Pengaturan', 'setelan', ['admin']], ['aktivitas', 'aktivitas.html', 'Catatan aktivitas', 'riwayat', ['admin']]]]
  ];
  const SEMUA = MENU.flatMap((m) => m[1]);
  const antrean = () => S.semua().filter((k) => k.status === 'baru' && k.boleh).sort((x, y) => x.tgl - y.tgl);
  const keMasuk = () => location.replace(ke('halaman/masuk.html', { ke: (location.pathname.split('/').pop() || 'index').replace(/(\.html)?$/, '.html') + location.search }));

  function gambarDasbor(a, n, u, c, g) {
    document.getElementById('sisi').innerHTML = `<a class="merek" aria-label="Taneyan, beranda" href="index.html">${logo(true)}</a><div id="menu">${MENU.map(([j, l]) => { const b = l.filter((m) => m[4].includes(a.peran)); return b.length ? `<nav aria-label="${j || 'Utama'}">${j ? `<h2>${j}</h2>` : ''}${b.map((m) => `<a href="${m[1]}"${aktif === m[0] ? ' aria-current="page"' : ''}>${ikon(m[3])}<span>${m[2]}</span>${m[0] === 'antrean' && n ? `<b>${n}</b>` : m[0] === 'usulan' && u ? `<b>${u}</b>` : m[0] === 'cerita' && c ? `<b>${c}</b>` : m[0] === 'galeri' && g ? `<b>${g}</b>` : ''}</a>`).join('')}</nav>` : ''; }).join('')}<nav class="sisi-bawah" aria-label="Lainnya"><a href="../index.html">${ikon('luar')}<span>Lihat portal</span></a><a href="sandi.html"${aktif === 'sandi' ? ' aria-current="page"' : ''}>${ikon('kunci')}<span>Ganti kata sandi</span></a><button type="button" id="keluar">${ikon('keluar')}<span>Keluar</span></button></nav></div>`;
    document.getElementById('atas').innerHTML = `<button class="tbl-menu" type="button" aria-expanded="false" aria-controls="menu">${ikon('menu')}<span class="sr">Menu</span></button>${S.contoh ? '<p class="atas-demo">Mode contoh, semua data rekaan</p>' : ''}<form action="karya.html" role="search"><label class="sr" for="cari-atas">Cari karya</label>${ikon('cari')}<input id="cari-atas" name="q" type="search" placeholder="Cari judul, guru, atau kode"></form><div class="pengguna"><span class="inisial" aria-hidden="true">${esc(a.nama.split(/\s+/).slice(0, 2).map((x) => x[0] || '').join(''))}</span><span><strong>${esc(a.nama)}</strong><span>${D.PERAN[a.peran].nama}${a.peran === 'kurator' ? ' ' + a.jenjang.map((x) => D.JENJANG[x].nama).join(', ') : ''}</span></span></div>`;
    const mb = document.querySelector('.menu-bawah'); if (mb) mb.remove();
    document.body.insertAdjacentHTML('beforeend', bawah([['ringkasan', 'dasbor/index.html', 'Ringkasan', 'ringkasan'], ['antrean', 'dasbor/antrean.html', 'Antrean', 'periksa', n], ['karya', 'dasbor/karya.html', 'Karya', 'daftar'], ['wilayah', 'dasbor/wilayah.html', 'Wilayah', 'peta'], a.peran === 'admin' ? ['pengaturan', 'dasbor/pengaturan.html', 'Atur', 'setelan'] : ['portal', 'index.html', 'Portal', 'rumah']].filter((m) => m[0] !== 'antrean' || a.peran !== 'pimpinan')));
    const k = document.getElementById('keluar');
    k.onclick = async () => { k.disabled = true; await S.keluar(); location.href = '../index.html'; };
    pasangMenu();
  }

  /* kerja(a) dijalankan setelah sesi dan peran diperiksa server */
  async function dasbor(kerja) {
    const a = S.akun(), main = document.getElementById('utama');
    if (!a) return keMasuk();
    if (a.wajibGanti && aktif !== 'sandi') return location.replace('sandi.html');
    gambarDasbor(a, 0); tooltip();
    document.body.classList.add('siap');
    if (aktif === 'sandi') return kerja(a);
    main.innerHTML = '<p class="bantu">Memuat data…</p>';
    await U.jalankan(async () => {
      let d;
      try { d = await S.muatDasbor(); } catch (e) { if (e.galat === 'sesi') { U.titip(e.message); keMasuk(); return; } if (e.galat === 'wajib_ganti') { location.replace('sandi.html'); return; } throw e; }
      const s = Object.assign({}, a, d.siapa), ini = SEMUA.find((m) => m[0] === aktif);
      gambarDasbor(s, antrean().length, d.usulan || 0, (d.cerita || []).filter((x) => x.status === 'menunggu').length, d.galeri || 0);
      if (ini && !ini[4].includes(s.peran)) { main.innerHTML = `<div class="kosong">${ikon('kunci', 'besar')}<h1>Akses dibatasi</h1><p>Peran ${D.PERAN[s.peran].nama} tidak bisa membuka halaman ${ini[2].toLowerCase()}. Minta admin mengubah akses bila diperlukan.</p><a class="tbl utama" href="index.html">Ke ringkasan</a></div>`; return; }
      main.innerHTML = '';
      await kerja(s);
    }, main);
  }
  function tooltip() {
    const tip = document.createElement('div'); tip.id = 'tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true; document.body.append(tip);
    const buka = (e) => { const t = e.target.closest && e.target.closest('[data-tip]'); if (!t) { tip.hidden = true; return; }
      tip.replaceChildren(...t.dataset.tip.split('|').map((x, i) => { const s = document.createElement(i ? 'span' : 'strong'); s.textContent = x; return s; })); tip.hidden = false;
      const r = t.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = (r.top - h - 8 > 4 ? r.top - h - 8 : r.bottom + 8) + 'px'; };
    document.addEventListener('mouseover', buka); document.addEventListener('focusin', buka); addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });
  }
  /* Banner beranda yang diatur admin di Pengaturan. gambar: data URL pratinjau, bila tidak ada dipakai gambar tersimpan (#banner). */
  function banner(b, gambar) {
    const x = U.urlAman(b.tautan), sendiri = x && x.origin === location.origin;
    const img = gambar ? `<img src="${esc(gambar)}" alt="">` : b.gambar ? `<img data-sampul="#banner" data-versi="${esc(b.gambar)}" alt="" hidden>` : '';
    return `<a class="banner-beranda warna-${esc(b.warna || 'hijau')}${img ? ' bergambar' : ''}" href="${x ? esc(x.href) : '#'}"${x && !sendiri ? ' target="_blank" rel="noopener"' : ''}>${img ? `<span class="banner-gambar">${img}</span>` : ''}
      <span class="banner-teks"><strong>${esc(b.judul)}</strong>${b.teks ? `<span>${esc(b.teks)}</span>` : ''}</span><span class="banner-tombol">${esc(b.tombol || 'Selengkapnya')}${ikon(x && !sendiri ? 'luar' : 'lanjut')}</span></a>`;
  }
  const bannerTampil = (b) => !!(b && b.judul && b.tautan && (!b.sampai || b.sampai >= new Date().toLocaleDateString('sv')));

  window.Kerangka = { publik, dasbor, antrean, banner, bannerTampil, halamanDasbor: SEMUA.map((m) => m[1]).concat('tinjau.html', 'sandi.html') };
})();
