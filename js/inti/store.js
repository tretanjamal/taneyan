/* Taneyan, https://taneyan.com. Dibuat oleh Jamaluddin (https://yukmain.id/cv/), 2026. */
/* Data untuk halaman. Semua halaman mengambil dan mengubah data lewat S, tidak langsung ke backend. */
(function () {
  'use strict';
  const awalan = Api.contoh ? 'taneyan.contoh.' : 'taneyan.';
  const mem = {};
  const simpanan = (w) => ({
    ambil: (k) => { try { const v = window[w].getItem(awalan + k); return v === null ? (mem[w + k] || null) : v; } catch (e) { return mem[w + k] || null; } },
    taruh: (k, v) => { mem[w + k] = v; try { window[w].setItem(awalan + k, v); return true; } catch (e) { return false; } },
    buang: (k) => { delete mem[w + k]; try { window[w].removeItem(awalan + k); } catch (e) { /* abaikan */ } }
  });
  const lama = simpanan('localStorage'), tab = simpanan('sessionStorage');
  const json = (t, bila) => { try { const v = JSON.parse(t); return v === null ? bila : v; } catch (e) { return bila; } };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''));

  let publik = null, dasbor = null;

  /* ---- daftar publik: tampilkan salinan yang masih baru, perbarui di belakang ---- */
  async function ambilPublik() { const d = await Api.panggil('daftar', {}); publik = d; lama.taruh('publik', JSON.stringify({ t: Date.now(), d })); lama.taruh('publikT', String(Date.now())); return d; }
  /* ---- salinan statis ----
     data/daftar.json dibuat saat situs diterbitkan (alat/halaman-bagikan.mjs) dan diantar dari server halaman, jauh lebih cepat
     daripada Apps Script. Pengunjung baru langsung melihat salinan ini, lalu data terbaru diambil di belakang.
     gambar: { 'id|versi': berkas }, halaman: daftar karya yang punya halaman bagikan dan k/<ID>/karya.json. */
  const akar = document.body.dataset.akar || '';
  let statis = Api.contoh ? null : json(lama.ambil('statis'), null);
  async function muatStatis() {
    if (Api.contoh) return null;
    try {
      const r = await (window.DAFTAR_AWAL || fetch(akar + 'data/daftar.json')); window.DAFTAR_AWAL = null; if (!r.ok) return null;
      const x = await r.json(); statis = { t: x.t, ambil: Date.now(), gambar: x.gambar || {}, halaman: x.halaman || [], isi: !!x.isi };
      lama.taruh('statis', JSON.stringify(statis));
      return { t: x.t, d: x.d };
    } catch (e) { return null; }
  }
  const segar = () => dispatchEvent(new Event('taneyan:segar'));
  async function muatPublik() {
    const s = Api.contoh ? null : json(lama.ambil('publik'), null), umur = s ? Date.now() - s.t : Infinity;
    if (s && umur < 6e5) { publik = s.d; if (umur > 3e4) ambilPublik().then(segar, () => {}); if (!statis || Date.now() - statis.ambil > 6e5) muatStatis(); return; }
    const server = ambilPublik(); server.catch(() => {});
    const st = await muatStatis(), batas = Number(lama.ambil('ubah')) || 0;
    /* setelah perangkat ini mengubah data, salinan yang lebih lama dari perubahan itu tidak dipakai */
    const x = [s, st].filter((y) => y && y.d && y.t > batas && Date.now() - y.t < 14 * 864e5).sort((a, b) => b.t - a.t)[0];
    if (x) { publik = x.d; server.then(segar, () => { if (!navigator.onLine) U.pesan('Sedang tidak ada internet. Yang tampil adalah data terakhir di perangkat ini.', true); }); return; }
    try { await server; } catch (e) { if (!s && !st) throw e; publik = (s || st).d; S.basi = true; }
  }
  /* data di perangkat dianggap usang setelah ada perubahan dari perangkat ini */
  const usang = () => { lama.buang('publik'); lama.buang('publikT'); lama.taruh('ubah', String(Date.now())); };

  /* ---- sesi ---- */
  /* Login dashboard disimpan di perangkat untuk semua tab, sampai tombol Keluar diklik.
     Bila penyimpanan ditolak peramban, login disimpan per tab. */
  const SETAHUN = 365 * 864e5;
  const buangSesi = () => { lama.buang('sesi'); tab.buang('sesi'); };
  const simpanSesi = (s) => { const t = JSON.stringify(s); if (lama.taruh('sesi', t)) tab.buang('sesi'); else tab.taruh('sesi', t); return s; };
  const sesi = () => {
    const hidup = (x) => x && x.token && x.habis > Date.now() ? x : null, s = hidup(json(lama.ambil('sesi'), null)); if (s) return s;
    const t = hidup(json(tab.ambil('sesi'), null)); return t ? simpanSesi(t) : null; // login per tab dari versi lama ikut dibagi
  };
  const dgToken = (isi) => Object.assign({}, isi, { token: (sesi() || {}).token });
  async function minta(aksi, isi, waktu) {
    const kirim = dgToken(isi), sama = () => { const s = sesi(); return s && s.token === kirim.token ? s : null; };
    try {
      const h = await Api.panggil(aksi, kirim, waktu), s = sama();
      /* server memperpanjang sesi yang masih dipakai, catatan di peramban ikut */
      if (s && s.habis - Date.now() < SETAHUN - 864e5) simpanSesi(Object.assign(s, { habis: Date.now() + SETAHUN }));
      return h;
    } catch (e) { if (e.galat === 'sesi' && sama()) buangSesi(); throw e; }
  }

  /* ---- akun guru: disimpan di perangkat sampai Keluar diklik; tokennya diperbarui otomatis ---- */
  const sesiK = () => { const s = json(lama.ambil('kontributor'), null); return s && s.token && Number(String(s.token).split('.')[1]) > Date.now() ? s : null; };
  const simpanK = (h) => { if (h && h.token) lama.taruh('kontributor', JSON.stringify({ token: h.token, profil: h.profil })); return h; };
  const profilK = (p) => { const s = sesiK(); if (s && p) { s.profil = Object.assign({}, p); delete s.profil.fotoGambar; lama.taruh('kontributor', JSON.stringify(s)); } };
  async function mintaK(aksi, isi, waktu) {
    const s = sesiK();
    try { return await Api.panggil(aksi, Object.assign({}, isi, { token: s ? s.token : '' }), waktu); } catch (e) { if (e.galat === 'sesi_kontributor') lama.buang('kontributor'); throw e; }
  }

  /* ---- berkas dan sampul ---- */
  const keBlob = (b) => { const bin = atob(b.data), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: b.tipe }); };
  const keBase64 = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(Api.galat('berkas', 'Berkas tidak terbaca. Pilih ulang berkasnya.')); r.readAsDataURL(f); });
  const sampulAda = {}, sampulTunggu = new Map();
  let sampulJam;
  function pasangSampul(img, g) { if (/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(g || '')) { img.src = g; img.hidden = false; } else img.remove(); }
  async function ambilSampul() {
    const semua = [...sampulTunggu.entries()]; sampulTunggu.clear();
    for (let i = 0; i < semua.length; i += 24) {
      const b = semua.slice(i, i + 24);
      try { const d = await (dasbor ? minta('sampulTinjau', { ids: b.map((x) => x[0]) }) : Api.panggil('sampul', { ids: b.map((x) => x[0]) }));
        b.forEach(([id, l]) => l.forEach((img) => { const g = d[id] || ''; sampulAda[id + img.dataset.versi] = g; tab.taruh('sampul.' + id + img.dataset.versi, g); pasangSampul(img, g); }));
      } catch (e) { /* sampul otomatis tetap tampil */ }
    }
  }
  function cariSampul() {
    document.querySelectorAll('img[data-sampul]').forEach((img) => {
      const id = img.dataset.sampul, kunci = id + img.dataset.versi, g = sampulAda[kunci] !== undefined ? sampulAda[kunci] : tab.ambil('sampul.' + kunci);
      img.removeAttribute('data-sampul');
      if (g) return pasangSampul(img, g);
      const jalur = !dasbor && statis && statis.gambar[id + '|' + img.dataset.versi];
      if (jalur && !img.dataset.gagal) {
        /* '#400,720' di belakang nama berkas: ada versi kecilnya (.k.webp), peramban memilih menurut lebar tampilnya */
        const [berkas, lebar] = jalur.split('#');
        img.loading = 'lazy'; img.decoding = 'async'; img.hidden = false;
        if (lebar) { const [a, b] = lebar.split(','); img.sizes = 'auto, ' + (a < 200 ? '60px' : '(max-width: 760px) 45vw, 300px'); img.srcset = `${akar}${berkas.replace(/\.\w+$/, '.k.webp')} ${a}w, ${akar}${berkas} ${b}w`; }
        img.src = akar + berkas;
        img.onerror = () => { img.onerror = null; img.hidden = true; img.removeAttribute('srcset'); img.removeAttribute('src'); img.dataset.gagal = '1'; img.dataset.sampul = id; cariSampul(); };
        return;
      }
      if (!sampulTunggu.has(id)) sampulTunggu.set(id, []);
      sampulTunggu.get(id).push(img);
    });
    if (sampulTunggu.size) { clearTimeout(sampulJam); sampulJam = setTimeout(ambilSampul, 60); }
  }
  new MutationObserver(cariSampul).observe(document.body, { childList: true, subtree: true });

  /* ---- karya yang disimpan untuk dibuka tanpa internet ----
     Isi karya dan berkasnya disalin ke cache taneyan-simpan oleh sw.js (permintaan bertanda simpan).
     Daftarnya disimpan di perangkat supaya bisa ditampilkan di beranda saat luring. */
  const vBerkas = (k) => [k.tglTerbit, k.isi && k.isi.berkas && k.isi.berkas.nama, k.isi && k.isi.berkas && k.isi.berkas.ukuran].join('|');
  const daftarLuring = () => json(lama.ambil('luring'), []);
  async function kunciSimpan(isi) {
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(isi)));
    return new URL(document.body.dataset.akar || './', location.href).href + '__data/' + Array.from(new Uint8Array(h), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  const luring = {
    bisa: () => !Api.contoh && 'caches' in window && !!(navigator.serviceWorker && navigator.serviceWorker.controller),
    /* tautan ke situs lain (YouTube, Canva, dan sebagainya) tetap perlu internet */
    cocok: (k) => !!k.isi && ['formulir', 'bawaan', 'berkas'].includes(k.isi.sumber),
    ada: (id) => daftarLuring().some((x) => x.id === id),
    daftar: daftarLuring,
    async simpan(k, ringkas) {
      await Api.panggil('karya', { id: k.id, simpan: 1 });
      if (k.isi.sumber === 'berkas') await Api.panggil('berkas', { id: k.id, v: vBerkas(k), simpan: 1 }, 180000);
      lama.taruh('luring', JSON.stringify([Object.assign({}, ringkas, { disimpan: Date.now(), vBerkas: k.isi.sumber === 'berkas' ? vBerkas(k) : '' })].concat(daftarLuring().filter((x) => x.id !== k.id))));
      try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) { /* tidak wajib */ }
    },
    async hapus(id) {
      const x = daftarLuring().find((y) => y.id === id);
      try {
        const c = await caches.open('taneyan-simpan');
        await c.delete(await kunciSimpan({ id, aksi: 'karya' }));
        if (x && x.vBerkas) await c.delete(await kunciSimpan({ id, v: x.vBerkas, aksi: 'berkas' }));
      } catch (e) { /* salinan tertinggal tidak mengganggu */ }
      lama.taruh('luring', JSON.stringify(daftarLuring().filter((y) => y.id !== id)));
    }
  };

  let kunjungJanji = null;
  /* perkiraan kota dari server halaman (functions/lokasi.js), ditanyakan ulang setiap 6 jam; tanpa izin GPS dan tanpa alamat IP */
  async function lokasiKira() {
    if (Api.contoh) return null;
    /* yang sedang masuk: kecamatan sekolah di akunnya, lebih pasti daripada jaringan yang sering terbaca Surabaya */
    const g = sesiK(); if (g || sesi()) return { negara: 'ID', wilayah: 'East Java', kota: 'Sampang', akun: true, kecamatan: (g && g.profil && g.profil.kecamatan) || '' };
    const s = json(lama.ambil('lokasi'), null); if (s && Date.now() - s.t < 6 * 36e5) return s.d;
    try { const r = await fetch(akar + 'lokasi', { signal: AbortSignal.timeout(4000) }); if (!r.ok) return null; const d = await r.json(); lama.taruh('lokasi', JSON.stringify({ t: Date.now(), d })); return d; } catch (e) { return null; }
  }
  const perangkat = () => { let p = lama.ambil('perangkat'); if (!p) { p = uuid(); lama.taruh('perangkat', p); } return p; };
  const urai = (k) => String(k || '').toUpperCase().replace(/[^0-9A-Z]/g, '');

  window.S = {
    contoh: Api.contoh, basi: false, uuid,
    /* ---- memuat ---- */
    muatPublik, async muatDasbor() { dasbor = await minta('data', {}); return dasbor; },
    terbit: () => publik.karya,
    semua: () => dasbor.karya,
    usulanMenunggu: () => (dasbor && dasbor.usulan) || 0,
    cerita: () => (dasbor && dasbor.cerita) || [],
    galeriMenunggu: () => (dasbor && dasbor.galeri) || 0,
    notif: () => (dasbor && dasbor.notif) || null,
    cadangan: () => (dasbor && dasbor.cadangan) || null,
    pengaturan: () => (dasbor || publik || {}).pengaturan || { terima: true, target: 4, pengumuman: '', maksMb: 15 },
    /* ---- publik ---- */
    /* isi karya dari salinan statis bila masih sama, dan janji data terbarunya di .segar */
    async detail(id) {
      const langsung = Api.panggil('karya', { id }), k = publik && publik.karya.find((x) => x.id === id);
      if (!k || !S.adaBagikan(id) || !statis.isi) return langsung;
      langsung.catch(() => {});
      try {
        const r = await fetch(`${akar}k/${id}/karya.json?v=${k.tglTerbit}`); if (!r.ok) return langsung;
        const x = await r.json(); if (x.tglTerbit !== k.tglTerbit || x.judul !== k.judul) return langsung;
        return Object.assign(x, { dilihat: Math.max(x.dilihat || 0, k.dilihat || 0), segar: langsung });
      } catch (e) { return langsung; }
    },
    lupakanPublik: usang,
    adaBagikan: (id) => !!(statis && statis.halaman.includes(id)),
    galeri: () => (publik && publik.galeri) || [],
    testimoni: () => (publik && publik.testimoni) || [],
    kirimGaleri: (d) => { const s = sesiK(); return Api.panggil('kirimGaleri', Object.assign({}, d, { perangkat: perangkat(), token: s ? s.token : '' }), 60000); },
    cekTautan: (tautan, kode) => (kode ? Api.panggil('cekTautan', { tautan, kode: urai(kode) }, 30000) : mintaK('cekTautan', { tautan }, 30000)),
    async berkas(k, tinjau) {
      if (!tinjau && k.statisBerkas) {
        try { const r = await fetch(`${akar}k/${k.id}/isi-${k.tglTerbit}.json`); if (r.ok) { const b = await r.json(); return b.teks === undefined ? keBlob(b) : new Blob([b.teks], { type: b.tipe }); } } catch (e) { /* lewat server */ }
      }
      return keBlob(await (tinjau ? minta('berkasTinjau', { id: k.id }, 180000) : Api.panggil('berkas', { id: k.id, v: vBerkas(k) }, 180000)));
    },
    luring,
    lacak: (kode) => Api.panggil('lacak', { kode: urai(kode) }),
    async kirim(d, berkas, kode) {
      const isi = JSON.parse(JSON.stringify(d));
      if (berkas) isi.berkas = { nama: berkas.name, data: await keBase64(berkas) };
      if (kode) isi.kode = urai(kode);
      return mintaK(kode ? 'revisi' : 'kirim', isi, berkas ? 240000 : 60000);
    },
    /* kunjungan dihitung sekali per perangkat dalam 6 jam; gagal tidak mengganggu halaman */
    async lihat(id) { try { return (await Api.panggil('lihat', { id, perangkat: perangkat() })).dilihat; } catch (e) { return null; } },
    /* cerita guru yang memakai karya; guru yang masuk memakai nama dan sekolah dari akunnya */
    kirimCerita: (d) => { const s = sesiK(); return Api.panggil('kirimCerita', Object.assign({}, d, { perangkat: perangkat(), token: s ? s.token : '' })); },
    tantangan: () => ((dasbor || publik || {}).tantangan || []),
    /* pengunjung portal: setiap halaman dibuka atau dimuat ulang dihitung satu kali */
    statistik: () => (publik && publik.statistik) || { pengunjung: 0, sejak: '' },
    kunjung() {
      if (!kunjungJanji) kunjungJanji = lokasiKira().then((lokasi) => Api.panggil('kunjung', { perangkat: perangkat(), lokasi })).then((h) => { if (publik) publik.statistik = h; return h; }).catch(() => null);
      return kunjungJanji;
    },
    draf: () => json(lama.ambil('draf'), null),
    simpanDraf: (d) => lama.taruh('draf', JSON.stringify(d)),
    hapusDraf: () => lama.buang('draf'),
    rapikanKode: (k) => { const t = urai(k); return t.length === 8 ? t.slice(0, 4) + '-' + t.slice(4) : t; },
    /* ---- akun ---- */
    akun: sesi,
    async masuk(pengguna, sandi) { return simpanSesi(await Api.panggil('masuk', { pengguna, sandi })); },
    async keluar() { try { await minta('keluar', {}, 8000); } catch (e) { /* sesi di server akan habis sendiri */ } buangSesi(); },
    lupakanSesi: buangSesi,
    async masukGoogleDasbor(kredensial) { return simpanSesi(await Api.panggil('masukGoogleDasbor', { kredensial })); },
    /* ---- akun guru ---- */
    kontributor: sesiK,
    async daftarAkun(d) { return simpanK(await Api.panggil('daftarKontributor', d)); },
    async masukAkun(pengguna, sandi, kredensial) { return simpanK(await Api.panggil('masukKontributor', kredensial ? { pengguna, sandi, kredensial } : { pengguna, sandi })); },
    async masukGoogle(kredensial) { const h = await Api.panggil('masukGoogle', { kredensial }); return h.token ? simpanK(h) : h; },
    async saya() { const h = await mintaK('saya', {}), s = sesiK(); if (h.token && s) lama.taruh('kontributor', JSON.stringify(Object.assign(s, { token: h.token }))); profilK(h.profil); return h; },
    /* login guru yang mendekati habis diperbarui diam-diam di halaman mana pun */
    segarkanAkun() { const s = sesiK(); return s && Number(s.token.split('.')[1]) - Date.now() < SETAHUN - 31 * 864e5 ? S.saya() : null; },
    async ubahProfil(d) { const h = await mintaK('ubahProfil', d, 60000); profilK(h.profil); usang(); return h; },
    ajukanUbahKarya: (d) => mintaK('ajukanUbahKarya', d, 60000),
    batalUsulan: (id) => mintaK('batalUsulan', { id }),
    async hubungkanGoogle(kredensial) { return simpanK(await mintaK('hubungkanGoogle', { kredensial })); },
    async putuskanGoogle() { return simpanK(await mintaK('putuskanGoogle', {})); },
    async gantiSandiAkun(l, b) { return simpanK(await mintaK('gantiSandiKontributor', { lama: l, baru: b })); },
    keluarAkun: () => lama.buang('kontributor'),
    async gantiSandi(l, b) { return simpanSesi(await minta('gantiSandi', { lama: l, baru: b })); },
    /* ---- dashboard ---- */
    tinjau: (id) => minta('tinjau', { id }),
    async ubah(aksi, isi) { const h = await minta(aksi, isi); usang(); return h; },
    minta
  };
})();
