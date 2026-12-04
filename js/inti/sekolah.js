/* Daftar sekolah resmi (Data Referensi Kemendikdasmen) untuk isian data diri dan pemantauan di dashboard.
   Datanya (js/data/sekolah.js, sekitar 130 KB) baru dimuat saat dibutuhkan. */
(function () {
  'use strict';
  const BENTUK = { PAUD: ['TK', 'KB', 'RA', 'SPS', 'TPA'], SD: ['SD', 'MI', 'SDTK', 'SPK SD', 'PDF Ula', 'SPM Ula'], SMP: ['SMP', 'MTs', 'SMPTK', 'SPK SMP', 'PDF Wustha', 'SPM Wustha'] };
  const jenjang = (b) => Object.keys(BENTUK).find((j) => BENTUK[j].includes(b)) || '';
  /* Ejaan yang hanya beda huruf besar, spasi, tanda baca, "Negeri" atau awalan UPTD dianggap sama. */
  const kunci = (s) => String(s || '').toLowerCase().replace(/\b(tk|sd|smp|mi|mts)\s*\.?\s*negeri\b/g, '$1n').replace(/[^a-z0-9]/g, '').replace(/^uptdn?(?=(tk|sd|smp)n)/, '').replace(/^uptd/, '');
  let semua = null, peta = null, janji = null;

  function siapkan() {
    semua = window.SEKOLAH.daftar.map(([nama, bentuk, n, k, npsn]) => ({ nama, bentuk, negeri: !!n, kecamatan: D.KECAMATAN[k], npsn, jenjang: jenjang(bentuk), kunci: kunci(nama) }));
    peta = new Map();
    semua.forEach((s) => { if (!peta.has(s.kunci)) peta.set(s.kunci, []); peta.get(s.kunci).push(s); });
  }
  const muat = () => janji || (janji = (window.SEKOLAH ? Promise.resolve() : U.skrip('js/data/sekolah.js')).then(siapkan).catch((e) => { janji = null; throw e; }));
  /* Sekolah resmi yang cocok dengan tulisan guru. Bila namanya ada di beberapa kecamatan, dipilih yang sekecamatan. */
  function cari(nama, kec) {
    const l = peta && peta.get(kunci(nama));
    if (!l) return null;
    return l.find((s) => s.kecamatan === kec) || (l.length === 1 ? l[0] : null);
  }
  const diKecamatan = (kec) => semua.filter((s) => s.kecamatan === kec);

  /* Isian nama sekolah dengan pilihan dari daftar resmi kecamatan yang dipilih. Tulisan yang cocok dirapikan ke ejaan resmi. */
  function pasang(input, pilihKec, ubah) {
    const id = input.id + '-daftar', info = document.createElement('p');
    let dl = document.getElementById(id);
    if (!dl) { dl = document.createElement('datalist'); dl.id = id; input.after(dl); }
    info.className = 'bantu info-sekolah'; info.setAttribute('aria-live', 'polite'); dl.after(info);
    input.setAttribute('list', id);
    const isiDaftar = () => { const k = pilihKec.value; dl.innerHTML = k ? diKecamatan(k).map((s) => `<option value="${U.esc(s.nama)}">${s.bentuk} ${s.negeri ? 'negeri' : 'swasta'}</option>`).join('') : ''; };
    const periksa = (rapikan) => {
      const v = input.value.trim();
      if (!v) { info.textContent = pilihKec.value ? 'Ketik nama sekolah, lalu pilih dari daftar resmi.' : 'Pilih kecamatan dulu agar daftar sekolah muncul.'; info.classList.remove('ok'); return; }
      const s = cari(v, pilihKec.value);
      if (s) {
        if (rapikan && input.value !== s.nama) { input.value = s.nama; if (ubah) ubah(s.nama); }
        info.textContent = `Terdaftar resmi: ${s.bentuk} ${s.negeri ? 'negeri' : 'swasta'}, Kecamatan ${s.kecamatan}, NPSN ${s.npsn}.`; info.classList.add('ok');
      } else { info.textContent = 'Belum ditemukan di daftar resmi. Periksa ejaannya, atau biarkan bila sekolah memang belum terdaftar.'; info.classList.remove('ok'); }
    };
    muat().then(() => { isiDaftar(); periksa(false); }).catch(() => { info.textContent = ''; });
    pilihKec.addEventListener('change', () => { if (semua) { isiDaftar(); periksa(true); } });
    input.addEventListener('change', () => { if (semua) periksa(true); });
    input.addEventListener('input', () => { if (semua && cari(input.value, pilihKec.value)) periksa(false); });
  }

  window.Sekolah = { muat, cari, kunci, jenjang, diKecamatan, pasang, semua: () => semua || [], diambil: () => (window.SEKOLAH || {}).diambil || '' };
})();
