/* Taneyan, https://taneyan.com. Dibuat oleh Jamaluddin (https://yukmain.id/cv/), 2026. */
/* Alat bantu umum untuk semua halaman. */
(function () {
  'use strict';
  const akar = document.body.dataset.akar || '';
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const angka = (n) => Number(n || 0).toLocaleString('id-ID');
  const tgl = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const tglPendek = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const jam = (t) => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const lalu = (t) => { const h = Math.floor((Date.now() - t) / D.HARI); return h <= 0 ? 'hari ini' : h === 1 ? 'kemarin' : h < 30 ? h + ' hari lalu' : Math.floor(h / 30) + ' bulan lalu'; };
  const opsi = (daftar, pilih, kosong) => (kosong != null ? `<option value="">${esc(kosong)}</option>` : '') +
    daftar.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${v === pilih ? ' selected' : ''}>${esc(t)}</option>`; }).join('');
  const urlAman = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x : null; } catch (e) { return null; } };
  const ukuran = (b) => b > 1048576 ? (b / 1048576).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  const status = (s) => `<span class="status s-${s}">${ikon(D.STATUS[s].ikon)}${D.STATUS[s].nama}</span>`;
  const ke = (hal, q) => { const p = new URLSearchParams(Object.entries(q || {}).filter(([, v]) => v !== '' && v != null)).toString(); return akar + hal + (p ? '?' + p : ''); };
  const param = new URLSearchParams(location.search);
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const isi = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; return el; };
  const alamat = (q) => { try { const p = new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString(); history.replaceState(null, '', location.pathname + (p ? '?' + p : '')); } catch (e) { /* file:// tertentu menolak, abaikan */ } };

  let hitung;
  function pesan(t, galat) {
    let el = document.getElementById('pesan');
    if (!el) { el = document.createElement('div'); el.id = 'pesan'; el.setAttribute('role', 'status'); document.body.append(el); }
    el.textContent = t; el.className = 'tampil' + (galat ? ' galat' : '');
    clearTimeout(hitung); hitung = setTimeout(() => { el.className = ''; }, 4200);
  }
  /* pesan yang muncul setelah pindah halaman */
  const titip = (t) => { try { sessionStorage.setItem('titip-pesan', t); } catch (e) { /* abaikan */ } };
  try { const t = sessionStorage.getItem('titip-pesan'); if (t) { sessionStorage.removeItem('titip-pesan'); setTimeout(() => pesan(t), 250); } } catch (e) { /* abaikan */ }
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

  function unduh(nama, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  async function salin(teks, ok) {
    try { await navigator.clipboard.writeText(teks); pesan(ok); } catch (e) {
      const t = document.createElement('textarea'); t.value = teks; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();
      const jadi = document.execCommand('copy'); t.remove(); pesan(jadi ? ok : 'Tidak bisa menyalin otomatis. Salin teksnya secara manual.', !jadi);
    }
  }
  function tanya({ judul, isi: teks, ya, bahaya }) {
    return new Promise((ok) => {
      const d = document.createElement('dialog');
      d.innerHTML = `<h2>${esc(judul)}</h2><p>${esc(teks)}</p><div class="aksi"><button class="tbl" value="tidak">Batal</button><button class="tbl ${bahaya ? 'bahaya' : 'utama'}" value="ya">${esc(ya)}</button></div>`;
      d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) d.close(b.value); });
      d.addEventListener('close', () => { ok(d.returnValue === 'ya'); d.remove(); });
      document.body.append(d); d.showModal();
    });
  }
  const jenis = (j) => `<span class="jenis j-${j}">${ikon(j)}${D.JENIS[j].tag}</span>`;
  /* tautan lengkap; di mode contoh penerima ikut membuka mode contoh */
  const tautanKarya = (k) => new URL(ke('halaman/karya.html', Object.assign({ id: k.id }, S.contoh && Api.sambung ? { contoh: 1 } : {})), location.href).href;
  /* halaman bagikan k/<ID>/ (dibuat saat terbit) memberi pratinjau judul dan sampul di WhatsApp */
  const tautanBagikan = (k) => new URL(ke('k/' + k.id + '/'), location.href).href;
  /* halaman bagikan dipakai bila sudah dibuat; karya yang baru saja terbit memakai alamat biasa dulu */
  const tautanTerbaik = (k) => (S.adaBagikan(k.id) ? tautanBagikan(k) : tautanKarya(k));
  const wa = (k, tautan) => 'https://wa.me/?text=' + encodeURIComponent(`*${k.judul}*\n${D.JENIS[k.jenis].tag}, ${k.mapel} ${k.kelas}\nKarya ${namaRapi(k.guru.nama)}, ${k.guru.sekolah}\n\n${tautan || tautanTerbaik(k)}`);
  /* berapa kali halaman karya dibuka */
  const dilihat = (k) => `<span class="dilihat">${ikon('mata')}${angka(k.dilihat || 0)}x dikunjungi</span>`;
  /* foto pengirim, atau inisial bila tidak ada */
  const inisial = (n) => String(n || '').replace(/[^\p{L}\s]/gu, '').split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('');
  /* nama guru dirapikan hanya saat ditampilkan, data aslinya tetap: huruf besar semua jadi huruf judul, gelar sesudah koma diseragamkan */
  const GELAR = { PD: 'Pd', SI: 'Si', AG: 'Ag', GR: 'Gr', SOS: 'Sos', KOM: 'Kom', HUM: 'Hum', KES: 'Kes', PSI: 'Psi', SD: 'SD', PAUD: 'PAUD', AUD: 'AUD' };
  function namaRapi(s) {
    const [n, ...g] = String(s || '').trim().replace(/\s+/g, ' ').replace(/[\s.]+S,\s*Pd/i, ', S.Pd').split(',').map((x) => x.trim()), besar = n === n.toUpperCase(), kecil = n === n.toLowerCase();
    const nama = besar || kecil ? n.toLowerCase().replace(/(^|[\s.\-(])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) : n;
    return [nama, ...g.filter(Boolean).map((x) => x.replace(/\.\s+/g, '.').replace(/\.$/, '').split('.').map((y) => GELAR[y.toUpperCase()] || y).join('.'))].filter(Boolean).join(', ');
  }
  /* angka di panel profil guru dan sekolah; yang masih nol tidak ditampilkan */
  const lencanaAngka = (l) => `<p class="lencana-angka">${l.filter((x) => x[0]).map(([n, t]) => `<span><b>${angka(n)}</b>${t}</span>`).join('')}</p>`;
  /* judul dan keterangan untuk mesin pencari; yang sudah disisipkan server (functions/halaman) tidak ditimpa */
  function mesin(judul, ket, alamat) {
    const pasang = () => { document.title = judul + ' | Taneyan'; };
    if (!alamat || S.contoh) { pasang(); $('meta[name=robots]').content = 'noindex'; $('meta[name=description]').content = ket; return; }
    const penuh = 'https://taneyan.com/halaman/' + alamat; let l = $('link[rel=canonical]');
    if (l && l.href === penuh) return;
    if (!l) { l = document.createElement('link'); l.rel = 'canonical'; document.head.append(l); }
    l.href = penuh; pasang(); $('meta[name=description]').content = ket;
  }
  const foto = (k) => `<span class="foto" aria-hidden="true">${esc(inisial(k.guru.nama))}${/^s\d+$/.test(k.foto || '') ? `<img data-sampul="${k.fotoId || k.id + '#foto'}" data-versi="${k.foto}" alt="" hidden>` : ''}</span>`;
  /* kartu testimoni di beranda dan di dashboard; gambar: foto yang baru dipilih admin, belum tersimpan */
  const testimoni = (x, gambar) => `<figure class="testi${x.isi.length < 110 ? ' singkat' : ''}"><blockquote>${esc(x.isi)}</blockquote><figcaption><span class="foto" aria-hidden="true">${esc(inisial(x.nama))}${gambar ? `<img src="${esc(gambar)}" alt="">` : /^s\d+$/.test(x.foto || '') ? `<img data-sampul="T:${esc(x.id)}" data-versi="${esc(x.foto)}" alt="" hidden>` : ''}</span><span><strong>${esc(x.nama)}</strong>${x.peran ? `<span>${esc(x.peran)}</span>` : ''}</span></figcaption></figure>`;
  const tombolWa = (k) => `<a class="wa-kecil" href="${esc(wa(k))}" target="_blank" rel="noopener noreferrer" aria-label="Bagikan ${esc(k.judul)} ke WhatsApp" title="Bagikan ke WhatsApp">${ikon('wa')}</a>`;
  const bungkus = (k, isi) => `<div class="bungkus">${isi}${tombolWa(k)}</div>`;
  /* isi kartu karya: sampul melengkung bergaris warna mapel, foto guru di tengah lengkungan; dipakai juga oleh pratinjau di formulir kirim */
  const isiKartu = (k, f, kunjungan) => `<span class="kartu-atas" style="${Grafis.warnaMapel(k.mapel)}">${Grafis.sampul(k)}</span>${f}<span class="kartu-isi"><strong>${esc(k.judul)}</strong><span class="kartu-mapel">${esc([k.mapel, k.kelas].filter(Boolean).join(', '))}</span><span class="kartu-guru"><b>${esc(namaRapi(k.guru.nama))}</b>${esc(k.guru.sekolah)}</span></span><span class="kartu-bawah"><span class="jenis j-${k.jenis}">${ikon(k.jenis)}${k.jenis === 'gim' ? 'Interaktif' : D.JENIS[k.jenis].pendek}</span>${kunjungan}</span>`;
  const kartu = (k) => bungkus(k, `<a class="kartu" href="${ke('halaman/karya.html', { id: k.id })}">${isiKartu(k, foto(k), !k.dilihat ? '' : `<span class="dilihat" title="Dikunjungi ${angka(k.dilihat || 0)} kali">${ikon('mata')}${angka(k.dilihat || 0)}x<span class="sr"> dikunjungi</span></span>`)}</a>`);
  /* gambar diperkecil sampai muat di satu sel Spreadsheet; persegi untuk foto.
     Sampul yang bentuknya bukan 8:5 tidak dipotong: gambarnya utuh di tengah, sisanya diisi warna gambar itu yang dikaburkan. */
  async function kecilkan(f, persegi) {
    const b = await createImageBitmap(f), c = document.createElement('canvas');
    for (const [w, mutu] of persegi ? [[360, 0.82], [300, 0.7], [240, 0.6]] : [[720, 0.78], [640, 0.7], [560, 0.6], [480, 0.5], [360, 0.45]]) {
      c.width = w; c.height = persegi ? w : Math.round(w * 5 / 8);
      const penuh = Math.max(c.width / b.width, c.height / b.height), utuh = Math.min(c.width / b.width, c.height / b.height), s = persegi || penuh / utuh < 1.03 ? penuh : utuh, bw = b.width * s, bh = b.height * s, g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      if (s !== penuh) { const k = document.createElement('canvas'); k.width = 16; k.height = 10; const kw = b.width * penuh * 16 / c.width, kh = b.height * penuh * 16 / c.width; k.getContext('2d').drawImage(b, (16 - kw) / 2, (10 - kh) / 2, kw, kh); g.imageSmoothingQuality = 'high'; g.drawImage(k, 0, 0, c.width, c.height); g.fillStyle = 'rgba(10,34,44,.28)'; g.fillRect(0, 0, c.width, c.height); }
      g.drawImage(b, (c.width - bw) / 2, (c.height - bh) * (persegi ? 0.25 : 0.5), bw, bh);
      let u = c.toDataURL('image/webp', mutu); if (!u.startsWith('data:image/webp')) u = c.toDataURL('image/jpeg', mutu);
      if (u.length < 44000) return u;
    }
    throw new Error('terlalu besar');
  }
  /* latar kartu mengikuti warna sampulnya: sampul digambar sangat kecil lalu dibesarkan, jadi kabur tanpa memberatkan HP */
  function latarSampul(img) {
    const lukis = () => {
      const l = document.createElement('canvas'), k = l.getContext('2d'), wadah = img.closest('.sorot'); l.width = 12; l.height = 9; l.className = 'latar-kabur'; l.setAttribute('aria-hidden', 'true');
      k.filter = 'saturate(1.35)'; k.imageSmoothingQuality = 'high'; k.drawImage(img, 0, 0, 12, 9);
      wadah.querySelectorAll('.latar-kabur').forEach((x) => x.remove()); wadah.prepend(l);
    };
    img.addEventListener('load', lukis); if (img.complete && img.naturalWidth) lukis();
  }
  /* foto galeri: diperkecil tanpa dipotong */
  async function kecilkanFoto(f) {
    const b = await createImageBitmap(f), c = document.createElement('canvas');
    for (const [w, mutu] of [[960, 0.72], [840, 0.66], [720, 0.62], [640, 0.56], [540, 0.5], [440, 0.45]]) {
      const s = Math.min(1, w / Math.max(b.width, b.height)); c.width = Math.round(b.width * s); c.height = Math.round(b.height * s);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height);
      let u = c.toDataURL('image/webp', mutu); if (!u.startsWith('data:image/webp')) u = c.toDataURL('image/jpeg', mutu);
      if (u.length < 44000) return u;
    }
    throw new Error('terlalu besar');
  }
  /* tombol Masuk dengan Google, hanya bila admin sudah mengisi Client ID di Pengaturan */
  async function tombolGoogle(el, teks, cb) {
    const id = S.pengaturan().googleClientId;
    if (!id || !el || S.contoh) return false;
    if (!(window.google && google.accounts && google.accounts.id)) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = no; document.head.append(s); });
    google.accounts.id.initialize({ client_id: id, callback: (r) => cb(r.credential), ux_mode: 'popup', use_fedcm_for_prompt: true });
    el.hidden = false;
    google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', text: teks, shape: 'pill', logo_alignment: 'center', width: Math.max(220, Math.min(el.clientWidth || 320, 400)), locale: 'id' });
    return true;
  }
  /* garis pemuat di atas halaman */
  let sibuk = 0;
  const pemuat = (n) => { sibuk = Math.max(0, sibuk + n); let el = document.getElementById('pemuat'); if (!el) { el = document.createElement('div'); el.id = 'pemuat'; el.setAttribute('aria-hidden', 'true'); document.body.append(el); } el.className = sibuk ? 'jalan' : ''; };
  /* menjalankan pekerjaan yang menunggu server, dengan pesan galat yang bisa dicoba lagi */
  async function jalankan(kerja, wadah) {
    pemuat(1);
    try { await kerja(); } catch (e) {
      console.error(e);
      if (wadah) { wadah.innerHTML = kosong('Data belum bisa dimuat', e.galat ? e.message : 'Muat ulang halaman, lalu coba lagi.', '#', 'Coba lagi'); wadah.querySelector('.tbl').onclick = (x) => { x.preventDefault(); location.reload(); }; } else pesan(e.galat ? e.message : 'Terjadi kesalahan. Muat ulang halaman.', true);
    } finally { pemuat(-1); }
  }
  /* tombol yang menunggu server tidak bisa ditekan dua kali */
  async function tekan(tombol, teks, kerja) {
    const lama = tombol.innerHTML; tombol.disabled = true; tombol.textContent = teks; pemuat(1);
    try { await kerja(); return true; } catch (e) { console.error(e); if (tombol.isConnected) { tombol.disabled = false; tombol.innerHTML = lama; } pesan(e.galat ? e.message : 'Terjadi kesalahan. Coba lagi.', true); return false; } finally { pemuat(-1); }
  }
  const skrip = (p) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = akar + p + '?v=' + KONFIG.VERSI; s.onload = ok; s.onerror = no; document.head.append(s); });
  const kosong = (judul, teks, href, tombol, h = 'h2') => `<div class="kosong"><img src="${akar}aset/ilustrasi/kosong.svg" alt="" width="200" height="160"><${h}>${esc(judul)}</${h}><p>${esc(teks)}</p>${href ? `<a class="tbl utama" href="${href}">${esc(tombol)}</a>` : ''}</div>`;

  /* tombol unggah berbahasa Indonesia menggantikan tombol bawaan peramban ("Choose File") */
  const rapikanBerkas = () => document.querySelectorAll('input[type=file]:not([data-rapi])').forEach((i) => {
    if (!i.id) i.id = 'berkas-' + Math.random().toString(36).slice(2, 8);
    i.dataset.rapi = '1'; i.classList.add('berkas-asli');
    const w = document.createElement('span'); w.className = 'pilih-berkas'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = `<label class="tbl" for="${i.id}">${typeof ikon === 'function' ? ikon('kirim') : ''}Pilih file</label><span class="nama-berkas">Belum ada file dipilih</span>`;
    w.onclick = (e) => { if (e.target === w) i.click(); };
    i.after(w);
  });
  document.addEventListener('change', (e) => {
    const i = e.target; if (!i.matches || !i.matches('input[type=file][data-rapi]')) return;
    const s = i.nextElementSibling && i.nextElementSibling.querySelector('.nama-berkas'), f = i.files && i.files[0];
    if (s) { s.textContent = f ? `${f.name} (${ukuran(f.size)})` : 'Belum ada file dipilih'; s.classList.toggle('ada', !!f); }
  });
  if (typeof MutationObserver === 'function') new MutationObserver(rapikanBerkas).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', rapikanBerkas);

  /* Penghalang ringan: menyulitkan Ctrl+U, alat pengembang (F12, Ctrl+Shift+I/J/C), simpan halaman, dan klik kanan.
     Kolom isian dan tautan tetap normal supaya guru masih bisa menempel teks dan menyalin tautan.
     Ini bukan pengaman data: keamanan sebenarnya ada di server (token, pemeriksaan isian, batas percobaan masuk). */
  const diIsian = (t) => !!(t && t.closest && t.closest('input, textarea, select, [contenteditable]'));
  document.addEventListener('keydown', (e) => {
    const k = String(e.key || '').toLowerCase(), c = e.ctrlKey || e.metaKey;
    if (k === 'f12' || (c && k === 'u') || (c && e.shiftKey && ['i', 'j', 'c', 'k'].includes(k)) || (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].includes(k)) || (c && k === 's' && !diIsian(e.target))) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener('contextmenu', (e) => { if (!diIsian(e.target) && !(e.target.closest && e.target.closest('a[href]'))) e.preventDefault(); });

  /* penghitung huruf judul karya: kelebihan diberi tahu, tidak dipotong diam-diam. Judul lama yang tidak diubah tetap boleh. */
  const ATURAN_JUDUL = `Singkat dan jelas, paling banyak ${D.MAKS_JUDUL} huruf. Kelas dan mata pelajaran tidak perlu ditulis karena sudah tampil sendiri.`;
  const judulLebih = (v, lama) => { const n = String(v || '').trim().length; return n > D.MAKS_JUDUL && String(v).trim() !== lama ? `Judul paling banyak ${D.MAKS_JUDUL} huruf. Kurangi ${n - D.MAKS_JUDUL} huruf lagi.` : ''; };
  const hitungJudul = (v) => { const n = String(v || '').trim().length, l = n - D.MAKS_JUDUL; return `<p class="hitung${l > 0 ? ' lebih' : ''}" data-hitung>${n}/${D.MAKS_JUDUL} huruf${l > 0 ? `, kelebihan ${l}` : ''}</p>`; };
  document.addEventListener('input', (e) => { const p = e.target.name === 'judul' && e.target.parentElement.querySelector('[data-hitung]'); if (p) p.outerHTML = hitungJudul(e.target.value); });
  window.U = { akar, ATURAN_JUDUL, judulLebih, hitungJudul, mesin, namaRapi, lencanaAngka, latarSampul, esc, angka, tgl, tglPendek, jam, lalu, opsi, urlAman, ukuran, status, ke, param, $, $$, isi, alamat, pesan, titip, unduh, salin, tanya, jenis, kartu, isiKartu, kosong, jalankan, tekan, skrip, wa, tautanKarya, tautanBagikan, tautanTerbaik, dilihat, kecilkanFoto, bungkus, foto, testimoni, inisial, kecilkan, tombolGoogle };
})();
