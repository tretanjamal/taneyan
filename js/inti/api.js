/* Taneyan, https://taneyan.com. Dibuat oleh Jamaluddin (https://yukmain.id/cv/), 2026. */
/* Penghubung ke backend.
   Tersambung: permintaan dikirim ke Apps Script. Mode contoh: Kode.gs yang sama dijalankan di peramban ini. */
(function () {
  'use strict';
  const akar = document.body.dataset.akar || '', tanya = new URLSearchParams(location.search), K = 'taneyan.mode';
  const aman = (f, bila) => { try { return f(); } catch (e) { return bila; } };
  if (tanya.has('contoh')) aman(() => sessionStorage.setItem(K, 'contoh'));
  const sambung = /^(https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec|\/api)$/.test(KONFIG.API_URL);
  const contoh = !sambung || aman(() => sessionStorage.getItem(K), '') === 'contoh';

  function galat(kode, pesan) { const x = new Error(pesan); x.galat = kode; return x; }
  const skrip = (p) => new Promise((ok, gagal) => { const s = document.createElement('script'); s.src = akar + p + '?v=' + KONFIG.VERSI; s.onload = ok; s.onerror = () => gagal(galat('jaringan', 'Mode contoh gagal dimuat. Muat ulang halaman.')); document.head.append(s); });

  /* ---- berkas mode contoh disimpan di IndexedDB ---- */
  const gudang = {
    buka: () => new Promise((ok, no) => { const r = indexedDB.open('taneyan-contoh', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }),
    async kerja(mode, f) { const d = await gudang.buka(); return new Promise((ok, no) => { const t = d.transaction('f', mode), q = f(t.objectStore('f')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); },
    async ambil(id) { try { return await gudang.kerja('readonly', (s) => s.get(id)); } catch (e) { return null; } },
    async taruh(id, v) { try { await gudang.kerja('readwrite', (s) => s.put(v, id)); } catch (e) { /* tetap ada di memori */ } },
    async kosongkan() { try { await gudang.kerja('readwrite', (s) => s.clear()); } catch (e) { /* abaikan */ } }
  };

  const D_CONTOH = 'taneyan.contoh.data';
  let mesin, memori = null;
  const baca = () => aman(() => JSON.parse(localStorage.getItem(D_CONTOH)), null) || memori;
  function tulis(s) { const t = Object.assign({}, s, { berkas: {} }); memori = JSON.parse(JSON.stringify(t)); return aman(() => { localStorage.setItem(D_CONTOH, JSON.stringify(t)); return true; }, false); }
  function siapkanContoh() {
    return mesin || (mesin = (async () => {
      if (!window.GasTiruan) await skrip('js/contoh/gas-tiruan.js');
      if (!window.KODE_GS) await skrip('js/contoh/kode.js');
      let lama = baca();
      if (lama && lama.skema !== 2) lama = null;
      const m = GasTiruan(KODE_GS, lama || undefined);
      if (!lama) {
        if (!window.CONTOH) await skrip('js/data/contoh.js');
        m.simpanan.skema = 2;
        m.pasang();
        D.AKUN.forEach((a) => { if (a.user !== 'admin') m.akun({ pengguna: a.user, sandi: a.sandi, nama: a.nama, peran: a.peran, jenjang: a.jenjang.join(',') }); });
        const b = m.simpanan.lembar.Akun.isi, kp = b[0], adm = b.find((x) => x[kp.indexOf('pengguna')] === 'admin'), dm = b.find((x) => x[kp.indexOf('pengguna')] === 'kurator');
        ['garam', 'sandi'].forEach((k) => { adm[kp.indexOf(k)] = dm[kp.indexOf(k)]; }); adm[kp.indexOf('nama')] = 'Admin Contoh';
        const s = m.kirim({ aksi: 'masuk', pengguna: 'admin', sandi: 'demo' });
        m.kirim({ aksi: 'imporContoh', token: s.data.token, karya: D.buatContoh(Date.now()) });
        m.kirim({ aksi: 'keluar', token: s.data.token });
        m.simpanan.lembar.Log.isi.splice(1);
        tulis(m.simpanan);
      }
      return m;
    })());
  }
  async function kirimContoh(isi) {
    const m = await siapkanContoh(), s = m.simpanan, baru = baca();
    if (baru) Object.assign(s, baru, { berkas: s.berkas }); // tab lain mungkin sudah mengubah data
    const punya = new Set(Object.keys(s.berkas));
    if (isi.aksi === 'berkas' || isi.aksi === 'berkasTinjau') {
      const kp = s.lembar.Karya.isi[0], b = s.lembar.Karya.isi.find((x) => x[kp.indexOf('id')] === isi.id), f = b && b[kp.indexOf('berkas_id')];
      if (f && !s.berkas[f]) { const v = await gudang.ambil(f); if (v) s.berkas[f] = { isi: Array.from(v.isi), tipe: v.tipe, nama: v.nama }; }
    }
    const j = m.kirim(isi);
    for (const f of Object.keys(s.berkas)) if (!punya.has(f)) await gudang.taruh(f, { isi: Int8Array.from(s.berkas[f].isi), tipe: s.berkas[f].tipe, nama: s.berkas[f].nama });
    if (!tulis(s)) console.warn('Penyimpanan peramban penuh. Data hanya bertahan sampai halaman ditutup.');
    return j;
  }

  async function kirimServer(isi, waktu) {
    const henti = new AbortController(), jam = setTimeout(() => henti.abort(), waktu || 45000);
    let r;
    try {
      // text/plain supaya peramban tidak mengirim preflight, yang tidak dilayani Apps Script.
      r = await fetch(KONFIG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(isi), signal: henti.signal, redirect: 'follow', credentials: 'omit' });
      return await r.json();
    } catch (x) {
      if (r && !henti.signal.aborted) throw galat('server', 'Jawaban server tidak terbaca. Coba lagi sebentar.');
      throw galat('jaringan', henti.signal.aborted ? 'Server terlalu lama menjawab. Coba lagi. Kiriman yang sudah masuk tidak akan tercatat dua kali.' : 'Tidak ada sambungan ke server. Periksa internet, lalu coba lagi.');
    } finally { clearTimeout(jam); }
  }

  async function panggil(aksi, isi, waktu) {
    const j = await (contoh ? kirimContoh : kirimServer)(Object.assign({}, isi, { aksi }), waktu);
    if (!j || !j.ok) throw galat(j ? j.galat : 'server', j ? j.pesan : 'Server tidak menjawab. Coba lagi.');
    return j.data;
  }

  window.Api = {
    contoh, sambung, panggil, galat,
    keluarContoh() { aman(() => sessionStorage.removeItem(K)); location.href = akar + 'index.html'; },
    async ulangContoh() { aman(() => localStorage.removeItem(D_CONTOH)); memori = null; mesin = null; await gudang.kosongkan(); }
  };
})();
