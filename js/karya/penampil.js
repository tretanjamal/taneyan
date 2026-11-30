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
    return `<article class="rpm"><header><h2>${esc(k.judul)}</h2><dl><div><dt>Mata pelajaran</dt><dd>${esc(k.mapel)}</dd></div><div><dt>Fase</dt><dd>${esc(D.FASE_KET[k.kelas] || k.kelas)}</dd></div><div><dt>Topik</dt><dd>${esc(k.topik)}</dd></div><div><dt>Penyusun</dt><dd>${esc(k.guru.nama)}</dd></div></dl></header>
      <section><h3>Tujuan pembelajaran</h3><p>${esc(k.tujuan)}</p></section>
      <section><h3>Dimensi profil lulusan</h3><ul class="dpl">${(i.dpl || []).map((d) => `<li>${esc(d)}</li>`).join('')}</ul></section>
      ${BAGIAN.map(([j, b]) => { const ada = b.filter(([f]) => i[f]); return ada.length ? `<section><h3>${j}</h3>${ada.map(([f, t]) => `<h4>${t}</h4><p>${esc(i[f])}</p>`).join('')}</section>` : ''; }).join('')}</article>`;
  }
  const luar = (u, t) => `<div class="kotak-luar"><p>Karya ini dibuka di situs lain: <strong>${esc((urlAman(u) || {}).hostname || u)}</strong></p>${urlAman(u) ? `<a class="tbl utama" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${ikon('luar')}${t}</a>` : ''}</div>`;

  /* alamat yang bisa ditampilkan di dalam halaman, menurut layanan */
  function tanam(u) {
    const x = urlAman(u); if (!x) return null;
    const h = x.hostname.replace(/^www\./, ''), p = x.pathname; let m;
    const yt = idYT(u); if (yt) return { src: 'https://www.youtube-nocookie.com/embed/' + yt, video: true, yt: true };
    const dr = idDrive(u); if (dr) return { src: `https://drive.google.com/file/d/${dr}/preview`, video: true };
    if (h === 'drive.google.com' && /^\/open|^\/uc/.test(p) && /^[\w-]{10,}$/.test(x.searchParams.get('id') || '')) return { src: `https://drive.google.com/file/d/${x.searchParams.get('id')}/preview`, video: true };
    if (h === 'docs.google.com' && (m = /^\/(presentation|document|spreadsheets)\/d\/([\w-]+)/.exec(p)) && m[2] !== 'e') return { src: `https://docs.google.com/${m[1]}/d/${m[2]}/preview` };
    if (h === 'vimeo.com' && (m = /^\/(\d+)/.exec(p))) return { src: 'https://player.vimeo.com/video/' + m[1], video: true };
    if (h === 'canva.com' && (m = /^\/design\/([\w-]+)\/([\w-]+)/.exec(p))) return { src: `https://www.canva.com/design/${m[1]}/${m[2]}/view?embed` };
    if (h === 'scratch.mit.edu' && (m = /^\/projects\/(\d+)/.exec(p))) return { src: `https://scratch.mit.edu/projects/${m[1]}/embed` };
    if (h === 'wordwall.net' && (m = /\/(?:resource|play)\/(\d+)/.exec(p))) return { src: 'https://wordwall.net/embed/resource/' + m[1] };
    if (x.protocol === 'https:' && /\.(mp4|webm)$/i.test(p)) return { src: x.href, berkas: true, video: true };
    return x.protocol === 'https:' ? { src: x.href, umum: true } : null;
  }
  /* situs lain ditampilkan di bingkai terkurung; tidak bisa memindahkan halaman ini */
  function tautan(wadah, k, u) {
    const t = tanam(u), x = urlAman(u);
    if (!t || (t.yt && !location.protocol.startsWith('http'))) { wadah.className = 'panggung luar'; wadah.innerHTML = luar(u, k.jenis === 'video' ? 'Tonton video' : 'Buka karya'); return; }
    const kotak = document.createElement('div'), bar = document.createElement('div');
    kotak.className = 'panggung ' + (t.video ? 'video' : 'gim');
    if (t.berkas) { const v = document.createElement('video'); v.controls = true; v.playsInline = true; v.preload = 'metadata'; v.src = t.src; kotak.append(v); } else {
      const f = document.createElement('iframe'), asal = new URL(t.src).origin === location.origin;
      f.title = k.judul; f.allow = 'fullscreen; encrypted-media; picture-in-picture; autoplay'; f.allowFullscreen = true; f.referrerPolicy = t.yt ? 'strict-origin-when-cross-origin' : 'no-referrer';
      f.setAttribute('sandbox', 'allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation allow-pointer-lock' + (asal ? '' : ' allow-same-origin'));
      f.src = t.src; kotak.append(f);
    }
    bar.className = 'dok-bar';
    bar.innerHTML = `<p>${esc(x.hostname)}</p><a class="tbl kecil" href="${esc(x.href)}" target="_blank" rel="noopener noreferrer">${ikon('luar')}Buka di tab baru</a>${t.umum ? '<p class="dok-info">Kalau bingkainya kosong, situs ini tidak mengizinkan ditampilkan di sini. Buka di tab baru.</p>' : ''}`;
    wadah.className = 'sumber-luar'; wadah.replaceChildren(bar, kotak);
  }

  /* tinjau: dibuka dari dashboard, berkas diambil dengan sesi */
  async function tampil(wadah, k, tinjau) {
    const i = k.isi;
    /* tanpa allow-same-origin: isi karya tidak bisa membaca data portal */
    const bingkai = (html) => { const f = document.createElement('iframe'); f.title = k.judul; f.setAttribute('sandbox', 'allow-scripts allow-pointer-lock'); f.srcdoc = html; wadah.className = 'panggung ' + k.jenis; wadah.replaceChildren(f); };
    if (i.sumber === 'bawaan') return bingkai(k.jenis === 'gim' ? Gim.gim(i) : Gim.video(i));
    if (i.sumber === 'formulir') { wadah.className = 'lembar'; wadah.innerHTML = dokumen(k); return; }
    if (i.sumber === 'tautan') {
      tautan(wadah, k, i.tautan);
      return;
    }
    wadah.className = 'panggung luar'; wadah.innerHTML = '<div class="kotak-luar"><p>Memuat berkas…</p></div>';
    let b;
    try { b = await S.berkas(k, tinjau); } catch (e) { wadah.innerHTML = `<div class="kotak-luar"><p>${esc(e.galat ? e.message : 'Berkas belum bisa dimuat.')}</p><button class="tbl" type="button">Coba lagi</button></div>`; wadah.querySelector('button').onclick = () => tampil(wadah, k, tinjau); return; }
    if (k.jenis === 'gim') return bingkai(await b.text());
    if (k.jenis === 'video') { wadah.className = 'panggung video'; wadah.innerHTML = `<video controls playsinline src="${URL.createObjectURL(b)}"></video>`; return; }
    await Dokumen.tampil(wadah, b, i.berkas);
  }
  window.Penampil = { tampil, tanam, BAGIAN };
})();
