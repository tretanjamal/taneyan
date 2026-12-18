/* Taneyan, https://taneyan.com. Dibuat oleh Jamaluddin (https://yukmain.id/cv/), 2026. */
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
    /* bukan youtube-nocookie: di sana YouTube sering menolak dengan "Sign in to confirm you're not a bot" */
    const yt = idYT(u); if (yt) return { src: 'https://www.youtube.com/embed/' + yt + '?rel=0', video: true, yt: true };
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
  /* Pemutar YouTube dan Google Drive: pengunjung hanya bisa memutar dan menjeda.
     Bingkainya dibuat lebih besar daripada yang terlihat, dengan gambar video tepat di tengah, sehingga judul, logo, dan tombol lain jatuh di luar.
     - YouTube: lebih tinggi 60px di atas dan bawah; pinggirnya ditutup lapisan bening, hanya bagian tengah yang bisa diketuk.
     - Google Drive: dibuat 1120x900 lalu dikecilkan. Pada bingkai kecil pemutarnya menutupi video dengan lapisan hitam selama tombolnya tampil. */
  function pemutar(wadah, f, drive) {
    const ukur = () => { const w = Math.min(wadah.clientWidth, wadah.clientHeight * 16 / 9); f.style.cssText = drive ? `width:1120px;height:900px;transform:translate(-50%,-50%) scale(${w / 1120})` : `width:${w}px;height:${w * 9 / 16 + 120}px;transform:translate(-50%,-50%)`; };
    const buat = (k) => { const e = document.createElement('span'); e.className = k; return e; };
    wadah.className = 'panggung video pemutar'; wadah.replaceChildren(f);
    if (drive) {
      /* tombol putar bawaannya ikut mengecil, jadi ditimpa yang besar sampai videonya diketuk */
      const t = buat('pemutar-mulai'); t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>'; wadah.append(t);
      const mulai = () => setTimeout(() => { if (document.activeElement === f) { t.remove(); removeEventListener('blur', mulai); } }); addEventListener('blur', mulai);
    } else {
      wadah.append(...['atas', 'bawah', 'kiri', 'kanan'].map((x) => buat('pemutar-tutup ' + x)));
      /* setelah tamat YouTube menawarkan video lain; pemutarnya dikembalikan ke awal */
      const dengar = () => f.contentWindow && f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube.com');
      f.addEventListener('load', dengar);
      addEventListener('message', (e) => { if (e.source !== f.contentWindow || e.origin !== 'https://www.youtube.com') return; let d; try { d = JSON.parse(e.data); } catch (x) { return; } if (d && d.info && d.info.playerState === 0) f.src = f.src; });
    }
    new ResizeObserver(ukur).observe(wadah); ukur();
  }
  /* situs lain ditampilkan di bingkai terkurung; tidak bisa memindahkan halaman ini */
  function tautan(wadah, k, u, tinjau) {
    const t = tanam(u), x = urlAman(u), drive = !!t && t.src.startsWith('https://drive.google.com/');
    /* Google Sites menolak dibingkai, jadi hanya bisa dibuka di tempatnya */
    if (!t || x.hostname === 'sites.google.com' || (t.yt && !location.protocol.startsWith('http'))) { wadah.className = 'panggung luar'; wadah.innerHTML = luar(u, k.jenis === 'video' ? 'Tonton video' : 'Buka karya'); return; }
    /* pengunjung melihat karyanya di Taneyan saja, tanpa bilah dan tautan keluar. Kurator tetap punya tautannya. */
    const diSini = !tinjau, khusus = diSini && k.jenis === 'video' && (t.yt || drive);
    const kotak = document.createElement('div'), bar = document.createElement('div');
    kotak.className = 'panggung ' + (t.video ? 'video' : 'gim') + (/(^|\.)(canva\.com|scratch\.mit\.edu|wordwall\.net|lumi\.education)$/.test(x.hostname) || /docs\.google\.com\/presentation/.test(t.src) ? ' mendatar' : '');
    if (t.berkas) { const v = document.createElement('video'); v.controls = true; v.playsInline = true; v.preload = 'metadata'; v.src = t.src; kotak.append(v); } else {
      const f = document.createElement('iframe'), asal = new URL(t.src).origin === location.origin;
      f.title = k.judul; f.allow = (khusus ? '' : 'fullscreen; ') + 'encrypted-media; picture-in-picture; autoplay'; f.allowFullscreen = !khusus; f.referrerPolicy = t.yt ? 'strict-origin-when-cross-origin' : 'no-referrer';
      f.setAttribute('sandbox', 'allow-scripts allow-forms allow-presentation allow-pointer-lock' + (diSini && k.jenis === 'video' ? '' : ' allow-popups allow-popups-to-escape-sandbox') + (asal ? '' : ' allow-same-origin'));
      f.src = t.src + (khusus && t.yt ? '&controls=0&fs=0&disablekb=1&iv_load_policy=3&playsinline=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin) : '');
      if (khusus) { pemutar(wadah, f, drive); return; }
      kotak.append(f);
    }
    if (diSini) { wadah.className = kotak.className; wadah.replaceChildren(...kotak.childNodes); return; }
    bar.className = 'dok-bar';
    bar.innerHTML = `<p>${esc(x.hostname)}</p><a class="tbl kecil" href="${esc(x.href)}" target="_blank" rel="noopener noreferrer">${ikon('luar')}Buka di tab baru</a>${t.umum ? '<p class="dok-info">Kalau bingkainya kosong, situs ini tidak mengizinkan ditampilkan di sini. Buka di tab baru.</p>' : ''}`;
    wadah.className = 'sumber-luar'; wadah.replaceChildren(bar, kotak);
  }

  /* tinjau: dibuka dari dashboard, berkas diambil dengan sesi */
  async function tampil(wadah, k, tinjau) {
    const i = k.isi;
    /* tanpa allow-same-origin: isi karya tidak bisa membaca data portal */
    const bingkai = (html) => { const f = document.createElement('iframe'); f.title = k.judul; f.setAttribute('sandbox', 'allow-scripts allow-pointer-lock'); const kecil = innerWidth <= 760 && k.jenis === 'gim';
      if (kecil) addEventListener('message', (e) => { if (e.source === f.contentWindow && e.data && e.data.taneyanUkur === 'mendatar') wadah.classList.add('mendatar'); });
      f.srcdoc = kecil ? sisip(html, PENGUKUR) : html; wadah.className = 'panggung ' + k.jenis; wadah.replaceChildren(f); };
    if (i.sumber === 'bawaan') return bingkai(k.jenis === 'gim' ? Gim.gim(i) : Gim.video(i));
    if (i.sumber === 'formulir') { wadah.className = 'lembar'; wadah.innerHTML = dokumen(k); return; }
    if (i.sumber === 'tautan') {
      tautan(wadah, k, i.tautan, tinjau);
      return;
    }
    /* tempatnya sudah seukuran hasil akhirnya, supaya isi di bawahnya tidak terdorong */
    wadah.className = 'panggung ' + (k.jenis === 'gim' || k.jenis === 'video' ? k.jenis : 'luar') + ' memuat'; wadah.innerHTML = '<div class="kotak-luar"><p>Memuat berkas…</p></div>';
    let b;
    try { b = await S.berkas(k, tinjau); } catch (e) { wadah.className = 'panggung luar'; wadah.innerHTML = `<div class="kotak-luar"><p>${esc(e.galat ? e.message : 'Berkas belum bisa dimuat.')}</p><button class="tbl" type="button">Coba lagi</button></div>`; wadah.querySelector('button').onclick = () => tampil(wadah, k, tinjau); return; }
    if (k.jenis === 'gim') return bingkai(await b.text());
    if (k.jenis === 'video') { wadah.className = 'panggung video'; wadah.innerHTML = `<video controls playsinline src="${URL.createObjectURL(b)}"></video>`; return; }
    await Dokumen.tampil(wadah, b, i.berkas);
  }
  /* ---- pratinjau sebelum dikirim: menampilkan isi lalu menilai apakah akan tampil di Taneyan ----
     hasil: bisa, tidak, atau ragu. berkas: File yang dipilih. cek(url): pemeriksaan tautan di server. */
  const PENGINTAI = `<script>(function(){var k=function(o){parent.postMessage({taneyanUji:o},'*')};
addEventListener('error',function(e){var t=e.target;if(t&&t!==window&&t.tagName)return;k({galat:String(e.message||'')})},true);
addEventListener('unhandledrejection',function(e){k({galat:String(e.reason&&e.reason.message||e.reason||'')})});
addEventListener('load',function(){setTimeout(function(){var b=document.body;k({selesai:1,kosong:!b||(!b.innerText.trim()&&!b.querySelector('canvas,svg,img,video,iframe,object,input'))})},1500)})})()<\/script>`;
  /* di HP, karya mendatar yang diperkecil menyisakan bidang kosong besar di atas dan bawahnya. Pengukur ini melapor supaya bingkainya dipendekkan;
     karya yang mengisi layar ke bawah tetap memakai bingkai tinggi. Berhenti begitu karyanya disentuh. */
  const PENGUKUR = `<script>(function(){var s=0;addEventListener('pointerdown',function(){s=1},true);
var u=function(){if(s)return;var w=innerWidth,h=innerHeight,d=document,l=d.elementFromPoint(3,3),xs=[.12,.3,.5,.7,.88];if(!l||l!==d.elementFromPoint(w-3,h-3))return;
var sama=function(y){return xs.every(function(x){return d.elementFromPoint(w*x,y)===l})},a=3,b=h-3;while(a<h/2&&sama(a))a+=4;while(b>h/2&&sama(b))b-=4;
if(b>a&&b-a<w*.68&&a+h-b>h*.3)parent.postMessage({taneyanUkur:'mendatar'},'*')};
addEventListener('load',function(){setTimeout(u,900);setTimeout(u,2800)})})()<\/script>`;
  const sisip = (h, skrip = PENGINTAI) => { const m = /<head[^>]*>/i.exec(h) || /<html[^>]*>/i.exec(h) || /<!doctype[^>]*>/i.exec(h); return m ? h.slice(0, m.index + m[0].length) + skrip + h.slice(m.index + m[0].length) : skrip + h; };
  const PENYIMPANAN = /localStorage|sessionStorage|indexedDB|cookie|sandbox/i;
  async function ujiHtml(wadah, k, berkas) {
    const html = await berkas.text(), d = new DOMParser().parseFromString(html, 'text/html'), lokal = (u) => u && !/^(data:|blob:|https?:|\/\/|#|about:|javascript:)/i.test(u.trim());
    const ambil = (s, a) => [...d.querySelectorAll(s)].map((x) => x.getAttribute(a)).filter(lokal);
    const penting = ambil('script[src]', 'src').concat(ambil('link[rel~=stylesheet]', 'href'), ambil('iframe[src]', 'src')), media = ambil('img[src],audio[src],video[src],source[src]', 'src');
    const f = document.createElement('iframe'); f.title = k.judul || 'Pratinjau'; f.setAttribute('sandbox', 'allow-scripts allow-pointer-lock');
    wadah.className = 'panggung gim'; wadah.replaceChildren(f);
    const h = await new Promise((ok) => {
      let galat = '', jam;
      const akhir = (x) => { clearTimeout(jam); removeEventListener('message', dengar); ok(Object.assign({ galat }, x)); };
      const dengar = (e) => { if (e.source !== f.contentWindow || !e.data || !e.data.taneyanUji) return; const o = e.data.taneyanUji; if (o.galat && !galat) galat = String(o.galat).slice(0, 160); if (o.selesai) akhir({ kosong: o.kosong }); };
      addEventListener('message', dengar); jam = setTimeout(() => akhir({ macet: true }), 12000); f.srcdoc = sisip(html);
    });
    const nama = (l) => l.slice(0, 3).join(', ') + (l.length > 3 ? `, dan ${l.length - 3} lainnya` : '');
    if (penting.length) return { hasil: 'tidak', alasan: `Berkas ini memanggil berkas lain yang tidak ikut terkirim: ${nama(penting)}. Gabungkan semuanya menjadi satu berkas HTML.` };
    if (h.kosong) return { hasil: 'tidak', alasan: PENYIMPANAN.test(h.galat) ? 'Layarnya kosong karena berkas memakai penyimpanan peramban (localStorage), yang diblokir demi keamanan.' : 'Layarnya kosong saat dibuka.' + (h.galat ? ` Pesan kesalahannya: ${h.galat}` : '') };
    if (h.galat) return { hasil: 'ragu', alasan: `Karya terbuka, tetapi ada kesalahan saat dijalankan: ${h.galat}. Coba mainkan di bawah ini sampai selesai.` };
    if (media.length) return { hasil: 'ragu', alasan: `Gambar atau suara ini tidak ikut terkirim: ${nama(media)}. Sematkan ke dalam berkas HTML.` };
    return h.macet ? { hasil: 'ragu', alasan: 'Karya lama sekali dimuat. Pastikan tampil di bawah ini.' } : { hasil: 'bisa' };
  }
  function ujiVideo(wadah, berkas) {
    const v = document.createElement('video'); v.controls = true; v.playsInline = true; v.preload = 'metadata'; wadah.className = 'panggung video'; wadah.replaceChildren(v);
    const tidak = { hasil: 'tidak', alasan: 'Video ini tidak bisa diputar di peramban. Simpan ulang sebagai MP4 (H.264), atau unggah ke YouTube lalu kirim tautannya.' };
    return new Promise((ok) => { v.onloadedmetadata = () => ok(v.videoWidth ? { hasil: 'bisa' } : tidak); v.onerror = () => ok(tidak); setTimeout(() => ok({ hasil: 'ragu', alasan: 'Video lama sekali dimuat. Pastikan bisa diputar di bawah ini.' }), 15000); v.src = URL.createObjectURL(berkas); });
  }
  async function uji(wadah, k, berkas, cek) {
    const i = k.isi;
    if (i.sumber === 'formulir') { wadah.className = 'lembar'; wadah.innerHTML = dokumen(k); return { hasil: 'bisa' }; }
    if (i.sumber === 'tautan') {
      const t = tanam(i.tautan); tautan(wadah, k, i.tautan);
      if (!t) return { hasil: 'tidak', alasan: 'Alamatnya http, bukan https, sehingga diblokir peramban. Pakai tautan yang diawali https://' };
      let h; try { h = await cek(t.yt ? i.tautan : t.src); } catch (e) { h = { hasil: 'ragu', alasan: '' }; }
      return h.hasil === 'ragu' && !h.alasan ? { hasil: 'ragu', alasan: 'Belum bisa dipastikan otomatis. Lihat bingkai di bawah: bila kosong atau menolak terbuka, karya tidak akan tampil di Taneyan.' } : h;
    }
    if (k.jenis === 'gim') return ujiHtml(wadah, k, berkas);
    if (k.jenis === 'video') return ujiVideo(wadah, berkas);
    await Dokumen.tampil(wadah, berkas, { nama: berkas.name, ukuran: berkas.size });
    if (/\.pdf$/i.test(berkas.name)) return new TextDecoder('latin1').decode(await berkas.slice(0, 1024).arrayBuffer()).includes('%PDF') ? { hasil: 'bisa' } : { hasil: 'tidak', alasan: 'Berkas ini bukan PDF yang sah. Simpan ulang sebagai PDF.' };
    return wadah.querySelector('.dok-gagal') ? { hasil: 'tidak', alasan: 'Dokumen Word ini tidak bisa ditampilkan, mungkin rusak atau dikunci kata sandi. Simpan ulang, atau kirim sebagai PDF.' } : { hasil: 'bisa' };
  }
  window.Penampil = { tampil, tanam, uji, BAGIAN };
})();
