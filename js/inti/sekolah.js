/* Taneyan, https://taneyan.com. Dibuat oleh Jamaluddin (https://yukmain.id/cv/), 2026. */
/* Daftar sekolah resmi (Data Referensi Kemendikdasmen) untuk isian data diri dan pemantauan di dashboard.
   Datanya (js/data/sekolah.js, sekitar 190 KB) baru dimuat saat dibutuhkan. */
(function () {
  'use strict';
  const BENTUK = { PAUD: ['TK', 'KB', 'RA', 'SPS', 'TPA'], SD: ['SD', 'MI', 'SDTK', 'SPK SD', 'PDF Ula', 'SPM Ula'], SMP: ['SMP', 'MTs', 'SMPTK', 'SPK SMP', 'PDF Wustha', 'SPM Wustha'], SMA: ['SMA', 'SMK', 'MA', 'SMALB', 'SLB', 'SPK SMA', 'PDF Ulya', 'SPM Ulya'], PKBM: ['PKBM', 'SKB'] };
  const jenjang = (b) => Object.keys(BENTUK).find((j) => BENTUK[j].includes(b)) || '';
  /* Ejaan yang hanya beda huruf besar, spasi, tanda baca, "Negeri" atau awalan UPTD dianggap sama. */
  const kunci = (s) => String(s || '').toLowerCase().replace(/\b(tk|sd|smp|mi|mts|sma|smk|ma|slb)\s*\.?\s*negeri\b/g, '$1n').replace(/[^a-z0-9]/g, '').replace(/^uptdn?(?=(tk|sd|smp)n)/, '').replace(/^uptd/, '');
  let semua = null, peta = null, janji = null;

  function siapkan() {
    semua = window.SEKOLAH.daftar.map(([nama, bentuk, n, k, npsn]) => ({ nama, bentuk, negeri: !!n, kecamatan: D.KECAMATAN[k], npsn, jenjang: jenjang(bentuk), kunci: kunci(nama) }));
    peta = new Map();
    semua.forEach((s) => { if (!peta.has(s.kunci)) peta.set(s.kunci, []); peta.get(s.kunci).push(s); });
  }
  const muat = () => janji || (janji = (window.SEKOLAH ? Promise.resolve() : U.skrip('js/data/sekolah.js')).then(siapkan).catch((e) => { janji = null; throw e; }));
  /* Sekolah resmi yang cocok dengan tulisan guru. Bila namanya ada di beberapa kecamatan, dipilih yang sekecamatan. */
  function cari(nama, kec) {
    /* daftar resmi menulis swasta sebagai SMAS, SMKS, dan MAS, sedangkan guru biasa menulis SMA, SMK, dan MA */
    const l = peta && (peta.get(kunci(nama)) || peta.get(kunci(String(nama || '').replace(/^\s*(sma|smk|ma)\s+/i, '$1s '))));
    if (!l) return null;
    return l.find((s) => s.kecamatan === kec) || (l.length === 1 ? l[0] : null);
  }
  const diKecamatan = (kec) => semua.filter((s) => s.kecamatan === kec);
  /* Jenjang dari awalan nama, untuk sekolah yang belum ada di daftar resmi. */
  const AWALAN = { PAUD: /^(tk|kb|ra|sps|tpa|paud)/, SD: /^(sd|mi)/, SMP: /^(smp|mts)/, SMA: /^(sma|smk|slb|ma)/, PKBM: /^(pkbm|skb)/ };
  const CONTOH = { PAUD: 'UPTD TKN Pembina Sampang', SD: 'UPTD SDN Pamolaan 2', SMP: 'UPTD SMPN 1 Sampang', SMA: 'SMAN 1 Sampang', PKBM: 'PKBM Nurul Ulum' };
  const tebak = (nama) => { const k = String(nama || '').trim().toLowerCase().replace(/^uptd\s*/, ''); return Object.keys(AWALAN).find((j) => AWALAN[j].test(k)) || ''; };

  /* Isian nama sekolah dengan pilihan dari daftar resmi kecamatan yang dipilih. Tulisan yang cocok dirapikan ke ejaan resmi.
     Nama yang tidak ada di daftar hanya diterima bila guru menyatakan sekolahnya memang belum terdaftar (lihat sah()).
     pilihJenjang (opsional) menyaring daftar, dan ikut terisi sendiri bila nama sekolahnya sudah cocok. */
  function pasang(input, pilihKec, ubah, pilihJenjang) {
    const id = input.id + '-daftar', info = document.createElement('p'), lain = document.createElement('label');
    let dl = document.getElementById(id);
    if (!dl) { dl = document.createElement('datalist'); dl.id = id; input.after(dl); }
    info.className = 'bantu info-sekolah'; info.setAttribute('aria-live', 'polite'); dl.after(info);
    lain.className = 'baris-radio sekolah-lain'; lain.hidden = true;
    lain.innerHTML = '<input type="checkbox"><span>Sekolah saya memang belum ada di daftar resmi</span>'; info.after(lain);
    const centang = lain.querySelector('input');
    input.setAttribute('list', id);
    const jj = () => (pilihJenjang ? pilihJenjang.value : ''), pilihan = (k) => diKecamatan(k).filter((s) => !jj() || s.jenjang === jj());
    const setJenjang = (j) => { if (pilihJenjang && j && pilihJenjang.value !== j) { pilihJenjang.value = j; isiDaftar(); } };
    const isiDaftar = () => { const k = pilihKec.value; if (pilihJenjang) input.placeholder = CONTOH[jj()] || CONTOH.SD; dl.innerHTML = k ? pilihan(k).map((s) => `<option value="${U.esc(s.nama)}">${s.bentuk} ${s.negeri ? 'negeri' : 'swasta'}</option>`).join('') : ''; };
    const periksa = (rapikan) => {
      const v = input.value.trim();
      info.classList.remove('ok', 'galat-sekolah');
      if (!v) { info.textContent = !pilihKec.value ? 'Pilih kecamatan dulu agar daftar sekolah muncul.' : pilihJenjang && !jj() ? 'Pilih jenjang dulu agar daftar sekolahnya sesuai.' : 'Ketik nama sekolah, lalu pilih dari daftar resmi.'; lain.hidden = true; return; }
      const s = cari(v, pilihKec.value);
      lain.hidden = !!s;
      if (s) {
        setJenjang(s.jenjang);
        if (rapikan && input.value !== s.nama) { input.value = s.nama; if (ubah) ubah(s.nama); }
        info.textContent = `Terdaftar resmi: ${s.bentuk} ${s.negeri ? 'negeri' : 'swasta'}, Kecamatan ${s.kecamatan}, NPSN ${s.npsn}.`; info.classList.add('ok'); centang.checked = false;
      } else {
        const m = saran(v, pilihKec.value, jj());
        info.textContent = 'Belum ditemukan di daftar resmi Kecamatan ' + (pilihKec.value || '…') + '. ' + (m ? `Mungkin maksudnya ${m.nama}? Ketuk namanya di daftar pilihan.` : 'Periksa ejaannya, lalu pilih dari daftar yang muncul saat mengetik.');
      }
    };
    if (pilihJenjang && !pilihJenjang.value) pilihJenjang.value = tebak(input.value);
    muat().then(() => { isiDaftar(); periksa(false); }).catch(() => { info.textContent = ''; });
    pilihKec.addEventListener('change', () => { if (semua) { isiDaftar(); periksa(true); } });
    if (pilihJenjang) pilihJenjang.addEventListener('change', () => {
      if (!semua) return;
      const s = cari(input.value, pilihKec.value);
      if (s && jj() && s.jenjang !== jj()) { input.value = ''; if (ubah) ubah(''); } // sekolah dari jenjang lain
      isiDaftar(); periksa(false);
    });
    input.addEventListener('change', () => { if (semua) periksa(true); });
    input.addEventListener('input', () => { if (semua && cari(input.value, pilihKec.value)) periksa(false); });
    return {
      /* boleh disimpan: daftar belum termuat, nama cocok dengan daftar resmi, atau guru mencentang "belum ada di daftar" */
      sah() {
        if (!semua || !input.value.trim() || cari(input.value, pilihKec.value) || centang.checked) return true;
        periksa(true); info.classList.add('galat-sekolah'); return false;
      }
    };
  }
  /* sekolah resmi sekecamatan yang paling mirip, untuk saran saat tulisan guru tidak ditemukan */
  function saran(nama, kec, j) {
    if (!kec) return null;
    const kata = (t) => String(t).toLowerCase().replace(/\./g, ' ').split(/[^a-z0-9]+/).filter((x) => x && !UMUM.has(x));
    const a = kata(nama).filter((x) => !/^\d+$/.test(x)), n = kata(nama).filter((x) => /^\d+$/.test(x));
    if (!a.length) return null;
    const nilai = (s) => { const b = kata(s.nama), k = a.filter((x) => b.includes(x)).length; return k ? k * 10 + n.filter((x) => b.includes(x)).length - b.length / 100 : 0; };
    const l = diKecamatan(kec).filter((s) => !j || s.jenjang === j).map((s) => [nilai(s), s]).filter(([v]) => v > 0).sort((x, y) => y[0] - x[0]);
    return l.length ? l[0][1] : null;
  }
  const UMUM = new Set(['uptd', 'tk', 'tkn', 'kb', 'ra', 'paud', 'sps', 'tpa', 'sd', 'sdn', 'mi', 'mis', 'min', 'smp', 'smpn', 'mts', 'mtsn', 'sma', 'sman', 'smas', 'smk', 'smkn', 'smks', 'ma', 'man', 'mas', 'slb', 'slbn', 'pkbm', 'negeri', 'swasta', 'satu', 'atap']);

  window.Sekolah = { muat, cari, kunci, jenjang, diKecamatan, pasang, semua: () => semua || [], diambil: () => (window.SEKOLAH || {}).diambil || '' };
})();
