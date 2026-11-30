/* Menampilkan isi karya: gim, video, dokumen perencanaan, tautan, dan berkas unggahan. */
(function () {
  'use strict';
  const { esc, urlAman, ukuran } = U;
  const idYT = (u) => { const x = urlAman(u); if (!x) return null; const h = x.hostname.replace(/^www\.|^m\./, '');
    const v = h === 'youtu.be' ? x.pathname.slice(1) : h === 'youtube.com' ? (x.searchParams.get('v') || (x.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/) || [])[1]) : null;
    return v && /^[\w-]{11}$/.test(v) ? v : null; };
  const idDrive = (u) => { const x = urlAman(u); return x && x.hostname === 'drive.google.com' ? ((x.pathname.match(/\/d\/([\w-]+)/) || [])[1] || null) : null; };

  const BAGIAN = [
    ['Identifikasi', [['kesiapan', 'Kesiapan murid']]],
    ['Desain pembelajaran', [['pedagogis', 'Praktik pedagogis'], ['kemitraan', 'Kemitraan pembelajaran'], ['lingkungan', 'Lingkungan pembelajaran'], ['digital', 'Pemanfaatan digital']]],
    ['Pengalaman belajar', [['memahami', 'Memahami'], ['mengaplikasi', 'Mengaplikasi'], ['merefleksi', 'Merefleksi']]],
    ['Asesmen', [['asesmen', 'Asesmen awal, proses, dan akhir']]]
  ];
  function dokumen(k) {
    const i = k.isi;
    return `<article class="rpm"><header><h2>${esc(k.judul)}</h2><dl><div><dt>Mata pelajaran</dt><dd>${esc(k.mapel)}</dd></div><div><dt>Kelas dan fase</dt><dd>${esc(k.kelas)}, fase ${esc(D.FASE[k.kelas] || '')}</dd></div><div><dt>Topik</dt><dd>${esc(k.topik)}</dd></div><div><dt>Penyusun</dt><dd>${esc(k.guru.nama)}</dd></div></dl></header>
      <section><h3>Tujuan pembelajaran</h3><p>${esc(k.tujuan)}</p></section>
      <section><h3>Dimensi profil lulusan</h3><ul class="dpl">${(i.dpl || []).map((d) => `<li>${esc(d)}</li>`).join('')}</ul></section>
      ${BAGIAN.map(([j, b]) => { const ada = b.filter(([f]) => i[f]); return ada.length ? `<section><h3>${j}</h3>${ada.map(([f, t]) => `<h4>${t}</h4><p>${esc(i[f])}</p>`).join('')}</section>` : ''; }).join('')}</article>`;
  }
  const luar = (u, t) => `<div class="kotak-luar"><p>Karya ini dibuka di situs lain: <strong>${esc((urlAman(u) || {}).hostname || u)}</strong></p>${urlAman(u) ? `<a class="tbl utama" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${ikon('luar')}${t}</a>` : ''}</div>`;

  /* tinjau: dibuka dari dashboard, berkas diambil dengan sesi */
  async function tampil(wadah, k, tinjau) {
    const i = k.isi;
    /* tanpa allow-same-origin: isi karya tidak bisa membaca data portal */
    const bingkai = (html) => { const f = document.createElement('iframe'); f.title = k.judul; f.setAttribute('sandbox', 'allow-scripts allow-pointer-lock'); f.srcdoc = html; wadah.className = 'panggung ' + k.jenis; wadah.replaceChildren(f); };
    if (i.sumber === 'bawaan') return bingkai(k.jenis === 'gim' ? Gim.gim(i) : Gim.video(i));
    if (i.sumber === 'formulir') { wadah.className = 'lembar'; wadah.innerHTML = dokumen(k); return; }
    if (i.sumber === 'tautan') {
      const yt = idYT(i.tautan), dr = idDrive(i.tautan);
      if (yt && location.protocol.startsWith('http')) { wadah.className = 'panggung video'; wadah.innerHTML = `<iframe title="${esc(k.judul)}" src="https://www.youtube-nocookie.com/embed/${yt}" allow="fullscreen; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`; }
      else if (dr) { wadah.className = 'panggung video'; wadah.innerHTML = `<iframe title="${esc(k.judul)}" src="https://drive.google.com/file/d/${dr}/preview" allowfullscreen></iframe>`; }
      else { wadah.className = 'panggung luar'; wadah.innerHTML = luar(i.tautan, yt ? 'Tonton di YouTube' : 'Buka karya'); }
      return;
    }
    wadah.className = 'panggung luar'; wadah.innerHTML = '<div class="kotak-luar"><p>Memuat berkas…</p></div>';
    let b;
    try { b = await S.berkas(k, tinjau); } catch (e) { wadah.innerHTML = `<div class="kotak-luar"><p>${esc(e.galat ? e.message : 'Berkas belum bisa dimuat.')}</p><button class="tbl" type="button">Coba lagi</button></div>`; wadah.querySelector('button').onclick = () => tampil(wadah, k, tinjau); return; }
    if (k.jenis === 'gim') return bingkai(await b.text());
    if (k.jenis === 'video') { wadah.className = 'panggung video'; wadah.innerHTML = `<video controls playsinline src="${URL.createObjectURL(b)}"></video>`; return; }
    wadah.className = 'panggung luar';
    wadah.innerHTML = `<div class="kotak-luar">${ikon('rpm', 'besar')}<p><strong>${esc(i.berkas.nama)}</strong><br>${ukuran(i.berkas.ukuran)}</p><button class="tbl utama" type="button">${ikon('unduh')}Unduh perencanaan</button></div>`;
    wadah.querySelector('button').onclick = () => U.unduh(i.berkas.nama, b);
  }
  window.Penampil = { tampil, BAGIAN };
})();
