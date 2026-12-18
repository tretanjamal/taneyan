/* Taneyan, https://taneyan.com. Dibuat oleh Jamaluddin (https://yukmain.id/cv/), 2026. */
/* Membuka PDF dan Word langsung di halaman. Dokumen tidak dikirim ke layanan luar.
   Isi Word selalu dipasang sebagai teks dan elemen yang dikenal, tidak pernah sebagai HTML mentah. */
(function () {
  'use strict';
  const MAKS = 80 * 1048576;

  /* ---- membaca isi zip (docx) ---- */
  async function bukaZip(blob) {
    const buf = await blob.arrayBuffer(), v = new DataView(buf), n = buf.byteLength;
    let e = n - 22;
    while (e >= 0 && e > n - 65600 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0 || v.getUint32(e, true) !== 0x06054b50) throw new Error('bukan zip');
    const isi = new Map(); let p = v.getUint32(e + 16, true);
    for (let i = v.getUint16(e + 10, true); i > 0 && p + 46 <= n && v.getUint32(p, true) === 0x02014b50; i--) {
      const ln = v.getUint16(p + 28, true);
      isi.set(new TextDecoder().decode(new Uint8Array(buf, p + 46, ln)), { cara: v.getUint16(p + 10, true), kecil: v.getUint32(p + 20, true), awal: v.getUint32(p + 42, true) });
      p += 46 + ln + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    let total = 0;
    const ambil = async (nama) => {
      const f = isi.get(nama); if (!f) return null;
      const a = f.awal + 30 + v.getUint16(f.awal + 26, true) + v.getUint16(f.awal + 28, true), data = new Uint8Array(buf, a, f.kecil);
      if (f.cara === 0) return data;
      const r = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), b = [];
      for (;;) { const { done, value } = await r.read(); if (done) break; total += value.length; if (total > MAKS) { r.cancel(); throw new Error('terlalu besar'); } b.push(value); }
      return new Uint8Array(await new Blob(b).arrayBuffer());
    };
    const xml = async (nama) => { const d = await ambil(nama); return d ? new DOMParser().parseFromString(new TextDecoder().decode(d), 'application/xml') : null; };
    return { ambil, xml };
  }

  /* ---- docx menjadi elemen halaman ---- */
  const anak = (el, nama) => { for (let c = el && el.firstElementChild; c; c = c.nextElementSibling) if (c.localName === nama) return c; return null; };
  const nilai = (el, nama) => { if (!el) return ''; for (const a of el.attributes) if (a.localName === nama) return a.value; return ''; };
  const nyala = (el) => !!el && !/^(0|false|off|none)$/.test(nilai(el, 'val'));
  const buat = (t, k) => { const e = document.createElement(t); if (k) e.className = k; return e; };

  async function docx(blob, wadah) {
    const z = await bukaZip(blob), d = await z.xml('word/document.xml'), body = d && d.getElementsByTagNameNS('*', 'body')[0];
    if (!body) throw new Error('bukan dokumen Word');
    const rel = {}, gaya = {}, nomor = {}, format = {}, hitung = {}, gambar = [];
    const dr = await z.xml('word/_rels/document.xml.rels'), ds = await z.xml('word/styles.xml'), dn = await z.xml('word/numbering.xml');
    if (dr) for (const r of dr.getElementsByTagNameNS('*', 'Relationship')) rel[r.getAttribute('Id')] = r.getAttribute('Target') || '';
    if (ds) for (const s of ds.getElementsByTagNameNS('*', 'style')) gaya[nilai(s, 'styleId')] = { nama: nilai(anak(s, 'name'), 'val').toLowerCase(), num: anak(anak(s, 'pPr'), 'numPr') };
    if (dn) {
      for (const a of dn.getElementsByTagNameNS('*', 'abstractNum')) { const o = format[nilai(a, 'abstractNumId')] = {}; for (let l = a.firstElementChild; l; l = l.nextElementSibling) if (l.localName === 'lvl') o[nilai(l, 'ilvl')] = { f: nilai(anak(l, 'numFmt'), 'val'), t: nilai(anak(l, 'lvlText'), 'val'), m: parseInt(nilai(anak(l, 'start'), 'val'), 10) || 1 }; }
      for (const x of dn.getElementsByTagNameNS('*', 'num')) nomor[nilai(x, 'numId')] = nilai(anak(x, 'abstractNumId'), 'val');
    }
    const romawi = (n) => [[10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']].reduce((o, [a, h]) => { while (n >= a) { o += h; n -= a; } return o; }, '');
    const bentuk = (n, f) => ({ lowerLetter: String.fromCharCode(97 + (n - 1) % 26), upperLetter: String.fromCharCode(65 + (n - 1) % 26), lowerRoman: romawi(n), upperRoman: romawi(n).toUpperCase() }[f] || String(n));
    function tandaDaftar(np) {
      const id = nilai(anak(np, 'numId'), 'val'), lv = parseInt(nilai(anak(np, 'ilvl'), 'val'), 10) || 0, F = format[nomor[id]], l = F && F[lv];
      if (!l || id === '0') return null;
      if (l.f === 'bullet') return { teks: '•', lv };
      if (l.f === 'none') return { teks: '', lv };
      const h = hitung[nomor[id]] = hitung[nomor[id]] || [];
      h[lv] = h[lv] === undefined ? l.m : h[lv] + 1; h.length = lv + 1;
      return { teks: l.t.replace(/%(\d)/g, (_, k) => { const i = k - 1; return bentuk(h[i] === undefined ? (F[i] || { m: 1 }).m : h[i], (F[i] || l).f); }), lv };
    }
    function pasangGambar(el, ke) {
      for (const b of el.getElementsByTagNameNS('*', 'blip')) {
        const t = rel[nilai(b, 'embed')]; if (!t) continue;
        const nama = t.startsWith('/') ? t.slice(1) : 'word/' + t, tipe = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp' }[(nama.split('.').pop() || '').toLowerCase()];
        if (!tipe) { const s = buat('span', 'dok-catatan'); s.textContent = '[gambar tidak bisa ditampilkan]'; ke.append(s); continue; }
        const i = buat('img'); i.alt = 'Gambar dalam dokumen'; i.loading = 'lazy';
        const e = el.getElementsByTagNameNS('*', 'extent')[0], cx = e && +e.getAttribute('cx'); if (cx) i.style.width = Math.min(1600, Math.round(cx / 9525)) + 'px';
        ke.append(i); gambar.push([i, nama, tipe]);
      }
    }
    function isiParagraf(el, ke, luar) {
      for (let c = el.firstElementChild; c; c = c.nextElementSibling) {
        if (c.localName === 'r') {
          const pr = anak(c, 'rPr'), s = buat('span');
          if (nyala(anak(pr, 'vanish'))) continue;
          if (nyala(anak(pr, 'b'))) s.style.fontWeight = '700'; if (nyala(anak(pr, 'i'))) s.style.fontStyle = 'italic';
          const hias = [nyala(anak(pr, 'u')) ? 'underline' : '', nyala(anak(pr, 'strike')) ? 'line-through' : ''].join(' ').trim(); if (hias) s.style.textDecoration = hias;
          const va = nilai(anak(pr, 'vertAlign'), 'val'); if (va === 'superscript') s.style.cssText += ';vertical-align:super;font-size:.75em'; if (va === 'subscript') s.style.cssText += ';vertical-align:sub;font-size:.75em';
          for (let t = c.firstElementChild; t; t = t.nextElementSibling) isiRun(t, s, luar);
          if (s.childNodes.length) ke.append(s);
        } else if (c.localName === 'hyperlink') {
          const u = U.urlAman(rel[nilai(c, 'id')] || ''), a = buat(u ? 'a' : 'span'); if (u) { a.href = u.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
          isiParagraf(c, a, luar); ke.append(a);
        } else if (c.localName === 'oMath' || c.localName === 'oMathPara') { const s = buat('span'); s.textContent = [...c.getElementsByTagNameNS('*', 't')].map((x) => x.textContent).join(''); ke.append(s); }
        else if (/^(ins|smartTag|sdt|sdtContent|fldSimple|moveTo)$/.test(c.localName)) isiParagraf(c, ke, luar);
      }
    }
    function isiRun(t, s, luar) {
      if (t.localName === 't') s.append(t.textContent);
      else if (t.localName === 'tab') s.append(' ');
      else if (t.localName === 'br' || t.localName === 'cr') s.append(buat('br'));
      else if (t.localName === 'noBreakHyphen') s.append('-');
      else if (t.localName === 'sym') { const k = parseInt(nilai(t, 'char'), 16); s.append({ 0xF0FC: '✓', 0xF0FE: '☑', 0xF0A8: '☐', 0xF06F: '☐' }[k] || '•'); }
      else if (t.localName === 'AlternateContent') { const p = anak(t, 'Choice') || anak(t, 'Fallback'); if (p) for (let x = p.firstElementChild; x; x = x.nextElementSibling) isiRun(x, s, luar); }
      else if (t.localName === 'drawing' || t.localName === 'pict') { pasangGambar(t, s); for (const k of t.getElementsByTagNameNS('*', 'txbxContent')) { const b = buat('div', 'dok-kotak'); blok(k, b); luar.push(b); } }
    }
    function paragraf(p, ke) {
      const pr = anak(p, 'pPr'), g = gaya[nilai(anak(pr, 'pStyle'), 'val')] || { nama: '' }, j = /^(?:heading|judul) ?(\d)/.exec(g.nama), el = buat(j ? 'h' + Math.min(6, +j[1] + 2) : g.nama === 'title' ? 'h2' : 'p'), luar = [];
      const jc = { center: 'center', right: 'right', end: 'right' }[nilai(anak(pr, 'jc'), 'val')]; if (jc) el.style.textAlign = jc;
      const t = tandaDaftar(anak(pr, 'numPr') || g.num);
      if (t) { el.classList.add('dok-butir'); el.style.marginLeft = t.lv * 24 + 'px'; const s = buat('span', 'dok-tanda'), k = buat('span'); s.textContent = t.teks; isiParagraf(p, k, luar); el.append(s, k); } else {
        const kiri = parseInt(nilai(anak(pr, 'ind'), 'left') || nilai(anak(pr, 'ind'), 'start'), 10); if (kiri > 0) el.style.marginLeft = Math.min(160, kiri / 20) + 'px';
        isiParagraf(p, el, luar);
      }
      if (el.textContent.trim() || el.querySelector('img')) ke.append(el);
      ke.append(...luar);
    }
    function tabel(t, ke) {
      const w = buat('div', 'dok-gulir'), b = buat('table'), naik = {};
      for (let r = t.firstElementChild; r; r = r.nextElementSibling) {
        if (r.localName !== 'tr') continue;
        const tr = buat('tr'); let k = 0;
        for (let c = r.firstElementChild; c; c = c.nextElementSibling) {
          if (c.localName !== 'tc') continue;
          const pr = anak(c, 'tcPr'), lebar = Math.min(60, parseInt(nilai(anak(pr, 'gridSpan'), 'val'), 10) || 1), vm = anak(pr, 'vMerge');
          if (vm && nilai(vm, 'val') !== 'restart' && naik[k]) { naik[k].rowSpan++; k += lebar; continue; }
          const td = buat('td'); if (lebar > 1) td.colSpan = lebar; naik[k] = vm ? td : null; blok(c, td); tr.append(td); k += lebar;
        }
        b.append(tr);
      }
      w.append(b); ke.append(w);
    }
    function blok(el, ke) {
      for (let c = el.firstElementChild; c; c = c.nextElementSibling) {
        if (c.localName === 'p') paragraf(c, ke); else if (c.localName === 'tbl') tabel(c, ke);
        else if (/^(sdt|sdtContent|ins|moveTo|customXml)$/.test(c.localName)) blok(c, ke);
      }
    }
    const art = buat('article', 'dok-word'); blok(body, art);
    if (!art.childNodes.length) throw new Error('dokumen kosong');
    wadah.replaceChildren(art);
    for (const [i, nama, tipe] of gambar) { try { const b = await z.ambil(nama); if (b) i.src = URL.createObjectURL(new Blob([b], { type: tipe })); else i.remove(); } catch (e) { i.remove(); } }
  }

  /* ---- PDF di HP ----
     Chrome Android tidak punya penampil PDF, dan Safari iPhone hanya memperlihatkan halaman pertama di dalam bingkai.
     Di sana halamannya digambar sendiri dengan PDF.js (Mozilla, Apache 2.0, aset/pustaka), hanya yang sedang terlihat. */
  const perluPdfJs = () => navigator.pdfViewerEnabled === false || matchMedia('(pointer:coarse)').matches;
  async function pdf(blob, isi, unduh) {
    const P = new URL((document.body.dataset.akar || '') + 'aset/pustaka/pdfjs-6.5.438/', location.href).href, baca = buat('div', 'pdf-baca'), gulir = buat('div', 'pdf-gulir'), alat = buat('div', 'pdf-alat'), MAKS_BESAR = 5;
    const pesan = buat('p', 'dok-gagal'); pesan.textContent = 'Membuka PDF…'; gulir.append(pesan); baca.append(gulir); isi.replaceChildren(baca);
    const L = await import(P + 'pdf.min.mjs'); L.GlobalWorkerOptions.workerSrc = P + 'pdf.worker.min.mjs';
    const dok = await L.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), standardFontDataUrl: P + 'huruf/' }).promise, n = dok.numPages;
    const ukur = (await dok.getPage(1)).getViewport({ scale: 1 }), lembar = [], tampak = new Set(); let besar = 1;
    async function gambar(el) {
      const tugas = el._t = {}, hal = await dok.getPage(el._n), dasar = hal.getViewport({ scale: 1 }); if (el._t !== tugas) return;
      el.style.aspectRatio = dasar.width + '/' + dasar.height;
      const lebar = el.clientWidth, skala = Math.min(lebar / dasar.width * Math.min(3, Math.max(2, devicePixelRatio || 1)), Math.sqrt(6e6 / (dasar.width * dasar.height)));
      if (!lebar || el._l === lebar) return;
      const v = hal.getViewport({ scale: skala }), c = buat('canvas'); c.width = Math.floor(v.width); c.height = Math.floor(v.height);
      const r = tugas.r = hal.render({ canvas: c, viewport: v });
      try { await r.promise; } catch (e) { return; }
      if (el._t === tugas) { el._l = lebar; el.replaceChildren(c); }
    }
    /* halaman yang sudah jauh dilepas supaya memori HP tidak penuh */
    const lepas = (el) => { if (el._t && el._t.r) el._t.r.cancel(); el._t = null; el._l = 0; const c = el.firstChild; if (c) { c.width = c.height = 0; el.replaceChildren(); } };
    const mata = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { tampak.add(x.target); gambar(x.target); } else { tampak.delete(x.target); lepas(x.target); } }), { root: gulir, rootMargin: '80% 0px' });
    for (let i = 1; i <= n; i++) { const el = buat('div', 'pdf-hal'); el._n = i; el.setAttribute('role', 'img'); el.setAttribute('aria-label', `Halaman ${i} dari ${n}`); el.style.aspectRatio = ukur.width + '/' + ukur.height; lembar.push(el); }
    const nomor = buat('span', 'pdf-nomor'), persen = buat('span', 'pdf-persen'), kecil = buat('button'), lebih = buat('button');
    const tulis = () => { const t = gulir.scrollTop + gulir.clientHeight * .4, i = lembar.findIndex((el) => el.offsetTop + el.offsetHeight > t); nomor.textContent = `${(i < 0 ? n - 1 : i) + 1} / ${n}`; };
    /* titik x,y (dari pojok kiri atas penampil) tetap di tempatnya saat ukurannya berubah */
    const atur = (b, x = gulir.clientWidth / 2, y = gulir.clientHeight / 2) => {
      const i = Math.max(0, lembar.findIndex((el) => el.offsetTop + el.offsetHeight > gulir.scrollTop + y)), el = lembar[i], px = (gulir.scrollLeft + x - el.offsetLeft) / el.offsetWidth, py = (gulir.scrollTop + y - el.offsetTop) / el.offsetHeight;
      besar = Math.min(MAKS_BESAR, Math.max(1, b)); gulir.style.setProperty('--besar', besar); kecil.disabled = besar <= 1; lebih.disabled = besar >= MAKS_BESAR; persen.textContent = Math.round(besar * 100) + '%';
      gulir.scrollLeft = el.offsetLeft + px * el.offsetWidth - x; gulir.scrollTop = el.offsetTop + py * el.offsetHeight - y; tulis();
    };
    const ubah = (b, x, y) => { atur(b, x, y); tampak.forEach(gambar); };
    kecil.type = lebih.type = 'button'; kecil.textContent = '−'; lebih.textContent = '+'; kecil.setAttribute('aria-label', 'Perkecil'); lebih.setAttribute('aria-label', 'Perbesar');
    kecil.onclick = () => ubah(besar - .5); lebih.onclick = () => ubah(besar + .5);
    /* cubitan dua jari; ketuk dua kali untuk membesarkan atau mengembalikan; Ctrl dan roda tetikus di komputer */
    let cubit = null, ketuk = null;
    const letak = (t) => { const r = gulir.getBoundingClientRect(); return [t.clientX - r.left, t.clientY - r.top]; };
    const jari = (e) => { const [a, b] = [letak(e.touches[0]), letak(e.touches[1])]; return { j: Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };
    gulir.addEventListener('touchstart', (e) => { if (e.touches.length === 2) { e.preventDefault(); cubit = { j: jari(e).j, b: besar }; ketuk = null; } }, { passive: false });
    gulir.addEventListener('touchmove', (e) => { if (!cubit || e.touches.length !== 2) { ketuk = null; return; } e.preventDefault(); const s = jari(e); atur(cubit.b * s.j / cubit.j, s.x, s.y); }, { passive: false });
    gulir.addEventListener('touchend', (e) => {
      if (cubit) { if (e.touches.length < 2) { cubit = null; tampak.forEach(gambar); } return; }
      const [x, y] = letak(e.changedTouches[0]), t = Date.now();
      if (ketuk && t - ketuk.t < 320 && Math.hypot(x - ketuk.x, y - ketuk.y) < 40) { e.preventDefault(); ketuk = null; ubah(besar > 1.1 ? 1 : 2.5, x, y); } else ketuk = { t, x, y };
    });
    gulir.addEventListener('wheel', (e) => { if (!e.ctrlKey) return; e.preventDefault(); ubah(besar * Math.exp(-e.deltaY / 300), ...letak(e)); }, { passive: false });
    alat.append(nomor, kecil, persen, lebih);
    if (unduh) { const b = buat('button'); b.type = 'button'; b.innerHTML = ikon('unduh'); b.setAttribute('aria-label', 'Unduh PDF'); b.onclick = unduh; alat.append(b); } gulir.replaceChildren(...lembar); baca.prepend(alat); atur(1);
    gulir.addEventListener('scroll', tulis, { passive: true }); lembar.forEach((el) => mata.observe(el)); tulis();
    new ResizeObserver(() => { tampak.forEach(gambar); tulis(); }).observe(gulir);
  }

  /* ---- tampilan ---- */
  async function tampil(wadah, blob, berkas) {
    const adaPdf = /\.pdf$/i.test(berkas.nama), sendiri = adaPdf && perluPdfJs(), bar = buat('div', 'dok-bar'), isi = buat('div', 'dok-isi' + (adaPdf ? ' pdf' : '')), nama = buat('p'), aksi = buat('div', 'aksi');
    nama.textContent = berkas.nama + ' (' + U.ukuran(berkas.ukuran || blob.size) + ')';
    const tombol = (i, t, f) => { const b = buat('button', 'tbl kecil'); b.type = 'button'; b.innerHTML = ikon(i) + t; b.onclick = f; aksi.append(b); };
    const baru = new Blob([blob], { type: adaPdf ? 'application/pdf' : 'application/octet-stream' });
    if (adaPdf && !sendiri) { const u = URL.createObjectURL(baru); const a = buat('a', 'tbl kecil'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = ikon('luar') + 'Tab baru'; aksi.append(a); isi.dataset.u = u; }
    /* halaman karya sudah punya tombol Layar penuh sendiri, dan penampil PDF sudah punya tombol unduh, jadi di sana PDF tampil tanpa baris ini */
    const diKarya = !!wadah.closest('.karya-isi'), polos = adaPdf && diKarya, unduh = () => U.unduh(berkas.nama, baru);
    if (!diKarya) tombol('layar', 'Layar penuh', () => wadah.requestFullscreen && wadah.requestFullscreen().catch(() => U.pesan('Peramban ini tidak mengizinkan layar penuh.', true)));
    tombol('unduh', 'Unduh', unduh);
    bar.append(nama, aksi); wadah.className = 'dokumen'; wadah.replaceChildren(...(polos ? [isi] : [bar, isi]));
    const gagal = (t) => { isi.className = 'dok-isi'; const p = buat('p', 'dok-gagal'); p.textContent = t; isi.replaceChildren(p); if (polos) { const b = buat('button', 'tbl'); b.type = 'button'; b.innerHTML = ikon('unduh') + 'Unduh PDF'; b.onclick = unduh; p.append(buat('br'), b); } };
    if (sendiri) { try { await pdf(blob, isi, polos && unduh); } catch (e) { console.warn(e); gagal('PDF ini tidak bisa ditampilkan, mungkin dikunci kata sandi. Unduh untuk membukanya.'); } return; }
    if (adaPdf) {
      const f = buat('iframe'); f.title = berkas.nama; f.src = isi.dataset.u + '#view=FitH'; isi.append(f);
      return;
    }
    try { await docx(blob, isi); const c = buat('p', 'dok-catatan'); c.textContent = 'Tata letak disederhanakan. Kepala halaman, kaki halaman, dan bentuk gambar tertentu tidak ditampilkan. Unduh bila perlu melihat bentuk aslinya.'; isi.prepend(c); } catch (e) { console.warn(e); gagal('Dokumen Word ini tidak bisa ditampilkan langsung, mungkin rusak atau dikunci kata sandi. Unduh untuk memeriksanya.'); }
  }
  window.Dokumen = { tampil };
})();
