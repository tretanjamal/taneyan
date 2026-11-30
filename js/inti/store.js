/* Penyimpanan demo: data di localStorage, berkas unggahan di IndexedDB.
   Saat dipakai sungguhan, ganti isi berkas ini dengan panggilan ke server. */
(function () {
  'use strict';
  const KUNCI = 'portal-karya-v1', SESI = 'portal-karya-sesi', DRAF = 'portal-karya-draf', PAKAI = 'portal-karya-pakai';
  const mem = {};
  const wadah = () => { try { return localStorage; } catch (e) { return null; } };
  const baca = (k) => { try { const v = wadah().getItem(k); return v === null ? (mem[k] || null) : v; } catch (e) { return mem[k] || null; } };
  const tulis = (k, v) => { mem[k] = v; try { wadah().setItem(k, v); return true; } catch (e) { return false; } };
  const hapus = (k) => { delete mem[k]; try { wadah().removeItem(k); } catch (e) { /* abaikan */ } };
  const json = (t, bila) => { try { return JSON.parse(t) || bila; } catch (e) { return bila; } };

  let db;
  function ulang() {
    db = { target: 4, terima: true, karya: D.buatContoh(Date.now()), akun: JSON.parse(JSON.stringify(D.AKUN)),
      log: [{ t: Date.now(), oleh: 'Sistem', aksi: 'Data contoh dimuat' }] };
    simpan();
  }
  function simpan() { return tulis(KUNCI, JSON.stringify(db)); }
  function catat(oleh, aksi) { db.log.unshift({ t: Date.now(), oleh, aksi }); db.log.length = Math.min(db.log.length, 200); }

  /* ---- berkas unggahan ---- */
  const berkasMem = {};
  const buka = () => new Promise((ok, no) => {
    const r = indexedDB.open('portal-karya-berkas', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('f');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  async function transaksi(mode, kerja) {
    const d = await buka();
    return new Promise((ok, no) => {
      const t = d.transaction('f', mode), q = kerja(t.objectStore('f'));
      t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error);
    });
  }
  async function simpanBerkas(id, blob) { berkasMem[id] = blob; try { await transaksi('readwrite', (s) => s.put(blob, id)); } catch (e) { /* tetap ada di memori */ } }
  async function ambilBerkas(id) {
    if (berkasMem[id]) return berkasMem[id];
    try { return (await transaksi('readonly', (s) => s.get(id))) || null; } catch (e) { return null; }
  }

  function kodeBaru() {
    let s;
    do { s = Array.from(crypto.getRandomValues(new Uint32Array(5)), (n) => D.ABJAD[n % D.ABJAD.length]).join(''); } while (db.karya.some((k) => k.id === s));
    return s;
  }

  window.S = {
    get db() { return db; },
    simpan, catat, kodeBaru, simpanBerkas, ambilBerkas,
    karya: (id) => db.karya.find((k) => k.id === String(id || '').trim().toUpperCase()),
    terbit: () => db.karya.filter((k) => k.status === 'terbit'),
    async ulang() {
      Object.keys(berkasMem).forEach((k) => delete berkasMem[k]);
      try { await transaksi('readwrite', (s) => s.clear()); } catch (e) { /* abaikan */ }
      hapus(DRAF); hapus(PAKAI); ulang();
    },
    masuk(user, sandi) {
      const a = db.akun.find((x) => x.user === user.trim().toLowerCase() && x.sandi === sandi);
      if (!a) return { galat: 'Nama pengguna atau kata sandi tidak cocok. Periksa lagi, lalu coba masuk.' };
      if (!a.aktif) return { galat: 'Akun ini dinonaktifkan. Hubungi admin untuk mengaktifkannya kembali.' };
      tulis(SESI, JSON.stringify({ user: a.user, habis: Date.now() + 8 * 36e5 }));
      return { akun: a };
    },
    keluar() { hapus(SESI); },
    akun() { const s = json(baca(SESI), null); return (s && s.habis > Date.now() && db.akun.find((x) => x.user === s.user && x.aktif)) || null; },
    bolehPeriksa: (a, k) => !!a && (a.peran === 'admin' || (a.peran === 'kurator' && a.jenjang.includes(k.jenjang))),
    draf: () => json(baca(DRAF), null),
    simpanDraf: (d) => tulis(DRAF, JSON.stringify(d)),
    hapusDraf: () => hapus(DRAF),
    sudahPakai: (id) => json(baca(PAKAI), []).includes(id),
    tandaiPakai(id) { const p = json(baca(PAKAI), []); p.push(id); tulis(PAKAI, JSON.stringify(p)); }
  };

  db = json(baca(KUNCI), null);
  if (!db || !db.karya) ulang();
  /* tab lain mengubah data: pakai data terbaru */
  addEventListener('storage', (e) => { if (e.key === KUNCI && e.newValue) db = json(e.newValue, db); });
})();
