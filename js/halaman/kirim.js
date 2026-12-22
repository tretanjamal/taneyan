/* Formulir kirim karya: lima langkah, draf otomatis, sampul sendiri, dan mode revisi. */
Kerangka.publik(async function () {
  'use strict';
  const { $, $$, esc, opsi, ke, kosong: tampilKosong, param, jenis: lencana } = U, wadah = $('#wadah');
  const atur = S.pengaturan(), LANGKAH = ['Jenis', 'Identitas', 'Isi karya', 'Pengirim', 'Periksa'], MAKS = atur.maksMb * 1048576;
  const TERIMA = { gim: ['.html', '.htm'], video: ['.mp4', '.webm'], rpm: ['.pdf', '.docx'] };

  /* #revisi=KODE: memperbaiki karya yang dikembalikan kurator */
  const kodeRevisi = (/^#revisi=([0-9A-Za-z-]+)$/.exec(location.hash) || [])[1] || '';
  let lama = null;
  if (kodeRevisi) { try { lama = await S.lacak(kodeRevisi); } catch (e) { if (e.galat !== 'tidak_ada') throw e; } }
  if (kodeRevisi && (!lama || lama.status !== 'revisi')) { wadah.innerHTML = `<div class="isi">${tampilKosong('Revisi tidak tersedia', 'Karya ini tidak sedang menunggu revisi. Periksa statusnya lewat kode lacak.', 'lacak.html', 'Lacak karya')}</div>`; return; }
  if (!lama && !atur.terima) { wadah.innerHTML = `<div class="isi">${tampilKosong('Pengiriman sedang ditutup', 'Admin menutup sementara penerimaan karya. Karya yang sudah terbit tetap bisa dijelajahi.', 'jelajah.html', 'Jelajahi karya')}</div>`; return; }

  /* karya baru dan revisi karya berakun dikirim dari akun guru yang datanya lengkap */
  const pakaiAkun = !lama || !!lama.akun;
  let profil = null, fotoAkun = '';
  if (pakaiAkun) {
    const tujuan = 'kirim.html' + location.search + location.hash;
    const ajak = (judul, teks, tombol, pagar) => { wadah.innerHTML = `<div class="isi">${tampilKosong(judul, teks, ke('halaman/akun.html', { lanjut: tujuan }) + (pagar || ''), tombol)}</div>`; };
    if (!S.kontributor()) return ajak('Masuk dulu untuk mengirim karya', 'Buat akun guru sekali saja, bisa juga dengan akun Google. Setelah itu data Bapak/Ibu tersimpan untuk kiriman berikutnya dan semua karya terkumpul di Akun saya.', 'Masuk atau daftar');
    let h;
    try { h = await S.saya(); } catch (e) { if (e.galat === 'sesi_kontributor') return ajak('Silakan masuk lagi', e.message, 'Masuk'); throw e; }
    profil = h.profil; fotoAkun = profil.fotoGambar || '';
    if (profil.wajibGanti) return ajak('Buat kata sandi dulu', 'Akun Bapak/Ibu masih memakai kata sandi sementara dari admin. Buat kata sandi sendiri, lalu lanjutkan mengirim karya.', 'Buat kata sandi');
    if (!profil.lengkap) return ajak('Lengkapi data akun dulu', 'Isi nama, sekolah, kecamatan, WhatsApp, email belajar.id, NIP atau NUPTK, dan foto di Akun saya. Cukup sekali untuk semua kiriman.', 'Lengkapi data', '#data-diri');
    if (lama && !h.karya.some((k) => k.kode === kodeRevisi.toUpperCase().replace(/[^0-9A-Z]/g, ''))) { wadah.innerHTML = `<div class="isi">${tampilKosong('Karya ini milik akun lain', 'Masuk dengan akun yang dipakai saat mengirim karya ini untuk memperbaikinya.', ke('halaman/akun.html'), 'Buka Akun saya')}</div>`; return; }
  }

  const pj = param.get('jenis');
  const awal = { jenis: pj in D.JENIS ? pj : '', judul: '', jenjang: '', kelas: '', mapel: '', topik: '', deskripsi: '', tujuan: '', isi: {}, guru: { nama: '', sekolah: '', kecamatan: '', kontak: '', email: '', kepegawaian: '', nip: '' }, lisensi: 'by-nc-sa', sampul: '', foto: '', tantangan: '' };
  const draf = !lama && S.draf();
  const d = lama ? Object.assign(awal, { jenis: lama.jenis, judul: lama.judul, jenjang: lama.jenjang, kelas: lama.kelas, mapel: lama.mapel, topik: lama.topik, sampul: lama.sampul || '', foto: lama.foto || '' }, JSON.parse(JSON.stringify(lama.isian))) : Object.assign(awal, draf || {}, { guru: Object.assign(awal.guru, (draf || {}).guru) });
  if (d.jenjang && !D.JENJANG[d.jenjang].kelas.includes(d.kelas)) d.kelas = '';
  if (!lama && param.get('tantangan')) d.tantangan = param.get('tantangan');
  let idKlien = S.uuid(), sampulBaru = false, fotoBaru = false;
  /* kontak dan NIP lama tidak pernah dikirim server kepada pemegang kode lacak */
  if (lama) { Object.assign(d.guru, { kontak: '', email: '', kepegawaian: '', nip: '' }); document.title = 'Perbaiki karya, Taneyan'; $('#judul-kirim').textContent = 'Perbaiki karya'; $('#ket-kirim').textContent = 'Sesuaikan karya dengan catatan kurator, lalu kirim ulang.'; }
  if (profil) { d.guru = { nama: profil.nama, sekolah: profil.sekolah, kecamatan: profil.kecamatan, kontak: profil.kontak, email: profil.email, kepegawaian: profil.kepegawaian, nip: profil.nip }; d.foto = fotoAkun; }
  let langkah = 0, berkas = null;
  const KUNCI = ['jenis', 'judul', 'jenjang', 'kelas', 'mapel', 'topik', 'deskripsi', 'tujuan', 'guru', 'lisensi', 'tantangan'];
  const simpanDraf = () => { idKlien = S.uuid(); if (!lama) { const o = {}; KUNCI.forEach((k) => { o[k] = d[k]; }); o.sampul = d.sampul; o.foto = d.foto; o.isi = Object.assign({}, d.isi); delete o.isi.berkas; S.simpanDraf(o); } };

  const idn = (nama) => 'i-' + nama.replace('.', '-');
  const tx = (nama, label, v, o) => { o = o || {}; const id = idn(nama);
    return `<div class="isian"><label for="${id}">${label}${o.opsional ? ' <span>(boleh dikosongkan)</span>' : ''}</label>${o.bantu ? `<p class="bantu">${o.bantu}</p>` : ''}${o.baris ? `<textarea id="${id}" name="${nama}" rows="${o.baris}" ${o.maks ? `maxlength="${o.maks}"` : ''}>${esc(v)}</textarea>` : `<input id="${id}" name="${nama}" value="${esc(v)}" type="${o.tipe || 'text'}" ${o.maks ? `maxlength="${o.maks}"` : ''} ${o.auto ? `autocomplete="${o.auto}"` : ''} ${o.contoh ? `placeholder="${esc(o.contoh)}"` : ''}>`}${nama === 'judul' ? U.hitungJudul(v) : ''}<p class="galat" id="${id}-g" hidden></p></div>`; };
  const pl = (nama, label, daftar, v, kos) => { const id = idn(nama); return `<div class="isian"><label for="${id}">${label}</label><select id="${id}" name="${nama}">${opsi(daftar, v, kos || 'Pilih')}</select><p class="galat" id="${id}-g" hidden></p></div>`; };

  const ringkasAkun = () => `<h2>Data pengirim</h2><div class="ringkas-akun"><span class="foto besar">${fotoAkun ? `<img src="${fotoAkun}" alt="">` : esc(U.inisial(profil.nama))}</span><div><strong>${esc(profil.nama)}</strong><span>${esc(profil.sekolah)}, Kecamatan ${esc(profil.kecamatan)}</span><span>WhatsApp ${esc(profil.kontak)}</span><span>${esc(profil.email)}</span><span>${profil.kepegawaian === 'non' ? 'NUPTK' : 'NIP'} ${esc(profil.nip)}</span></div></div><p class="bantu isian">Data diambil dari akun <b>${esc(profil.pengguna)}</b>. Ada yang berubah? <a href="${ke('halaman/akun.html', { lanjut: 'kirim.html' + location.hash })}#data-diri">Ubah di Akun saya</a>, draf karya ini tetap tersimpan.</p>`;
  /* tantangan yang masih dibuka dan cocok dengan jenis serta jenjang karya; revisi tidak bisa berganti tantangan */
  const hariIni = () => new Date().toLocaleDateString('sv');
  function pilihTantangan() {
    const h = hariIni(), l = lama ? [] : S.tantangan().filter((t) => t.mulai <= h && h <= t.selesai && (!t.jenis || t.jenis === d.jenis) && (!t.jenjang || t.jenjang === d.jenjang));
    if (d.tantangan && !l.some((t) => t.id === d.tantangan)) d.tantangan = '';
    if (!l.length) return '';
    return `<fieldset class="isian ikut-tantangan"><legend>${ikon('bendera')}Ikut tantangan karya</legend><p class="bantu">Boleh dilewati. Karya yang ikut tantangan tetap diperiksa kurator seperti biasa.</p>${[['', 'Tidak ikut tantangan'], ...l.map((t) => [t.id, `<strong>${esc(t.judul)}</strong> <span class="bantu">ditutup ${U.tgl(t.selesai)}</span>`])].map(([v, x]) => `<label class="baris-radio"><input type="radio" name="tantangan" value="${v}" ${(d.tantangan || '') === v ? 'checked' : ''}><span>${x}</span></label>`).join('')}</fieldset>`;
  }
  const isiLangkah = [
    () => `<h2>Karya apa yang ingin kamu kirim?</h2><div class="pilih-jenis" role="radiogroup" aria-label="Jenis karya">${Object.entries(D.JENIS).map(([i, j]) => `<label><input type="radio" name="jenis" value="${i}" ${d.jenis === i ? 'checked' : ''} ${lama ? 'disabled' : ''}><img src="../aset/ilustrasi/jenis-${i}.svg" alt=""><span><strong>${j.nama}</strong><span>${j.ket}</span></span></label>`).join('')}</div><p class="galat" id="i-jenis-g" hidden></p>`,
    () => `<h2>Identitas karya</h2>${tx('judul', 'Judul karya', d.judul, { bantu: U.ATURAN_JUDUL, contoh: 'Misalnya: Petualangan Pecahan Buah' })}<div class="kolom-isian">${pl('jenjang', 'Jenjang', Object.entries(D.JENJANG).map(([i, j]) => [i, j.nama]), d.jenjang)}${pl('kelas', 'Fase', d.jenjang ? D.JENJANG[d.jenjang].kelas.map((x) => [x, D.ketFase(d.jenjang, x)]) : [], d.kelas, d.jenjang ? 'Pilih' : 'Pilih jenjang dulu')}${pl('mapel', 'Mata pelajaran', d.jenjang ? D.JENJANG[d.jenjang].mapel : [], d.mapel, d.jenjang ? 'Pilih' : 'Pilih jenjang dulu')}</div>${tx('topik', 'Topik atau materi', d.topik, { maks: 80, contoh: 'Misalnya: Pecahan senilai' })}${tx('deskripsi', 'Deskripsi singkat', d.deskripsi, { baris: 3, maks: 400, bantu: 'Ceritakan isi karya dan cara memakainya di kelas, paling banyak 400 huruf.' })}${tx('tujuan', 'Tujuan pembelajaran', d.tujuan, { baris: 2, maks: 400 })}
      <div class="isian"><label for="i-sampul">Gambar sampul</label><p class="bantu">JPG, PNG, atau WebP. Boleh tangkapan layar karya. Paling pas gambar mendatar 1280 x 800. Setelah dipilih, periksa hasilnya di pratinjau.</p><input id="i-sampul" type="file" accept="image/jpeg,image/png,image/webp"><p class="galat" id="i-sampul-g" hidden></p><div class="pra-sampul" id="pra-sampul" role="status" hidden></div></div>`,
    () => {
      /* video hanya dari YouTube; revisi karya lama boleh tetap memakai berkas yang dulu */
      const lamaBukanTautan = lama && lama.isian.isi.sumber !== 'tautan', satu = d.jenis === 'video' && !lamaBukanTautan; if (satu) d.isi.sumber = 'tautan';
      const s = d.isi.sumber || '', pilihan = d.jenis === 'rpm' ? [['formulir', 'Isi lewat formulir', 'Tersusun sesuai kerangka pembelajaran mendalam'], ['berkas', 'Unggah berkas', 'PDF atau Word']] : d.jenis === 'gim' ? [['tautan', 'Tautan', 'Canva, Scratch, Wordwall, itch.io, dan lainnya'], ['berkas', 'Unggah berkas', 'Satu berkas HTML5']] : [['tautan', 'Tautan', 'Video di YouTube']].concat(lamaBukanTautan && lama.isian.isi.sumber === 'berkas' ? [['berkas', 'Berkas lama', 'Video yang sebelumnya dikirim']] : []);
      if (lama && lama.isian.isi.sumber === 'bawaan') pilihan.unshift(['bawaan', 'Pakai isi yang lama', 'Karya yang sebelumnya kamu kirim']);
      const inti = s === 'tautan' ? tx('isi.tautan', d.jenis === 'video' ? 'Tautan YouTube' : 'Alamat tautan', d.isi.tautan, { tipe: 'url', contoh: d.jenis === 'video' ? 'https://www.youtube.com/watch?v=…' : 'https://…', bantu: d.jenis === 'video' ? 'Unggah videonya ke YouTube lebih dulu, lalu tempel tautannya di sini. Pilih visibilitas Publik atau Tidak publik, jangan Pribadi.' : 'Pastikan tautan bisa dibuka siapa saja tanpa meminta izin.' })
        : s === 'berkas' && d.jenis === 'video' ? `<div class="isian"><p class="bantu">Video yang dulu tetap dipakai: <strong>${esc((d.isi.berkas || {}).nama || 'berkas lama')}</strong>. Untuk menggantinya, pilih Tautan lalu tempel tautan YouTube.</p></div>`
        : s === 'berkas' ? `<div class="isian"><label for="i-berkas">Berkas</label><p class="bantu">Format ${TERIMA[d.jenis].join(' atau ')}, paling besar ${atur.maksMb} MB.</p><input id="i-berkas" type="file" accept="${TERIMA[d.jenis].join(',')}">${(berkas || d.isi.berkas) ? `<p class="bantu">Berkas dipilih: <strong>${esc((berkas && berkas.name) || d.isi.berkas.nama)}</strong></p>` : ''}<p class="galat" id="i-berkas-g" hidden></p></div>`
        : s === 'formulir' ? `<fieldset class="isian"><legend>Dimensi profil lulusan</legend><p class="bantu">Pilih satu sampai tiga dimensi yang menjadi fokus.</p><div class="centang">${D.DPL.map((x) => `<label><input type="checkbox" name="dpl" value="${x}" ${(d.isi.dpl || []).includes(x) ? 'checked' : ''}>${x}</label>`).join('')}</div><p class="galat" id="i-dpl-g" hidden></p></fieldset>${Penampil.BAGIAN.map(([j, b]) => `<h3>${j}</h3>` + b.map(([f, t]) => tx('isi.' + f, t, d.isi[f], { baris: 3, opsional: f === 'digital' || f === 'kemitraan', bantu: { memahami: 'Bagaimana murid membangun pengertian dari pengalaman yang dekat dengannya?', mengaplikasi: 'Bagaimana murid memakai pengetahuannya dalam situasi nyata?', merefleksi: 'Bagaimana murid menilai proses dan hasil belajarnya?' }[f] })).join('')).join('')}` : '';
      return `<h2>${D.JENIS[d.jenis].nama}</h2><div class="pilih-sumber"${satu ? ' hidden' : ''} role="radiogroup" aria-label="Cara mengirim isi">${pilihan.map(([v, t, k]) => `<label><input type="radio" name="isi.sumber" value="${v}" ${s === v ? 'checked' : ''}><span><strong>${t}</strong><span>${k}</span></span></label>`).join('')}</div><p class="galat" id="i-isi-sumber-g" hidden></p>${inti}${s === 'tautan' || s === 'berkas' ? kotakUji() : ''}${s && d.jenis === 'gim' ? pl('isi.alat', 'Dibuat dengan', D.ALAT, d.isi.alat) + tx('isi.petunjuk', 'Petunjuk untuk guru lain', d.isi.petunjuk, { baris: 2, opsional: true }) : ''}${s && d.jenis === 'video' ? tx('isi.durasi', 'Durasi', d.isi.durasi, { opsional: true, contoh: 'Misalnya: 6 menit' }) : ''}`;
    },
    () => (pakaiAkun ? ringkasAkun() : `<h2>Data pengirim</h2><div class="isian unggah-foto"><span class="foto besar">${d.foto ? `<img src="${d.foto}" alt="Pratinjau foto">` : ikon('orang')}</span><div><label for="i-foto">Foto pengirim</label><p class="bantu">Foto wajah Bapak/Ibu Guru, bukan murid. Foto tampil di portal di samping nama.</p><input id="i-foto" type="file" accept="image/jpeg,image/png,image/webp">${d.foto ? '<p class="bantu">Foto sudah dipilih. Pilih berkas lain untuk menggantinya.</p>' : ''}<p class="galat" id="i-foto-g" hidden></p></div></div>${tx('guru.nama', 'Nama lengkap', d.guru.nama, { auto: 'name', maks: 80 })}<div class="kolom-isian">${tx('guru.sekolah', 'Nama sekolah', d.guru.sekolah, { auto: 'organization', maks: 80, contoh: 'UPTD SDN Pamolaan 2', bantu: 'TK, SD, dan SMP negeri diawali UPTD, misalnya UPTD SDN Pamolaan 2. SMA, SMK, dan MA negeri tanpa UPTD, misalnya SMAN 1 Sampang. Sekolah swasta ditulis sesuai nama resminya, tanpa UPTD.' })}${pl('guru.kecamatan', 'Kecamatan', D.KECAMATAN, d.guru.kecamatan)}</div><div class="kolom-isian">${tx('guru.kontak', 'Nomor WhatsApp', d.guru.kontak, { maks: 20, tipe: 'tel', auto: 'tel', contoh: '081234567890', opsional: !!lama })}${tx('guru.email', 'Email belajar.id', d.guru.email, { maks: 100, tipe: 'email', auto: 'email', contoh: 'nama@guru.sd.belajar.id', opsional: !!lama })}</div><div class="kolom-isian">${pl('guru.kepegawaian', 'Status kepegawaian', [['asn', 'ASN (PNS atau PPPK)'], ['non', 'Non-ASN']], d.guru.kepegawaian)}${tx('guru.nip', { asn: 'NIP', non: 'NUPTK' }[d.guru.kepegawaian] || 'NIP atau NUPTK', d.guru.nip, { maks: 24, contoh: { asn: '18 angka', non: '16 angka' }[d.guru.kepegawaian] || 'Pilih status dulu', opsional: !!lama })}</div><p class="bantu isian">${lama ? 'Data ini boleh dikosongkan bila tidak berubah dari kiriman sebelumnya. ' : ''}WhatsApp, email, dan NIP atau NUPTK hanya dilihat admin dan kurator jenjang terkait, tidak tampil di portal.</p>`) + `
      <fieldset class="isian"><legend>Izin pemakaian</legend>${Object.entries(D.LISENSI).map(([v, t]) => `<label class="baris-radio"><input type="radio" name="lisensi" value="${v}" ${d.lisensi === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`,
    () => `<h2>Periksa sebelum dikirim</h2><dl class="rincian">${[['Judul', d.judul], ['Jenis', D.JENIS[d.jenis].nama], ['Untuk', `${d.mapel}, ${d.kelas}`], ['Topik', d.topik], ['Tujuan', d.tujuan], ['Isi', { tautan: d.isi.tautan, berkas: (berkas && berkas.name) || (d.isi.berkas && d.isi.berkas.nama), formulir: 'Diisi lewat formulir', bawaan: 'Isi yang lama' }[d.isi.sumber]], ['Pengirim', d.guru.nama], ['Sekolah', `${d.guru.sekolah}, ${d.guru.kecamatan}`], ['WhatsApp', d.guru.kontak || 'Seperti sebelumnya'], ['Email', d.guru.email || 'Seperti sebelumnya'], [d.guru.kepegawaian === 'non' ? 'NUPTK' : 'NIP', d.guru.nip || 'Seperti sebelumnya']].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
      ${kotakUji()}${pilihTantangan()}<fieldset class="isian"><legend>Pernyataan</legend>${['Karya ini buatan saya atau tim saya, dan sumber gambar atau suara sudah dicantumkan.', 'Foto pengirim adalah foto saya sendiri dan boleh ditampilkan di portal.', 'Wajah dan data pribadi murid hanya ditampilkan dengan izin orang tua.', 'Karya ini tidak memuat unsur SARA, kekerasan, atau iklan.'].map((t, i) => `<label class="baris-radio"><input type="checkbox" name="nyata" value="${i}"><span>${t}</span></label>`).join('')}<p class="galat" id="i-nyata-g" hidden></p></fieldset><div class="jebakan" aria-hidden="true"><label>Situs<input name="situs" tabindex="-1" autocomplete="off"></label></div>`
  ];

  /* pratinjau isi: dicek ulang hanya bila tautan atau berkasnya berubah */
  const uji = { kunci: '', h: null };
  const PESAN_YT = 'Video hanya bisa dikirim lewat tautan YouTube. Salin tautannya dari tombol Bagikan di YouTube.';
  const bukanYt = () => d.jenis === 'video' && d.isi.sumber === 'tautan' && !!U.urlAman(d.isi.tautan) && d.isi.tautan !== (lama && lama.isian.isi.tautan) && !(Penampil.tanam(d.isi.tautan) || {}).yt;
  const kunciUji = () => { const s = d.isi.sumber; return s === 'tautan' ? (U.urlAman(d.isi.tautan) && !bukanYt() ? 't|' + d.isi.tautan : '') : s === 'berkas' ? (berkas ? `b|${berkas.name}|${berkas.size}|${berkas.lastModified}` : '') : s === 'formulir' && langkah === 4 ? 'f|' + JSON.stringify(d.isi) : ''; };
  const kotakUji = () => '<section class="uji-tampil" id="uji" hidden><h3>Pratinjau isi karya</h3><p class="uji-status" role="status"></p><div id="uji-isi"></div></section>';
  async function jalankanUji(ulang) {
    const el = $('#uji'); if (!el) return;
    const kunci = kunciUji(); el.hidden = !kunci; if (!kunci) { uji.kunci = ''; uji.h = null; return; }
    if (!ulang && uji.kunci === kunci && $('#uji-isi').childElementCount) return;
    const st = $('.uji-status', el), tulis = (h) => {
      st.className = 'uji-status ' + h.hasil;
      st.innerHTML = { tunggu: 'Memeriksa apakah karya bisa tampil di Taneyan…', bisa: `${ikon('cek')}<span><b>Karya bisa tampil di Taneyan.</b> Coba dulu di bawah ini.</span>`, tidak: `${ikon('silang')}<span><b>Karya tidak bisa tampil di Taneyan.</b> ${esc(h.alasan)}</span>`, ragu: `${ikon('jam')}<span><b>Perlu Bapak/Ibu pastikan.</b> ${esc(h.alasan)}</span>` }[h.hasil];
    };
    uji.kunci = kunci; uji.h = null; tulis({ hasil: 'tunggu' });
    let h; try { h = await Penampil.uji($('#uji-isi'), Object.assign({}, d, { isi: Object.assign({}, d.isi) }), berkas, (u) => S.cekTautan(u, pakaiAkun ? '' : kodeRevisi)); } catch (e) { console.error(e); h = { hasil: 'tidak', alasan: 'Isinya tidak bisa dibaca. Periksa lagi berkas atau tautannya.' }; }
    if (uji.kunci !== kunci || !el.isConnected) return;
    uji.h = h; tulis(h);
    if (h.hasil === 'tidak') U.pesan('Karya tidak bisa tampil di pratinjau. Lihat penjelasannya.', true);
  }

  function periksa(n, form) {
    const g = {}, wajib = (nama, v, t) => { if (!String(v || '').trim()) g[nama] = t; };
    if (n === 0) wajib('jenis', d.jenis, 'Pilih satu jenis karya.');
    if (n === 1) { wajib('judul', d.judul, 'Isi judul karya.'); const lebih = U.judulLebih(d.judul, lama && lama.judul); if (lebih) g.judul = lebih; wajib('jenjang', d.jenjang, 'Pilih jenjang.'); wajib('kelas', d.kelas, 'Pilih fase.'); wajib('mapel', d.mapel, 'Pilih mata pelajaran.'); wajib('topik', d.topik, 'Pilih topik, atau tulis sendiri.'); wajib('sampul', d.sampul, 'Pilih gambar sampul.'); wajib('deskripsi', d.deskripsi, 'Isi deskripsi singkat.'); wajib('tujuan', d.tujuan, 'Isi tujuan pembelajaran.'); }
    if (n === 2) {
      const s = d.isi.sumber; wajib('isi-sumber', s, 'Pilih cara mengirim isi karya.');
      if (s === 'tautan' && !U.urlAman(d.isi.tautan)) g['isi-tautan'] = 'Isi alamat lengkap yang diawali https://';
      else if (bukanYt()) g['isi-tautan'] = PESAN_YT;
      if (s === 'berkas' && !berkas && !(lama && lama.isian.isi.sumber === 'berkas')) g.berkas = 'Pilih berkas yang akan dikirim.';
      if (s === 'formulir') { const c = (d.isi.dpl || []).length; if (c < 1 || c > 3) g.dpl = 'Pilih satu sampai tiga dimensi.'; Penampil.BAGIAN.flatMap((b) => b[1]).forEach(([f, t]) => { if (f !== 'digital' && f !== 'kemitraan') wajib('isi-' + f, d.isi[f], `Isi bagian ${t.toLowerCase()}.`); }); }
      if (d.jenis === 'gim' && s) wajib('isi-alat', d.isi.alat, 'Pilih alat pembuat.');
    }
    if (n === 3 && !pakaiAkun) { wajib('foto', d.foto, 'Pilih foto pengirim.'); wajib('guru-nama', d.guru.nama, 'Isi nama lengkap.'); wajib('guru-sekolah', d.guru.sekolah, 'Isi nama sekolah.'); wajib('guru-kecamatan', d.guru.kecamatan, 'Pilih kecamatan.'); const c = d.guru.kontak.trim(); if (!(lama && !c) && !/^((?:\+?62|0|8)[\d\s-]{8,15})$/.test(c)) g['guru-kontak'] = 'Isi nomor WhatsApp yang aktif. Contoh: 081234567890.'; const em = d.guru.email.trim(); if (!(lama && !em) && !/^[a-z0-9][a-z0-9._-]*@([a-z0-9-]+\.)*belajar\.id$/i.test(em)) g['guru-email'] = 'Isi email yang berakhiran belajar.id.'; const ni = d.guru.nip.replace(/[\s.-]/g, ''), sp = d.guru.kepegawaian; if (!(lama && !ni && !sp)) { wajib('guru-kepegawaian', sp, 'Pilih status kepegawaian.'); if (!(lama && !ni) && !(sp === 'non' ? /^\d{16}$/ : /^\d{18}$/).test(ni)) g['guru-nip'] = sp === 'non' ? 'NUPTK terdiri dari 16 angka.' : 'NIP terdiri dari 18 angka.'; } }
    if (n === 4 && $$('[name=nyata]:checked', form).length < 4) g.nyata = 'Centang keempat pernyataan untuk mengirim karya.';
    $$('.galat', form).forEach((e) => { e.hidden = true; }); $$('[aria-invalid]', form).forEach((e) => { e.removeAttribute('aria-invalid'); e.removeAttribute('aria-describedby'); });
    Object.entries(g).forEach(([k, t]) => { const e = $(`#i-${k}-g`, form), i = [$(`#i-${k}-pilih`, form), $('#i-' + k, form)].find((x) => x && !x.hidden); if (e) { e.textContent = t; e.hidden = false; } if (i) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', `i-${k}-g`); } });
    const p = $('.galat:not([hidden])', form);
    if (p) { const f = $('[aria-invalid]', form) || p.parentElement.querySelector('input'); if (f) f.focus(); p.scrollIntoView({ block: 'center' }); }
    return !p;
  }

  async function kirim(tombol) {
    if (uji.h && uji.h.hasil === 'tidak' && !await U.tanya({ judul: 'Karya belum bisa tampil', isi: uji.h.alasan + ' Bila tetap dikirim, kurator kemungkinan meminta revisi.', ya: 'Tetap kirim' })) return;
    const kiriman = { idKlien, situs: ($('[name=situs]', form) || {}).value || '', isi: Object.assign({}, d.isi), guru: d.guru, lisensi: d.lisensi };
    KUNCI.forEach((k) => { kiriman[k] = d[k]; });
    delete kiriman.isi.berkas;
    if (d.sampul && (!lama || sampulBaru)) kiriman.sampul = d.sampul;
    if (d.foto && !pakaiAkun && (!lama || fotoBaru)) kiriman.foto = d.foto;
    const kirimBerkas = d.isi.sumber === 'berkas' ? berkas : null;
    let h;
    const jadi = await U.tekan(tombol, kirimBerkas ? 'Mengunggah berkas…' : 'Mengirim…', async () => { h = await S.kirim(kiriman, kirimBerkas, lama ? kodeRevisi : ''); });
    if (!jadi) return;
    S.hapusDraf();
    wadah.innerHTML = `<div class="berhasil">${ikon('cek', 'besar')}<h1>${lama ? 'Revisi terkirim' : 'Karya terkirim'}</h1><p>Terima kasih, ${esc(d.guru.nama.replace(/\.$/, ''))}. Kurator akan memeriksa “${esc(d.judul)}”. ${pakaiAkun ? 'Statusnya bisa dipantau di Akun saya. Kode lacaknya:' : lama ? 'Kode lacaknya tetap sama:' : 'Simpan kode ini untuk melacaknya. Jangan dibagikan, karena kode ini juga dipakai untuk memperbaiki karya:'}</p><p class="kode">${S.rapikanKode(h.kode)}</p><div class="aksi"><button class="tbl" id="salin-kode" type="button">${ikon('salin')}Salin kode</button>${pakaiAkun ? `<a class="tbl utama" href="${ke('halaman/akun.html')}#karya-saya">Lihat di Akun saya</a>` : `<a class="tbl utama" href="${ke('halaman/lacak.html')}#${h.kode}">Lacak karya</a>`}<a class="tbl" href="kirim.html" id="lagi">Kirim karya lain</a></div></div>`;
    $('#salin-kode').onclick = () => U.salin(S.rapikanKode(h.kode), 'Kode disalin');
    $('#lagi').onclick = (e) => { e.preventDefault(); location.hash = ''; location.reload(); };
    scrollTo(0, 0);
  }

  wadah.innerHTML = `<div class="kirim"><div>${lama ? `<div class="catatan"><h2>Catatan kurator</h2><p>${esc(lama.catatan)}</p></div>` : ''}${draf && draf.jenis ? '<p class="info-draf">Melanjutkan draf yang tersimpan di perangkat ini. <button class="tautan" type="button" id="buang">Mulai dari awal</button></p>' : ''}<ol class="langkah">${LANGKAH.map((l) => `<li>${l}</li>`).join('')}</ol><form id="f-kirim" novalidate></form></div><aside class="pratinjau"><h2>Tampilan di portal</h2><div id="prat"></div></aside></div>`;
  const form = $('#f-kirim');
  const prat = () => { $('#prat').innerHTML = d.jenis ? `<div class="kartu">${U.isiKartu(Object.assign({}, d, { id: d.judul || 'a', contoh: false, judul: d.judul || 'Judul karya', mapel: d.mapel || 'Mata pelajaran', guru: { nama: d.guru.nama || 'Nama guru', sekolah: d.guru.sekolah || 'Nama sekolah' } }), `<span class="foto">${d.foto ? `<img src="${d.foto}" alt="">` : esc(U.inisial(d.guru.nama || 'Nama Guru'))}</span>`, '')}</div>` : '<p class="bantu">Pilih jenis karya untuk melihat tampilannya di portal.</p>'; };
  /* pratinjau sampul tepat di bawah pilihan berkas, berbentuk 8:5 seperti di semua kartu karya */
  let ukuranSampul = null;
  function pratSampul() {
    const el = $('#pra-sampul'); if (!el) return;
    el.hidden = !/^data:image\//.test(d.sampul || ''); if (el.hidden) { el.innerHTML = ''; return; }
    const g = Grafis.sampul({ judul: d.judul || 'a', mapel: d.mapel, jenis: d.jenis, sampul: d.sampul }), u = ukuranSampul, r = u ? u[0] / u[1] : 0;
    const [pas, ket] = !u ? [true, ''] : u[0] < 560 ? [false, `Gambar ini kecil (${u[0]} x ${u[1]}), jadi bisa tampak buram. Pakai gambar yang lebarnya paling sedikit 800.`]
      : r < 1.55 ? [false, 'Gambar ini kurang lebar, jadi ada latar tambahan di kiri dan kanan. Supaya penuh, pakai gambar mendatar 1280 x 800.']
        : r > 1.65 ? [r < 1.85, r < 1.85 ? 'Bentuk gambar sudah bagus. Ada latar tipis di atas dan bawah.' : 'Gambar ini terlalu lebar, jadi ada latar tambahan di atas dan bawah. Supaya penuh, pakai gambar mendatar 1280 x 800.'] : [true, 'Bentuk gambar sudah pas.'];
    el.innerHTML = `<strong>Sampulmu akan tampil seperti ini</strong>${g}${ket ? `<p class="pra-ket${pas ? ' pas' : ''}">${ikon(pas ? 'cek' : 'gambar')}<span>${ket}</span></p>` : ''}<p class="bantu">Periksa apakah judul dan wajah terlihat utuh. Kalau belum, pilih gambar lain.</p>`;
  }
  /* saran topik sesuai mapel dan fase; bila gagal dimuat, topik tetap diketik biasa */
  let topik = null;
  const muatTopik = U.skrip('js/data/topik.js').catch(() => {});
  const pasangTopik = () => { const i = $('#i-topik'); topik = i && window.Topik ? Topik.pasang(i, () => [d.mapel, d.kelas]) : null; };

  function gambar(fokus) {
    $$('.langkah li').forEach((l, i) => { l.className = i < langkah ? 'lewat' : i === langkah ? 'kini' : ''; if (i === langkah) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
    form.innerHTML = isiLangkah[langkah]() + `<div class="aksi langkah-aksi">${langkah ? '<button class="tbl" type="button" id="mundur">Kembali</button>' : ''}<button class="tbl utama" type="submit">${langkah === 4 ? (lama ? 'Kirim revisi' : 'Kirim karya') : 'Lanjut'}</button></div>`;
    if (langkah) $('#mundur').onclick = () => { langkah--; gambar(true); };
    const hs = $('#hapus-sampul'); if (hs) hs.onclick = () => { d.sampul = ''; gambar(); };
    const h = $('h2', form); h.tabIndex = -1; if (fokus) { h.focus({ preventScroll: true }); const y = $('.langkah').getBoundingClientRect().top; if (y < 0 || y > innerHeight * 0.7) scrollTo(0, scrollY + y - 20); }
    pasangTopik(); prat(); pratSampul(); jalankanUji(true);
  }
  form.addEventListener('change', (e) => { if (e.target.name !== 'isi.tautan') return;
    /* ditunda sebentar: pesan dan pratinjau menggeser tombol Lanjut, jadi ketukannya bisa meleset */
    setTimeout(() => { const g = $('#i-isi-tautan-g'), salah = bukanYt(); if (g) { g.textContent = salah ? PESAN_YT : ''; g.hidden = !salah; } jalankanUji(); }, 350); });
  form.addEventListener('input', async (e) => {
    const t = e.target, n = t.name;
    if (t.id === 'i-sampul') { const f = t.files[0], g = $('#i-sampul-g'); if (!f) return; try { if (!/^image\/(jpeg|png|webp)$/.test(f.type)) throw 0; d.sampul = await U.kecilkan(f); const b = await createImageBitmap(f); ukuranSampul = [b.width, b.height]; b.close(); sampulBaru = true; g.hidden = true; t.removeAttribute('aria-invalid'); simpanDraf(); prat(); pratSampul(); } catch (x) { g.textContent = 'Gambar tidak bisa dibaca. Pilih berkas JPG, PNG, atau WebP yang lain.'; g.hidden = false; t.value = ''; } return; }
    if (t.id === 'i-foto') { const f = t.files[0], g = $('#i-foto-g'); if (!f) return; try { if (!/^image\/(jpeg|png|webp)$/.test(f.type)) throw 0; d.foto = await U.kecilkan(f, true); fotoBaru = true; simpanDraf(); gambar(); } catch (x) { g.textContent = 'Foto tidak bisa dibaca. Pilih berkas JPG, PNG, atau WebP yang lain.'; g.hidden = false; t.value = ''; } return; }
    if (t.id === 'i-berkas') { const f = t.files[0], g = $('#i-berkas-g'); if (!f) return; const ok = TERIMA[d.jenis].some((x) => f.name.toLowerCase().endsWith(x));
      if (!ok || f.size > MAKS) { g.textContent = ok ? `Berkas ${U.ukuran(f.size)} terlalu besar. Perkecil hingga ${atur.maksMb} MB${d.jenis === 'rpm' ? '' : ' atau kirim sebagai tautan'}.` : `Format tidak sesuai. Pilih berkas ${TERIMA[d.jenis].join(' atau ')}.`; g.hidden = false; t.value = ''; berkas = null; jalankanUji(); return; } berkas = f; g.hidden = true; jalankanUji(); return; }
    if (!n || n === 'nyata' || n === 'situs') return;
    if (n === 'dpl') d.isi.dpl = $$('[name=dpl]:checked', form).map((x) => x.value);
    else if (n.startsWith('isi.')) d.isi[n.slice(4)] = t.value; else if (n.startsWith('guru.')) d.guru[n.slice(5)] = t.value; else d[n] = t.value;
    if (n === 'jenis') { d.isi = {}; berkas = null; }
    if (n === 'jenjang') { const m = d.jenjang ? D.JENJANG[d.jenjang].mapel : []; d.kelas = ''; d.mapel = m.length === 1 ? m[0] : ''; gambar(); $('#i-jenjang').focus(); }
    if ((n === 'kelas' || n === 'mapel') && topik) topik.segarkan();
    if (n === 'guru.kepegawaian') { gambar(); $('#i-guru-kepegawaian').focus(); }
    if (n === 'isi.sumber') { gambar(); $('[name="isi.sumber"]:checked', form).focus(); }
    simpanDraf(); prat();
  });
  form.onsubmit = async (e) => { e.preventDefault(); if (!periksa(langkah, form)) return; if (langkah === 4) await kirim($('[type=submit]', form)); else { langkah++; gambar(true); } };
  const b = $('#buang'); if (b) b.onclick = () => { S.hapusDraf(); location.href = 'kirim.html'; };
  gambar(); muatTopik.then(() => { if (!topik) pasangTopik(); });
}, document.getElementById('wadah'));
