/* Formulir kirim karya: lima langkah, draf otomatis, sampul sendiri, dan mode revisi. */
(function () {
  'use strict';
  const { $, $$, esc, opsi, ke, kosong: tampilKosong, param, jenis: lencana } = U, wadah = $('#wadah');
  const LANGKAH = ['Jenis', 'Identitas', 'Isi karya', 'Pengirim', 'Periksa'], MAKS = 50 * 1048576;
  const TERIMA = { gim: ['.html', '.htm'], video: ['.mp4', '.webm'], rpm: ['.pdf', '.docx'] };

  const lama = param.get('revisi') ? S.karya(param.get('revisi')) : null;
  if (param.get('revisi') && (!lama || lama.status !== 'revisi')) { wadah.innerHTML = `<div class="isi">${tampilKosong('Revisi tidak tersedia', 'Karya ini tidak sedang menunggu revisi. Periksa statusnya lewat kode lacak.', 'lacak.html', 'Lacak karya')}</div>`; return; }
  if (!lama && !S.db.terima) { wadah.innerHTML = `<div class="isi">${tampilKosong('Pengiriman sedang ditutup', 'Admin menutup sementara penerimaan karya. Karya yang sudah terbit tetap bisa dijelajahi.', 'jelajah.html', 'Jelajahi karya')}</div>`; return; }

  const pj = param.get('jenis');
  const awal = { jenis: pj in D.JENIS ? pj : '', judul: '', jenjang: '', kelas: '', mapel: '', topik: '', deskripsi: '', tujuan: '', isi: {}, guru: { nama: '', sekolah: '', kecamatan: '', kontak: '', nip: '' }, lisensi: 'by-nc-sa', sampul: '' };
  const draf = !lama && S.draf();
  const d = lama ? JSON.parse(JSON.stringify(lama)) : Object.assign(awal, draf || {});
  /* kontak dan NIP lama tidak ditampilkan kepada pemegang kode lacak */
  if (lama) { d.guru.kontak = ''; d.guru.nip = ''; document.title = 'Perbaiki karya, Taneyan'; $('#judul-kirim').textContent = 'Perbaiki karya'; $('#ket-kirim').textContent = 'Sesuaikan karya dengan catatan kurator, lalu kirim ulang.'; }
  let langkah = 0, berkas = null;
  const KUNCI = ['jenis', 'judul', 'jenjang', 'kelas', 'mapel', 'topik', 'deskripsi', 'tujuan', 'guru', 'lisensi'];
  const simpanDraf = () => { if (!lama) { const o = {}; KUNCI.forEach((k) => { o[k] = d[k]; }); o.isi = Object.assign({}, d.isi); delete o.isi.berkas; S.simpanDraf(o); } };

  const idn = (nama) => 'i-' + nama.replace('.', '-');
  const tx = (nama, label, v, o) => { o = o || {}; const id = idn(nama);
    return `<div class="isian"><label for="${id}">${label}${o.opsional ? ' <span>(boleh dikosongkan)</span>' : ''}</label>${o.bantu ? `<p class="bantu">${o.bantu}</p>` : ''}${o.baris ? `<textarea id="${id}" name="${nama}" rows="${o.baris}" ${o.maks ? `maxlength="${o.maks}"` : ''}>${esc(v)}</textarea>` : `<input id="${id}" name="${nama}" value="${esc(v)}" type="${o.tipe || 'text'}" ${o.maks ? `maxlength="${o.maks}"` : ''} ${o.auto ? `autocomplete="${o.auto}"` : ''} ${o.contoh ? `placeholder="${esc(o.contoh)}"` : ''}>`}<p class="galat" id="${id}-g" hidden></p></div>`; };
  const pl = (nama, label, daftar, v, kos) => { const id = idn(nama); return `<div class="isian"><label for="${id}">${label}</label><select id="${id}" name="${nama}">${opsi(daftar, v, kos || 'Pilih')}</select><p class="galat" id="${id}-g" hidden></p></div>`; };

  const isiLangkah = [
    () => `<h2>Karya apa yang ingin kamu kirim?</h2><div class="pilih-jenis" role="radiogroup" aria-label="Jenis karya">${Object.entries(D.JENIS).map(([i, j]) => `<label><input type="radio" name="jenis" value="${i}" ${d.jenis === i ? 'checked' : ''} ${lama ? 'disabled' : ''}><img src="../aset/ilustrasi/jenis-${i}.svg" alt=""><span><strong>${j.nama}</strong><span>${j.ket}</span></span></label>`).join('')}</div><p class="galat" id="i-jenis-g" hidden></p>`,
    () => `<h2>Identitas karya</h2>${tx('judul', 'Judul karya', d.judul, { maks: 80 })}<div class="kolom-isian">${pl('jenjang', 'Jenjang', Object.entries(D.JENJANG).map(([i, j]) => [i, j.nama]), d.jenjang)}${pl('kelas', 'Kelas', d.jenjang ? D.JENJANG[d.jenjang].kelas : [], d.kelas, d.jenjang ? 'Pilih' : 'Pilih jenjang dulu')}${pl('mapel', 'Mata pelajaran', d.jenjang ? D.JENJANG[d.jenjang].mapel : [], d.mapel, d.jenjang ? 'Pilih' : 'Pilih jenjang dulu')}</div>${tx('topik', 'Topik atau materi', d.topik, { maks: 80, contoh: 'Misalnya: Pecahan senilai' })}${tx('deskripsi', 'Deskripsi singkat', d.deskripsi, { baris: 3, maks: 400, bantu: 'Ceritakan isi karya dan cara memakainya di kelas, paling banyak 400 huruf.' })}${tx('tujuan', 'Tujuan pembelajaran', d.tujuan, { baris: 2, maks: 400 })}
      <div class="isian"><label for="i-sampul">Gambar sampul <span>(boleh dikosongkan)</span></label><p class="bantu">JPG, PNG, atau WebP. Tanpa gambar, sampul dibuat otomatis sesuai mata pelajaran.</p><input id="i-sampul" type="file" accept="image/jpeg,image/png,image/webp">${d.sampul ? '<button class="tautan" type="button" id="hapus-sampul">Hapus gambar sampul</button>' : ''}<p class="galat" id="i-sampul-g" hidden></p></div>`,
    () => {
      const s = d.isi.sumber || '', pilihan = d.jenis === 'rpm' ? [['formulir', 'Isi lewat formulir', 'Tersusun sesuai kerangka pembelajaran mendalam'], ['berkas', 'Unggah berkas', 'PDF atau Word']] : d.jenis === 'gim' ? [['tautan', 'Tautan', 'Canva, Scratch, Wordwall, itch.io, dan lainnya'], ['berkas', 'Unggah berkas', 'Satu berkas HTML5']] : [['tautan', 'Tautan', 'YouTube atau Google Drive'], ['berkas', 'Unggah berkas', 'MP4 atau WebM']];
      if (lama && lama.isi.sumber === 'bawaan') pilihan.unshift(['bawaan', 'Pakai isi yang lama', 'Karya yang sebelumnya kamu kirim']);
      const inti = s === 'tautan' ? tx('isi.tautan', 'Alamat tautan', d.isi.tautan, { tipe: 'url', contoh: d.jenis === 'video' ? 'https://www.youtube.com/watch?v=…' : 'https://…', bantu: 'Pastikan tautan bisa dibuka siapa saja tanpa meminta izin.' })
        : s === 'berkas' ? `<div class="isian"><label for="i-berkas">Berkas</label><p class="bantu">Format ${TERIMA[d.jenis].join(' atau ')}, paling besar 50 MB.</p><input id="i-berkas" type="file" accept="${TERIMA[d.jenis].join(',')}">${(berkas || d.isi.berkas) ? `<p class="bantu">Berkas dipilih: <strong>${esc((berkas && berkas.name) || d.isi.berkas.nama)}</strong></p>` : ''}<p class="galat" id="i-berkas-g" hidden></p></div>`
        : s === 'formulir' ? `<fieldset class="isian"><legend>Dimensi profil lulusan</legend><p class="bantu">Pilih satu sampai tiga dimensi yang menjadi fokus.</p><div class="centang">${D.DPL.map((x) => `<label><input type="checkbox" name="dpl" value="${x}" ${(d.isi.dpl || []).includes(x) ? 'checked' : ''}>${x}</label>`).join('')}</div><p class="galat" id="i-dpl-g" hidden></p></fieldset>${Penampil.BAGIAN.map(([j, b]) => `<h3>${j}</h3>` + b.map(([f, t]) => tx('isi.' + f, t, d.isi[f], { baris: 3, opsional: f === 'digital' || f === 'kemitraan', bantu: { memahami: 'Bagaimana murid membangun pengertian dari pengalaman yang dekat dengannya?', mengaplikasi: 'Bagaimana murid memakai pengetahuannya dalam situasi nyata?', merefleksi: 'Bagaimana murid menilai proses dan hasil belajarnya?' }[f] })).join('')).join('')}` : '';
      return `<h2>${D.JENIS[d.jenis].nama}</h2><div class="pilih-sumber" role="radiogroup" aria-label="Cara mengirim isi">${pilihan.map(([v, t, k]) => `<label><input type="radio" name="isi.sumber" value="${v}" ${s === v ? 'checked' : ''}><span><strong>${t}</strong><span>${k}</span></span></label>`).join('')}</div><p class="galat" id="i-isi-sumber-g" hidden></p>${inti}${s && d.jenis === 'gim' ? pl('isi.alat', 'Dibuat dengan', D.ALAT, d.isi.alat) + tx('isi.petunjuk', 'Petunjuk untuk guru lain', d.isi.petunjuk, { baris: 2, opsional: true }) : ''}${s && d.jenis === 'video' ? tx('isi.durasi', 'Durasi', d.isi.durasi, { opsional: true, contoh: 'Misalnya: 6 menit' }) : ''}`;
    },
    () => `<h2>Data pengirim</h2>${tx('guru.nama', 'Nama lengkap', d.guru.nama, { auto: 'name', maks: 80 })}<div class="kolom-isian">${tx('guru.sekolah', 'Nama sekolah', d.guru.sekolah, { auto: 'organization', maks: 80 })}${pl('guru.kecamatan', 'Kecamatan', D.KECAMATAN, d.guru.kecamatan)}</div><div class="kolom-isian">${tx('guru.kontak', 'Nomor WhatsApp atau email', d.guru.kontak, { maks: 80, opsional: !!lama, bantu: lama ? 'Kosongkan bila tidak berubah.' : 'Hanya dilihat kurator dan admin.' })}${tx('guru.nip', 'NIP atau NUPTK', d.guru.nip, { maks: 20, opsional: true, bantu: lama ? 'Kosongkan bila tidak berubah.' : 'Tidak ditampilkan di portal.' })}</div>
      <fieldset class="isian"><legend>Izin pemakaian</legend>${Object.entries(D.LISENSI).map(([v, t]) => `<label class="baris-radio"><input type="radio" name="lisensi" value="${v}" ${d.lisensi === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`,
    () => `<h2>Periksa sebelum dikirim</h2><dl class="rincian">${[['Judul', d.judul], ['Jenis', D.JENIS[d.jenis].nama], ['Untuk', `${d.mapel}, ${d.kelas}`], ['Topik', d.topik], ['Tujuan', d.tujuan], ['Isi', { tautan: d.isi.tautan, berkas: (berkas && berkas.name) || (d.isi.berkas && d.isi.berkas.nama), formulir: 'Diisi lewat formulir', bawaan: 'Isi yang lama' }[d.isi.sumber]], ['Pengirim', d.guru.nama], ['Sekolah', `${d.guru.sekolah}, ${d.guru.kecamatan}`], ['Kontak', d.guru.kontak || 'Tetap memakai kontak sebelumnya']].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
      <fieldset class="isian"><legend>Pernyataan</legend>${['Karya ini buatan saya atau tim saya, dan sumber gambar atau suara sudah dicantumkan.', 'Wajah dan data pribadi murid hanya ditampilkan dengan izin orang tua.', 'Karya ini tidak memuat unsur SARA, kekerasan, atau iklan.'].map((t, i) => `<label class="baris-radio"><input type="checkbox" name="nyata" value="${i}"><span>${t}</span></label>`).join('')}<p class="galat" id="i-nyata-g" hidden></p></fieldset>`
  ];

  function periksa(n, form) {
    const g = {}, wajib = (nama, v, t) => { if (!String(v || '').trim()) g[nama] = t; };
    if (n === 0) wajib('jenis', d.jenis, 'Pilih satu jenis karya.');
    if (n === 1) { wajib('judul', d.judul, 'Isi judul karya.'); wajib('jenjang', d.jenjang, 'Pilih jenjang.'); wajib('kelas', d.kelas, 'Pilih kelas.'); wajib('mapel', d.mapel, 'Pilih mata pelajaran.'); wajib('topik', d.topik, 'Isi topik atau materi.'); wajib('deskripsi', d.deskripsi, 'Isi deskripsi singkat.'); wajib('tujuan', d.tujuan, 'Isi tujuan pembelajaran.'); }
    if (n === 2) {
      const s = d.isi.sumber; wajib('isi-sumber', s, 'Pilih cara mengirim isi karya.');
      if (s === 'tautan' && !U.urlAman(d.isi.tautan)) g['isi-tautan'] = 'Isi alamat lengkap yang diawali https://';
      if (s === 'berkas' && !berkas && !(d.isi.berkas && d.isi.berkas.id)) g.berkas = 'Pilih berkas yang akan dikirim.';
      if (s === 'formulir') { const c = (d.isi.dpl || []).length; if (c < 1 || c > 3) g.dpl = 'Pilih satu sampai tiga dimensi.'; Penampil.BAGIAN.flatMap((b) => b[1]).forEach(([f, t]) => { if (f !== 'digital' && f !== 'kemitraan') wajib('isi-' + f, d.isi[f], `Isi bagian ${t.toLowerCase()}.`); }); }
      if (d.jenis === 'gim' && s) wajib('isi-alat', d.isi.alat, 'Pilih alat pembuat.');
    }
    if (n === 3) { wajib('guru-nama', d.guru.nama, 'Isi nama lengkap.'); wajib('guru-sekolah', d.guru.sekolah, 'Isi nama sekolah.'); wajib('guru-kecamatan', d.guru.kecamatan, 'Pilih kecamatan.'); const c = d.guru.kontak.trim(); if (!(lama && !c) && !/^(\+?\d[\d\s-]{7,}|[^\s@]+@[^\s@]+\.[^\s@]+)$/.test(c)) g['guru-kontak'] = 'Isi nomor WhatsApp atau email yang aktif.'; }
    if (n === 4 && $$('[name=nyata]:checked', form).length < 3) g.nyata = 'Centang ketiga pernyataan untuk mengirim karya.';
    $$('.galat', form).forEach((e) => { e.hidden = true; }); $$('[aria-invalid]', form).forEach((e) => { e.removeAttribute('aria-invalid'); e.removeAttribute('aria-describedby'); });
    Object.entries(g).forEach(([k, t]) => { const e = $(`#i-${k}-g`, form), i = $('#i-' + k, form); if (e) { e.textContent = t; e.hidden = false; } if (i) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', `i-${k}-g`); } });
    const p = $('.galat:not([hidden])', form);
    if (p) { const f = $('[aria-invalid]', form) || p.parentElement.querySelector('input'); if (f) f.focus(); p.scrollIntoView({ block: 'center' }); }
    return !p;
  }

  /* sampul diperkecil ke 800 x 500 agar ringan */
  async function kecilkan(f) {
    const b = await createImageBitmap(f), c = document.createElement('canvas'); c.width = 800; c.height = 500;
    const s = Math.max(800 / b.width, 500 / b.height), w = b.width * s, h = b.height * s;
    c.getContext('2d').drawImage(b, (800 - w) / 2, (500 - h) / 2, w, h);
    return c.toDataURL('image/webp', 0.78);
  }

  async function kirim() {
    const isi = Object.assign({}, d.isi), guru = Object.assign({}, d.guru);
    if (isi.sumber === 'berkas' && berkas) { const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); await S.simpanBerkas(id, berkas); isi.berkas = { id, nama: berkas.name, ukuran: berkas.size }; }
    if (isi.sumber !== 'berkas') delete isi.berkas;
    const now = Date.now(); let k;
    if (lama) {
      k = lama; guru.kontak = guru.kontak.trim() || lama.guru.kontak; guru.nip = guru.nip.trim() || lama.guru.nip;
      const rw = lama.riwayat.concat({ t: now, oleh: guru.nama, aksi: 'Revisi dikirim' });
      Object.assign(k, d, { isi, guru, status: 'baru', catatan: '', tgl: now, riwayat: rw });
    } else { k = Object.assign({}, d, { id: S.kodeBaru(), isi, guru, status: 'baru', tgl: now, tglTerbit: null, nilai: null, catatan: '', riwayat: [{ t: now, oleh: guru.nama, aksi: 'Karya dikirim' }], dipakai: 0, dilihat: 0, pilihan: false }); S.db.karya.unshift(k); }
    S.catat(guru.nama, (lama ? 'Mengirim revisi ' : 'Mengirim karya ') + '“' + k.judul + '”');
    const tersimpan = S.simpan(); S.hapusDraf();
    if (!tersimpan) U.pesan('Penyimpanan peramban penuh. Karya hanya tersimpan sampai halaman ditutup.', true);
    wadah.innerHTML = `<div class="berhasil">${ikon('cek', 'besar')}<h1>${lama ? 'Revisi terkirim' : 'Karya terkirim'}</h1><p>Terima kasih, ${esc(guru.nama)}. Kurator akan memeriksa “${esc(k.judul)}”. Simpan kode ini untuk melacaknya:</p><p class="kode">${k.id}</p><div class="aksi"><button class="tbl" id="salin-kode" type="button">${ikon('salin')}Salin kode</button><a class="tbl utama" href="${ke('halaman/lacak.html', { kode: k.id })}">Lacak karya</a><a class="tbl" href="kirim.html">Kirim karya lain</a></div></div>`;
    $('#salin-kode').onclick = () => U.salin(k.id, 'Kode disalin');
    scrollTo(0, 0);
  }

  wadah.innerHTML = `<div class="kirim"><div>${lama ? `<div class="catatan"><h2>Catatan kurator</h2><p>${esc(lama.catatan)}</p></div>` : ''}${draf && draf.jenis ? '<p class="info-draf">Melanjutkan draf yang tersimpan di perangkat ini. <button class="tautan" type="button" id="buang">Mulai dari awal</button></p>' : ''}<ol class="langkah">${LANGKAH.map((l) => `<li>${l}</li>`).join('')}</ol><form id="f-kirim" novalidate></form></div><aside class="pratinjau"><h2>Tampilan di portal</h2><div id="prat"></div></aside></div>`;
  const form = $('#f-kirim');
  const prat = () => { $('#prat').innerHTML = d.jenis ? `<div class="kartu">${Grafis.sampul(Object.assign({}, d, { id: d.judul || 'a', contoh: false }))}<span class="kartu-isi">${lencana(d.jenis)}<strong>${esc(d.judul || 'Judul karya')}</strong><span>${esc([d.mapel, d.kelas].filter(Boolean).join(', ') || 'Mata pelajaran, kelas')}</span><span class="kartu-guru">${esc(d.guru.nama || 'Nama guru')}<br>${esc(d.guru.sekolah || 'Nama sekolah')}</span></span></div>` : '<p class="bantu">Pilih jenis karya untuk melihat tampilannya di portal.</p>'; };
  function gambar(fokus) {
    $$('.langkah li').forEach((l, i) => { l.className = i < langkah ? 'lewat' : i === langkah ? 'kini' : ''; if (i === langkah) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
    form.innerHTML = isiLangkah[langkah]() + `<div class="aksi langkah-aksi">${langkah ? '<button class="tbl" type="button" id="mundur">Kembali</button>' : ''}<button class="tbl utama" type="submit">${langkah === 4 ? (lama ? 'Kirim revisi' : 'Kirim karya') : 'Lanjut'}</button></div>`;
    if (langkah) $('#mundur').onclick = () => { langkah--; gambar(true); };
    const hs = $('#hapus-sampul'); if (hs) hs.onclick = () => { d.sampul = ''; gambar(); };
    const h = $('h2', form); h.tabIndex = -1; if (fokus) { h.focus({ preventScroll: true }); const y = $('.langkah').getBoundingClientRect().top; if (y < 0 || y > innerHeight * 0.7) scrollTo(0, scrollY + y - 20); }
    prat();
  }
  form.addEventListener('input', async (e) => {
    const t = e.target, n = t.name;
    if (t.id === 'i-sampul') { const f = t.files[0], g = $('#i-sampul-g'); if (!f) return; try { if (!/^image\/(jpeg|png|webp)$/.test(f.type)) throw 0; d.sampul = await kecilkan(f); g.hidden = true; prat(); } catch (x) { g.textContent = 'Gambar tidak bisa dibaca. Pilih berkas JPG, PNG, atau WebP.'; g.hidden = false; t.value = ''; } return; }
    if (t.id === 'i-berkas') { const f = t.files[0], g = $('#i-berkas-g'); if (!f) return; const ok = TERIMA[d.jenis].some((x) => f.name.toLowerCase().endsWith(x));
      if (!ok || f.size > MAKS) { g.textContent = ok ? `Berkas ${U.ukuran(f.size)} terlalu besar. Perkecil hingga 50 MB atau kirim sebagai tautan.` : `Format tidak sesuai. Pilih berkas ${TERIMA[d.jenis].join(' atau ')}.`; g.hidden = false; t.value = ''; berkas = null; return; } berkas = f; g.hidden = true; return; }
    if (!n || n === 'nyata') return;
    if (n === 'dpl') d.isi.dpl = $$('[name=dpl]:checked', form).map((x) => x.value);
    else if (n.startsWith('isi.')) d.isi[n.slice(4)] = t.value; else if (n.startsWith('guru.')) d.guru[n.slice(5)] = t.value; else d[n] = t.value;
    if (n === 'jenis') { d.isi = {}; berkas = null; }
    if (n === 'jenjang') { const m = d.jenjang ? D.JENJANG[d.jenjang].mapel : []; d.kelas = ''; d.mapel = m.length === 1 ? m[0] : ''; gambar(); $('#i-jenjang').focus(); }
    if (n === 'isi.sumber') { gambar(); $('[name="isi.sumber"]:checked', form).focus(); }
    simpanDraf(); prat();
  });
  form.onsubmit = async (e) => { e.preventDefault(); if (!periksa(langkah, form)) return; if (langkah === 4) { $('[type=submit]', form).disabled = true; await kirim(); } else { langkah++; gambar(true); } };
  const b = $('#buang'); if (b) b.onclick = () => { S.hapusDraf(); location.href = 'kirim.html'; };
  gambar();
})();
