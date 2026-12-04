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
  /* sesi masuk disimpan per tab supaya tidak tertinggal di komputer sekolah */
  const lama = simpanan('localStorage'), tab = simpanan('sessionStorage');
  const json = (t, bila) => { try { const v = JSON.parse(t); return v === null ? bila : v; } catch (e) { return bila; } };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''));

  let publik = null, dasbor = null;

  /* ---- daftar publik: tampilkan salinan yang masih baru, perbarui di belakang ---- */
  async function ambilPublik() { const d = await Api.panggil('daftar', {}); publik = d; lama.taruh('publik', JSON.stringify({ t: Date.now(), d })); return d; }
  async function muatPublik() {
    const s = Api.contoh ? null : json(lama.ambil('publik'), null), umur = s ? Date.now() - s.t : Infinity;
    if (s && umur < 6e5) { publik = s.d; if (umur > 3e4) ambilPublik().catch(() => {}); return; }
    try { await ambilPublik(); } catch (e) { if (!s) throw e; publik = s.d; S.basi = true; }
  }

  /* ---- sesi ---- */
  const sesi = () => { const s = json(tab.ambil('sesi'), null); return s && s.habis > Date.now() ? s : null; };
  const dgToken = (isi) => Object.assign({}, isi, { token: (sesi() || {}).token });
  async function minta(aksi, isi, waktu) {
    try { return await Api.panggil(aksi, dgToken(isi), waktu); } catch (e) { if (e.galat === 'sesi') tab.buang('sesi'); throw e; }
  }

  /* ---- akun guru: disimpan di perangkat sampai tokennya habis (30 hari) ---- */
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
      if (!sampulTunggu.has(id)) sampulTunggu.set(id, []);
      sampulTunggu.get(id).push(img);
    });
    if (sampulTunggu.size) { clearTimeout(sampulJam); sampulJam = setTimeout(ambilSampul, 60); }
  }
  new MutationObserver(cariSampul).observe(document.body, { childList: true, subtree: true });

  let kunjungJanji = null;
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
    cadangan: () => (dasbor && dasbor.cadangan) || null,
    pengaturan: () => (dasbor || publik || {}).pengaturan || { terima: true, target: 4, pengumuman: '', maksMb: 15 },
    /* ---- publik ---- */
    detail: (id) => Api.panggil('karya', { id }),
    async berkas(k, tinjau) { return keBlob(await (tinjau ? minta('berkasTinjau', { id: k.id }, 180000) : Api.panggil('berkas', { id: k.id, v: [k.tglTerbit, k.isi && k.isi.berkas && k.isi.berkas.nama, k.isi && k.isi.berkas && k.isi.berkas.ukuran].join('|') }, 180000))); },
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
    /* pengunjung portal: perangkat ini dihitung sekali, lalu ditandai agar tidak dihitung lagi */
    statistik: () => (publik && publik.statistik) || { pengunjung: 0, sejak: '' },
    kunjung() {
      if (!kunjungJanji) kunjungJanji = lama.ambil('terhitung') ? Promise.resolve(null)
        : Api.panggil('kunjung', { perangkat: perangkat() }).then((h) => { lama.taruh('terhitung', '1'); if (publik) publik.statistik = h; return h; }).catch(() => null);
      return kunjungJanji;
    },
    draf: () => json(lama.ambil('draf'), null),
    simpanDraf: (d) => lama.taruh('draf', JSON.stringify(d)),
    hapusDraf: () => lama.buang('draf'),
    rapikanKode: (k) => { const t = urai(k); return t.length === 8 ? t.slice(0, 4) + '-' + t.slice(4) : t; },
    /* ---- akun ---- */
    akun: sesi,
    async masuk(pengguna, sandi) { const s = await Api.panggil('masuk', { pengguna, sandi }); tab.taruh('sesi', JSON.stringify(s)); return s; },
    async keluar() { try { await minta('keluar', {}, 8000); } catch (e) { /* sesi di server akan habis sendiri */ } tab.buang('sesi'); },
    lupakanSesi: () => tab.buang('sesi'),
    async masukGoogleDasbor(kredensial) { const s = await Api.panggil('masukGoogleDasbor', { kredensial }); tab.taruh('sesi', JSON.stringify(s)); return s; },
    /* ---- akun guru ---- */
    kontributor: sesiK,
    async daftarAkun(d) { return simpanK(await Api.panggil('daftarKontributor', d)); },
    async masukAkun(pengguna, sandi, kredensial) { return simpanK(await Api.panggil('masukKontributor', kredensial ? { pengguna, sandi, kredensial } : { pengguna, sandi })); },
    async masukGoogle(kredensial) { const h = await Api.panggil('masukGoogle', { kredensial }); return h.token ? simpanK(h) : h; },
    async saya() { const h = await mintaK('saya', {}); profilK(h.profil); return h; },
    async ubahProfil(d) { const h = await mintaK('ubahProfil', d, 60000); profilK(h.profil); lama.buang('publik'); return h; },
    ajukanUbahKarya: (d) => mintaK('ajukanUbahKarya', d, 60000),
    batalUsulan: (id) => mintaK('batalUsulan', { id }),
    async hubungkanGoogle(kredensial) { return simpanK(await mintaK('hubungkanGoogle', { kredensial })); },
    async putuskanGoogle() { return simpanK(await mintaK('putuskanGoogle', {})); },
    async gantiSandiAkun(l, b) { return simpanK(await mintaK('gantiSandiKontributor', { lama: l, baru: b })); },
    keluarAkun: () => lama.buang('kontributor'),
    async gantiSandi(l, b) { const s = await minta('gantiSandi', { lama: l, baru: b }); tab.taruh('sesi', JSON.stringify(s)); return s; },
    /* ---- dashboard ---- */
    tinjau: (id) => minta('tinjau', { id }),
    async ubah(aksi, isi) { const h = await minta(aksi, isi); lama.buang('publik'); return h; },
    minta
  };
})();
