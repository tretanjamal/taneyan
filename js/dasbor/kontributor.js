/* Akun guru (kontributor): daftar, kiriman lama menjadi akun, sandi sementara, dan pesan WhatsApp. */
Kerangka.dasbor(async function () {
  'use strict';
  const { $, $$, esc, angka, tgl } = U, { kepala, tabel, main } = Dsb;
  /* sandi sementara hanya dikirim server sekali; disimpan di tab ini sampai pesan WhatsApp terkirim */
  const SIMPAN = 'taneyan.sandiGuru', ambil = () => { try { return JSON.parse(sessionStorage.getItem(SIMPAN)) || {}; } catch (e) { return {}; } };
  const taruh = (o) => { try { sessionStorage.setItem(SIMPAN, JSON.stringify(o)); } catch (e) { /* abaikan */ } };
  const alamatAkun = new URL(U.ke('halaman/akun.html'), location.href).href;
  const pesan = (x, sandi, n) => `Assalamu'alaikum Bapak/Ibu ${x.nama},

Taneyan (Tempat Aneka Karya Pembelajaran) kini memakai akun guru.${n ? ` Semua karya yang pernah Bapak/Ibu kirim (${n} karya) sudah dikumpulkan dalam satu akun.` : ''}

Alamat: ${alamatAkun}
Nama pengguna: ${x.pengguna}
Kata sandi sementara: ${sandi}

Setelah masuk, Bapak/Ibu diminta membuat kata sandi sendiri. Di Akun saya, Bapak/Ibu bisa melengkapi data, memantau status karya, dan mengirim karya baru.

Salam,
Admin Taneyan`;
  /* email lewat Gmail di peramban, pesan sudah terisi; isi sama dengan pesan WhatsApp */
  const tautanSurel = (x, sandi, n) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.email || '') ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(x.email)}&su=${encodeURIComponent('Akun guru Taneyan')}&body=${encodeURIComponent(pesan(x, sandi, n))}` : '';
  const tautanWa = (x, sandi, n) => /^62\d{8,13}$/.test(x.kontak || '') ? `https://wa.me/${x.kontak}?text=${encodeURIComponent(pesan(x, sandi, n))}` : '';

  let data = await S.minta('kontributor', {}), cari = '', laporan = '';
  const fl = { kec: '', jenjang: '', urut: 'daftar' };
  /* jenjang guru dibaca dari karya-karyanya */
  const jenjangGuru = () => { const j = {}; try { S.semua().forEach((k) => { if (k.kontributor) (j[k.kontributor] = j[k.kontributor] || new Set()).add(k.jenjang); }); } catch (e) { /* data karya belum dimuat */ } return j; };
  const fotoGuru = (x) => U.foto({ guru: { nama: x.nama }, foto: x.foto, fotoId: '@' + x.id });
  /* akun ganda: email belajar.id atau NIP/NUPTK sama (pasti satu orang), atau nama sama/mirip (salah ketik, gelar) di kecamatan yang sama.
     Nomor WhatsApp sama tidak cukup, karena operator sekolah bisa mengirim untuk beberapa guru.
     Tanda "bukan akun ganda" disimpan di server supaya berlaku untuk semua admin dan perangkat. */
  const BUKAN = 'taneyan.bukanGanda', bukanLama = () => { try { return JSON.parse(localStorage.getItem(BUKAN)) || []; } catch (e) { return []; } };
  const bukan = () => (data.bukanGanda || []).concat(bukanLama());
  const rapiNama = (n) => String(n || '').split(',')[0].toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
  const rapiSekolah = (n) => String(n || '').toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^(uptd)?(sdn|smpn|sman|smkn|sd|smp|sma|smk|tk|ra|mi|mts)/, '');
  const jarak = (a, b) => { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; };
  /* alasan dua akun dianggap satu orang, atau '' */
  const mirip = (a, b) => {
    if (a.email && a.email === b.email) return 'Email sama';
    if (a.nip && a.nip.length >= 16 && a.nip === b.nip) return 'NIP/NUPTK sama';
    const x = rapiNama(a.nama), y = rapiNama(b.nama), d = jarak(x, y), kec = !a.kecamatan || !b.kecamatan || a.kecamatan === b.kecamatan;
    if (x && x === y) return 'Nama sama';
    if (kec && ((Math.min(x.length, y.length) >= 6 && d <= 2) || (rapiSekolah(a.sekolah) === rapiSekolah(b.sekolah) && d <= 4))) return 'Nama mirip';
    return '';
  };
  function cariGanda() {
    const l = data.kontributor, induk = l.map((_, i) => i), akar = (i) => (induk[i] === i ? i : (induk[i] = akar(induk[i]))), alasan = {};
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const m = mirip(l[i], l[j]); if (m) { induk[akar(i)] = akar(j); alasan[l[i].id] = alasan[l[j].id] = m; } }
    const g = {}; l.forEach((x, i) => { (g[akar(i)] = g[akar(i)] || []).push(x); });
    const tolak = bukan();
    return Object.values(g).filter((x) => x.length > 1 && !tolak.includes(x.map((y) => y.id).sort().join(','))).map((x) => Object.assign(x, { alasan: [...new Set(x.map((y) => alasan[y.id]).filter(Boolean))].join(', ') }));
  }
  async function gabungkan(dari, ke) {
    for (const id of dari) { await S.minta('gabungKontributor', { dari: id, ke }, 120000); const s2 = ambil(); delete s2[id]; taruh(s2); }
    data = await S.minta('kontributor', {}); try { await S.muatDasbor(); } catch (e) { /* jumlah karya per guru tetap benar */ }
  }
  /* pilih akun tujuan untuk menggabungkan akun yang tidak terdeteksi otomatis */
  const pilihTujuan = (x) => new Promise((ok) => {
    const lain = data.kontributor.filter((y) => y.id !== x.id).sort((a, b) => jarak(rapiNama(a.nama), rapiNama(x.nama)) - jarak(rapiNama(b.nama), rapiNama(x.nama)));
    const d = document.createElement('dialog');
    d.innerHTML = `<h2>Gabungkan akun ${esc(x.nama)}</h2><p>Semua karya akun <b>${esc(x.pengguna)}</b> (${angka(x.karya)} karya) dipindah ke akun yang dipilih, lalu akun ini dihapus. Tidak bisa dibatalkan.</p><label class="isian">Pindahkan ke akun<select id="tujuan">${lain.map((y) => `<option value="${y.id}">${esc(y.nama)}, ${esc(y.pengguna)} (${angka(y.karya)} karya)</option>`).join('')}</select></label><div class="aksi"><button class="tbl" value="">Batal</button><button class="tbl bahaya" value="ya">Gabungkan</button></div>`;
    d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { e.preventDefault(); d.close(b.value ? $('#tujuan', d).value : ''); } });
    d.addEventListener('close', () => { ok(d.returnValue); d.remove(); });
    document.body.append(d); d.showModal();
  });
  /* CSV dengan judul kolom Google Kontak: buka contacts.google.com > Impor */
  function eksporKontak(l, jg) {
    const s = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"', telp = (x) => (/^62\d{8,13}$/.test(x.kontak || '') ? '+' + x.kontak : '');
    const isi = l.filter((x) => telp(x) || x.email), kep = ['First Name', 'Organization Name', 'Labels', 'E-mail 1 - Label', 'E-mail 1 - Value', 'Phone 1 - Label', 'Phone 1 - Value', 'Notes'];
    const brs = isi.map((x) => [x.nama, x.sekolah, 'Guru Taneyan ::: * myContacts', x.email ? 'Work' : '', x.email, telp(x) ? 'Mobile' : '', telp(x), [x.kecamatan ? 'Kecamatan ' + x.kecamatan : '', jg[x.id] ? [...jg[x.id]].map((j) => D.JENJANG[j].nama).join(', ') : '', `${x.karya} karya di Taneyan`].filter(Boolean).join('. ')]);
    U.unduh(`kontak-guru-taneyan-${new Date().toLocaleDateString('sv')}.csv`, new Blob([[kep, ...brs].map((r) => r.map(s).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    U.pesan(`${angka(isi.length)} kontak diunduh. Buka contacts.google.com, pilih Impor, lalu pilih berkas ini.`);
  }
  function gambar() {
    const jg = jenjangGuru(), ganda = cariGanda();
    const s = ambil(), l = data.kontributor.filter((x) => (!cari || (x.nama + ' ' + x.pengguna + ' ' + x.sekolah + ' ' + x.kecamatan).toLowerCase().includes(cari)) && (!fl.kec || x.kecamatan === fl.kec) && (!fl.jenjang || (jg[x.id] && jg[x.id].has(fl.jenjang)))).sort(fl.urut === 'masuk' ? (a, b) => (b.terakhirMasuk || 0) - (a.terakhirMasuk || 0) : fl.urut === 'banyak' ? (a, b) => b.karya - a.karya || a.nama.localeCompare(b.nama) : fl.urut === 'sedikit' ? (a, b) => a.karya - b.karya || a.nama.localeCompare(b.nama) : fl.urut === 'lama' ? (a, b) => (a.terakhirMasuk || 0) - (b.terakhirMasuk || 0) : (a, b) => (b.terdaftar || 0) - (a.terdaftar || 0));
    const sahSurel = (x) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.email || '');
    /* akun lama yang belum masuk lewat Google; yang baru diingatkan 7 hari terakhir tidak dikirimi lagi sekaligus */
    const perluIngat = (x) => x.aktif && !x.google && sahSurel(x), semuaIngat = data.kontributor.filter(perluIngat), keIngat = semuaIngat.filter((x) => !(x.diingatkan > Date.now() - 7 * 864e5));
    const tunggu = data.kontributor.filter((x) => s[x.id]);
    const keSurel = data.kontributor.filter((x) => x.aktif && x.wajibGanti && !x.pesanWa && !x.google && sahSurel(x));
    const tanpaSandi = data.kontributor.filter((x) => x.aktif && x.wajibGanti && !x.pesanWa && !s[x.id] && !x.google);
    const keadaan = (x) => !x.aktif ? ['s-ditolak', 'silang', 'Nonaktif'] : x.wajibGanti ? ['s-revisi', 'kunci', 'Belum ganti sandi'] : !x.lengkap ? ['s-baru', 'orang', 'Data belum lengkap'] : ['s-terbit', 'cek', 'Aktif'];
    main.innerHTML = kepala('Akun guru', 'Guru masuk ke akun untuk mengirim karya. Satu guru satu akun, semua karyanya terkumpul di sana.') +
      `${laporan}${ganda.length ? `<section class="panel sorot-panel"><h2>${ikon('orang')}Kemungkinan akun ganda (${angka(ganda.length)})</h2><p>Email belajar.id atau NIP sama, atau nama guru sama atau mirip di kecamatan yang sama (beda gelar, salah ketik). Pilih akun yang benar sebagai akun utama: karya dari akun lain dipindah ke sana, lalu akun lain dihapus. Data akun utama yang dipakai, misalnya emailnya.</p>${ganda.map((g) => `<div class="ganda"><p class="alasan-ganda">${esc(g.alasan)}</p>${g.map((x) => `<div class="ganda-akun">${fotoGuru(x)}<span><strong>${esc(x.nama)}</strong><small>${esc(x.pengguna)}${x.email && x.email !== x.pengguna ? ', ' + esc(x.email) : ''}</small><small>${esc(x.sekolah)}, ${esc(x.kecamatan)}. ${angka(x.karya)} karya${x.wajibGanti ? '' : ', sudah dipakai masuk'}</small></span><button class="tbl kecil" type="button" data-utama="${x.id}" data-grup="${g.map((y) => y.id).join(',')}">Jadikan akun utama</button></div>`).join('')}<button class="tbl kecil teks" type="button" data-bukan="${g.map((y) => y.id).sort().join(',')}">Bukan akun ganda</button></div>`).join('')}</section>` : ''}${data.belumBerakun ? `<section class="panel sorot-panel"><h2>${angka(data.belumBerakun)} kiriman lama belum punya akun</h2><p>Kiriman dari sebelum ada akun dikelompokkan per guru menurut email belajar.id, atau nomor WhatsApp bila email kosong. Setiap guru mendapat satu akun berisi semua karyanya. Nama pengguna memakai email itu, dan kata sandi sementara dibuat acak untuk dikirim lewat WhatsApp. Karya tidak diubah atau dihapus.</p><button class="tbl utama" type="button" id="pindah">${ikon('orang')}Buatkan akun untuk kiriman lama</button></section>` : ''}
      ${keSurel.length ? (data.surel ? `<section class="panel sorot-panel hijau"><h2>${ikon('surat')}Kirim kata sandi lewat email ke ${angka(keSurel.length)} guru sekaligus</h2><p>Setiap guru menerima email berisi nama pengguna dan kata sandi sementara miliknya sendiri, dikirim otomatis dari Gmail pemilik Spreadsheet. Sisa kuota email hari ini: <b>${angka(data.sisaSurel)}</b>.${keSurel.length > data.sisaSurel ? ` Hari ini baru ${angka(data.sisaSurel)} yang bisa dikirim, sisanya tekan lagi besok.` : ''} Guru tanpa email tetap dikirimi lewat WhatsApp.</p><button class="tbl utama" type="button" id="surel-massal"${data.sisaSurel ? '' : ' disabled'}>${ikon('surat')}Kirim email ke ${angka(Math.min(keSurel.length, data.sisaSurel))} guru</button><p class="bantu" id="kemajuan-surel" role="status"></p></section>`
        : `<section class="panel"><h2>${ikon('surat')}Kirim email sekaligus</h2><p class="bantu">${angka(keSurel.length)} guru punya email tetapi belum menerima kata sandi. Untuk mengirim semuanya sekaligus secara otomatis, pasang berkas <b>Surel.gs</b> di Apps Script (lihat dokumen/pemasangan.md). Sementara itu, pakai tombol Kirim email per guru.</p></section>`) : ''}
      ${tanpaSandi.length ? `<section class="panel sorot-panel"><h2>${ikon('kunci')}${angka(tanpaSandi.length)} guru belum menerima kata sandi</h2><p>Akunnya sudah ada, tetapi kata sandi sementaranya belum tersimpan di tab ini, misalnya karena halaman tertutup atau proses pembuatan akun terlalu lama. Buat ulang kata sandi sementara untuk semuanya, lalu kirim lewat WhatsApp atau email satu per satu.</p><button class="tbl utama" type="button" id="sandi-massal">${ikon('kunci')}Buat sandi sementara untuk ${angka(tanpaSandi.length)} guru</button><p class="bantu" id="kemajuan" role="status"></p></section>` : ''}
      ${data.surel && semuaIngat.length ? `<section class="panel" id="panel-ingat"><h2>${angka(semuaIngat.length)} akun lama belum masuk dengan Google</h2><p class="jarak">Akun ini dibuat sebelum Taneyan memakai akun Google, termasuk yang belum mengganti kata sandi sementara. Email pengingat berisi cara masuk dengan Google. Kata sandinya tidak diubah. Sisa kuota email hari ini: <b>${angka(data.sisaSurel)}</b>.</p>${keIngat.length ? `<button class="tbl utama" type="button" id="ingat-massal"${data.sisaSurel ? '' : ' disabled'}>${ikon('surat')}Ingatkan ${angka(Math.min(keIngat.length, data.sisaSurel) || keIngat.length)} guru via email</button>` : '<p class="bantu">Semuanya sudah diingatkan dalam 7 hari terakhir.</p>'}<p class="bantu" id="kemajuan-ingat" role="status"></p></section>` : ''}
      ${tunggu.length ? `<section class="panel sorot-panel hijau"><h2>${ikon('wa')}${angka(tunggu.length)} guru menunggu kata sandi</h2><p class="bantu">Tekan Kirim WhatsApp atau Kirim email. Pesan berisi nama pengguna dan kata sandi sementara sudah terisi, tinggal dikirim. Email dibuka di Gmail akun Google yang sedang masuk di peramban ini. Setelah terkirim, tekan Selesai. Kata sandi ini hanya tersimpan di tab ini, jadi kirim sebelum menutupnya. Bila terlanjur tertutup, buat sandi sementara baru.</p>${tabel(['Guru', ['Karya', 'ang'], 'Nama pengguna', 'Kirim'], tunggu.map((x) => { const u = tautanWa(x, s[x.id].sandi, x.karya), m = tautanSurel(x, s[x.id].sandi, x.karya); return `<tr><th scope="row">${esc(x.nama)}<small>${esc(x.sekolah)}</small></th><td class="ang">${angka(x.karya)}</td><td>${esc(x.pengguna)}</td><td><div class="aksi">${u ? `<a class="tbl wa kecil" href="${u}" target="_blank" rel="noopener noreferrer" data-kabar="${x.id}">${ikon('wa')}Kirim WhatsApp</a>` : ''}${m ? `<a class="tbl kecil" href="${m}" target="_blank" rel="noopener noreferrer" data-kabar="${x.id}">${ikon('surat')}Kirim email</a>` : ''}${u || m ? '' : `<span class="bantu">WhatsApp dan email tidak sah. Sandi: <b>${esc(s[x.id].sandi)}</b></span>`}${x.pesanWa ? `<button class="tbl kecil utama" type="button" data-selesai="${x.id}">${ikon('cek')}Selesai</button>` : ''}</div></td></tr>`; }).join(''))}</section>` : ''}
      <section class="panel"><div class="kepala-panel"><h2>Daftar akun guru (${l.length !== data.kontributor.length ? `${angka(l.length)} dari ` : ''}${angka(data.kontributor.length)})</h2><div class="saring-akun"><label><span class="sr">Kecamatan</span><select id="f-kec"><option value="">Semua kecamatan</option>${D.KECAMATAN.map((k) => `<option${k === fl.kec ? ' selected' : ''}>${k}</option>`).join('')}</select></label><label><span class="sr">Jenjang</span><select id="f-jenjang"><option value="">Semua jenjang</option>${Object.keys(D.JENJANG).map((j) => `<option value="${j}"${j === fl.jenjang ? ' selected' : ''}>${D.JENJANG[j].nama}</option>`).join('')}</select></label><label><span class="sr">Urutkan</span><select id="f-urut">${[['daftar', 'Terbaru mendaftar'], ['masuk', 'Terakhir masuk'], ['lama', 'Paling lama tidak masuk'], ['banyak', 'Karya terbanyak'], ['sedikit', 'Karya paling sedikit']].map(([v, t]) => `<option value="${v}"${v === fl.urut ? ' selected' : ''}>${t}</option>`).join('')}</select></label><label class="cari-panel"><span class="sr">Cari guru</span><input type="search" id="cari" placeholder="Cari nama, sekolah, atau kecamatan" value="${esc(cari)}"></label><button class="tbl kecil" type="button" id="ekspor"${l.length ? '' : ' disabled'}>${ikon('unduh')}Ekspor kontak (CSV)</button></div></div>
      ${l.length ? tabel(['Guru', 'Nama pengguna', ['Karya', 'ang'], 'Status', 'Terakhir masuk', 'Kata sandi dikirim', 'Tindakan'], l.map((x) => { const [k, i, t] = keadaan(x); return `<tr><th scope="row"><div class="guru-sel">${fotoGuru(x)}<span>${esc(x.nama)}<small>${esc([x.sekolah, x.kecamatan].filter(Boolean).join(', '))}${jg[x.id] ? ', ' + [...jg[x.id]].map((j) => D.JENJANG[j].nama).join(', ') : ''}</small></span></div></th><td>${esc(x.pengguna)}${x.google ? '<small>Tertaut Google</small>' : ''}</td><td class="ang"><a href="${U.ke('dasbor/karya.html', { q: x.nama })}">${angka(x.karya)}</a></td><td><span class="status ${k}">${ikon(i)}${t}</span></td><td>${x.terakhirMasuk ? `${U.lalu(x.terakhirMasuk)}<small>${U.jam(x.terakhirMasuk)}</small>` : '<span class="bantu">Belum pernah</span>'}</td><td>${x.pesanWa ? `<span class="bantu">Terkirim ${tgl(x.pesanWa)}</span>` : '<span class="bantu">Belum</span>'}</td><td><div class="aksi"><button class="tbl kecil" type="button" data-sandi="${x.id}">Sandi sementara</button><button class="tbl kecil" type="button" data-alih="${x.id}" data-jadi="${x.aktif ? '' : '1'}">${x.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button><button class="tbl kecil" type="button" data-gabung="${x.id}">Gabungkan</button>${data.surel && perluIngat(x) ? `<button class="tbl kecil" type="button" data-ingat="${x.id}">Ingatkan via email</button>` : ''}</div>${x.diingatkan ? `<small class="bantu">Diingatkan ${U.lalu(x.diingatkan)}</small>` : ''}</td></tr>`; }).join('')) : `<p class="bantu">${data.kontributor.length ? 'Tidak ada yang cocok dengan pencarian atau saringan.' : 'Belum ada akun guru.'}</p>`}</section>`;

    const cr = $('#cari'); cr.oninput = () => { cari = cr.value.trim().toLowerCase(); const p = cr.selectionStart; gambar(); const c2 = $('#cari'); c2.focus(); c2.setSelectionRange(p, p); };
    $('#f-kec').onchange = (e) => { fl.kec = e.target.value; gambar(); };
    $('#f-jenjang').onchange = (e) => { fl.jenjang = e.target.value; gambar(); };
    $('#f-urut').onchange = (e) => { fl.urut = e.target.value; gambar(); };
    $('#ekspor').onclick = () => { eksporKontak(l, jg); };
    const ingatkan = async (daftar, maju) => {
      let jadi = 0; const gagal = [];
      for (let i = 0; i < daftar.length; i += 10) {
        if (maju) maju(Math.min(i + 10, daftar.length));
        const h = await S.minta('ingatkanAkun', { ids: daftar.slice(i, i + 10).map((x) => x.id) }, 300000); data.sisaSurel = h.sisa;
        h.hasil.forEach((r) => { const x = data.kontributor.find((y) => y.id === r.id); if (r.ok) { jadi++; if (x) x.diingatkan = Date.now(); } else gagal.push(`${(x || {}).nama || r.id}: ${r.pesan}`); });
      }
      return { jadi, gagal };
    };
    const im = $('#ingat-massal');
    if (im) im.onclick = async () => {
      const daftar = keIngat.slice(0, data.sisaSurel); let h;
      if (!await U.tanya({ judul: `Kirim pengingat ke ${angka(daftar.length)} guru?`, isi: 'Setiap guru menerima email berisi cara masuk dengan akun Google. Kata sandi mereka tidak berubah. Biarkan tab ini terbuka sampai selesai.', ya: 'Kirim pengingat' })) return;
      if (!await U.tekan(im, 'Mengirim…', async () => { h = await ingatkan(daftar, (n) => { $('#kemajuan-ingat').textContent = `Mengirim ${angka(n)} dari ${angka(daftar.length)}…`; }); })) { gambar(); return; }
      laporan = h.gagal.length ? `<section class="panel peringatan"><h2>${angka(h.jadi)} pengingat terkirim, ${angka(h.gagal.length)} belum</h2><ul>${h.gagal.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></section>` : '';
      gambar(); U.pesan(`${angka(h.jadi)} pengingat terkirim.`, !!h.gagal.length);
    };
    $$('[data-ingat]').forEach((b) => { b.onclick = async () => {
      const x = data.kontributor.find((y) => y.id === b.dataset.ingat); let h;
      if (!await U.tanya({ judul: 'Kirim pengingat?', isi: `${x.nama} menerima email di ${x.email} berisi cara masuk dengan akun Google.${x.diingatkan ? ` Terakhir diingatkan ${U.lalu(x.diingatkan)}.` : ''}`, ya: 'Kirim email' })) return;
      if (await U.tekan(b, 'Mengirim…', async () => { h = await ingatkan([x]); })) { U.pesan(h.jadi ? 'Pengingat terkirim.' : h.gagal[0], !h.jadi); gambar(); }
    }; });
    $$('[data-bukan]').forEach((b) => { b.onclick = async () => { if (await U.tekan(b, 'Menyimpan…', async () => { data.bukanGanda = await S.minta('tandaiBukanGanda', { kunci: b.dataset.bukan }); })) { U.pesan('Ditandai bukan akun ganda.'); gambar(); } }; });
    $$('[data-utama]').forEach((b) => { b.onclick = async () => {
      const ke = data.kontributor.find((y) => y.id === b.dataset.utama), dari = data.kontributor.filter((y) => b.dataset.grup.split(',').includes(y.id) && y.id !== ke.id);
      if (!await U.tanya({ judul: `Jadikan ${ke.pengguna} akun utama?`, isi: `${dari.map((y) => y.pengguna).join(', ')} dihapus. ${angka(dari.reduce((n, y) => n + y.karya, 0))} karyanya pindah ke akun ${ke.pengguna}. Tidak bisa dibatalkan.`, ya: 'Gabungkan', bahaya: true })) return;
      if (await U.tekan(b, 'Menggabungkan…', () => gabungkan(dari.map((y) => y.id), ke.id))) { U.pesan('Akun digabungkan'); gambar(); }
    }; });
    $$('[data-gabung]').forEach((b) => { b.onclick = async () => {
      const x = data.kontributor.find((y) => y.id === b.dataset.gabung), ke = await pilihTujuan(x);
      if (ke && await U.tekan(b, 'Menggabungkan…', () => gabungkan([x.id], ke))) { U.pesan('Akun digabungkan'); gambar(); }
    }; });
    const pd = $('#pindah');
    if (pd) pd.onclick = async () => {
      if (!await U.tanya({ judul: 'Buatkan akun untuk kiriman lama?', isi: `${angka(data.belumBerakun)} kiriman akan ditautkan ke akun gurunya. Guru yang sudah punya akun dengan email yang sama langsung ditautkan tanpa akun baru.`, ya: 'Buatkan akun' })) return;
      let h;
      if (!await U.tekan(pd, 'Memproses…', async () => { h = await S.minta('pindahkanLama', {}, 330000); })) return;
      const s2 = ambil(); h.akun.forEach((x) => { if (x.sandi) s2[x.id] = { sandi: x.sandi }; }); taruh(s2);
      const baru = h.akun.filter((x) => x.sandi).length;
      U.pesan(`${angka(baru)} akun baru dibuat, ${angka(h.akun.length - baru)} ditautkan ke akun yang sudah ada.${h.lewati ? ` ${angka(h.lewati)} karya dilewati karena tanpa email dan WhatsApp.` : ''}`);
      data = await S.minta('kontributor', {}); gambar();
    };
    const em = $('#surel-massal');
    if (em) em.onclick = async () => {
      const daftar = keSurel.slice(0, data.sisaSurel);
      if (!await U.tanya({ judul: `Kirim email ke ${angka(daftar.length)} guru?`, isi: 'Setiap guru mendapat kata sandi sementara baru lewat email. Kata sandi lama dan yang belum terkirim di tab ini tidak berlaku lagi. Biarkan tab ini terbuka sampai selesai.', ya: 'Kirim email' })) return;
      em.disabled = true; let jadi = 0; const gagal = [];
      for (let i = 0; i < daftar.length; i += 10) {
        $('#kemajuan-surel').textContent = `Mengirim ${angka(Math.min(i + 10, daftar.length))} dari ${angka(daftar.length)}…`;
        try {
          const h = await S.minta('surelSandi', { ids: daftar.slice(i, i + 10).map((x) => x.id) }, 300000), s2 = ambil();
          h.hasil.forEach((x) => { if (x.ok) { jadi++; delete s2[x.id]; } else gagal.push(`${(data.kontributor.find((y) => y.id === x.id) || {}).nama || x.id}: ${x.pesan}`); });
          taruh(s2);
        } catch (e) { gagal.push(e.message); break; }
      }
      laporan = gagal.length ? `<section class="panel peringatan"><h2>${angka(jadi)} email terkirim, ${angka(gagal.length)} belum</h2><ul>${gagal.map((g) => `<li>${esc(g)}</li>`).join('')}</ul><p class="bantu">Yang belum terkirim bisa dicoba lagi, atau kirim lewat WhatsApp.</p></section>` : '';
      data = await S.minta('kontributor', {}); gambar(); window.scrollTo(0, 0);
      U.pesan(`${angka(jadi)} email kata sandi terkirim.`, !!gagal.length);
    };
    const sm = $('#sandi-massal');
    if (sm) sm.onclick = async () => {
      if (!await U.tanya({ judul: `Buat sandi sementara untuk ${angka(tanpaSandi.length)} guru?`, isi: 'Kata sandi lama mereka tidak berlaku lagi. Biarkan tab ini terbuka sampai selesai, lalu kirim lewat WhatsApp atau email ke tiap guru.', ya: 'Buat sandi sementara' })) return;
      sm.disabled = true; let jadi = 0, gagal = 0;
      for (const x of tanpaSandi) {
        $('#kemajuan').textContent = `Membuat ${angka(jadi + gagal + 1)} dari ${angka(tanpaSandi.length)}…`;
        try { const h = await S.minta('sandiKontributor', { id: x.id }); const s2 = ambil(); s2[x.id] = { sandi: h.sandi }; taruh(s2); Object.assign(x, { wajibGanti: true, pesanWa: 0, punyaSandi: true }); jadi++; } catch (e) { gagal++; }
      }
      U.pesan(`${angka(jadi)} sandi sementara dibuat.${gagal ? ` ${angka(gagal)} gagal, tekan tombolnya lagi.` : ''}`, !!gagal);
      gambar(); const p = $('.sorot-panel.hijau'); if (p) p.scrollIntoView({ block: 'start' });
    };
    $$('[data-kabar]').forEach((a) => { a.addEventListener('click', () => {
      const id = a.dataset.kabar;
      S.minta('tandaiWa', { id }).then(() => { const x = data.kontributor.find((y) => y.id === id); if (x && !x.pesanWa) { x.pesanWa = Date.now(); setTimeout(gambar, 400); } }).catch(() => U.pesan('Pesan dibuka, tetapi tanda terkirim belum tersimpan.', true));
    }); });
    $$('[data-selesai]').forEach((b) => { b.onclick = () => { const s2 = ambil(); delete s2[b.dataset.selesai]; taruh(s2); gambar(); }; });
    $$('[data-alih]').forEach((b) => { b.onclick = async () => {
      const v = !!b.dataset.jadi, x = data.kontributor.find((y) => y.id === b.dataset.alih);
      if (!v && !await U.tanya({ judul: 'Nonaktifkan akun guru ini?', isi: `${x.nama} tidak bisa masuk dan mengirim karya. Karyanya tetap tampil di portal.`, ya: 'Nonaktifkan', bahaya: true })) return;
      if (await U.tekan(b, 'Menyimpan…', () => S.minta('ubahKontributor', { id: x.id, aktif: v }))) { x.aktif = v; U.pesan(v ? 'Akun diaktifkan' : 'Akun dinonaktifkan'); gambar(); }
    }; });
    $$('[data-sandi]').forEach((b) => { b.onclick = async () => {
      const x = data.kontributor.find((y) => y.id === b.dataset.sandi);
      if (!await U.tanya({ judul: 'Buat kata sandi sementara?', isi: `Kata sandi ${x.nama} yang sekarang tidak berlaku lagi. Kata sandi baru dikirim lewat WhatsApp, lalu guru diminta menggantinya saat masuk.`, ya: 'Buat sandi sementara' })) return;
      let h;
      if (!await U.tekan(b, 'Membuat…', async () => { h = await S.minta('sandiKontributor', { id: x.id }); })) return;
      const s2 = ambil(); s2[x.id] = { sandi: h.sandi }; taruh(s2);
      Object.assign(x, { wajibGanti: true, pesanWa: 0, punyaSandi: true });
      gambar(); const p = $('.sorot-panel.hijau'); if (p) p.scrollIntoView({ block: 'start' });
    }; });
  }
  gambar();
});
