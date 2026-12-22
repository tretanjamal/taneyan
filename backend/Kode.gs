/* =====================================================================
   TANEYAN: backend portal dan dashboard karya guru
   Data disimpan di Spreadsheet ini, berkas disimpan di Google Drive.

   Pemasangan: tempel seluruh berkas ini di Ekstensi > Apps Script,
   jalankan fungsi  pasang  satu kali, lalu Terapkan > Aplikasi web
   (Jalankan sebagai: Saya, Akses: Siapa saja).
   Petunjuk lengkap: dokumen/pemasangan.md
   ===================================================================== */

var ZONA = 'Asia/Jakarta';
var LAMA_SESI = 21600; // 6 jam, batas CacheService
var UMUR_SESI = 365 * 86400000; // login tersimpan sampai Keluar diklik; gugur bila setahun tidak dipakai
var PUTARAN_SANDI = 400;
var SANDI_MIN = 8;
var LAMA_SESI_KONTRIBUTOR = 365 * 86400000; // diperbarui otomatis selama akun dipakai
var MAKS_MB_MUTLAK = 20;
var MAKS_SAMPUL = 45000; // batas satu sel Spreadsheet 50.000 huruf

/* MASTER:awal (disalin otomatis dari js/data/master.js oleh alat/bangun.mjs) */
var MASTER = {"status":["baru","revisi","terbit","ditolak"],"jenis":["gim","video","rpm"],"jenjang":{"PAUD":{"kelas":["Fase Fondasi"],"mapel":["Pengembangan PAUD"]},"SD":{"kelas":["Fase A","Fase B","Fase C"],"mapel":["Matematika","Bahasa Indonesia","IPAS","Pendidikan Pancasila","Pendidikan Agama","Bahasa Inggris","Bahasa Madura","Seni Budaya","PJOK","Koding dan KA","Bimbingan dan Konseling"]},"SMP":{"kelas":["Fase D"],"mapel":["Matematika","Bahasa Indonesia","IPA","IPS","Pendidikan Pancasila","Pendidikan Agama","Bahasa Inggris","Bahasa Madura","Seni Budaya","PJOK","Informatika","Koding dan KA","Bimbingan dan Konseling"]},"SMA":{"kelas":["Fase E","Fase F"],"mapel":["Matematika","Bahasa Indonesia","Fisika","Kimia","Biologi","Sejarah","Geografi","Ekonomi","Sosiologi","Pendidikan Pancasila","Pendidikan Agama","Bahasa Inggris","Bahasa Madura","Seni Budaya","PJOK","Informatika","Koding dan KA","Bimbingan dan Konseling","Mapel Kejuruan"]},"PKBM":{"kelas":["Fase A","Fase B","Fase C","Fase D","Fase E","Fase F"],"mapel":["Matematika","Bahasa Indonesia","IPAS","IPA","IPS","Fisika","Kimia","Biologi","Sejarah","Geografi","Ekonomi","Sosiologi","Pendidikan Pancasila","Pendidikan Agama","Bahasa Inggris","Bahasa Madura","Seni Budaya","PJOK","Informatika","Koding dan KA","Bimbingan dan Konseling","Pemberdayaan dan Keterampilan"]}},"kecamatan":["Sampang","Torjun","Pangarengan","Camplong","Omben","Kedungdung","Jrengik","Sreseh","Tambelangan","Banyuates","Robatal","Karang Penang","Ketapang","Sokobanah"],"dpl":["Keimanan dan ketakwaan","Kewargaan","Penalaran kritis","Kreativitas","Kolaborasi","Kemandirian","Kesehatan","Komunikasi"],"alat":["Gemini","ChatGPT","Claude","Canva","Scratch","Unity","Articulate Storyline","Lumi","Smart Apps Creator","Wordwall","Buatan sendiri (HTML5)","Lainnya"],"lisensi":["by-nc-sa","by-nc-nd","by"],"maksJudul":50};
/* MASTER:akhir */

var RENCANA = [['kesiapan', true], ['pedagogis', true], ['kemitraan', false], ['lingkungan', true], ['digital', false], ['memahami', true], ['mengaplikasi', true], ['merefleksi', true], ['asesmen', true]];
var BERKAS = {
  gim: { html: 'text/html', htm: 'text/html' },
  video: { mp4: 'video/mp4', webm: 'video/webm' },
  rpm: { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }
};

var TAB = {
  Pengaturan: ['kunci', 'nilai', 'keterangan'],
  Karya: ['id', 'status', 'jenis', 'judul', 'jenjang', 'kelas', 'mapel', 'topik', 'deskripsi', 'tujuan', 'guru', 'sekolah', 'kecamatan', 'kontak', 'nip', 'lisensi', 'sumber', 'tautan', 'alat', 'durasi', 'petunjuk', 'berkas_nama', 'berkas_ukuran', 'dikirim', 'terbit', 'nilai_kurikulum', 'nilai_isi', 'nilai_sajian', 'nilai_mendalam', 'catatan', 'kurator', 'dipakai', 'pilihan', 'contoh', 'sampul', 'kode', 'berkas_id', 'rencana', 'isi_contoh', 'riwayat', 'id_klien', 'email', 'kepegawaian', 'foto', 'kontributor', 'dilihat', 'tantangan'],
  Kontributor: ['id', 'pengguna', 'nama', 'sekolah', 'kecamatan', 'kontak', 'email', 'kepegawaian', 'nip', 'foto', 'google', 'aktif', 'terdaftar', 'pesan_wa', 'sandi_baru', 'wajib_ganti', 'garam', 'sandi', 'terakhir_masuk', 'diingatkan'],
  Sampul: ['id', 'gambar'],
  Akun: ['pengguna', 'nama', 'peran', 'jenjang', 'aktif', 'sandi_baru', 'wajib_ganti', 'garam', 'sandi', 'email'],
  Log: ['waktu', 'pelaku', 'aksi', 'rincian'],
  Usulan: ['id', 'jenis', 'sasaran', 'kontributor', 'data', 'lama', 'status', 'diajukan', 'diputuskan', 'oleh', 'catatan'],
  Cerita: ['id', 'karya', 'nama', 'sekolah', 'isi', 'status', 'dikirim', 'diputuskan', 'oleh', 'kontributor'],
  Galeri: ['id', 'karya', 'nama', 'sekolah', 'keterangan', 'status', 'dikirim', 'diputuskan', 'oleh', 'kontributor', 'gambar'],
  Tantangan: ['id', 'judul', 'deskripsi', 'mulai', 'selesai', 'jenis', 'jenjang', 'terpilih', 'dibuat', 'oleh', 'dihapus'],
  Testimoni: ['id', 'nama', 'peran', 'isi', 'foto', 'tampil', 'urut', 'dibuat', 'oleh']
};

var PENGATURAN_AWAL = [
  ['pengumpulan', 'buka', 'buka atau tutup'],
  ['target_kecamatan', '4', 'Target karya terbit untuk tiap kecamatan'],
  ['pengumuman', '', 'Pengumuman singkat di bagian atas portal. Boleh kosong'],
  ['maks_mb', '15', 'Ukuran berkas terbesar dalam MB, paling banyak ' + MAKS_MB_MUTLAK],
  ['surel_notif', '', 'Email penerima pemberitahuan karya dan foto yang menunggu diperiksa. Pisahkan dengan koma. Kosong berarti ke email akun admin'],
  ['google_client_id', '', 'Client ID untuk tombol Masuk dengan Google. Kosongkan bila tidak dipakai'],
  ['banner_judul', '', 'Banner beranda: judul. Banner tampil bila judul dan tautan terisi'],
  ['banner_teks', '', 'Banner beranda: keterangan singkat'],
  ['banner_tautan', '', 'Banner beranda: alamat tujuan saat diklik (https://...)'],
  ['banner_tombol', '', 'Banner beranda: tulisan tombol'],
  ['banner_sampai', '', 'Banner beranda: tampil sampai tanggal ini (yyyy-mm-dd). Kosong berarti terus tampil'],
  ['banner_warna', 'hijau', 'Banner beranda: hijau, biru, kuning, atau merah'],
  ['banner_gambar', '', 'Banner beranda: versi gambar (diatur dari dashboard)']
];
var WARNA_BANNER = ['hijau', 'biru', 'kuning', 'merah'];

/* Kolom yang ditambahkan setelah pemasangan pertama. Dibuat otomatis tanpa menjalankan pasang. */
var KOLOM_BARU = { Karya: ['email', 'kepegawaian', 'foto', 'kontributor', 'dilihat', 'tantangan'], Akun: ['email'], Kontributor: ['terakhir_masuk', 'diingatkan'] };

/* ---------- Pintu masuk ---------- */

function doGet() { return jawab_(jalankan_({ aksi: 'daftar' })); }

function doPost(e) {
  var minta;
  try { minta = JSON.parse(e.postData.contents); } catch (x) { minta = null; }
  return jawab_(jalankan_(minta));
}

function jawab_(isi) {
  return ContentService.createTextOutput(JSON.stringify(isi)).setMimeType(ContentService.MimeType.JSON);
}

/* Aksi tanpa login. */
var PUBLIK_ = { daftar: daftar_, karya: karya_, karyaBanyak: karyaBanyak_, berkas: berkas_, sampul: sampul_, kirim: kirim_, lacak: lacak_, revisi: revisi_, pakai: pakai_, lihat: lihat_, kunjung: kunjung_, masuk: masuk_, masukGoogleDasbor: masukGoogleDasbor_,
  daftarKontributor: daftarKontributor_, masukKontributor: masukKontributor_, masukGoogle: masukGoogle_, hubungkanGoogle: hubungkanGoogle_, putuskanGoogle: putuskanGoogle_, saya: saya_, ubahProfil: ubahProfil_, gantiSandiKontributor: gantiSandiKontributor_,
  ajukanUbahKarya: ajukanUbahKarya_, batalUsulan: batalUsulan_, kirimCerita: kirimCerita_, kirimGaleri: kirimGaleri_, cekTautan: cekTautan_ };
/* Aksi dashboard dan peran yang boleh memakainya. Yang tidak tertulis di sini selalu ditolak. */
var SEMUA_ = ['admin', 'kurator', 'pimpinan'], ADMIN_ = ['admin'];
var DASBOR_ = {
  data: [data_, SEMUA_], tinjau: [tinjau_, SEMUA_], berkasTinjau: [berkasTinjau_, SEMUA_], sampulTinjau: [sampulTinjau_, SEMUA_],
  gantiSandi: [gantiSandi_, SEMUA_], keluar: [keluar_, SEMUA_],
  nilai: [nilai_, ['admin', 'kurator']], kabari: [kabari_, ['admin', 'kurator']],
  pilihan: [pilihan_, ADMIN_], gantiSampul: [gantiSampul_, ADMIN_], tarik: [tarik_, ADMIN_], hapus: [hapus_, ADMIN_],
  akun: [akun_, ADMIN_], tambahAkun: [tambahAkun_, ADMIN_], ubahAkun: [ubahAkun_, ADMIN_], sandiAkun: [sandiAkun_, ADMIN_],
  simpanPengaturan: [simpanPengaturan_, ADMIN_], simpanBanner: [simpanBanner_, ADMIN_], log: [log_, ADMIN_], imporContoh: [imporContoh_, ADMIN_], hapusContoh: [hapusContoh_, ADMIN_],
  kontributor: [kontributor_, ADMIN_], sandiKontributor: [sandiKontributor_, ADMIN_], ubahKontributor: [ubahKontributor_, ADMIN_], tandaiWa: [tandaiWa_, ADMIN_], surelSandi: [surelSandi_, ADMIN_], ingatkanAkun: [ingatkanAkun_, ADMIN_], gabungKontributor: [gabungKontributor_, ADMIN_], tandaiBukanGanda: [tandaiBukanGanda_, ADMIN_], pindahkanLama: [pindahkanLama_, ADMIN_],
  usulan: [usulan_, ADMIN_], putuskanUsulan: [putuskanUsulan_, ADMIN_],
  cerita: [cerita_, ADMIN_], putuskanCerita: [putuskanCerita_, ADMIN_], galeri: [galeri_, ADMIN_], putuskanGaleri: [putuskanGaleri_, ADMIN_], gantiSekolah: [gantiSekolah_, ADMIN_],
  simpanTantangan: [simpanTantangan_, ADMIN_], hapusTantangan: [hapusTantangan_, ADMIN_], pilihTantangan: [pilihTantangan_, ADMIN_],
  lokasi: [lokasi_, ADMIN_], testimoni: [testimoni_, ADMIN_], simpanTestimoni: [simpanTestimoni_, ADMIN_], geserTestimoni: [geserTestimoni_, ADMIN_], hapusTestimoni: [hapusTestimoni_, ADMIN_]
};

function jalankan_(minta) {
  try {
    if (!minta || typeof minta !== 'object' || typeof minta.aksi !== 'string') tolak_('permintaan', 'Permintaan tidak dikenali.');
    var punya = Object.prototype.hasOwnProperty;
    if (punya.call(PUBLIK_, minta.aksi)) return { ok: true, data: PUBLIK_[minta.aksi](minta) };
    if (punya.call(DASBOR_, minta.aksi)) {
      var siapa = periksaSesi_(minta.token), d = DASBOR_[minta.aksi];
      if (d[1].indexOf(siapa.peran) < 0) tolak_('akses', 'Peran Anda tidak boleh melakukan ini.');
      if (siapa.wajibGanti && minta.aksi !== 'gantiSandi' && minta.aksi !== 'keluar') tolak_('wajib_ganti', 'Ganti kata sandi sementara terlebih dahulu.');
      return { ok: true, data: d[0](minta, siapa) };
    }
    tolak_('permintaan', 'Permintaan tidak dikenali.');
  } catch (x) {
    if (x && x.tolak) return { ok: false, galat: x.galat, pesan: x.message };
    var nomor = Utilities.getUuid().slice(0, 8);
    try { catat_('sistem', 'galat ' + nomor, (minta && minta.aksi) + ': ' + (x && x.stack || x)); } catch (y) {}
    return { ok: false, galat: 'server', pesan: 'Server sedang bermasalah (kode ' + nomor + '). Coba lagi sebentar.' };
  }
}

function tolak_(galat, pesan) {
  var x = new Error(pesan);
  x.tolak = true;
  x.galat = galat;
  throw x;
}

/* ---------- Spreadsheet ---------- */

var BUKU_ = null; // Dibuka sekali per eksekusi.

function buku_() {
  if (BUKU_) return BUKU_;
  var id = PropertiesService.getScriptProperties().getProperty('BUKU');
  return (BUKU_ = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet());
}

var TAB_SUSULAN_ = ['Kontributor', 'Usulan', 'Cerita', 'Tantangan', 'Galeri', 'Testimoni'];
function lembar_(nama) {
  var l = buku_().getSheetByName(nama);
  // Tab yang ditambahkan setelah pemasangan pertama dibuat sendiri.
  if (!l && TAB_SUSULAN_.indexOf(nama) >= 0 && buku_().getSheetByName('Karya')) {
    try { l = buku_().insertSheet(nama); } catch (x) { l = buku_().getSheetByName(nama); }
    if (l && l.getLastRow() === 0) {
      if (l.getMaxColumns() < TAB[nama].length) l.insertColumnsAfter(l.getMaxColumns(), TAB[nama].length - l.getMaxColumns());
      l.getRange(1, 1, l.getMaxRows(), TAB[nama].length).setNumberFormat('@');
      l.getRange(1, 1, 1, TAB[nama].length).setValues([TAB[nama]]).setFontWeight('bold').setBackground('#EBBB62');
      l.setFrozenRows(1);
    }
  }
  if (!l) tolak_('belum_siap', 'Backend belum dipasang. Jalankan fungsi pasang di Apps Script.');
  return l;
}

/* Semua baris sebagai objek. Kolom dibaca dari judulnya sehingga urutannya boleh diubah. */
function baca_(nama) {
  var isi = lembar_(nama).getDataRange().getValues();
  if (!isi.length) return [];
  var kepala = isi[0].map(function (k) { return String(k).trim(); }), hasil = [];
  for (var i = 1; i < isi.length; i++) {
    var b = { _baris: i + 1 }, ada = false;
    for (var j = 0; j < kepala.length; j++) {
      b[kepala[j]] = isi[i][j];
      if (isi[i][j] !== '') ada = true;
    }
    if (ada) hasil.push(b);
  }
  return hasil;
}

function kepala_(l) {
  return l.getRange(1, 1, 1, Math.max(1, l.getLastColumn())).getValues()[0].map(function (x) { return String(x).trim(); });
}

function kepalaLengkap_(l, nama) {
  var k = kepala_(l);
  // Kolom yang ditambahkan setelah pemasangan pertama dibuat otomatis.
  var baru = (KOLOM_BARU[nama] || []).filter(function (w) { return k.indexOf(w) < 0; });
  if (baru.length) {
    var lebih = k.length + baru.length - l.getMaxColumns();
    if (lebih > 0) l.insertColumnsAfter(l.getMaxColumns(), lebih);
    l.getRange(1, k.length + 1, 1, baru.length).setValues([baru]).setFontWeight('bold').setBackground('#EBBB62');
    k = k.concat(baru);
  }
  TAB[nama].forEach(function (w) { if (k.indexOf(w) < 0) throw new Error('Kolom "' + w + '" hilang dari tab ' + nama + '. Jalankan pasang.'); });
  return k;
}

/* Sel diformat teks dulu, sehingga nomor tidak berubah dan rumus tidak dijalankan. */
function tambah_(nama, daftar) {
  if (!daftar.length) return;
  var l = lembar_(nama), kepala = kepalaLengkap_(l, nama);
  var mulai = l.getLastRow() + 1, butuh = mulai + daftar.length - 1 - l.getMaxRows();
  if (butuh > 0) l.insertRowsAfter(l.getMaxRows(), butuh + 100);
  var nilai = daftar.map(function (d) { return kepala.map(function (k) { return d[k] === undefined || d[k] === null ? '' : String(d[k]); }); });
  l.getRange(mulai, 1, nilai.length, kepala.length).setNumberFormat('@').setValues(nilai);
  SpreadsheetApp.flush();
}

function ubah_(nama, baris, perubahan) {
  var l = lembar_(nama), kepala = kepalaLengkap_(l, nama);
  var r = l.getRange(baris, 1, 1, kepala.length), nilai = r.getValues()[0];
  kepala.forEach(function (k, j) { if (perubahan[k] !== undefined) nilai[j] = String(perubahan[k]); });
  r.setNumberFormat('@').setValues([nilai.map(function (v) { return v instanceof Date ? teksWaktu_(v) : v; })]);
  SpreadsheetApp.flush();
}

function kunci_(kerja) {
  var k = LockService.getScriptLock();
  if (!k.tryLock(25000)) tolak_('sibuk', 'Banyak permintaan masuk bersamaan. Coba lagi beberapa detik.');
  try {
    // Buang hasil baca lama supaya baris yang baru ditulis eksekusi lain terlihat.
    SpreadsheetApp.flush();
    BUKU_ = null;
    return kerja();
  } finally {
    SpreadsheetApp.flush();
    k.releaseLock();
  }
}

/* ---------- Alat bantu ---------- */

/* Teks bebas: karakter kendali dan awalan yang bisa dibaca Spreadsheet sebagai rumus dibuang. */
function bersih_(v, maks) {
  return String(v === undefined || v === null ? '' : v).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
    .replace(/^[\s=+\-@'"]+/, '').replace(/[ ]{2,}/g, ' ').trim().slice(0, maks || 200);
}

function wajib_(v, maks, label) {
  var t = bersih_(v, maks);
  if (!t) tolak_('isian', label + ' belum diisi.');
  return t;
}

/* Judul karya yang kepanjangan ditolak, bukan dipotong. Judul lama yang tidak diubah tetap boleh. */
function judulKarya_(v, lama) {
  var t = wajib_(v, 300, 'Judul');
  if (t.length > MASTER.maksJudul && t !== lama) tolak_('isian', 'Judul paling banyak ' + MASTER.maksJudul + ' huruf. Judul ini ' + t.length + ' huruf, jadi pendekkan dulu.');
  return t;
}

function teks_(v) { return v === undefined || v === null ? '' : String(v).trim(); }

/* Ejaan baku nama sekolah negeri: "UPTD TKN ...", "UPTD SDN PAMOLAAN 2", "UPTD SMPN ...". Menerima "uptd sdn. Pamolaan2", "SDN Pamolaan 2",
   "UPTDN Pamolaan 2", dan sejenisnya. UPTD hanya untuk sekolah negeri: nama yang tidak jelas negeri (madrasah, KB, sekolah swasta) dibiarkan tanpa UPTD.
   SMA, SMK, MA, dan SLB bukan di bawah kabupaten, jadi negerinya pun tanpa UPTD: "SMAN 1 SAMPANG". PKBM juga tanpa UPTD. */
function bakuSekolah_(v) {
  var asli = teks_(v).replace(/\s+/g, ' '), u = asli.toUpperCase(), uptd = false, jenjang = '';
  var m = /^UPTD?N?(?![A-Z])\.?\s*/.exec(u);
  if (m) { uptd = true; u = u.slice(m[0].length); }
  m = /^(SMA|SMK|MA|SLB)\s*\.?\s*(N|NEGERI)(?![A-Z])\.?\s*/.exec(u);
  if (m && u.length > m[0].length) return m[1] + 'N ' + u.slice(m[0].length).replace(/([A-Z])(\d)/g, '$1 $2').trim();
  if (uptd && /^(SMA|SMK|MA|SLB|PKBM)S?(?![A-Z])/.test(u)) return asli.slice(asli.length - u.length);
  m = /^(TK|SD|SMP)\s*\.?\s*(N|NEGERI)(?![A-Z])\.?\s*/.exec(u) || (uptd && /^(TK|SD|SMP)(?![A-Z])\.?\s*/.exec(u));
  if (m) { jenjang = m[1]; u = u.slice(m[0].length); }
  if (!jenjang && !uptd) return asli;
  u = u.replace(/\.(?=[A-Z])/g, '. ').replace(/([A-Z])(\d)/g, '$1 $2').replace(/^[\s.,\-]+/, '').replace(/\s+/g, ' ').trim();
  if (!u) return asli;
  return 'UPTD ' + (jenjang || 'SD') + 'N ' + u;
}
function ya_(v) { return /^(ya|true|1|buka|aktif)$/i.test(String(v).trim()); }
function salah_(daftar, v, label) { if (daftar.indexOf(v) < 0) tolak_('isian', label + ' tidak sesuai pilihan.'); return v; }
function json_(t, bila) { try { var v = JSON.parse(t); return v === null ? bila : v; } catch (x) { return bila; } }
function teksWaktu_(w) { return Utilities.formatDate(w || new Date(), ZONA, 'yyyy-MM-dd HH:mm:ss'); }

/* Menerima Date dari sel atau teks 'YYYY-MM-DD HH:mm:ss' WIB. Hasil milidetik, 0 bila kosong. */
function milidetik_(v) {
  if (v instanceof Date) return v.getTime();
  var m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(String(v));
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0) - 7, +(m[5] || 0), +(m[6] || 0)) : 0;
}

/* 31 huruf dan angka tanpa yang mirip (0 O, 1 I L). */
function acak_(panjang) {
  var huruf = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', hasil = '';
  while (hasil.length < panjang) {
    var heks = Utilities.getUuid().replace(/-/g, '');
    heks = heks.slice(0, 12) + heks.slice(18); // buang bagian UUID v4 yang tidak acak
    for (var i = 0; i + 1 < heks.length && hasil.length < panjang; i += 2) {
      var n = parseInt(heks.substr(i, 2), 16);
      if (n < 248) hasil += huruf.charAt(n % 31);
    }
  }
  return hasil;
}

function sidik_(teks) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, teks, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}

function sidikSandi_(sandi, garam) {
  var s = garam + ':' + sandi;
  for (var i = 0; i < PUTARAN_SANDI; i++) s = sidik_(garam + s);
  return s;
}

/* Baris log. Pakai barisLog_ di dalam kunci_, catat_ di luarnya. */
function barisLog_(pelaku, aksi, rincian) {
  tambah_('Log', [{ waktu: teksWaktu_(), pelaku: bersih_(pelaku, 60), aksi: bersih_(aksi, 60), rincian: bersih_(rincian, 900) }]);
}

function catat_(pelaku, aksi, rincian) { kunci_(function () { barisLog_(pelaku, aksi, rincian); }); }

/* Pembatas jumlah permintaan publik dalam satu jendela waktu. */
function batas_(nama, maks, detik) {
  var c = CacheService.getScriptCache(), k = 'batas_' + nama + '_' + Math.floor(Date.now() / 1000 / detik), n = Number(c.get(k) || 0);
  if (n >= maks) tolak_('sibuk', 'Permintaan sedang ramai. Coba lagi beberapa menit lagi.');
  c.put(k, String(n + 1), detik);
}

function pengaturan_() {
  var p = {};
  PENGATURAN_AWAL.forEach(function (x) { p[x[0]] = x[1]; });
  baca_('Pengaturan').forEach(function (b) { var k = teks_(b.kunci); if (p.hasOwnProperty(k)) p[k] = teks_(b.nilai); });
  var t = parseInt(p.target_kecamatan, 10), m = parseInt(p.maks_mb, 10);
  var b = { judul: p.banner_judul.slice(0, 80), teks: p.banner_teks.slice(0, 160), tautan: /^https?:\/\//i.test(p.banner_tautan) ? p.banner_tautan.slice(0, 600) : '',
    tombol: p.banner_tombol.slice(0, 30), sampai: /^\d{4}-\d{2}-\d{2}$/.test(p.banner_sampai) ? p.banner_sampai : '', warna: WARNA_BANNER.indexOf(p.banner_warna) >= 0 ? p.banner_warna : 'hijau',
    gambar: /^s\d+$/.test(p.banner_gambar) ? p.banner_gambar : '' };
  b.tampil = !!(b.judul && b.tautan && (!b.sampai || b.sampai >= hariIni_()));
  return { terima: p.pengumpulan.toLowerCase() !== 'tutup', target: t > 0 ? Math.min(t, 500) : 4, pengumuman: p.pengumuman.slice(0, 200), maksMb: m > 0 ? Math.min(m, MAKS_MB_MUTLAK) : 15,
    googleClientId: typeof periksaGoogle_ === 'function' && /^[\w.-]+\.apps\.googleusercontent\.com$/.test(p.google_client_id) ? p.google_client_id : '', banner: b };
}

/* ---------- Karya ---------- */

function dariBaris_(b) {
  var nilai = null, r = {};
  ['kurikulum', 'isi', 'sajian', 'mendalam'].forEach(function (n) { r[n] = parseInt(b['nilai_' + n], 10) || 0; });
  if (r.kurikulum && r.isi && r.sajian && r.mendalam) nilai = r;
  var status = teks_(b.status);
  return {
    _baris: b._baris, _kode: teks_(b.kode), _kontak: teks_(b.kontak), _nip: teks_(b.nip), _email: teks_(b.email), _pegawai: teks_(b.kepegawaian), _berkas: teks_(b.berkas_id), _klien: teks_(b.id_klien), _kurator: teks_(b.kurator), _kontributor: teks_(b.kontributor),
    id: teks_(b.id), status: MASTER.status.indexOf(status) < 0 ? 'baru' : status, jenis: teks_(b.jenis), judul: teks_(b.judul), jenjang: teks_(b.jenjang), kelas: teks_(b.kelas), mapel: teks_(b.mapel),
    topik: teks_(b.topik), deskripsi: teks_(b.deskripsi), tujuan: teks_(b.tujuan), lisensi: teks_(b.lisensi),
    guru: { nama: teks_(b.guru), sekolah: teks_(b.sekolah), kecamatan: teks_(b.kecamatan) },
    tgl: milidetik_(b.dikirim), tglTerbit: milidetik_(b.terbit) || null, nilai: nilai, catatan: teks_(b.catatan),
    dipakai: parseInt(b.dipakai, 10) || 0, dilihat: (parseInt(b.dilihat, 10) || 0) + (parseInt(b.dipakai, 10) || 0), _dilihat: parseInt(b.dilihat, 10) || 0, pilihan: ya_(b.pilihan), contoh: ya_(b.contoh), tantangan: teks_(b.tantangan), sampul: teks_(b.sampul), foto: teks_(b.foto), riwayat: json_(b.riwayat, []),
    isi: function () {
      var i = { sumber: teks_(b.sumber) };
      if (i.sumber === 'bawaan') { var c = json_(b.isi_contoh, {}); Object.keys(c).forEach(function (k) { i[k] = c[k]; }); i.sumber = 'bawaan'; return i; }
      if (i.sumber === 'formulir') { var f = json_(b.rencana, {}); Object.keys(f).forEach(function (k) { i[k] = f[k]; }); }
      if (i.sumber === 'tautan') i.tautan = teks_(b.tautan);
      if (i.sumber === 'berkas') i.berkas = { nama: teks_(b.berkas_nama), ukuran: parseInt(b.berkas_ukuran, 10) || 0 };
      ['alat', 'durasi', 'petunjuk'].forEach(function (k) { if (teks_(b[k])) i[k] = teks_(b[k]); });
      return i;
    }
  };
}

function semua_() { return baca_('Karya').filter(function (b) { return teks_(b.id); }).map(dariBaris_); }

function cari_(id) {
  id = teks_(id);
  var k = /^[0-9A-Z]{4,12}$/.test(id) ? semua_().filter(function (x) { return x.id === id; })[0] : null;
  if (!k) tolak_('tidak_ada', 'Karya tidak ditemukan.');
  return k;
}

function cariKode_(kode) {
  kode = String(kode || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  var k = kode.length === 8 ? semua_().filter(function (x) { return x._kode === kode; })[0] : null;
  if (!k) tolak_('tidak_ada', 'Kode lacak tidak ditemukan.');
  return k;
}

function terbit_(id) {
  var k = cari_(id);
  if (k.status !== 'terbit') tolak_('tidak_ada', 'Karya tidak ditemukan.');
  return k;
}

/* Hanya kolom yang aman dilihat siapa saja. Kontak, NIP, kode lacak, dan catatan tidak pernah ikut. */
/* Kunci halaman kreator: akun kontributor, atau nama dan sekolah untuk karya lama. */
function kreator_(k) { return k._kontributor || 'n' + sidik_(k.guru.nama.toLowerCase() + '|' + k.guru.sekolah.toLowerCase()).slice(0, 12); }
function fotoId_(k) { return k._kontributor ? '@' + k._kontributor : k.id + '#foto'; }

function ringkas_(k) {
  return { id: k.id, status: k.status, jenis: k.jenis, judul: k.judul, jenjang: k.jenjang, kelas: k.kelas, mapel: k.mapel, topik: k.topik, deskripsi: k.deskripsi, tujuan: k.tujuan, guru: k.guru, tglTerbit: k.tglTerbit, dipakai: k.dipakai, dilihat: k.dilihat, pilihan: k.pilihan, contoh: k.contoh, sampul: k.sampul, foto: k.foto, fotoId: k.foto ? fotoId_(k) : '', kreator: kreator_(k), tantangan: k.tantangan };
}

function boleh_(siapa, k) { return siapa.peran === 'admin' || (siapa.peran === 'kurator' && siapa.jenjang.indexOf(k.jenjang) >= 0); }

/* Kontak, NIP, dan kode lacak hanya untuk admin dan kurator jenjang terkait. */
function ringkasDasbor_(k, siapa) {
  var h = ringkas_(k), b = boleh_(siapa, k);
  h.tgl = k.tgl; h.nilai = k.nilai; h.ulang = k.riwayat.filter(function (r) { return r.aksi === 'Revisi dikirim'; }).length; h.boleh = b; h.kontributor = k._kontributor;
  if (b) h.kode = k._kode;
  return h;
}

/* ---------- Cache daftar publik (satu nilai cache paling besar 100 KB) ---------- */

function simpanBesar_(nama, teks, detik) {
  var c = CacheService.getScriptCache(), potong = 30000, n = Math.ceil(teks.length / potong), cap = Utilities.getUuid().slice(0, 8);
  if (n > 60) return;
  for (var i = 0; i < n; i++) c.put(nama + '_' + cap + '_' + i, teks.substr(i * potong, potong), detik);
  c.put(nama, cap + ':' + n, detik);
}

function ambilBesar_(nama) {
  var c = CacheService.getScriptCache(), p = String(c.get(nama) || '').split(':'), t = '';
  if (p.length !== 2) return null;
  for (var i = 0; i < +p[1]; i++) { var b = c.get(nama + '_' + p[0] + '_' + i); if (b === null) return null; t += b; }
  return t;
}

function segarkan_() { CacheService.getScriptCache().remove('daftar'); }

function daftar_() {
  var t = ambilBesar_('daftar');
  // angka pengunjung selalu dibaca segar, tidak ikut cache daftar
  if (t) { var lama = json_(t, null); if (lama) { lama.statistik = statistik_(); return lama; } }
  var d = { pengaturan: pengaturan_(), karya: semua_().filter(function (k) { return k.status === 'terbit'; }).map(ringkas_), tantangan: semuaTantangan_().map(publikTantangan_), galeri: publikGaleri_(), testimoni: publikTestimoni_(), statistik: statistik_() };
  simpanBesar_('daftar', JSON.stringify(d), 300);
  return d;
}

function karya_(m) {
  var k = terbit_(m.id), h = ringkas_(k);
  h.isi = k.isi(); h.lisensi = k.lisensi; h.cerita = ceritaTampil_(k.id);
  return h;
}
/* Isi banyak karya terbit sekaligus, dipakai alat/halaman-bagikan.mjs untuk membuat salinan statis. Data yang sama dengan aksi karya. */
function karyaBanyak_(m) {
  var minta = (Array.isArray(m.ids) ? m.ids : []).map(teks_).slice(0, 40), cerita = {}, h = {};
  semuaCerita_().forEach(function (c) { if (c.status === 'tampil') cerita[c.karya] = true; });
  semua_().forEach(function (k) { if (k.status === 'terbit' && minta.indexOf(k.id) >= 0) h[k.id] = { isi: k.isi(), lisensi: k.lisensi, cerita: cerita[k.id] ? ceritaTampil_(k.id) : [] }; });
  return h;
}

/* ---------- Isian karya ---------- */

function periksaKarya_(m, lama, p) {
  var M = MASTER, b = {}, g = m.guru && typeof m.guru === 'object' ? m.guru : {}, isi = m.isi && typeof m.isi === 'object' ? m.isi : {};
  b.jenis = lama ? lama.jenis : salah_(M.jenis, m.jenis, 'Jenis karya');
  b.judul = judulKarya_(m.judul, lama ? lama.judul : '');
  b.jenjang = salah_(Object.keys(M.jenjang), m.jenjang, 'Jenjang');
  b.kelas = salah_(M.jenjang[b.jenjang].kelas, m.kelas, 'Fase');
  b.mapel = salah_(M.jenjang[b.jenjang].mapel, m.mapel, 'Mata pelajaran');
  b.topik = wajib_(m.topik, 80, 'Topik');
  b.deskripsi = wajib_(m.deskripsi, 400, 'Deskripsi');
  b.tujuan = wajib_(m.tujuan, 400, 'Tujuan pembelajaran');
  b.lisensi = salah_(M.lisensi, m.lisensi, 'Izin pemakaian');
  if (p) { salinProfil_(b, p); b.kontributor = p.id; } else {
    b.guru = wajib_(g.nama, 80, 'Nama lengkap');
    b.sekolah = bakuSekolah_(wajib_(g.sekolah, 80, 'Nama sekolah'));
    b.kecamatan = salah_(M.kecamatan, g.kecamatan, 'Kecamatan');
    b.kontak = kontak_(g.kontak) || (lama ? lama._kontak : '');
    if (!b.kontak) tolak_('isian', 'Nomor WhatsApp belum diisi.');
    b.email = email_(g.email) || (lama ? lama._email : '');
    if (!b.email) tolak_('isian', 'Email belajar.id belum diisi.');
    nip_(b, g, lama);
  }

  b.sumber = isi.sumber;
  var sah = b.jenis === 'rpm' ? ['formulir', 'berkas'] : ['tautan', 'berkas'];
  var isiLama = lama ? lama.isi() : {};
  /* video baru hanya dari YouTube; revisi karya lama boleh tetap memakai isi yang sama */
  if (b.jenis === 'video') { sah = ['tautan']; if (isiLama.sumber === 'berkas') sah.push('berkas'); if (b.sumber === 'berkas' && sah.length < 2) tolak_('isian', 'Video hanya bisa dikirim lewat tautan YouTube. Unggah videonya ke YouTube lebih dulu.'); }
  if (isiLama.sumber === 'bawaan') sah.push('bawaan');
  salah_(sah, b.sumber, 'Cara mengirim isi');
  b.tautan = b.alat = b.durasi = b.petunjuk = b.rencana = '';
  if (b.sumber === 'tautan') b.tautan = tautan_(isi.tautan);
  if (b.jenis === 'video' && b.sumber === 'tautan' && b.tautan !== isiLama.tautan && !/^https?:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|(?:www\.)?youtu\.be\/)[\w-]{11}(?![\w-])/i.test(b.tautan)) tolak_('isian', 'Video hanya bisa dikirim lewat tautan YouTube. Salin tautannya dari tombol Bagikan di YouTube.');
  if (b.jenis === 'gim' && b.sumber !== 'bawaan') { b.alat = salah_(M.alat, isi.alat, 'Alat pembuat'); b.petunjuk = bersih_(isi.petunjuk, 600); }
  if (b.jenis === 'video') b.durasi = bersih_(isi.durasi, 40);
  if (b.sumber === 'formulir') {
    var r = {}, dpl = Array.isArray(isi.dpl) ? isi.dpl.filter(function (x, i, a) { return M.dpl.indexOf(x) >= 0 && a.indexOf(x) === i; }) : [];
    if (dpl.length < 1 || dpl.length > 3) tolak_('isian', 'Pilih satu sampai tiga dimensi profil lulusan.');
    r.dpl = dpl;
    RENCANA.forEach(function (f) { r[f[0]] = f[1] ? wajib_(isi[f[0]], 4000, 'Bagian ' + f[0]) : bersih_(isi[f[0]], 4000); });
    b.rencana = JSON.stringify(r);
    if (b.rencana.length > 45000) tolak_('isian', 'Isi perencanaan terlalu panjang. Ringkas, atau unggah sebagai berkas.');
  }
  return b;
}

/* ASN mengisi NIP (18 angka), non-ASN mengisi NUPTK (16 angka). */
function nip_(b, g, lama) {
  var t = teks_(g.nip).replace(/[\s.\-]/g, '');
  if (!t && lama && lama._nip && lama._pegawai && (!g.kepegawaian || g.kepegawaian === lama._pegawai)) { b.nip = lama._nip; b.kepegawaian = lama._pegawai; return; }
  b.kepegawaian = salah_(['asn', 'non'], g.kepegawaian, 'Status kepegawaian');
  if (b.kepegawaian === 'asn' ? !/^\d{18}$/.test(t) : !/^\d{16}$/.test(t)) tolak_('isian', b.kepegawaian === 'asn' ? 'NIP terdiri dari 18 angka.' : 'NUPTK terdiri dari 16 angka.');
  b.nip = t;
}

function email_(v) {
  var t = teks_(v).toLowerCase().slice(0, 100);
  if (!t) return '';
  if (!/^[a-z0-9][a-z0-9._-]*@([a-z0-9-]+\.)*belajar\.id$/.test(t)) tolak_('isian', 'Pakai email yang berakhiran belajar.id.');
  return t;
}

function kontak_(v) {
  var t = teks_(v).slice(0, 80);
  if (!t) return '';
  var n = t.replace(/\D/g, '').replace(/^0/, '62').replace(/^8/, '628');
  if (!/^62\d{8,13}$/.test(n)) tolak_('isian', 'Nomor WhatsApp tidak sesuai. Contoh: 081234567890.');
  return n;
}

function tautan_(v) {
  var t = teks_(v);
  if (!/^https?:\/\/[a-z0-9.-]+\.[a-z]{2,}(?::\d+)?(?:[\/?#][^\s"'<>\\]*)?$/i.test(t) || t.length > 600) tolak_('isian', 'Isi alamat lengkap yang diawali https://');
  return t;
}

function idKlien_(v) {
  var t = teks_(v);
  if (!/^[0-9a-f-]{32,40}$/.test(t)) tolak_('permintaan', 'Muat ulang halaman, lalu kirim lagi.');
  return t;
}

/* Memeriksa ukuran, akhiran, dan tanda awal isi berkas. */
function siapkanBerkas_(b, jenis) {
  if (!b || typeof b !== 'object' || typeof b.data !== 'string') tolak_('isian', 'Berkas belum dipilih.');
  var nama = bersih_(b.nama, 120), akhiran = (/\.([a-z0-9]+)$/i.exec(nama) || [])[1], maks = pengaturan_().maksMb;
  akhiran = String(akhiran || '').toLowerCase();
  if (!BERKAS[jenis].hasOwnProperty(akhiran)) tolak_('isian', 'Format berkas tidak sesuai.');
  if (b.data.length > maks * 1048576 * 4 / 3 + 8) tolak_('isian', 'Berkas terlalu besar. Paling besar ' + maks + ' MB.');
  var isi;
  try { isi = Utilities.base64Decode(b.data); } catch (x) { tolak_('isian', 'Berkas tidak terbaca. Pilih ulang berkasnya.'); }
  if (!isi.length) tolak_('isian', 'Berkas kosong.');
  var a = isi.slice(0, 12).map(function (x) { return x & 255; }), huruf = String.fromCharCode.apply(null, a);
  var cocok = { pdf: huruf.indexOf('%PDF') === 0, docx: huruf.indexOf('PK') === 0, mp4: huruf.substr(4, 4) === 'ftyp', webm: a[0] === 0x1a && a[1] === 0x45 && a[2] === 0xdf && a[3] === 0xa3, html: true, htm: true };
  if (!cocok[akhiran]) tolak_('isian', 'Isi berkas tidak cocok dengan akhiran .' + akhiran + '.');
  return { isi: isi, nama: nama, akhiran: akhiran, tipe: BERKAS[jenis][akhiran] };
}

function simpanBerkas_(b, d) {
  var nama = [d.judul, d.guru, d.sekolah].join(' - ').replace(/[\\\/:*?"<>|\n]/g, ' ').slice(0, 150) + '.' + b.akhiran;
  return folder_().createFile(Utilities.newBlob(b.isi, b.tipe, nama)).getId();
}

function buangBerkas_(id) { if (id) { try { DriveApp.getFileById(id).setTrashed(true); } catch (x) {} } }

function folder_() {
  var prop = PropertiesService.getScriptProperties(), id = prop.getProperty('FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (x) {} }
  return kunci_(function () {
    var ada = prop.getProperty('FOLDER');
    if (ada && ada !== id) return DriveApp.getFolderById(ada);
    var f = DriveApp.createFolder('Taneyan: berkas karya guru');
    prop.setProperty('FOLDER', f.getId());
    return f;
  });
}

/* Berkas di Drive tidak pernah dibagikan. Isinya diantar lewat sini setelah izin diperiksa. */
function isiBerkas_(k) {
  if (!k._berkas) tolak_('berkas', 'Berkas tidak ditemukan.');
  var b;
  try { b = DriveApp.getFileById(k._berkas).getBlob(); } catch (x) { tolak_('berkas', 'Berkas sudah tidak ada di Google Drive.'); }
  var i = k.isi();
  return { nama: i.berkas ? i.berkas.nama : b.getName(), tipe: b.getContentType(), data: Utilities.base64Encode(b.getBytes()) };
}

function berkas_(m) { return isiBerkas_(terbit_(m.id)); }

function sampulSah_(v) {
  var t = teks_(v);
  if (!t) return '';
  if (t.length > MAKS_SAMPUL || !/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(t)) tolak_('isian', 'Gambar sampul tidak bisa dipakai. Pilih gambar lain.');
  return t;
}

function simpanSampul_(id, gambar) {
  var ada = baca_('Sampul').filter(function (x) { return teks_(x.id) === id; })[0];
  if (ada) ubah_('Sampul', ada._baris, { gambar: gambar }); else if (gambar) tambah_('Sampul', [{ id: id, gambar: gambar }]);
}

function ambilSampul_(ids, saring) {
  var minta = (Array.isArray(ids) ? ids : []).map(teks_).slice(0, 30), hasil = {}, boleh = {};
  semua_().forEach(function (k) { if (!saring(k)) return; if (k.sampul) boleh[k.id] = true; if (k.foto) boleh[fotoId_(k)] = true; });
  boleh['#banner'] = true; // gambar banner beranda, publik
  if (minta.some(function (id) { return id.indexOf('G:') === 0; })) semuaGaleri_().forEach(function (x) { if (x.status === 'tampil') boleh['G:' + x.id] = true; });
  if (minta.some(function (id) { return id.indexOf('T:') === 0; })) semuaTestimoni_().forEach(function (x) { if (x.tampil) boleh['T:' + x.id] = true; });
  baca_('Sampul').forEach(function (b) { var id = teks_(b.id); if (minta.indexOf(id) >= 0 && boleh[id]) hasil[id] = teks_(b.gambar); });
  return hasil;
}

function sampul_(m) { return ambilSampul_(m.ids, function (k) { return k.status === 'terbit'; }); }
function sampulTinjau_(m) {
  var h = ambilSampul_(m.ids, function () { return true; }), akun = {}, minta = (Array.isArray(m.ids) ? m.ids : []).map(teks_).slice(0, 30);
  semuaKontributor_().forEach(function (p) { if (p.foto) akun['@' + p.id] = true; });
  if (minta.some(function (id) { return id.indexOf('G:') === 0; })) semuaGaleri_().forEach(function (x) { akun['G:' + x.id] = true; });
  if (minta.some(function (id) { return id.indexOf('T:') === 0; })) semuaTestimoni_().forEach(function (x) { akun['T:' + x.id] = true; });
  if (minta.some(function (id) { return akun[id] && !h[id]; })) baca_('Sampul').forEach(function (b) { var id = teks_(b.id); if (minta.indexOf(id) >= 0 && akun[id]) h[id] = teks_(b.gambar); });
  return h;
}

/* ---------- Kiriman guru ---------- */

function kirim_(m) {
  if (teks_(m.situs)) tolak_('isian', 'Kiriman tidak bisa diproses.'); // kolom jebakan untuk robot
  if (!pengaturan_().terima) tolak_('tutup', 'Pengiriman sedang ditutup.');
  var klien = idKlien_(m.idKlien), sudah = semua_().filter(function (k) { return k._klien === klien; })[0];
  if (sudah) return { kode: sudah._kode, ulang: true };
  var p = sesiKontributor_(m.token, true);
  if (!lengkap_(p)) tolak_('profil', 'Lengkapi data akun terlebih dahulu: nama, sekolah, kecamatan, WhatsApp, email belajar.id, NIP atau NUPTK, dan foto.');
  batas_('kirim', 60, 600);
  var d = periksaKarya_(m, null, p), s = sampulSah_(m.sampul);
  if (!s) tolak_('isian', 'Gambar sampul belum dipilih.');
  if (teks_(m.tantangan)) d.tantangan = ikutTantangan_(m.tantangan, d);
  var b = d.sumber === 'berkas' ? siapkanBerkas_(m.berkas, d.jenis) : null;
  var fid = b ? simpanBerkas_(b, d) : '', jadi = false, hasil;
  try {
    hasil = kunci_(function () {
      var ada = semua_(), kembar = ada.filter(function (k) { return k._klien === klien; })[0];
      if (kembar) return { kode: kembar._kode, ulang: true };
      var id, kode;
      do { id = acak_(6); } while (ada.some(function (k) { return k.id === id; }));
      do { kode = acak_(8); } while (ada.some(function (k) { return k._kode === kode; }));
      d.id = id; d.kode = kode; d.status = 'baru'; d.dikirim = teksWaktu_(); d.dipakai = 0; d.id_klien = klien;
      d.riwayat = JSON.stringify([{ t: Date.now(), oleh: d.guru, aksi: 'Karya dikirim' }]);
      if (b) { d.berkas_id = fid; d.berkas_nama = b.nama; d.berkas_ukuran = b.isi.length; }
      if (s) { simpanSampul_(id, s); d.sampul = 's' + Date.now(); }
      tambah_('Karya', [d]);
      jadi = true;
      barisLog_(d.guru, 'mengirim karya', id + ' ' + d.judul);
      return { kode: kode, ulang: false };
    });
  } finally { if (!jadi) buangBerkas_(fid); }
  if (jadi) kabariAdminKarya_(d, d.id, false);
  return hasil;
}

/* Yang dilihat pemegang kode lacak. Kontak dan NIP tidak ikut. */
function lacak_(m) {
  batas_('lacak', 600, 600);
  var k = cariKode_(m.kode);
  var h = { kode: k._kode, judul: k.judul, jenis: k.jenis, mapel: k.mapel, kelas: k.kelas, jenjang: k.jenjang, topik: k.topik, status: k.status, contoh: k.contoh, catatan: k.status === 'revisi' || k.status === 'ditolak' ? k.catatan : '',
    riwayat: k.riwayat.map(function (r) { return { t: r.t, aksi: r.aksi }; }) };
  if (k.status === 'terbit') h.id = k.id;
  if (k.sampul) h.sampul = ambilSampul_([k.id], function () { return true; })[k.id] || '';
  if (k.foto) h.foto = ambilSampul_([fotoId_(k)], function () { return true; })[fotoId_(k)] || '';
  h.akun = !!k._kontributor;
  if (k.status === 'revisi') h.isian = { deskripsi: k.deskripsi, tujuan: k.tujuan, lisensi: k.lisensi, guru: k.guru, isi: k.isi() };
  return h;
}

function revisi_(m) {
  batas_('revisi', 60, 600);
  var klien = idKlien_(m.idKlien), k = cariKode_(m.kode);
  if (k._klien === klien && k.status === 'baru') return { kode: k._kode, ulang: true };
  if (k.status !== 'revisi') tolak_('status', 'Karya ini tidak sedang menunggu revisi.');
  var p = null;
  if (k._kontributor) { p = sesiKontributor_(m.token, true); if (p.id !== k._kontributor) tolak_('akses', 'Karya ini milik akun lain. Masuk dengan akun pengirimnya.'); if (!lengkap_(p)) tolak_('profil', 'Lengkapi data akun terlebih dahulu.'); }
  var d = periksaKarya_(m, k, p), s = sampulSah_(m.sampul), foto = p ? '' : sampulSah_(m.foto), lama = k.isi();
  if (!p && !foto && !k.foto) tolak_('isian', 'Foto pengirim belum dipilih.');
  if (!s && (!k.sampul || m.hapusSampul === true)) tolak_('isian', 'Gambar sampul belum dipilih.');
  var baruBerkas = d.sumber === 'berkas' && m.berkas && k.jenis !== 'video' ? siapkanBerkas_(m.berkas, k.jenis) : null;
  if (d.sumber === 'berkas' && !baruBerkas && !(lama.sumber === 'berkas' && k._berkas)) tolak_('isian', 'Berkas belum dipilih.');
  var fid = baruBerkas ? simpanBerkas_(baruBerkas, d) : '', jadi = false;
  try {
    var hasil = kunci_(function () {
      var kini = cariKode_(m.kode);
      if (kini.status !== 'revisi') { if (kini._klien === klien && kini.status === 'baru') return { kode: kini._kode, ulang: true }; tolak_('status', 'Karya ini tidak sedang menunggu revisi.'); }
      d.status = 'baru'; d.catatan = ''; d.dikirim = teksWaktu_(); d.id_klien = klien;
      d.riwayat = JSON.stringify(kini.riwayat.concat({ t: Date.now(), oleh: d.guru, aksi: 'Revisi dikirim' }).slice(-60));
      if (d.sumber !== 'bawaan') d.isi_contoh = '';
      if (baruBerkas) { d.berkas_id = fid; d.berkas_nama = baruBerkas.nama; d.berkas_ukuran = baruBerkas.isi.length; }
      else if (d.sumber !== 'berkas') { d.berkas_id = ''; d.berkas_nama = ''; d.berkas_ukuran = ''; }
      if (s) { simpanSampul_(kini.id, s); d.sampul = 's' + Date.now(); }
      if (foto) { simpanSampul_(kini.id + '#foto', foto); d.foto = 's' + Date.now(); }
      ubah_('Karya', kini._baris, d);
      jadi = true;
      barisLog_(d.guru, 'mengirim revisi', kini.id + ' ' + d.judul);
      return { kode: kini._kode, ulang: false };
    });
    if (jadi && k._berkas && (fid || d.sumber !== 'berkas')) buangBerkas_(k._berkas);
    if (jadi) kabariAdminKarya_(d, k.id, true);
    return hasil;
  } finally { if (!jadi) buangBerkas_(fid); }
}

/* Satu perangkat dihitung sekali untuk satu karya. */
function pakai_(m) {
  var alat = teks_(m.perangkat), c = CacheService.getScriptCache();
  if (!/^[0-9a-f-]{32,40}$/.test(alat)) tolak_('permintaan', 'Muat ulang halaman, lalu coba lagi.');
  var id = terbit_(m.id).id, kunci = 'pakai_' + id + '_' + sidik_(alat).slice(0, 20);
  batas_('pakai', 300, 600);
  return kunci_(function () {
    var k = terbit_(id);
    if (c.get(kunci)) return { dipakai: k.dipakai };
    c.put(kunci, '1', LAMA_SESI);
    ubah_('Karya', k._baris, { dipakai: k.dipakai + 1 });
    return { dipakai: k.dipakai + 1 };
  });
}

/* ---------- Kontributor (guru pengirim karya) ---------- */

function rahasia_() {
  var prop = PropertiesService.getScriptProperties(), r = prop.getProperty('RAHASIA');
  if (!r) { r = sidik_(Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid()); prop.setProperty('RAHASIA', r); }
  return r;
}

function ttd_(isi) {
  return Utilities.computeHmacSha256Signature(isi, rahasia_(), Utilities.Charset.UTF_8).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}

function bentukKontributor_(b) {
  return { _baris: b._baris, _garam: teks_(b.garam), _sandi: teks_(b.sandi), _baru: teks_(b.sandi_baru), id: teks_(b.id), pengguna: teks_(b.pengguna).toLowerCase(), nama: teks_(b.nama), sekolah: teks_(b.sekolah), kecamatan: teks_(b.kecamatan),
    kontak: teks_(b.kontak), email: teks_(b.email).toLowerCase(), kepegawaian: teks_(b.kepegawaian), nip: teks_(b.nip), foto: teks_(b.foto), google: teks_(b.google), aktif: ya_(b.aktif), wajibGanti: ya_(b.wajib_ganti),
    terdaftar: milidetik_(b.terdaftar), pesanWa: milidetik_(b.pesan_wa), terakhirMasuk: milidetik_(b.terakhir_masuk) , diingatkan: milidetik_(b.diingatkan) || 0};
}

/* Kapan guru terakhir masuk atau membuka akunnya. Saat sesi lama dipakai, dicatat paling sering sejam sekali. */
function tandaiMasuk_(p, jedaMs) {
  if (jedaMs && p.terakhirMasuk && Date.now() - p.terakhirMasuk < jedaMs) return;
  try { kunci_(function () { ubah_('Kontributor', p._baris, { terakhir_masuk: teksWaktu_() }); }); } catch (e) { /* tidak mengganggu masuk */ }
}
function semuaKontributor_() { return baca_('Kontributor').filter(function (b) { return teks_(b.id); }).map(bentukKontributor_); }

function lengkap_(p) { return !!(p.nama && p.sekolah && p.kecamatan && p.kontak && p.email && p.kepegawaian && p.nip && p.foto); }

function salinProfil_(b, p) {
  b.guru = p.nama; b.sekolah = p.sekolah; b.kecamatan = p.kecamatan; b.kontak = p.kontak; b.email = p.email; b.kepegawaian = p.kepegawaian; b.nip = p.nip; b.foto = p.foto;
}

/* Berubah saat sandi atau akun Google diganti, sehingga sesi lama otomatis gugur. */
function capK_(p) { return sidik_('capk:' + p._garam + ':' + p._sandi + ':' + p.google + ':' + p.aktif).slice(0, 16); }

function sesiKontributorBaru_(p) {
  var isi = p.id + '.' + (Date.now() + LAMA_SESI_KONTRIBUTOR) + '.' + capK_(p);
  return { token: isi + '.' + ttd_(isi), profil: profil_(p) };
}

/* bolehWajibGanti: aksi yang tetap boleh dijalankan sebelum sandi sementara diganti. */
function sesiKontributor_(token, perluAktif, bolehWajibGanti) {
  var b = String(token || '').split('.');
  if (b.length === 4 && /^[0-9A-Z]{6,10}$/.test(b[0]) && /^[0-9a-f]{64}$/.test(b[3]) && ttd_(b.slice(0, 3).join('.')) === b[3] && Number(b[1]) > Date.now()) {
    var p = semuaKontributor_().filter(function (x) { return x.id === b[0] && x.aktif; })[0];
    if (p && capK_(p) === b[2]) {
      if (p.wajibGanti && !bolehWajibGanti) tolak_('wajib_ganti', 'Ganti kata sandi sementara terlebih dahulu.');
      return p;
    }
  }
  tolak_('sesi_kontributor', 'Silakan masuk lagi.');
}

function profil_(p) {
  return { id: p.id, pengguna: p.pengguna, nama: p.nama, sekolah: p.sekolah, kecamatan: p.kecamatan, kontak: p.kontak, email: p.email, kepegawaian: p.kepegawaian, nip: p.nip, foto: p.foto, google: !!p.google, punyaSandi: !!p._sandi, wajibGanti: p.wajibGanti, lengkap: lengkap_(p) };
}

function rapiPengguna_(v, semua) {
  var u = teks_(v).toLowerCase();
  if (!/^[a-z0-9][a-z0-9._]{2,29}$/.test(u)) tolak_('isian', 'Nama pengguna 3 sampai 30 karakter: huruf kecil, angka, titik, atau garis bawah.');
  if (semua.some(function (x) { return x.pengguna === u || x.email === u; })) tolak_('kembar', 'Nama pengguna ini sudah dipakai. Coba tambahkan angka.');
  return u;
}

function idKontributorBaru_(semua) {
  var id;
  do { id = 'K' + acak_(7); } while (semua.some(function (x) { return x.id === id; }));
  return id;
}

/* Masuk dengan Google. Aktif bila berkas Google.gs terpasang dan google_client_id diisi. */
function akunGoogle_(kredensial) {
  var p = pengaturan_();
  if (!p.googleClientId) tolak_('tutup', 'Masuk dengan Google belum diaktifkan admin.');
  return periksaGoogle_(kredensial, p.googleClientId);
}

function daftarKontributor_(m) {
  batas_('daftar', 60, 600);
  var g = m.kredensial ? akunGoogle_(m.kredensial) : null, nama = wajib_(m.nama || (g && g.nama), 80, 'Nama lengkap');
  var isi = g ? { garam: '', sandi: '' } : sandiAcak_(rapiSandi_(m.sandi));
  var p = kunci_(function () {
    var semua = semuaKontributor_(), d = { nama: nama, aktif: 'ya', terdaftar: teksWaktu_(), terakhir_masuk: teksWaktu_(), wajib_ganti: '', garam: isi.garam, sandi: isi.sandi };
    if (g) {
      if (semua.some(function (x) { return x.google === g.sub || x.email === g.email || x.pengguna === g.email; })) tolak_('kembar', 'Akun Google ini sudah terdaftar. Silakan masuk dengan Google.');
      d.pengguna = g.email; d.google = g.sub; if (/@([a-z0-9-]+\.)*belajar\.id$/.test(g.email)) d.email = g.email;
    } else d.pengguna = rapiPengguna_(m.pengguna, semua);
    d.id = idKontributorBaru_(semua);
    tambah_('Kontributor', [d]);
    barisLog_(d.pengguna, 'mendaftar sebagai kontributor', d.id);
    return semuaKontributor_().filter(function (x) { return x.id === d.id; })[0];
  });
  return sesiKontributorBaru_(p);
}

function masukKontributor_(m) {
  var u = teks_(m.pengguna).toLowerCase().slice(0, 100);
  var p = jagaCoba_('k_' + sidik_(u).slice(0, 24), function () {
    var x = semuaKontributor_().filter(function (y) { return u && y.aktif && (y.pengguna === u || y.email === u); })[0];
    if (x && x._baru && terapkanSandiKontributor_(x._baris)) x = semuaKontributor_().filter(function (y) { return y.id === x.id; })[0];
    var h = sidikSandi_(String(m.sandi || '').slice(0, 200), x && x._garam ? x._garam : 'kosong');
    return x && x._sandi && h === x._sandi ? x : null;
  }, 'Nama pengguna atau kata sandi tidak cocok. Periksa lagi, lalu coba masuk.');
  catat_(p.pengguna, 'kontributor masuk', '');
  tandaiMasuk_(p);
  // Guru yang mendaftar manual lalu memilih Google: setelah sandinya benar, akun Google langsung ditautkan.
  var gagal = '';
  if (m.kredensial) {
    try { p = tautkanGoogle_(p, akunGoogle_(m.kredensial)); } catch (e) { if (!e.tolak) throw e; gagal = e.message; }
  }
  var h = sesiKontributorBaru_(p);
  if (m.kredensial) h.google = gagal ? { ok: false, pesan: gagal } : { ok: true };
  return h;
}

/* Nama tanpa gelar dan tanda baca, untuk mengenali akun yang mungkin sama. */
function rapiNamaAkun_(n) { return teks_(n).split(',')[0].toLowerCase().replace(/[^a-z]/g, ''); }

/* Nama pengguna disamarkan: cukup untuk dikenali pemiliknya, tidak untuk orang lain. */
function samarkan_(u) {
  var b = teks_(u).split('@'), d = b[0];
  return d.slice(0, 2) + '***' + (d.length > 4 ? d.slice(-1) : '') + (b[1] ? '@' + b[1] : '');
}

/* Satu akun Google hanya untuk satu akun guru, dan satu akun guru hanya satu akun Google. */
function tautkanGoogle_(p, g) {
  return kunci_(function () {
    var semua = semuaKontributor_(), kini = semua.filter(function (x) { return x.id === p.id; })[0];
    if (kini.google === g.sub) return kini;
    if (semua.some(function (x) { return x.id !== p.id && x.google === g.sub; })) tolak_('kembar', 'Akun Google ' + g.email + ' sudah terhubung ke akun guru lain. Masuk dengan Google untuk membuka akun itu, atau minta admin menggabungkan keduanya.');
    if (kini.google) tolak_('kembar', 'Akun ini sudah terhubung ke akun Google lain. Putuskan dulu di halaman Akun saya.');
    var isi = { google: g.sub };
    if (!kini.email && /@([a-z0-9-]+\.)*belajar\.id$/.test(g.email) && !semua.some(function (x) { return x.id !== p.id && (x.email === g.email || x.pengguna === g.email); })) isi.email = g.email;
    ubah_('Kontributor', kini._baris, isi);
    barisLog_(kini.pengguna, 'menautkan akun Google', g.email);
    return semuaKontributor_().filter(function (x) { return x.id === p.id; })[0];
  });
}

function hubungkanGoogle_(m) {
  var p = sesiKontributor_(m.token, true, true);
  return sesiKontributorBaru_(tautkanGoogle_(p, akunGoogle_(m.kredensial)));
}

function putuskanGoogle_(m) {
  var p = sesiKontributor_(m.token, true, true);
  if (!p.google) return sesiKontributorBaru_(p);
  if (!p._sandi) tolak_('isian', 'Buat kata sandi dulu agar akun tetap bisa dibuka setelah Google diputuskan.');
  var q = kunci_(function () { ubah_('Kontributor', p._baris, { google: '' }); barisLog_(p.pengguna, 'memutuskan akun Google', ''); return semuaKontributor_().filter(function (x) { return x.id === p.id; })[0]; });
  return sesiKontributorBaru_(q);
}

function masukGoogle_(m) {
  var g = akunGoogle_(m.kredensial), p = semuaKontributor_().filter(function (x) { return x.aktif && (x.google === g.sub || (!x.google && (x.email === g.email || x.pengguna === g.email))); })[0];
  if (!p) {
    var h = { baru: true, nama: g.nama, email: g.email }, nm = rapiNamaAkun_(g.nama);
    var mirip = nm.length < 4 ? [] : semuaKontributor_().filter(function (x) { return x.aktif && !x.google && rapiNamaAkun_(x.nama) === nm; }).slice(0, 3)
      .map(function (x) { return { akun: samarkan_(x.pengguna), sekolah: x.sekolah }; });
    if (mirip.length) h.mirip = mirip;
    return h;
  }
  // Akun dari kiriman lama: ditautkan ke Google saat pertama masuk dengan Google.
  if (!p.google) p = kunci_(function () { ubah_('Kontributor', p._baris, { google: g.sub, wajib_ganti: '' }); return semuaKontributor_().filter(function (x) { return x.id === p.id; })[0]; });
  catat_(p.pengguna, 'kontributor masuk dengan Google', '');
  tandaiMasuk_(p);
  return sesiKontributorBaru_(p);
}

function saya_(m) {
  var p = sesiKontributor_(m.token, true, true), foto = p.foto ? ambilFotoKontributor_(p.id) : '';
  tandaiMasuk_(p, 36e5);
  var cerita = {};
  semuaCerita_().forEach(function (c) { if (c.status === 'tampil') cerita[c.karya] = (cerita[c.karya] || 0) + 1; });
  var karya = semua_().filter(function (k) { return k._kontributor === p.id; }).sort(function (a, b) { return b.tgl - a.tgl; }).map(function (k) {
    var i = k.isi();
    return { id: k.id, kode: k._kode, judul: k.judul, jenis: k.jenis, jenjang: k.jenjang, mapel: k.mapel, kelas: k.kelas, topik: k.topik, deskripsi: k.deskripsi, tujuan: k.tujuan, petunjuk: i.petunjuk || '', durasi: i.durasi || '', bawaan: i.sumber === 'bawaan',
      status: k.status, catatan: k.status === 'revisi' || k.status === 'ditolak' ? k.catatan : '', tgl: k.tgl, dilihat: k.dilihat, dipakai: k.dipakai, sampul: k.sampul, cerita: cerita[k.id] || 0, tantangan: k.tantangan };
  });
  var h = profil_(p); h.fotoGambar = foto;
  var hasil = { profil: h, karya: karya, usulan: usulanSaya_(p) };
  /* token diperbarui sebelum habis, jadi guru tidak perlu masuk ulang */
  if (Number(String(m.token).split('.')[1]) - Date.now() < LAMA_SESI_KONTRIBUTOR - 30 * 86400000) hasil.token = sesiKontributorBaru_(p).token;
  return hasil;
}

function ambilFotoKontributor_(id) {
  var b = baca_('Sampul').filter(function (x) { return teks_(x.id) === '@' + id; })[0];
  return b ? teks_(b.gambar) : '';
}

function ubahProfil_(m) {
  var p = sesiKontributor_(m.token, true), b = {}, g = m;
  b.nama = wajib_(g.nama, 80, 'Nama lengkap');
  b.sekolah = bakuSekolah_(wajib_(g.sekolah, 80, 'Nama sekolah'));
  b.kecamatan = salah_(MASTER.kecamatan, g.kecamatan, 'Kecamatan');
  b.kontak = kontak_(g.kontak);
  if (!b.kontak) tolak_('isian', 'Nomor WhatsApp belum diisi.');
  b.email = email_(g.email);
  if (!b.email) tolak_('isian', 'Email belajar.id belum diisi.');
  nip_(b, g, null);
  var foto = sampulSah_(m.foto);
  if (!foto && !p.foto) tolak_('isian', 'Foto belum dipilih.');
  emailBebas_(p.id, b.email);
  // Data diri yang sudah lengkap hanya berubah setelah disetujui admin.
  if (lengkap_(p)) {
    var data = {}, dulu = {};
    PROFIL_UBAH_.forEach(function (n) { if (b[n] !== p[n]) { data[n] = b[n]; dulu[n] = p[n]; } });
    if (foto) { data.foto = true; dulu.foto = true; }
    simpanUsulan_(p, 'profil', p.id, data, dulu, foto);
    return saya_(m);
  }
  kunci_(function () { terapkanProfil_(p.id, b, foto); barisLog_(p.pengguna, 'memperbarui data akun', ''); });
  segarkan_();
  return saya_(m);
}

var PROFIL_UBAH_ = ['nama', 'sekolah', 'kecamatan', 'kontak', 'email', 'kepegawaian', 'nip'];

function emailBebas_(id, email) {
  if (semuaKontributor_().some(function (x) { return x.id !== id && (x.email === email || x.pengguna === email); })) tolak_('kembar', 'Email ini sudah dipakai akun lain. Hubungi admin bila itu akun lama Anda.');
}

/* Dipanggil di dalam kunci_. b berisi kolom yang berubah saja; data pengirim di semua karyanya ikut diperbarui. */
function terapkanProfil_(id, b, foto) {
  var kini = semuaKontributor_().filter(function (x) { return x.id === id; })[0];
  if (!kini) tolak_('tidak_ada', 'Akun guru tidak ditemukan.');
  if (b.email) emailBebas_(id, b.email);
  if (foto) { simpanSampul_('@' + id, foto); b.foto = 's' + Date.now(); }
  ubah_('Kontributor', kini._baris, b);
  var akhir = {}, k = {};
  PROFIL_UBAH_.concat('foto').forEach(function (n) { akhir[n] = b[n] !== undefined ? b[n] : kini[n]; });
  salinProfil_(k, akhir);
  semua_().filter(function (x) { return x._kontributor === id; }).forEach(function (x) { ubah_('Karya', x._baris, k); });
}

/* ---------- Usulan perubahan dari guru, berlaku setelah disetujui admin ---------- */

var KARYA_UBAH_ = ['judul', 'jenjang', 'kelas', 'mapel', 'topik', 'deskripsi', 'tujuan', 'petunjuk', 'durasi'];

function bentukUsulan_(b) {
  return { _baris: b._baris, id: teks_(b.id), jenis: teks_(b.jenis), sasaran: teks_(b.sasaran), kontributor: teks_(b.kontributor), data: json_(b.data, {}), lama: json_(b.lama, {}),
    status: teks_(b.status) || 'menunggu', diajukan: milidetik_(b.diajukan), diputuskan: milidetik_(b.diputuskan), oleh: teks_(b.oleh), catatan: teks_(b.catatan) };
}
function semuaUsulan_() { return baca_('Usulan').filter(function (b) { return teks_(b.id); }).map(bentukUsulan_); }

/* Satu usulan menunggu untuk setiap karya atau data diri; usulan baru menggantikan yang lama. */
function simpanUsulan_(p, jenis, sasaran, data, dulu, gambar) {
  var kunciGambar = jenis === 'karya' ? 'sampul' : 'foto';
  batas_('usulan', 120, 600);
  kunci_(function () {
    var ada = semuaUsulan_().filter(function (u) { return u.status === 'menunggu' && u.jenis === jenis && u.sasaran === sasaran; })[0], id = ada ? ada.id : acak_(8);
    if (!gambar && ada && ada.data[kunciGambar]) { data[kunciGambar] = true; dulu[kunciGambar] = true; } // gambar usulan sebelumnya tetap dipakai
    if (!Object.keys(data).length) tolak_('isian', 'Belum ada yang diubah.');
    if (gambar) simpanSampul_('u:' + id, gambar);
    var isi = { jenis: jenis, sasaran: sasaran, kontributor: p.id, data: JSON.stringify(data), lama: JSON.stringify(dulu), status: 'menunggu', diajukan: teksWaktu_(), diputuskan: '', oleh: '', catatan: '' };
    if (ada) ubah_('Usulan', ada._baris, isi); else { isi.id = id; tambah_('Usulan', [isi]); }
    barisLog_(p.pengguna, jenis === 'karya' ? 'mengajukan perubahan karya' : 'mengajukan perubahan data diri', jenis === 'karya' ? sasaran : '');
  });
}

function ajukanUbahKarya_(m) {
  var p = sesiKontributor_(m.token, true), k = cari_(m.id), M = MASTER, b = {};
  if (k._kontributor !== p.id) tolak_('tidak_ada', 'Karya tidak ditemukan.');
  if (k.status === 'revisi') tolak_('isian', 'Karya ini sedang diminta perbaikan. Pakai tombol Perbaiki.');
  if (k.status !== 'baru' && k.status !== 'terbit') tolak_('isian', 'Karya yang ditolak tidak bisa diubah.');
  b.judul = judulKarya_(m.judul, k.judul);
  b.jenjang = salah_(Object.keys(M.jenjang), m.jenjang, 'Jenjang');
  b.kelas = salah_(M.jenjang[b.jenjang].kelas, m.kelas, 'Fase');
  b.mapel = salah_(M.jenjang[b.jenjang].mapel, m.mapel, 'Mata pelajaran');
  b.topik = wajib_(m.topik, 80, 'Topik');
  b.deskripsi = wajib_(m.deskripsi, 400, 'Deskripsi');
  b.tujuan = wajib_(m.tujuan, 400, 'Tujuan pembelajaran');
  var i = k.isi(), lama = { judul: k.judul, jenjang: k.jenjang, kelas: k.kelas, mapel: k.mapel, topik: k.topik, deskripsi: k.deskripsi, tujuan: k.tujuan, petunjuk: i.petunjuk || '', durasi: i.durasi || '' };
  if (k.jenis === 'gim' && i.sumber !== 'bawaan') b.petunjuk = bersih_(m.petunjuk, 600);
  if (k.jenis === 'video') b.durasi = bersih_(m.durasi, 40);
  var data = {}, dulu = {}, s = sampulSah_(m.sampul);
  Object.keys(b).forEach(function (n) { if (b[n] !== lama[n]) { data[n] = b[n]; dulu[n] = lama[n]; } });
  if (s) { data.sampul = true; dulu.sampul = true; }
  simpanUsulan_(p, 'karya', k.id, data, dulu, s);
  return saya_(m);
}

function batalUsulan_(m) {
  var p = sesiKontributor_(m.token, true);
  kunci_(function () {
    var u = semuaUsulan_().filter(function (x) { return x.id === teks_(m.id) && x.kontributor === p.id; })[0];
    if (!u) tolak_('tidak_ada', 'Usulan tidak ditemukan.');
    if (u.status !== 'menunggu') tolak_('isian', 'Usulan ini sudah diputuskan admin.');
    if (u.data.sampul || u.data.foto) simpanSampul_('u:' + u.id, '');
    ubah_('Usulan', u._baris, { status: 'dibatalkan', diputuskan: teksWaktu_(), oleh: p.pengguna });
  });
  return saya_(m);
}

/* Yang dilihat guru: usulan terakhir untuk tiap karya dan data diri, selama menunggu atau 30 hari setelah diputuskan. */
function usulanSaya_(p) {
  var batas = Date.now() - 30 * 864e5, akhir = {};
  semuaUsulan_().forEach(function (u) {
    if (u.kontributor !== p.id || u.status === 'dibatalkan' || (u.status !== 'menunggu' && u.diputuskan < batas)) return;
    var k = u.jenis + ':' + u.sasaran;
    if (!akhir[k] || akhir[k].diajukan <= u.diajukan) akhir[k] = u;
  });
  return Object.keys(akhir).map(function (k) { var u = akhir[k]; return { id: u.id, jenis: u.jenis, sasaran: u.sasaran, status: u.status, data: u.data, catatan: u.catatan, diajukan: u.diajukan, diputuskan: u.diputuskan }; });
}

function usulan_(m, siapa) {
  var akun = {}, karya = {}, batas = Date.now() - 30 * 864e5, butuh = {}, gb = {};
  semuaKontributor_().forEach(function (p) { akun[p.id] = p; });
  semua_().forEach(function (k) { karya[k.id] = k; });
  var l = semuaUsulan_().filter(function (u) { return u.status === 'menunggu' || (u.status !== 'dibatalkan' && u.diputuskan > batas); })
    .sort(function (a, b) { return (a.status === 'menunggu' ? 0 : 1) - (b.status === 'menunggu' ? 0 : 1) || (a.status === 'menunggu' ? a.diajukan - b.diajukan : b.diputuskan - a.diputuskan); }).slice(0, 150);
  l.forEach(function (u) { if (u.status !== 'menunggu') return; if (u.data.sampul) { butuh['u:' + u.id] = butuh[u.sasaran] = 1; } if (u.data.foto) { butuh['u:' + u.id] = butuh['@' + u.sasaran] = 1; } });
  if (Object.keys(butuh).length) baca_('Sampul').forEach(function (b) { var id = teks_(b.id); if (butuh[id]) gb[id] = teks_(b.gambar); });
  return l.map(function (u) {
    var p = akun[u.kontributor] || {}, k = u.jenis === 'karya' ? karya[u.sasaran] : null;
    var h = { id: u.id, jenis: u.jenis, sasaran: u.sasaran, status: u.status, diajukan: u.diajukan, diputuskan: u.diputuskan, oleh: u.oleh, catatan: u.catatan, data: u.data, lama: u.lama,
      guru: { id: p.id || '', nama: p.nama || '', sekolah: p.sekolah || '', kecamatan: p.kecamatan || '' }, karya: k ? { judul: k.judul, jenis: k.jenis, status: k.status } : null };
    if (u.status === 'menunggu' && (u.data.sampul || u.data.foto)) { h.gambarBaru = gb['u:' + u.id] || ''; h.gambarLama = gb[u.data.sampul ? u.sasaran : '@' + u.sasaran] || ''; }
    return h;
  });
}

function putuskanUsulan_(m, siapa) {
  var setuju = m.setuju === true, catatan = bersih_(m.catatan, 300);
  if (!setuju && !catatan) tolak_('isian', 'Tulis alasan penolakan agar guru tahu apa yang perlu diperbaiki.');
  kunci_(function () {
    var u = semuaUsulan_().filter(function (x) { return x.id === teks_(m.id); })[0];
    if (!u) tolak_('tidak_ada', 'Usulan tidak ditemukan.');
    if (u.status !== 'menunggu') tolak_('isian', 'Usulan ini sudah diputuskan atau dibatalkan guru.');
    var gambar = '';
    if (u.data.sampul || u.data.foto) { var g = baca_('Sampul').filter(function (x) { return teks_(x.id) === 'u:' + u.id; })[0]; gambar = g ? teks_(g.gambar) : ''; }
    if (setuju && u.jenis === 'karya') terapkanKarya_(u, gambar, siapa);
    if (setuju && u.jenis === 'profil') { var b = {}; PROFIL_UBAH_.forEach(function (n) { if (u.data[n] !== undefined) b[n] = teks_(u.data[n]); }); terapkanProfil_(u.sasaran, b, gambar); }
    if (gambar) simpanSampul_('u:' + u.id, '');
    ubah_('Usulan', u._baris, { status: setuju ? 'disetujui' : 'ditolak', diputuskan: teksWaktu_(), oleh: siapa.pengguna, catatan: catatan });
    barisLog_(siapa.pengguna, setuju ? 'menyetujui perubahan dari guru' : 'menolak perubahan dari guru', (u.jenis === 'karya' ? 'karya ' : 'data diri ') + u.sasaran + (catatan ? ': ' + catatan : ''));
  });
  segarkan_();
  return usulan_(m, siapa);
}

function terapkanKarya_(u, gambar, siapa) {
  var k = semua_().filter(function (x) { return x.id === u.sasaran; })[0], d = {};
  if (!k) tolak_('tidak_ada', 'Karyanya sudah dihapus. Tolak usulan ini.');
  KARYA_UBAH_.forEach(function (n) { if (u.data[n] !== undefined) d[n] = teks_(u.data[n]); });
  var j = d.jenjang || k.jenjang, M = MASTER.jenjang[j];
  if (!M || M.kelas.indexOf(d.kelas || k.kelas) < 0 || M.mapel.indexOf(d.mapel || k.mapel) < 0) tolak_('isian', 'Jenjang, fase, dan mata pelajaran tidak lagi cocok. Tolak usulan ini dan minta guru mengajukan ulang.');
  if (gambar) { simpanSampul_(k.id, gambar); d.sampul = 's' + Date.now(); }
  var r = k.riwayat.slice(); r.push({ t: Date.now(), oleh: siapa.nama || siapa.pengguna, aksi: 'Perubahan dari guru disetujui' });
  d.riwayat = JSON.stringify(r).slice(0, 45000);
  ubah_('Karya', k._baris, d);
}

function gantiSandiKontributor_(m) {
  var p = sesiKontributor_(m.token, true, true);
  if (p._sandi && !p.wajibGanti) jagaCoba_('kg_' + sidik_(p.id).slice(0, 24), function () { return sidikSandi_(String(m.lama || '').slice(0, 200), p._garam) === p._sandi; }, 'Kata sandi lama salah.');
  var baru = rapiSandi_(m.baru), isi = sandiAcak_(baru);
  if (p._sandi && sidikSandi_(baru, p._garam) === p._sandi) tolak_('isian', 'Pilih kata sandi yang berbeda dari yang lama.');
  isi.wajib_ganti = '';
  var q = kunci_(function () { ubah_('Kontributor', p._baris, isi); barisLog_(p.pengguna, 'kontributor mengganti kata sandi', ''); return semuaKontributor_().filter(function (x) { return x.id === p.id; })[0]; });
  return sesiKontributorBaru_(q);
}

/* Satu perangkat dihitung sekali dalam 6 jam untuk satu karya. */
function lihat_(m) {
  var alat = teks_(m.perangkat), c = CacheService.getScriptCache();
  if (!/^[0-9a-f-]{32,40}$/.test(alat)) tolak_('permintaan', 'Muat ulang halaman, lalu coba lagi.');
  var id = terbit_(m.id).id, kunci = 'lihat_' + id + '_' + sidik_(alat).slice(0, 20);
  if (c.get(kunci)) return { dilihat: terbit_(id).dilihat };
  batas_('lihat', 3000, 600);
  return kunci_(function () {
    var k = terbit_(id);
    if (c.get(kunci)) return { dilihat: k.dilihat };
    c.put(kunci, '1', LAMA_SESI);
    ubah_('Karya', k._baris, { dilihat: k._dilihat + 1 });
    return { dilihat: k.dilihat + 1 };
  });
}

/* Pengunjung portal: setiap halaman publik yang dibuka atau dimuat ulang menambah satu hitungan. */
function kunjung_(m) {
  var p = PropertiesService.getScriptProperties();
  if (!/^[0-9a-f-]{32,40}$/.test(teks_(m.perangkat))) tolak_('permintaan', 'Muat ulang halaman, lalu coba lagi.');
  batas_('kunjung', 3000, 600);
  return kunci_(function () {
    awaliPengunjung_(p);
    awaliLokasi_(p);
    p.setProperty('PENGUNJUNG', String((Number(p.getProperty('PENGUNJUNG')) || 0) + 1));
    if (!p.getProperty('PENGUNJUNG_SEJAK')) p.setProperty('PENGUNJUNG_SEJAK', hariIni_());
    catatLokasi_(p, m.lokasi);
    return statistik_();
  });
}
/* Perkiraan lokasi pengunjung dari jaringan internetnya (functions/lokasi.js), dijumlahkan per bulan dan per kota.
   Alamat IP dan siapa pengunjungnya tidak pernah disimpan. Satu nilai properti paling besar 9 KB. */
function catatLokasi_(p, l) {
  try {
    l = l && typeof l === 'object' ? l : {};
    var rapi = function (v) { return bersih_(v, 40).replace(/[|<>"\\]/g, ''); }, negara = /^[A-Z][A-Z0-9]$/.test(teks_(l.negara)) ? teks_(l.negara) : '';
    var nama = 'LOKASI_' + hariIni_().slice(0, 7), isi = json_(p.getProperty(nama), {}), k = negara ? negara + '|' + rapi(l.wilayah) + '|' + rapi(l.kota) : '||';
    /* guru dan petugas yang sedang masuk: kecamatannya pasti, dari sekolah di akunnya */
    if (l.akun === true) k = 'ID|East Java|Sampang|@' + (MASTER.kecamatan.indexOf(teks_(l.kecamatan)) >= 0 ? teks_(l.kecamatan) : '');
    if (!isi[k] && JSON.stringify(isi).length > 8000) k = isi[negara + '||'] || JSON.stringify(isi).length < 8600 ? negara + '||' : '||';
    isi[k] = (isi[k] || 0) + 1;
    var h = '#' + hariIni_().slice(8); isi[h] = (isi[h] || 0) + 1; // kunjungan per tanggal
    p.setProperty(nama, JSON.stringify(isi));
    if (!p.getProperty('LOKASI_SEJAK')) p.setProperty('LOKASI_SEJAK', hariIni_());
  } catch (x) { /* penghitung pengunjung tetap jalan */ }
}
function lokasi_() {
  var semua = PropertiesService.getScriptProperties().getProperties(), h = { sejak: semua.LOKASI_SEJAK || '', pengunjung: Number(semua.PENGUNJUNG) || 0, pengunjungSejak: semua.PENGUNJUNG_SEJAK || '', bulan: {}, harian: {} };
  Object.keys(semua).forEach(function (k) {
    if (!/^LOKASI_\d{4}-\d{2}$/.test(k)) return;
    var b = k.slice(7), isi = json_(semua[k], {}), kota = {}, hari = {}, sisa = 0;
    Object.keys(isi).forEach(function (x) { if (x.charAt(0) === '#') { hari[x.slice(1)] = isi[x]; sisa -= isi[x]; } else { kota[x] = isi[x]; sisa += isi[x]; } });
    /* hari pertama: lokasi sempat dicatat sebelum hitungan per tanggal ada */
    if (sisa > 0 && h.sejak.slice(0, 7) === b) { var awal = h.sejak.slice(8); hari[awal] = (hari[awal] || 0) + sisa; }
    h.bulan[b] = kota; h.harian[b] = hari;
  });
  return h;
}
/* Sekali saja: kunjungan sebelum lokasi dicatat dimasukkan ke Kabupaten Sampang (keputusan pemilik situs, Desember 2026)
   dan disebar ke tanggal-tanggal sebelumnya, sebanding dengan karya yang sudah terbit dan seberapa sering karya itu dibuka.
   Rinciannya disimpan di LOKASI_LAMA supaya bisa ditelusuri atau dibatalkan. */
function awaliLokasi_(p) {
  if (p.getProperty('LOKASI_LAMA') !== null) return;
  try {
    var semua = p.getProperties(), tercatat = 0, HARI = 864e5, ubah = {}, sebar = {};
    var tglTeks = function (t) { return Utilities.formatDate(new Date(t), ZONA, 'yyyy-MM-dd'); }, siang = function (s) { return new Date(s + 'T12:00:00+07:00').getTime(); };
    Object.keys(semua).forEach(function (n) { if (!/^LOKASI_\d{4}-\d{2}$/.test(n)) return; var isi = json_(semua[n], {}); Object.keys(isi).forEach(function (x) { if (x.charAt(0) !== '#') tercatat += isi[x]; }); });
    var sisa = (Number(semua.PENGUNJUNG) || 0) - tercatat, akhir = siang(semua.LOKASI_SEJAK || hariIni_()) - HARI, bobot = {}, jumlah = 0;
    if (sisa > 0) {
      semua_().forEach(function (k) {
        if (!k.tglTerbit) return;
        var awal = siang(tglTeks(k.tglTerbit)), n = Math.round((akhir - awal) / HARI) + 1;
        for (var i = 0; i < n && i < 400; i++) { var t = tglTeks(awal + i * HARI), b = ((k.dilihat || 0) + 1) / n; bobot[t] = (bobot[t] || 0) + b; jumlah += b; }
      });
      if (!jumlah) { bobot[tglTeks(akhir)] = 1; jumlah = 1; }
      /* pembulatan: sisa pecahan terbesar mendapat tambahan satu, jadi jumlahnya tepat */
      var l = Object.keys(bobot).map(function (t) { var x = sisa * bobot[t] / jumlah; return { t: t, n: Math.floor(x), p: x - Math.floor(x) }; }), kurang = sisa - l.reduce(function (a, x) { return a + x.n; }, 0);
      l.sort(function (a, b) { return b.p - a.p || (a.t < b.t ? -1 : 1); }).forEach(function (x, i) { if (i < kurang) x.n++; if (x.n) sebar[x.t] = x.n; });
      Object.keys(sebar).forEach(function (t) {
        var nama = 'LOKASI_' + t.slice(0, 7), isi = ubah[nama] || (ubah[nama] = json_(semua[nama], {})), h = '#' + t.slice(8), s = 'ID|East Java|Sampang';
        isi[s] = (isi[s] || 0) + sebar[t]; isi[h] = (isi[h] || 0) + sebar[t];
      });
    }
    var tulis = { LOKASI_LAMA: JSON.stringify(sebar) };
    Object.keys(ubah).forEach(function (n) { tulis[n] = JSON.stringify(ubah[n]); });
    p.setProperties(tulis);
  } catch (x) { /* dicoba lagi pada kunjungan berikutnya */ }
}
/* Sekali saja: kunjungan yang tercatat sebelum penghitung pengunjung ada (dibuka dan diunduhnya
   halaman karya) ikut dijumlahkan, dan tanggal mulainya mundur ke karya pertama yang terbit. */
function awaliPengunjung_(p) {
  if (p.getProperty('PENGUNJUNG_LAMA') !== null) return;
  var lama = 0, awal = '';
  semua_().forEach(function (k) {
    lama += k.dilihat || 0;
    if (k.tglTerbit) { var t = Utilities.formatDate(new Date(k.tglTerbit), ZONA, 'yyyy-MM-dd'); if (!awal || t < awal) awal = t; }
  });
  p.setProperty('PENGUNJUNG_LAMA', String(lama));
  p.setProperty('PENGUNJUNG', String((Number(p.getProperty('PENGUNJUNG')) || 0) + lama));
  var sejak = p.getProperty('PENGUNJUNG_SEJAK');
  if (awal && (!sejak || awal < sejak)) p.setProperty('PENGUNJUNG_SEJAK', awal);
}
function statistik_() {
  var p = PropertiesService.getScriptProperties();
  return { pengunjung: Number(p.getProperty('PENGUNJUNG')) || 0, sejak: p.getProperty('PENGUNJUNG_SEJAK') || '' };
}

/* ---------- Nama sekolah: menyamakan tulisan guru dengan daftar sekolah resmi ---------- */

/* Sama dengan Sekolah.kunci di portal: huruf besar, spasi, tanda baca, "Negeri", dan awalan UPTD diabaikan. */
function kunciSekolah_(s) {
  return teks_(s).toLowerCase().replace(/\b(tk|sd|smp|mi|mts|sma|smk|ma|slb)\s*\.?\s*negeri\b/g, '$1n').replace(/[^a-z0-9]/g, '').replace(/^uptdn?(?=(tk|sd|smp)n)/, '').replace(/^uptd/, '');
}
/* Mengganti nama sekolah di profil akun guru dan di semua karyanya sekaligus.
   Yang diganti hanya tulisan yang sama (menurut kunciSekolah_) di kecamatan yang sama. */
function gantiSekolah_(m, siapa) {
  var kec = salah_(MASTER.kecamatan, teks_(m.kecamatan), 'Kecamatan'), baru = wajib_(m.baru, 80, 'Nama sekolah resmi'),
    kecBaru = teks_(m.kecamatanBaru) ? salah_(MASTER.kecamatan, teks_(m.kecamatanBaru), 'Kecamatan baru') : kec, k0 = kunciSekolah_(m.lama);
  if (!k0) tolak_('isian', 'Nama sekolah lama kosong.');
  var hasil = { kontributor: 0, karya: 0 };
  kunci_(function () {
    var cocok = function (s, k) { return k === kec && kunciSekolah_(s) === k0; }, ganti = { sekolah: baru, kecamatan: kecBaru };
    semuaKontributor_().forEach(function (p) { if (cocok(p.sekolah, p.kecamatan) && (p.sekolah !== baru || p.kecamatan !== kecBaru)) { ubah_('Kontributor', p._baris, ganti); hasil.kontributor++; } });
    semua_().forEach(function (k) { if (cocok(k.guru.sekolah, k.guru.kecamatan) && (k.guru.sekolah !== baru || k.guru.kecamatan !== kecBaru)) { ubah_('Karya', k._baris, ganti); hasil.karya++; } });
    if (hasil.kontributor || hasil.karya) barisLog_(siapa.pengguna, 'merapikan nama sekolah', teks_(m.lama) + ' (' + kec + ') menjadi ' + baru + ' (' + kecBaru + '), ' + hasil.kontributor + ' akun, ' + hasil.karya + ' karya');
  });
  segarkan_();
  return hasil;
}

/* ---------- Kontributor di dashboard ---------- */

function kontributor_() {
  var hitung = {}, belum = 0, surel = typeof kirimSurel_ === 'function';
  semua_().forEach(function (k) { if (k._kontributor) hitung[k._kontributor] = (hitung[k._kontributor] || 0) + 1; else if (!k.contoh) belum++; });
  return { belumBerakun: belum, surel: surel, sisaSurel: surel ? sisaSurel_() : 0, kontributor: semuaKontributor_().map(function (p) {
    return { id: p.id, pengguna: p.pengguna, nama: p.nama, sekolah: p.sekolah, kecamatan: p.kecamatan, kontak: p.kontak, email: p.email, nip: p.nip, aktif: p.aktif, wajibGanti: p.wajibGanti, google: !!p.google, punyaSandi: !!p._sandi, lengkap: lengkap_(p), karya: hitung[p.id] || 0, terdaftar: p.terdaftar, terakhirMasuk: p.terakhirMasuk, pesanWa: p.pesanWa, diingatkan: p.diingatkan, foto: p.foto };
  }), bukanGanda: bukanGanda_() };
}

/* Pasangan akun yang sudah diperiksa admin dan memang dua orang berbeda (id akun diurutkan, dipisah koma). */
function bukanGanda_() { var l = json_(PropertiesService.getScriptProperties().getProperty('BUKAN_GANDA'), []); return Array.isArray(l) ? l : []; }
function tandaiBukanGanda_(m, siapa) {
  var k = teks_(m.kunci);
  if (!/^[\w-]+(,[\w-]+)+$/.test(k) || k.length > 400) tolak_('isian', 'Pilihan akun tidak dikenali.');
  return kunci_(function () {
    var l = bukanGanda_().filter(function (x) { return x !== k; }); l.push(k);
    PropertiesService.getScriptProperties().setProperty('BUKAN_GANDA', JSON.stringify(l.slice(-300)));
    barisLog_(siapa.pengguna, 'menandai bukan akun ganda', k);
    return l.slice(-300);
  });
}

function kontributorAda_(id) {
  var p = semuaKontributor_().filter(function (x) { return x.id === teks_(id); })[0];
  if (!p) tolak_('tidak_ada', 'Akun kontributor tidak ditemukan.');
  return p;
}

/* Sandi sementara hanya dikembalikan sekali ke admin untuk dikirim lewat WhatsApp. */
function sandiKontributor_(m, siapa) {
  var sandi = acak_(10), isi = sandiAcak_(sandi);
  isi.wajib_ganti = 'ya'; isi.pesan_wa = '';
  var p = kunci_(function () {
    var x = kontributorAda_(m.id);
    ubah_('Kontributor', x._baris, isi);
    CacheService.getScriptCache().remove('gagal_k_' + sidik_(x.pengguna).slice(0, 24));
    barisLog_(siapa.pengguna, 'membuat sandi sementara kontributor', x.pengguna);
    return x;
  });
  return { id: p.id, nama: p.nama, pengguna: p.pengguna, kontak: p.kontak, sandi: sandi };
}

function ubahKontributor_(m, siapa) {
  kunci_(function () {
    var x = kontributorAda_(m.id), v = m.aktif === true;
    ubah_('Kontributor', x._baris, { aktif: v ? 'ya' : 'tidak' });
    barisLog_(siapa.pengguna, v ? 'mengaktifkan kontributor' : 'menonaktifkan kontributor', x.pengguna);
  });
  return true;
}

function tandaiWa_(m, siapa) {
  kunci_(function () { var x = kontributorAda_(m.id); ubah_('Kontributor', x._baris, { pesan_wa: teksWaktu_() }); });
  return true;
}

/* Kata sandi sementara dikirim langsung ke email guru lewat Gmail pemilik Spreadsheet (perlu berkas Surel.gs).
   Dashboard memanggilnya per kelompok kecil supaya tidak melewati batas waktu Apps Script.
   Kata sandi diganti dulu baru email dikirim, jadi email yang sampai selalu berisi sandi yang berlaku. */
var ALAMAT_AKUN = 'https://taneyan.com/halaman/akun';
function pesanAkun_(x, sandi, n) {
  return "Assalamu'alaikum Bapak/Ibu " + x.nama + ',\n\nTaneyan (Tempat Aneka Karya Pembelajaran) kini memakai akun guru.' +
    (n ? ' Semua karya yang pernah Bapak/Ibu kirim (' + n + ' karya) sudah dikumpulkan dalam satu akun.' : '') +
    '\n\nAlamat: ' + ALAMAT_AKUN + '\nNama pengguna: ' + x.pengguna + '\nKata sandi sementara: ' + sandi +
    '\n\nSetelah masuk, Bapak/Ibu diminta membuat kata sandi sendiri. Di Akun saya, Bapak/Ibu bisa melengkapi data, memantau status karya, dan mengirim karya baru.\n\nSalam,\nAdmin Taneyan';
}
function surelSandi_(m, siapa) {
  if (typeof kirimSurel_ !== 'function') tolak_('tutup', 'Kirim email otomatis belum dipasang. Tempel berkas Surel.gs dulu.');
  var ids = (Array.isArray(m.ids) ? m.ids : []).slice(0, 10).map(teks_), hitung = {}, hasil = [], sisa = sisaSurel_();
  semua_().forEach(function (k) { if (k._kontributor) hitung[k._kontributor] = (hitung[k._kontributor] || 0) + 1; });
  ids.forEach(function (id) {
    var x = semuaKontributor_().filter(function (y) { return y.id === id; })[0];
    if (!x) return hasil.push({ id: id, ok: false, pesan: 'Akun tidak ditemukan' });
    if (!x.aktif) return hasil.push({ id: id, ok: false, pesan: 'Akun nonaktif' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.email)) return hasil.push({ id: id, ok: false, pesan: 'Email kosong atau tidak sah' });
    if (sisa < 1) return hasil.push({ id: id, ok: false, pesan: 'Kuota email hari ini habis' });
    var sandi = acak_(10), isi = sandiAcak_(sandi);
    isi.wajib_ganti = 'ya'; isi.pesan_wa = '';
    kunci_(function () { var y = kontributorAda_(id); ubah_('Kontributor', y._baris, isi); CacheService.getScriptCache().remove('gagal_k_' + sidik_(y.pengguna).slice(0, 24)); });
    try { kirimSurel_(x.email, 'Akun guru Taneyan', pesanAkun_(x, sandi, hitung[x.id] || 0)); } catch (e) { return hasil.push({ id: id, ok: false, pesan: 'Email gagal dikirim, coba lagi nanti' }); }
    sisa--;
    kunci_(function () { var y = kontributorAda_(id); ubah_('Kontributor', y._baris, { pesan_wa: teksWaktu_() }); });
    hasil.push({ id: id, ok: true });
  });
  var n = hasil.filter(function (h) { return h.ok; }).length;
  if (n) barisLog_(siapa.pengguna, 'mengirim kata sandi lewat email', n + ' guru');
  return { hasil: hasil, sisa: sisa };
}

/* Satu guru terdata di dua akun (misalnya email salah ketik): semua karya akun "dari" pindah ke akun "ke",
   lalu akun "dari" dihapus. Data akun tujuan dipakai; yang kosong diisi dari akun lama. */
function gabungKontributor_(m, siapa) {
  if (!teks_(m.dari) || teks_(m.dari) === teks_(m.ke)) tolak_('isian', 'Pilih dua akun yang berbeda.');
  var n = kunci_(function () {
    var a = kontributorAda_(m.dari), b = kontributorAda_(m.ke), isi = {};
    ['nama', 'sekolah', 'kecamatan', 'kontak', 'kepegawaian', 'nip'].forEach(function (f) { if (!b[f] && a[f]) isi[f] = b[f] = a[f]; });
    if (!b.email && a.email && a.email !== a.pengguna) isi.email = b.email = a.email;
    if (!b.google && a.google) isi.google = b.google = a.google;
    if (!b.foto && a.foto) {
      var g = baca_('Sampul').filter(function (x) { return teks_(x.id) === '@' + a.id; })[0];
      if (g) { simpanSampul_('@' + b.id, teks_(g.gambar)); isi.foto = b.foto = 's' + Date.now(); }
    }
    if (Object.keys(isi).length) ubah_('Kontributor', b._baris, isi);
    var k = { kontributor: b.id }; salinProfil_(k, b);
    var pindah = semua_().filter(function (x) { return x._kontributor === a.id; });
    pindah.forEach(function (x) { ubah_('Karya', x._baris, k); });
    hapusBaris_('Kontributor', function (x) { return teks_(x.id) === a.id; });
    hapusBaris_('Sampul', function (x) { return teks_(x.id) === '@' + a.id; });
    barisLog_(siapa.pengguna, 'menggabungkan akun guru', a.pengguna + ' ke ' + b.pengguna + ', ' + pindah.length + ' karya');
    return pindah.length;
  });
  segarkan_();
  return { pindah: n };
}

/* Kiriman lama tanpa akun dikelompokkan per guru (email belajar.id, atau nomor WhatsApp bila email kosong).
   Satu guru mendapat satu akun, semua karyanya tetap ada dan ditautkan ke akun itu. */
/* Nama, sekolah, dan kecamatan di karya mengikuti akun pemiliknya, supaya satu guru tidak tercatat dengan beberapa ejaan. */
function samakanGuru_(u, p) { if (p.nama) u.guru = p.nama; if (p.sekolah) u.sekolah = p.sekolah; if (p.kecamatan) u.kecamatan = p.kecamatan; return u; }

/* Jalankan sekali dari editor Apps Script: nama sekolah dibakukan (UPTD SDN ...), lalu karya yang dulu dipindahkan ke akun
   tanpa diseragamkan mengikuti data akun gurunya. */
function seragamkanDataGuru() {
  var n = kunci_(function () {
    var akun = {}, jml = 0;
    semuaKontributor_().forEach(function (p) {
      var s = bakuSekolah_(p.sekolah);
      if (s !== p.sekolah) { ubah_('Kontributor', p._baris, { sekolah: s }); p.sekolah = s; }
      akun[p.id] = p;
    });
    semua_().forEach(function (k) {
      var p = akun[k._kontributor], u = p ? samakanGuru_({}, p) : { sekolah: bakuSekolah_(k.guru.sekolah) };
      if ((u.guru && u.guru !== k.guru.nama) || (u.sekolah && u.sekolah !== k.guru.sekolah) || (u.kecamatan && u.kecamatan !== k.guru.kecamatan)) { ubah_('Karya', k._baris, u); jml++; }
    });
    barisLog_('sistem', 'menyeragamkan data guru di karya', jml + ' karya');
    return jml;
  });
  segarkan_();
  beritahu_(n + ' karya diseragamkan dengan data akun gurunya.');
  return n;
}

function pindahkanLama_(m, siapa) {
  var hasil = kunci_(function () {
    var semua = semuaKontributor_(), karya = semua_().filter(function (k) { return !k._kontributor && !k.contoh; }), grup = {}, urut = [], lewati = 0;
    karya.forEach(function (k) {
      var kunci = k._email ? 'e:' + k._email.toLowerCase() : k._kontak ? 'w:' + k._kontak : '';
      if (!kunci) { lewati++; return; }
      if (!grup[kunci]) { grup[kunci] = []; urut.push(kunci); }
      grup[kunci].push(k);
    });
    var sampul = {};
    baca_('Sampul').forEach(function (b) { sampul[teks_(b.id)] = teks_(b.gambar); });
    var keluar = [], akunBaru = [];
    urut.forEach(function (kunci) {
      var daftar = grup[kunci].sort(function (a, b) { return b.tgl - a.tgl; }), t = daftar[0], email = t._email.toLowerCase();
      var p = semua.filter(function (x) { return (email && (x.email === email || x.pengguna === email)) || (!email && x.kontak === t._kontak); })[0], sandi = '';
      if (!p) {
        sandi = acak_(10);
        var isi = sandiAcak_(sandi), pengguna = email || ('wa' + t._kontak);
        p = { id: idKontributorBaru_(semua.concat(akunBaru)), pengguna: pengguna, nama: t.guru.nama, sekolah: bakuSekolah_(t.guru.sekolah), kecamatan: t.guru.kecamatan, kontak: t._kontak, email: email, kepegawaian: t._pegawai, nip: t._nip, foto: '', aktif: 'ya', terdaftar: teksWaktu_(), wajib_ganti: 'ya', garam: isi.garam, sandi: isi.sandi };
        var f = daftar.filter(function (k) { return k.foto && sampul[k.id + '#foto']; })[0];
        if (f) { simpanSampul_('@' + p.id, sampul[f.id + '#foto']); p.foto = 's' + Date.now(); }
        akunBaru.push(p);
      }
      daftar.forEach(function (k) { var u = { kontributor: p.id }; if (p.foto) u.foto = p.foto; samakanGuru_(u, p); ubah_('Karya', k._baris, u); });
      keluar.push({ id: p.id, nama: p.nama, pengguna: p.pengguna, kontak: p.kontak, karya: daftar.length, sandi: sandi });
    });
    if (akunBaru.length) tambah_('Kontributor', akunBaru);
    barisLog_(siapa.pengguna, 'memindahkan kiriman lama ke akun', karya.length - lewati + ' karya, ' + akunBaru.length + ' akun baru');
    return { akun: keluar, lewati: lewati };
  });
  segarkan_();
  return hasil;
}

/* ---------- Masuk dashboard dengan Google ---------- */

function masukGoogleDasbor_(m) {
  var g = akunGoogle_(m.kredensial), a = daftarAkun_().filter(function (x) { return x.aktif && x.email && x.email === g.email; })[0];
  if (!a) tolak_('login', 'Akun Google ' + g.email + ' belum terdaftar sebagai petugas. Minta admin menambahkan email ini di Akun dan akses.');
  if (!a._sandi) tolak_('login', 'Akun ini belum siap. Minta admin membuat kata sandi sementara.');
  a.wajibGanti = false;
  var s = buatSesi_(a);
  catat_(a.pengguna, 'masuk dengan Google', '');
  return s;
}

/* ---------- Akun dan sesi ---------- */

function rapiNama_(v) { return teks_(v).toLowerCase().slice(0, 40); }

function rapiSandi_(v) {
  var s = String(v === undefined || v === null ? '' : v);
  if (s.length < SANDI_MIN || s.length > 100) tolak_('isian', 'Kata sandi minimal ' + SANDI_MIN + ' karakter.');
  if (s !== s.trim()) tolak_('isian', 'Kata sandi tidak boleh diawali atau diakhiri spasi.');
  return s;
}

function sandiAcak_(sandi) {
  var garam = sidik_(Utilities.getUuid()).slice(0, 32);
  return { garam: garam, sandi: sidikSandi_(sandi, garam), sandi_baru: '' };
}

/* Batas 8 kali salah per nama dalam 10 menit. */
function jagaCoba_(kunci, cek, pesan) {
  var simpan = CacheService.getScriptCache(), k = 'gagal_' + kunci, n = Number(simpan.get(k) || 0);
  if (n >= 8) tolak_('terkunci', 'Terlalu banyak percobaan. Coba lagi 10 menit lagi.');
  var hasil = cek();
  if (!hasil) { simpan.put(k, String(n + 1), 600); tolak_('login', pesan); }
  simpan.remove(k);
  return hasil;
}

/* Peran yang tidak dikenal dianggap pimpinan, yaitu hanya melihat. */
function bentukAkun_(a) {
  var p = teks_(a.peran).toLowerCase(), j = teks_(a.jenjang).toUpperCase().split(/[\s,;]+/).filter(function (x) { return MASTER.jenjang.hasOwnProperty(x); });
  return { _baris: a._baris, _garam: teks_(a.garam), _sandi: teks_(a.sandi), pengguna: teks_(a.pengguna).toLowerCase(), nama: teks_(a.nama) || teks_(a.pengguna), peran: p === 'admin' || p === 'kurator' ? p : 'pimpinan', jenjang: p === 'kurator' ? j : [], aktif: ya_(a.aktif), wajibGanti: ya_(a.wajib_ganti), email: teks_(a.email).toLowerCase() };
}

function daftarAkun_() { return baca_('Akun').filter(function (a) { return teks_(a.pengguna); }).map(function (a) { var h = bentukAkun_(a); h._baru = teks_(a.sandi_baru); return h; }); }

/* Sesi disimpan di Script Properties (SESI_...) supaya tidak hilang; cache hanya mempercepat pembacaan.
   Yang disimpan hanya sidik token, bukan tokennya. */
function simpanSesi_(token, s) {
  var k = sidik_(token); s.tetap = 1;
  PropertiesService.getScriptProperties().setProperty('SESI_' + k, JSON.stringify(s));
  CacheService.getScriptCache().put('sesi_' + k, JSON.stringify(s), LAMA_SESI);
}
function ambilSesi_(token) {
  var k = sidik_(token), c = CacheService.getScriptCache(), isi = c.get('sesi_' + k);
  if (!isi) { isi = PropertiesService.getScriptProperties().getProperty('SESI_' + k); if (isi) c.put('sesi_' + k, isi, LAMA_SESI); }
  var s = isi ? json_(isi, null) : null;
  return s && Date.now() - s.t < UMUR_SESI ? s : null;
}
function hapusSesi_(token) {
  var k = sidik_(String(token || ''));
  PropertiesService.getScriptProperties().deleteProperty('SESI_' + k);
  CacheService.getScriptCache().remove('sesi_' + k);
}
/* sesi yang setahun tidak dipakai dibuang setiap ada yang masuk */
function bersihkanSesi_() {
  var p = PropertiesService.getScriptProperties(), semua = p.getProperties();
  Object.keys(semua).forEach(function (k) { if (k.indexOf('SESI_') === 0 && !(Date.now() - (json_(semua[k], {}) || {}).t < UMUR_SESI)) p.deleteProperty(k); });
}

function buatSesi_(a) {
  var token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  bersihkanSesi_();
  simpanSesi_(token, { pengguna: a.pengguna, cap: a._sandi.slice(0, 12), t: Date.now() });
  return { token: token, pengguna: a.pengguna, nama: a.nama, peran: a.peran, jenjang: a.jenjang, wajibGanti: a.wajibGanti, habis: Date.now() + UMUR_SESI };
}

function masuk_(m) {
  var nama = rapiNama_(m.pengguna);
  var cari = function () { return daftarAkun_().filter(function (x) { return nama && x.pengguna === nama && x.aktif; })[0]; };
  var a = jagaCoba_(sidik_(nama).slice(0, 24), function () {
    var x = cari();
    // Cadangan bila sandi_baru diisi dari perangkat yang tidak memicu onEdit.
    if (x && x._baru && terapkanSandiSel_(x._baris)) x = cari();
    var h = sidikSandi_(String(m.sandi || '').slice(0, 200), x && x._garam ? x._garam : 'kosong');
    return x && x._sandi && h === x._sandi ? x : null;
  }, 'Nama pengguna atau kata sandi tidak cocok. Periksa lagi, lalu coba masuk.');
  var s = buatSesi_(a);
  catat_(a.pengguna, 'masuk', '');
  return s;
}

/* Sesi gugur bila akun dinonaktifkan atau sandinya diganti. Peran selalu dibaca ulang dari Spreadsheet. */
function periksaSesi_(token) {
  var s = /^[0-9a-f]{64}$/.test(String(token || '')) ? ambilSesi_(String(token)) : null;
  if (s) {
    var a = daftarAkun_().filter(function (x) { return x.pengguna === s.pengguna && x.aktif; })[0];
    if (a && a._sandi && a._sandi.slice(0, 12) === s.cap) {
      if (!s.tetap || Date.now() - s.t >= 86400000) { s.t = Date.now(); simpanSesi_(String(token), s); }
      return a;
    }
    hapusSesi_(token);
  }
  tolak_('sesi', 'Sesi berakhir. Masuk lagi.');
}

function keluar_(m, siapa) {
  hapusSesi_(m.token);
  catat_(siapa.pengguna, 'keluar', '');
  return true;
}

function gantiSandi_(m, siapa) {
  jagaCoba_('ganti_' + sidik_(siapa.pengguna).slice(0, 24), function () { return sidikSandi_(String(m.lama || '').slice(0, 200), siapa._garam) === siapa._sandi; }, 'Kata sandi lama salah.');
  var baru = rapiSandi_(m.baru);
  if (baru === String(m.lama)) tolak_('isian', 'Pilih kata sandi yang berbeda dari yang lama.');
  var isi = sandiAcak_(baru);
  isi.wajib_ganti = '';
  kunci_(function () { ubah_('Akun', siapa._baris, isi); barisLog_(siapa.pengguna, 'ganti kata sandi', ''); });
  hapusSesi_(m.token);
  siapa._sandi = isi.sandi; siapa.wajibGanti = false;
  return buatSesi_(siapa);
}

/* ---------- Dashboard ---------- */

function data_(m, siapa) {
  return { siapa: { pengguna: siapa.pengguna, nama: siapa.nama, peran: siapa.peran, jenjang: siapa.jenjang }, pengaturan: pengaturan_(), karya: semua_().map(function (k) { return ringkasDasbor_(k, siapa); }),
    usulan: siapa.peran === 'admin' ? semuaUsulan_().filter(function (u) { return u.status === 'menunggu'; }).length : 0,
    cerita: semuaCerita_().map(function (c) { return { karya: c.karya, status: c.status, t: c.dikirim }; }),
    galeri: siapa.peran === 'admin' ? semuaGaleri_().filter(function (x) { return x.status === 'menunggu'; }).length : 0,
    notif: siapa.peran === 'admin' ? infoNotif_() : null,
    tantangan: semuaTantangan_().map(publikTantangan_), cadangan: siapa.peran === 'admin' ? infoCadangan_() : null };
}

function tinjau_(m, siapa) {
  var k = cari_(m.id), h = ringkasDasbor_(k, siapa);
  h.isi = k.isi(); h.lisensi = k.lisensi; h.catatan = k.catatan; h.riwayat = k.riwayat;
  if (h.boleh) { h.kontak = k._kontak; h.nip = k._nip; h.email = k._email; h.kepegawaian = k._pegawai; }
  return h;
}

function berkasTinjau_(m) { return isiBerkas_(cari_(m.id)); }

function nilai_(m, siapa) {
  var p = salah_(['terbit', 'revisi', 'ditolak'], m.putusan, 'Keputusan'), n = {}, kurang = false, c = bersih_(m.catatan, 600);
  ['kurikulum', 'isi', 'sajian', 'mendalam'].forEach(function (x) {
    var v = m.nilai && Number(m.nilai[x]);
    if ([1, 2, 3, 4].indexOf(v) < 0) tolak_('isian', 'Isi keempat aspek penilaian terlebih dahulu.');
    n[x] = v; if (v === 1) kurang = true;
  });
  if (p !== 'terbit' && c.length < 10) tolak_('isian', 'Tulis catatan agar guru tahu apa yang perlu diperbaiki.');
  if (p === 'terbit' && kurang) tolak_('isian', 'Karya dengan nilai Kurang belum bisa diterbitkan. Minta revisi atau ubah penilaian.');
  var karya = kunci_(function () {
    var k = cari_(m.id);
    if (!boleh_(siapa, k)) tolak_('akses', 'Karya ini di luar jenjang yang Anda periksa.');
    if (k.status !== 'baru' || Number(m.versi) !== k.riwayat.length) tolak_('bentrok', 'Karya ini sudah berubah sejak Anda membukanya. Muat ulang untuk melihat yang terbaru.');
    var aksi = { terbit: 'Karya diterbitkan', revisi: 'Diminta revisi', ditolak: 'Tidak diterbitkan' }[p];
    ubah_('Karya', k._baris, { status: p, nilai_kurikulum: n.kurikulum, nilai_isi: n.isi, nilai_sajian: n.sajian, nilai_mendalam: n.mendalam, catatan: c, kurator: siapa.nama, terbit: p === 'terbit' ? teksWaktu_() : '',
      riwayat: JSON.stringify(k.riwayat.concat({ t: Date.now(), oleh: siapa.nama, aksi: aksi, catatan: c }).slice(-60)) });
    barisLog_(siapa.pengguna, aksi, k.id + ' ' + k.judul);
    return k;
  });
  segarkan_();
  if (p === 'terbit') terbitkanSitus_();
  var surel = p === 'terbit' ? surel_(emailGuru_(karya), 'Karya Anda diterbitkan di Taneyan', suratKarya_(karya, 'sudah diterbitkan di Taneyan dan kini bisa dipakai guru lain di Kabupaten Sampang', c))
    : surel_(emailGuru_(karya), p === 'revisi' ? 'Karya Anda perlu diperbaiki sebelum terbit di Taneyan' : 'Hasil pemeriksaan karya Anda di Taneyan', suratPutusan_(karya, p, c));
  if (surel) tandaiKabar_(karya.id, siapa, 'Guru dikabari lewat email');
  return { surel: surel };
}

/* Mencatat bahwa guru sudah dikabari lewat WhatsApp tentang keputusan terakhir. Pesannya dikirim dari HP petugas. */
function kabari_(m, siapa) {
  kunci_(function () {
    var k = cari_(m.id);
    if (!boleh_(siapa, k)) tolak_('akses', 'Karya ini di luar jenjang yang Anda periksa.');
    if (['terbit', 'revisi', 'ditolak'].indexOf(k.status) < 0) tolak_('status', 'Karya ini belum diputuskan.');
    ubah_('Karya', k._baris, { riwayat: JSON.stringify(k.riwayat.concat({ t: Date.now(), oleh: siapa.nama, aksi: 'Guru dikabari lewat WhatsApp', status: k.status }).slice(-60)) });
  });
  return true;
}

function pilihan_(m, siapa) {
  var v = m.nilai === true, karya = kunci_(function () {
    var k = terbit_(m.id);
    ubah_('Karya', k._baris, { pilihan: v ? 'ya' : '' });
    barisLog_(siapa.pengguna, v ? 'menjadikan pilihan kurator' : 'menghapus dari pilihan kurator', k.id + ' ' + k.judul);
    return k;
  });
  segarkan_();
  var surel = v && !karya.pilihan && surel_(emailGuru_(karya), 'Selamat, karya Anda menjadi Pilihan Kurator Taneyan', suratKarya_(karya, 'terpilih menjadi Pilihan Kurator dan kini tampil di bagian atas beranda Taneyan', ''));
  if (surel) tandaiKabar_(karya.id, siapa, 'Guru dikabari lewat email: pilihan kurator');
  return { pilihan: v, surel: surel };
}

/* Admin mengganti gambar sampul, misalnya karya lama yang sampulnya terpotong saat diunggah. */
function gantiSampul_(m, siapa) {
  var s = sampulSah_(m.sampul), versi = 's' + Date.now();
  if (!s) tolak_('isian', 'Pilih gambar sampul terlebih dahulu.');
  kunci_(function () {
    var k = cari_(m.id);
    simpanSampul_(k.id, s);
    ubah_('Karya', k._baris, { sampul: versi, riwayat: JSON.stringify(k.riwayat.concat({ t: Date.now(), oleh: siapa.nama, aksi: 'Gambar sampul diganti admin' }).slice(-60)) });
    barisLog_(siapa.pengguna, 'mengganti sampul karya', k.id + ' ' + k.judul);
  });
  segarkan_();
  terbitkanSitus_();
  return { sampul: versi };
}

function tarik_(m, siapa) {
  kunci_(function () {
    var k = cari_(m.id);
    if (k.status === 'baru') return;
    ubah_('Karya', k._baris, { status: 'baru', terbit: '', pilihan: '', riwayat: JSON.stringify(k.riwayat.concat({ t: Date.now(), oleh: siapa.nama, aksi: 'Dikembalikan ke antrean' }).slice(-60)) });
    barisLog_(siapa.pengguna, 'mengembalikan ke antrean', k.id + ' ' + k.judul);
  });
  segarkan_();
  terbitkanSitus_();
  return true;
}

function hapusBaris_(nama, saring) {
  var l = lembar_(nama), buang = baca_(nama).filter(saring);
  buang.reverse().forEach(function (b) { l.deleteRow(b._baris); });
  SpreadsheetApp.flush();
  return buang;
}

/* Berkas di Drive masuk tempat sampah, masih bisa dipulihkan selama 30 hari. */
function hapus_(m, siapa) {
  var k = kunci_(function () {
    var x = cari_(m.id);
    hapusBaris_('Karya', function (b) { return teks_(b.id) === x.id; });
    hapusBaris_('Sampul', function (b) { return teks_(b.id).split('#')[0] === x.id; }); // foto akun (@...) tetap
    barisLog_(siapa.pengguna, 'menghapus karya', x.id + ' ' + x.judul + ', ' + x.guru.nama);
    return x;
  });
  buangBerkas_(k._berkas);
  segarkan_();
  if (k.status === 'terbit') terbitkanSitus_();
  return true;
}

function akun_() {
  return daftarAkun_().map(function (a) { return { pengguna: a.pengguna, nama: a.nama, peran: a.peran, jenjang: a.jenjang, aktif: a.aktif, wajibGanti: a.wajibGanti, punyaSandi: !!a._sandi, email: a.email }; });
}

function tambahAkun_(m, siapa) {
  var u = rapiNama_(m.pengguna), p = salah_(['admin', 'kurator', 'pimpinan'], m.peran, 'Peran'), nama = wajib_(m.nama, 60, 'Nama lengkap');
  if (!/^[a-z0-9][a-z0-9._]{2,29}$/.test(u)) tolak_('isian', 'Nama pengguna 3 sampai 30 karakter: huruf kecil, angka, titik, atau garis bawah.');
  var j = (Array.isArray(m.jenjang) ? m.jenjang : []).filter(function (x) { return MASTER.jenjang.hasOwnProperty(x); });
  if (p === 'kurator' && !j.length) tolak_('isian', 'Pilih minimal satu jenjang untuk kurator.');
  var d = sandiAcak_(rapiSandi_(m.sandi));
  d.pengguna = u; d.nama = nama; d.peran = p; d.jenjang = p === 'kurator' ? j.join(',') : ''; d.aktif = 'ya'; d.wajib_ganti = 'ya';
  kunci_(function () {
    if (daftarAkun_().some(function (a) { return a.pengguna === u; })) tolak_('isian', 'Nama pengguna sudah dipakai. Pilih yang lain.');
    tambah_('Akun', [d]);
    barisLog_(siapa.pengguna, 'menambah akun', u + ' (' + p + ')');
  });
  return true;
}

function akunLain_(pengguna, siapa) {
  var u = rapiNama_(pengguna), a = daftarAkun_().filter(function (x) { return x.pengguna === u; })[0];
  if (!a) tolak_('tidak_ada', 'Akun tidak ditemukan.');
  if (a.pengguna === siapa.pengguna) tolak_('akses', 'Akun sendiri tidak bisa diubah dari sini.');
  return a;
}

function ubahAkun_(m, siapa) {
  kunci_(function () {
    if (m.email !== undefined) {
      var u = rapiNama_(m.pengguna), x = daftarAkun_().filter(function (y) { return y.pengguna === u; })[0], e = teks_(m.email).toLowerCase();
      if (!x) tolak_('tidak_ada', 'Akun tidak ditemukan.');
      if (e && !/^[^\s@=+\-'"][^\s@]*@[^\s@]+\.[^\s@]+$/.test(e)) tolak_('isian', 'Email Google tidak sesuai.');
      if (e && daftarAkun_().some(function (y) { return y.pengguna !== u && y.email === e; })) tolak_('isian', 'Email ini sudah dipakai akun petugas lain.');
      ubah_('Akun', x._baris, { email: e });
      barisLog_(siapa.pengguna, 'mengatur email Google akun', u);
      return;
    }
    var a = akunLain_(m.pengguna, siapa), v = m.aktif === true;
    ubah_('Akun', a._baris, { aktif: v ? 'ya' : 'tidak' });
    barisLog_(siapa.pengguna, v ? 'mengaktifkan akun' : 'menonaktifkan akun', a.pengguna);
  });
  return true;
}

/* Sandi sementara hanya dikembalikan sekali ke admin dan tidak disimpan sebagai teks. */
function sandiAkun_(m, siapa) {
  var sandi = acak_(10), isi = sandiAcak_(sandi);
  isi.wajib_ganti = 'ya';
  kunci_(function () {
    var a = akunLain_(m.pengguna, siapa);
    ubah_('Akun', a._baris, isi);
    CacheService.getScriptCache().remove('gagal_' + sidik_(a.pengguna).slice(0, 24));
    barisLog_(siapa.pengguna, 'membuat kata sandi sementara', a.pengguna);
  });
  return { sandi: sandi };
}

/* Banner beranda: judul, keterangan, tautan tujuan, tombol, warna, batas tanggal, dan gambar opsional.
   Kosongkan judul untuk menyembunyikan banner. */
function simpanBanner_(m, siapa) {
  var judul = bersih_(m.judul, 80), baru = { banner_judul: judul, banner_teks: bersih_(m.teks, 160), banner_tombol: bersih_(m.tombol, 30),
    banner_tautan: judul || teks_(m.tautan) ? tautan_(m.tautan) : '', banner_warna: WARNA_BANNER.indexOf(teks_(m.warna)) >= 0 ? teks_(m.warna) : 'hijau', banner_sampai: teks_(m.sampai) };
  if (baru.banner_sampai && !/^\d{4}-\d{2}-\d{2}$/.test(baru.banner_sampai)) tolak_('isian', 'Tanggal selesai tidak dikenali.');
  var gambar = m.hapusGambar === true ? '' : sampulSah_(m.gambar);
  kunci_(function () {
    if (gambar || m.hapusGambar === true) { simpanSampul_('#banner', gambar); baru.banner_gambar = gambar ? 's' + Date.now() : ''; }
    var ada = {};
    baca_('Pengaturan').forEach(function (b) { ada[teks_(b.kunci)] = b._baris; });
    Object.keys(baru).forEach(function (k) { if (ada[k]) ubah_('Pengaturan', ada[k], { nilai: baru[k] }); else tambah_('Pengaturan', [{ kunci: k, nilai: baru[k], keterangan: '' }]); });
    barisLog_(siapa.pengguna, judul ? 'mengubah banner beranda' : 'menyembunyikan banner beranda', judul ? judul + ' -> ' + baru.banner_tautan : '');
  });
  segarkan_();
  return pengaturan_();
}

function simpanPengaturan_(m, siapa) {
  var t = parseInt(m.target, 10);
  if (!(t >= 1 && t <= 500)) tolak_('isian', 'Target diisi angka 1 sampai 500.');
  var baru = { target_kecamatan: String(t), pengumpulan: m.terima === true ? 'buka' : 'tutup', pengumuman: bersih_(m.pengumuman, 200) };
  if (m.surelNotif !== undefined) {
    var alamat = teks_(m.surelNotif).split(/[\s,;]+/).filter(String);
    if (alamat.length > 5 || !alamat.every(suratSah_)) tolak_('isian', 'Isi alamat email yang benar, paling banyak 5, dipisahkan dengan koma.');
    baru.surel_notif = alamat.join(', ').toLowerCase();
  }
  kunci_(function () {
    var ada = {};
    baca_('Pengaturan').forEach(function (b) { ada[teks_(b.kunci)] = b._baris; });
    Object.keys(baru).forEach(function (k) { if (ada[k]) ubah_('Pengaturan', ada[k], { nilai: baru[k] }); else tambah_('Pengaturan', [{ kunci: k, nilai: baru[k], keterangan: '' }]); });
    barisLog_(siapa.pengguna, 'mengubah pengaturan', JSON.stringify(baru));
  });
  segarkan_();
  return pengaturan_();
}

function log_() {
  return baca_('Log').slice(-200).reverse().map(function (b) { return { waktu: b.waktu instanceof Date ? teksWaktu_(b.waktu) : teks_(b.waktu), pelaku: teks_(b.pelaku), aksi: teks_(b.aksi), rincian: teks_(b.rincian) }; });
}

/* Karya contoh untuk keperluan demo. Ditandai di kolom contoh dan bisa dihapus sekaligus. */
function imporContoh_(m, siapa) {
  var d = (Array.isArray(m.karya) ? m.karya : []).slice(0, 80);
  var n = kunci_(function () {
    var ada = semua_(), klien = {}, id = {}, kode = {};
    ada.forEach(function (k) { klien[k._klien] = id[k.id] = kode[k._kode] = true; });
    var baris = [];
    d.forEach(function (k, i) {
      var kl = 'contoh-' + (i + 1), g = k.guru || {}, n = k.nilai || {}, kd;
      if (klien[kl]) return;
      do { kd = acak_(8); } while (kode[kd]);
      kode[kd] = true;
      baris.push({ id: /^[0-9A-Z]{4,12}$/.test(k.id) && !id[k.id] ? k.id : acak_(6), kode: kd, status: salah_(MASTER.status, k.status, 'Status'), jenis: salah_(MASTER.jenis, k.jenis, 'Jenis karya'),
        judul: wajib_(k.judul, 80, 'Judul'), jenjang: salah_(Object.keys(MASTER.jenjang), k.jenjang, 'Jenjang'), kelas: bersih_(k.kelas, 30), mapel: bersih_(k.mapel, 60), topik: bersih_(k.topik, 80), deskripsi: bersih_(k.deskripsi, 400), tujuan: bersih_(k.tujuan, 400),
        guru: bersih_(g.nama, 80), sekolah: bakuSekolah_(bersih_(g.sekolah, 80)), kecamatan: salah_(MASTER.kecamatan, g.kecamatan, 'Kecamatan'), kontak: bersih_(g.kontak, 80), lisensi: salah_(MASTER.lisensi, k.lisensi, 'Izin'),
        sumber: k.isi && k.isi.sumber === 'formulir' ? 'formulir' : 'bawaan', rencana: k.isi && k.isi.sumber === 'formulir' ? JSON.stringify(k.isi).slice(0, 45000) : '', isi_contoh: k.isi && k.isi.sumber === 'formulir' ? '' : JSON.stringify(k.isi || {}).slice(0, 45000),
        dikirim: teksWaktu_(new Date(Number(k.tgl) || Date.now())), terbit: k.status === 'terbit' ? teksWaktu_(new Date(Number(k.tglTerbit) || Date.now())) : '',
        nilai_kurikulum: n.kurikulum || '', nilai_isi: n.isi || '', nilai_sajian: n.sajian || '', nilai_mendalam: n.mendalam || '', catatan: bersih_(k.catatan, 600), kurator: k.status === 'baru' ? '' : 'Kurator Contoh',
        dipakai: parseInt(k.dipakai, 10) || 0, dilihat: parseInt(k.dilihat, 10) || 0, pilihan: k.pilihan ? 'ya' : '', contoh: 'ya', riwayat: JSON.stringify(Array.isArray(k.riwayat) ? k.riwayat : []).slice(0, 45000), id_klien: kl });
    });
    tambah_('Karya', baris);
    barisLog_(siapa.pengguna, 'memuat karya contoh', baris.length + ' karya');
    return baris.length;
  });
  segarkan_();
  return { jumlah: n };
}

function hapusContoh_(m, siapa) {
  var n = kunci_(function () {
    var b = hapusBaris_('Karya', function (x) { return ya_(x.contoh) && /^contoh-\d+$/.test(teks_(x.id_klien)); }), id = {};
    b.forEach(function (x) { id[teks_(x.id)] = true; });
    hapusBaris_('Sampul', function (x) { return id[teks_(x.id).split('#')[0]]; });
    barisLog_(siapa.pengguna, 'menghapus karya contoh', b.length + ' karya');
    return b.length;
  });
  segarkan_();
  return { jumlah: n };
}

/* ---------- Ganti sandi lewat Spreadsheet ---------- */

function onEdit(e) {
  if (!e || !e.range) return;
  var l = e.range.getSheet();
  if (l.getName() !== 'Akun' && l.getName() !== 'Kontributor') return;
  var k = kepala_(l).indexOf('sandi_baru') + 1, pesan = [];
  if (!k || e.range.getColumn() > k || e.range.getLastColumn() < k) return;
  for (var b = Math.max(2, e.range.getRow()); b <= e.range.getLastRow(); b++) {
    try { var siapa = sandiDariSel_(l, b); if (siapa) pesan.push('Kata sandi ' + siapa + ' diganti.'); } catch (x) { pesan.push('Baris ' + b + ': ' + x.message); }
  }
  if (pesan.length) e.source.toast(pesan.slice(0, 4).join('\n'), 'Taneyan', 8);
}

/* Mengembalikan nama akun bila sandinya diganti. Sel selalu dikosongkan, juga bila isinya ditolak. */
function sandiDariSel_(l, baris) {
  var kepala = kepala_(l), lihat = l.getRange(baris, 1, 1, kepala.length).getDisplayValues()[0], o = {};
  kepala.forEach(function (k, j) { o[k] = teks_(lihat[j]); });
  if (!o.sandi_baru) return '';
  var tulis = function (d) { Object.keys(d).forEach(function (k) { var j = kepala.indexOf(k); if (j >= 0) l.getRange(baris, j + 1, 1, 1).setNumberFormat('@').setValues([[d[k]]]); }); };
  tulis({ sandi_baru: '' });
  if (!o.pengguna) tolak_('isian', 'Isi kolom pengguna dulu.');
  var d = sandiAcak_(rapiSandi_(o.sandi_baru)), kontributor = l.getName() === 'Kontributor';
  d.wajib_ganti = kontributor ? 'ya' : '';
  if (!o.aktif) d.aktif = 'ya';
  if (!kontributor && !o.peran) d.peran = 'pimpinan';
  if (!o.nama) d.nama = o.pengguna;
  CacheService.getScriptCache().remove((kontributor ? 'gagal_k_' : 'gagal_') + sidik_(o.pengguna.toLowerCase()).slice(0, 24));
  tulis(d);
  return o.pengguna;
}

function terapkanSandiKontributor_(baris) {
  try { return !!kunci_(function () { var h = sandiDariSel_(lembar_('Kontributor'), baris); SpreadsheetApp.flush(); return h; }); } catch (x) { if (x.tolak) return false; throw x; }
}

function terapkanSandiSel_(baris) {
  try { return !!kunci_(function () { var h = sandiDariSel_(lembar_('Akun'), baris); SpreadsheetApp.flush(); return h; }); } catch (x) { if (x.tolak) return false; throw x; }
}

/* ---------- Cerita dari kelas: guru yang memakai karya menulis pengalamannya, tampil setelah disetujui admin ---------- */

function bentukCerita_(b) {
  return { _baris: b._baris, id: teks_(b.id), karya: teks_(b.karya), nama: teks_(b.nama), sekolah: teks_(b.sekolah), isi: teks_(b.isi), status: teks_(b.status) || 'menunggu',
    dikirim: milidetik_(b.dikirim), diputuskan: milidetik_(b.diputuskan), oleh: teks_(b.oleh), kontributor: teks_(b.kontributor) };
}
function semuaCerita_() { return baca_('Cerita').filter(function (b) { return teks_(b.id); }).map(bentukCerita_); }
function ceritaTampil_(id) {
  return semuaCerita_().filter(function (c) { return c.karya === id && c.status === 'tampil'; }).sort(function (a, b) { return b.dikirim - a.dikirim; }).slice(0, 30)
    .map(function (c) { return { nama: c.nama, sekolah: c.sekolah, isi: c.isi, t: c.dikirim }; });
}

/* Guru yang masuk memakai nama dan sekolah dari akunnya. Satu perangkat satu cerita per karya dalam sehari. */
function kirimCerita_(m) {
  if (teks_(m.situs)) tolak_('isian', 'Cerita tidak bisa diproses.'); // kolom jebakan untuk robot
  var alat = teks_(m.perangkat), p = null;
  if (!/^[0-9a-f-]{32,40}$/.test(alat)) tolak_('permintaan', 'Muat ulang halaman, lalu coba lagi.');
  var k = terbit_(m.id);
  if (teks_(m.token)) { try { p = sesiKontributor_(m.token, true, true); } catch (x) { if (!x.tolak) throw x; } }
  if (p && k._kontributor === p.id) tolak_('isian', 'Cerita ditulis oleh guru lain yang memakai karya ini di kelasnya.');
  var nama = p && p.nama ? p.nama : wajib_(m.nama, 80, 'Nama'), sekolah = p && p.sekolah ? p.sekolah : bakuSekolah_(wajib_(m.sekolah, 80, 'Nama sekolah')), isi = wajib_(m.isi, 500, 'Cerita');
  if (isi.length < 15) tolak_('isian', 'Ceritakan sedikit lebih panjang, paling sedikit 15 huruf.');
  var c = CacheService.getScriptCache(), kc = 'cerita_' + k.id + '_' + sidik_(alat).slice(0, 20);
  if (c.get(kc)) tolak_('isian', 'Cerita dari perangkat ini untuk karya ini sudah terkirim dan sedang diperiksa admin.');
  batas_('cerita', 60, 600);
  kunci_(function () {
    var ada = semuaCerita_(), id;
    do { id = acak_(8); } while (ada.some(function (x) { return x.id === id; }));
    tambah_('Cerita', [{ id: id, karya: k.id, nama: nama, sekolah: sekolah, isi: isi, status: 'menunggu', dikirim: teksWaktu_(), kontributor: p ? p.id : '' }]);
  });
  c.put(kc, '1', 86400);
  return true;
}

function cerita_() {
  var karya = {}, batas = Date.now() - 60 * 864e5;
  semua_().forEach(function (k) { karya[k.id] = k; });
  return semuaCerita_().filter(function (c) { return c.status === 'menunggu' || c.status === 'tampil' || c.diputuskan > batas; })
    .sort(function (a, b) { return (a.status === 'menunggu' ? 0 : 1) - (b.status === 'menunggu' ? 0 : 1) || (a.status === 'menunggu' ? a.dikirim - b.dikirim : b.diputuskan - a.diputuskan); }).slice(0, 300)
    .map(function (c) { var k = karya[c.karya]; return { id: c.id, karya: c.karya, judul: k ? k.judul : '', guru: k ? k.guru.nama : '', nama: c.nama, sekolah: c.sekolah, isi: c.isi, status: c.status, dikirim: c.dikirim, diputuskan: c.diputuskan, oleh: c.oleh }; });
}

function putuskanCerita_(m, siapa) {
  var st = salah_(['tampil', 'ditolak'], m.status, 'Keputusan');
  kunci_(function () {
    var c = semuaCerita_().filter(function (x) { return x.id === teks_(m.id); })[0];
    if (!c) tolak_('tidak_ada', 'Cerita tidak ditemukan.');
    ubah_('Cerita', c._baris, { status: st, diputuskan: teksWaktu_(), oleh: siapa.pengguna });
    barisLog_(siapa.pengguna, st === 'tampil' ? 'menampilkan cerita dari kelas' : 'menyembunyikan cerita dari kelas', c.karya + ' dari ' + c.nama);
  });
  return cerita_();
}

/* ---------- Email otomatis (perlu berkas Surel.gs) ---------- */

var SITUS = 'https://taneyan.com/';
var NAMA_JENIS = { gim: 'Media Pembelajaran Interaktif', video: 'Video pembelajaran', rpm: 'Perencanaan pembelajaran mendalam' };

function suratSah_(e) { return /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(e); }

/* Email yang gagal atau kuota yang habis tidak pernah menggagalkan pekerjaan utamanya. */
function surel_(ke, judul, isi) {
  try {
    if (typeof kirimSurel_ !== 'function' || !suratSah_(teks_(ke)) || sisaSurel_() < 1) return false;
    kirimSurel_(ke, judul, isi);
    return true;
  } catch (x) { try { catat_('sistem', 'email gagal dikirim', judul + ': ' + x); } catch (y) {} return false; }
}

/* Penerima pemberitahuan: surel_notif di Pengaturan, atau email akun admin yang aktif. */
function penerimaNotif_() {
  var isi = '';
  baca_('Pengaturan').forEach(function (b) { if (teks_(b.kunci) === 'surel_notif') isi = teks_(b.nilai); });
  var l = isi.split(/[\s,;]+/).filter(suratSah_);
  if (!l.length) l = daftarAkun_().filter(function (a) { return a.peran === 'admin' && a.aktif; }).map(function (a) { return teks_(a.email); }).filter(suratSah_);
  return l.filter(function (x, i) { return l.indexOf(x) === i; }).slice(0, 5);
}
function infoNotif_() {
  var ada = typeof kirimSurel_ === 'function', isi = '';
  baca_('Pengaturan').forEach(function (b) { if (teks_(b.kunci) === 'surel_notif') isi = teks_(b.nilai); });
  return { siap: ada, isi: isi, penerima: penerimaNotif_() };
}
function kabariAdmin_(judul, isi) {
  try { penerimaNotif_().forEach(function (ke) { surel_(ke, judul, isi + '\n\nTaneyan'); }); } catch (x) { try { catat_('sistem', 'pemberitahuan gagal', String(x)); } catch (y) {} }
}
function kabariAdminKarya_(d, id, revisi) {
  kabariAdmin_((revisi ? 'Revisi karya' : 'Karya baru') + ' menunggu verifikasi: ' + d.judul,
    (revisi ? 'Revisi karya sudah dikirim' : 'Ada karya baru') + ' dan menunggu diperiksa.\n\nJudul: ' + d.judul + '\nJenis: ' + NAMA_JENIS[d.jenis] + '\nUntuk: ' + d.mapel + ', ' + d.kelas +
    '\nPengirim: ' + d.guru + '\nSekolah: ' + d.sekolah + ', Kecamatan ' + d.kecamatan + '\n\nPeriksa karya: ' + SITUS + 'dasbor/tinjau.html?id=' + id);
}

/* Email terbaru dari akun guru; karya lama tanpa akun memakai email kirimannya. */
function emailGuru_(k) {
  var p = k._kontributor ? semuaKontributor_().filter(function (x) { return x.id === k._kontributor; })[0] : null;
  return (p && p.email) || k._email;
}
function suratKarya_(k, kabar, catatan) {
  return "Assalamu'alaikum Bapak/Ibu " + k.guru.nama + ',\n\nAlhamdulillah, karya "' + k.judul + '" (' + NAMA_JENIS[k.jenis] + ', ' + k.mapel + ' ' + k.kelas + ') ' + kabar + '.' +
    (catatan ? '\n\nCatatan kurator:\n' + catatan : '') + '\n\nLihat dan bagikan karyanya: ' + SITUS + 'halaman/karya.html?id=' + k.id + '\nUnduh sertifikat: ' + SITUS + 'halaman/sertifikat.html?id=' + k.id +
    '\n\nTerima kasih sudah berbagi karya untuk murid dan guru di Kabupaten Sampang.\n\nSalam,\nAdmin Taneyan';
}
/* Surat untuk karya yang diminta revisi atau tidak diterbitkan. */
function suratPutusan_(k, putusan, catatan) {
  var buka = k._kontributor ? ALAMAT_AKUN : SITUS + 'halaman/lacak#' + k._kode;
  return "Assalamu'alaikum Bapak/Ibu " + k.guru.nama + ',\n\nTerima kasih sudah mengirim karya "' + k.judul + '" (' + NAMA_JENIS[k.jenis] + ', ' + k.mapel + ' ' + k.kelas + ') ke Taneyan. ' +
    (putusan === 'revisi' ? 'Kurator sudah memeriksanya. Karya ini hampir siap terbit, tetapi ada yang perlu diperbaiki dulu.' : 'Kurator sudah memeriksanya, dan karya ini belum dapat diterbitkan.') +
    '\n\nCatatan kurator:\n' + catatan +
    (putusan === 'revisi' ? '\n\nCara memperbaiki:\n1. Buka ' + buka + '\n2. ' + (k._kontributor ? 'Masuk, lalu pilih Perbaiki pada karya ini' : 'Pilih Perbaiki dan kirim ulang') + '\n3. Sesuaikan karya dengan catatan, lalu kirim ulang' : '\n\nBapak/Ibu tetap bisa mengirim karya lain kapan saja: ' + SITUS + 'halaman/kirim') +
    '\n\nSalam,\nAdmin Taneyan';
}
function tandaiKabar_(id, siapa, aksi) {
  kunci_(function () { var k = cari_(id); ubah_('Karya', k._baris, { riwayat: JSON.stringify(k.riwayat.concat({ t: Date.now(), oleh: siapa.nama, aksi: aksi, status: k.status }).slice(-60)) }); });
}

/* Guru dengan akun lama yang belum masuk lewat Google diingatkan lewat email. Kata sandinya tidak diubah. */
function pesanIngat_(x, n) {
  return "Assalamu'alaikum Bapak/Ibu " + x.nama + ',\n\nAkun guru Taneyan Bapak/Ibu ' + (x.wajibGanti ? 'masih memakai kata sandi sementara' : 'belum terhubung ke akun Google') + '.' + (n ? ' Di dalamnya sudah tersimpan ' + n + ' karya Bapak/Ibu.' : '') +
    '\n\nSekarang masuk ke Taneyan lebih mudah dengan akun Google belajar.id, tanpa perlu mengingat kata sandi:\n1. Buka ' + ALAMAT_AKUN + '\n2. Tekan tombol Masuk dengan Google.\n3. Pilih akun ' + x.email +
    '.\n\nAkun dan semua karya Bapak/Ibu langsung tersambung. Cukup dilakukan sekali.\n\nSalam,\nAdmin Taneyan';
}
function ingatkanAkun_(m, siapa) {
  if (typeof kirimSurel_ !== 'function') tolak_('tutup', 'Kirim email otomatis belum dipasang. Tempel berkas Surel.gs dulu.');
  var ids = (Array.isArray(m.ids) ? m.ids : []).slice(0, 10).map(teks_), hitung = {}, semua = semuaKontributor_(), hasil = [], sisa = sisaSurel_();
  semua_().forEach(function (k) { if (k._kontributor) hitung[k._kontributor] = (hitung[k._kontributor] || 0) + 1; });
  ids.forEach(function (id) {
    var x = semua.filter(function (y) { return y.id === id; })[0], salah = !x ? 'Akun tidak ditemukan' : !x.aktif ? 'Akun nonaktif' : x.google ? 'Sudah tertaut Google' : !suratSah_(x.email) ? 'Email kosong atau tidak sah' : sisa < 1 ? 'Kuota email hari ini habis' : '';
    if (!salah && !surel_(x.email, 'Masuk ke akun Taneyan dengan Google', pesanIngat_(x, hitung[x.id] || 0))) salah = 'Email gagal dikirim, coba lagi nanti';
    if (salah) return hasil.push({ id: id, ok: false, pesan: salah });
    sisa--;
    hasil.push({ id: id, ok: true });
  });
  var jadi = hasil.filter(function (h) { return h.ok; }).map(function (h) { return h.id; });
  if (jadi.length) kunci_(function () {
    semuaKontributor_().forEach(function (y) { if (jadi.indexOf(y.id) >= 0) ubah_('Kontributor', y._baris, { diingatkan: teksWaktu_() }); });
    barisLog_(siapa.pengguna, 'mengingatkan masuk dengan Google lewat email', jadi.length + ' guru');
  });
  return { hasil: hasil, sisa: sisa };
}

/* ---------- Penerbitan ulang situs ----------
   Halaman bagikan (gambar karya di WhatsApp) dibuat saat situs diterbitkan. Bila Script Property PENERBIT diisi alamat
   deploy hook dari Cloudflare Pages, situs terbit ulang begitu karya disetujui. Tanpa itu, jadwal di GitHub
   (.github/workflows/cek-data.yml) yang mengerjakannya. */
function terbitkanSitus_() {
  try {
    var u = PropertiesService.getScriptProperties().getProperty('PENERBIT');
    if (!/^https:\/\/api\.cloudflare\.com\//.test(u || '')) return false;
    return UrlFetchApp.fetch(u, { method: 'post', muteHttpExceptions: true }).getResponseCode() === 200;
  } catch (x) { return false; }
}

/* ---------- Memeriksa tautan karya sebelum dikirim ----------
   hasil: bisa, tidak (pasti tidak tampil di Taneyan), atau ragu (tidak bisa dipastikan dari server). */
function cekTautan_(m) {
  if (teks_(m.kode)) cariKode_(m.kode); else sesiKontributor_(m.token, true, true);
  batas_('cek', 200, 600);
  return periksaTautan_(tautan_(m.tautan));
}
function periksaTautan_(u) {
  var tidak = function (alasan) { return { hasil: 'tidak', alasan: alasan }; }, ragu = function (alasan) { return { hasil: 'ragu', alasan: alasan }; };
  var tuan = function (x) { return ((/^https?:\/\/([^\/?#:]+)/i.exec(x) || [])[1] || '').toLowerCase(); };
  if (!/^https:/i.test(u)) return tidak('Alamatnya http, bukan https, sehingga diblokir peramban.');
  var h = tuan(u), opsi = { muteHttpExceptions: true, followRedirects: false }, r, kode;
  try {
    if (/(^|\.)youtube\.com$|^youtu\.be$/.test(h)) {
      kode = UrlFetchApp.fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(u), opsi).getResponseCode();
      return kode === 200 ? { hasil: 'bisa', alasan: '' } : kode === 401 || kode === 403 ? tidak('Video YouTube ini disetel pribadi atau tidak boleh diputar di situs lain.') : kode === 404 || kode === 400 ? tidak('Video YouTube tidak ditemukan. Periksa lagi tautannya.') : ragu('YouTube belum bisa dihubungi.');
    }
    var google = /(^|\.)google\.com$/.test(h), kenal = google || /(^|\.)(canva\.com|scratch\.mit\.edu|wordwall\.net|vimeo\.com)$/.test(h), kepala = {}, ke = u;
    for (var i = 0; i < 5; i++) {
      r = UrlFetchApp.fetch(ke, opsi); kode = r.getResponseCode(); kepala = {};
      var semua = r.getAllHeaders();
      Object.keys(semua).forEach(function (n) { kepala[n.toLowerCase()] = [].concat(semua[n]).join(', '); });
      if (kode < 300 || kode > 399 || !kepala.location) break;
      ke = /^https?:/i.test(kepala.location) ? kepala.location : kepala.location.charAt(0) === '/' ? 'https://' + tuan(ke) + kepala.location : '';
      if (!ke) return ragu('');
      if (tuan(ke) === 'accounts.google.com' || /\/(login|signin|masuk)([\/?#]|$)/i.test(ke)) return tidak('Tautan meminta masuk akun dulu. Ubah izinnya menjadi "siapa saja yang memiliki link".');
    }
    if (kode === 404 || kode === 410) return tidak('Halaman tidak ditemukan. Periksa lagi tautannya.');
    if (google && (kode === 401 || kode === 403)) return tidak('Berkas Google ini belum dibuka untuk umum. Ubah izinnya menjadi "siapa saja yang memiliki link".');
    if (kode !== 200) return ragu('');
    if (kenal) return { hasil: 'bisa', alasan: '' };
    var leluhur = (/frame-ancestors([^;]*)/i.exec(kepala['content-security-policy'] || '') || [])[1];
    if (leluhur !== undefined ? !/(^|\s)(\*|https:|https:\/\/\*|\S*taneyan\.com)(\s|,|$)/i.test(leluhur) : /deny|sameorigin/i.test(kepala['x-frame-options'] || '')) return tidak('Situs ini tidak mengizinkan halamannya ditampilkan di dalam situs lain.');
    return { hasil: 'bisa', alasan: '' };
  } catch (x) {
    return /DNS|address unavailable|tidak tersedia|invalid/i.test(String(x)) ? tidak('Alamat situs tidak bisa dihubungi. Periksa lagi tautannya.') : ragu('');
  }
}

/* ---------- Galeri: foto karya dipakai di ruang kelas, tampil setelah disetujui admin ---------- */

function bentukGaleri_(b) {
  return { _baris: b._baris, id: teks_(b.id), karya: teks_(b.karya), nama: teks_(b.nama), sekolah: teks_(b.sekolah), keterangan: teks_(b.keterangan), status: teks_(b.status) || 'menunggu',
    dikirim: milidetik_(b.dikirim), diputuskan: milidetik_(b.diputuskan), oleh: teks_(b.oleh), gambar: teks_(b.gambar) };
}
function semuaGaleri_() { return baca_('Galeri').filter(function (b) { return teks_(b.id); }).map(bentukGaleri_); }
function publikGaleri_() {
  var judul = {};
  semua_().forEach(function (k) { if (k.status === 'terbit') judul[k.id] = k.judul; });
  return semuaGaleri_().filter(function (x) { return x.status === 'tampil'; }).sort(function (a, b) { return b.dikirim - a.dikirim; }).slice(0, 60)
    .map(function (x) { return { id: x.id, karya: judul[x.karya] ? x.karya : '', judul: judul[x.karya] || '', nama: x.nama, sekolah: x.sekolah, keterangan: x.keterangan, t: x.dikirim, gambar: x.gambar }; });
}

/* Siapa saja boleh mengirim. Satu perangkat paling banyak 6 foto sehari. */
function kirimGaleri_(m) {
  if (teks_(m.situs)) tolak_('isian', 'Foto tidak bisa diproses.'); // kolom jebakan untuk robot
  var alat = teks_(m.perangkat), p = null;
  if (!/^[0-9a-f-]{32,40}$/.test(alat)) tolak_('permintaan', 'Muat ulang halaman, lalu coba lagi.');
  var k = terbit_(m.id);
  if (teks_(m.token)) { try { p = sesiKontributor_(m.token, true, true); } catch (x) { if (!x.tolak) throw x; } }
  var nama = p && p.nama ? p.nama : wajib_(m.nama, 80, 'Nama'), sekolah = p && p.sekolah ? p.sekolah : bakuSekolah_(wajib_(m.sekolah, 80, 'Nama sekolah')), ket = bersih_(m.keterangan, 200), g = sampulSah_(m.gambar);
  if (!g) tolak_('isian', 'Foto belum dipilih.');
  if (m.izin !== true) tolak_('isian', 'Centang persetujuan foto terlebih dahulu.');
  var c = CacheService.getScriptCache(), kc = 'galeri_' + sidik_(alat).slice(0, 20), n = Number(c.get(kc) || 0);
  if (n >= 6) tolak_('sibuk', 'Sudah 6 foto terkirim dari perangkat ini hari ini. Coba lagi besok.');
  batas_('galeri', 40, 600);
  kunci_(function () {
    var ada = semuaGaleri_(), id;
    do { id = acak_(8); } while (ada.some(function (x) { return x.id === id; }));
    simpanSampul_('G:' + id, g);
    tambah_('Galeri', [{ id: id, karya: k.id, nama: nama, sekolah: sekolah, keterangan: ket, status: 'menunggu', dikirim: teksWaktu_(), kontributor: p ? p.id : '', gambar: 's' + Date.now() }]);
  });
  c.put(kc, String(n + 1), LAMA_SESI);
  kabariAdmin_('Foto kelas menunggu persetujuan: ' + k.judul, 'Ada foto pemanfaatan karya di ruang kelas yang menunggu persetujuan.\n\nKarya: ' + k.judul + '\nPengirim: ' + nama + ', ' + sekolah + (ket ? '\nKeterangan: ' + ket : '') + '\n\nPeriksa foto: ' + SITUS + 'dasbor/galeri.html');
  return true;
}

function galeri_() {
  var karya = {}, batas = Date.now() - 60 * 864e5;
  semua_().forEach(function (k) { karya[k.id] = k; });
  return semuaGaleri_().filter(function (x) { return x.status !== 'ditolak' || x.diputuskan > batas; })
    .sort(function (a, b) { return (a.status === 'menunggu' ? 0 : 1) - (b.status === 'menunggu' ? 0 : 1) || (a.status === 'menunggu' ? a.dikirim - b.dikirim : b.dikirim - a.dikirim); }).slice(0, 300)
    .map(function (x) { var k = karya[x.karya]; return { id: x.id, karya: x.karya, judul: k ? k.judul : '', nama: x.nama, sekolah: x.sekolah, keterangan: x.keterangan, status: x.status, dikirim: x.dikirim, diputuskan: x.diputuskan, oleh: x.oleh, gambar: x.gambar }; });
}

/* hapus: baris dan fotonya dibuang, tidak bisa dikembalikan. */
function putuskanGaleri_(m, siapa) {
  var st = salah_(['tampil', 'ditolak', 'hapus'], m.status, 'Keputusan'), dulu = kunci_(function () {
    var x = semuaGaleri_().filter(function (y) { return y.id === teks_(m.id); })[0];
    if (!x) tolak_('tidak_ada', 'Foto tidak ditemukan.');
    if (st === 'hapus') { hapusBaris_('Galeri', function (b) { return teks_(b.id) === x.id; }); hapusBaris_('Sampul', function (b) { return teks_(b.id) === 'G:' + x.id; }); }
    else ubah_('Galeri', x._baris, { status: st, diputuskan: teksWaktu_(), oleh: siapa.pengguna });
    barisLog_(siapa.pengguna, { tampil: 'menampilkan foto galeri', ditolak: 'menyembunyikan foto galeri', hapus: 'menghapus foto galeri' }[st], x.karya + ' dari ' + x.nama);
    return x.status;
  });
  segarkan_();
  if (st === 'tampil' || dulu === 'tampil') terbitkanSitus_();
  return galeri_();
}

/* ---------- Testimoni: ditulis admin, tampil di beranda ---------- */

function semuaTestimoni_() {
  return baca_('Testimoni').filter(function (b) { return teks_(b.id); }).map(function (b) {
    return { _baris: b._baris, id: teks_(b.id), nama: teks_(b.nama), peran: teks_(b.peran), isi: teks_(b.isi), foto: /^s\d+$/.test(teks_(b.foto)) ? teks_(b.foto) : '', tampil: ya_(b.tampil), urut: Number(b.urut) || 0 };
  }).sort(function (a, b) { return a.urut - b.urut; });
}
function testimoniRapi_(x) { return { id: x.id, nama: x.nama, peran: x.peran, isi: x.isi, foto: x.foto }; }
function publikTestimoni_() { return semuaTestimoni_().filter(function (x) { return x.tampil; }).slice(0, 12).map(testimoniRapi_); }
function testimoni_() { return semuaTestimoni_().map(function (x) { var h = testimoniRapi_(x); h.tampil = x.tampil; return h; }); }
function cariTestimoni_(id) {
  var x = semuaTestimoni_().filter(function (y) { return y.id === teks_(id); })[0];
  if (!x) tolak_('tidak_ada', 'Testimoni tidak ditemukan. Muat ulang halaman.');
  return x;
}
function selesaiTestimoni_() { segarkan_(); terbitkanSitus_(); return testimoni_(); }

function simpanTestimoni_(m, siapa) {
  var b = { nama: wajib_(m.nama, 80, 'Nama'), peran: bersih_(m.peran, 100), isi: wajib_(m.isi, 400, 'Isi testimoni'), tampil: m.tampil === false ? '' : 'ya' }, foto = sampulSah_(m.foto);
  kunci_(function () {
    var semua = semuaTestimoni_(), ada = teks_(m.id) ? cariTestimoni_(m.id) : null, id = ada ? ada.id : '';
    if (!ada && semua.length >= 60) tolak_('isian', 'Sudah ada 60 testimoni. Hapus yang lama terlebih dahulu.');
    if (!ada) do { id = acak_(6); } while (semua.some(function (x) { return x.id === id; }));
    if (foto || (ada && m.hapusFoto === true)) { simpanSampul_('T:' + id, foto); b.foto = foto ? 's' + Date.now() : ''; }
    if (ada) ubah_('Testimoni', ada._baris, b);
    else { b.id = id; b.urut = semua.length ? semua[semua.length - 1].urut + 1 : 1; b.dibuat = teksWaktu_(); b.oleh = siapa.pengguna; tambah_('Testimoni', [b]); }
    barisLog_(siapa.pengguna, ada ? 'mengubah testimoni' : 'menambah testimoni', b.nama);
  });
  return selesaiTestimoni_();
}
/* Menukar urutan dengan testimoni di atas atau di bawahnya. */
function geserTestimoni_(m) {
  kunci_(function () {
    var l = semuaTestimoni_(), x = cariTestimoni_(m.id), i = l.map(function (y) { return y.id; }).indexOf(x.id), j = i + (Number(m.arah) < 0 ? -1 : 1);
    if (!l[j]) return;
    ubah_('Testimoni', l[i]._baris, { urut: l[j].urut }); ubah_('Testimoni', l[j]._baris, { urut: l[i].urut });
  });
  return selesaiTestimoni_();
}
function hapusTestimoni_(m, siapa) {
  kunci_(function () {
    var x = cariTestimoni_(m.id);
    hapusBaris_('Testimoni', function (b) { return teks_(b.id) === x.id; }); hapusBaris_('Sampul', function (b) { return teks_(b.id) === 'T:' + x.id; });
    barisLog_(siapa.pengguna, 'menghapus testimoni', x.nama);
  });
  return selesaiTestimoni_();
}

/* ---------- Tantangan karya: tema dengan tenggat, karya ikut saat dikirim, admin memilih karya terpilih ---------- */

function bentukTantangan_(b) {
  return { _baris: b._baris, id: teks_(b.id), judul: teks_(b.judul), deskripsi: teks_(b.deskripsi), mulai: tanggal_(b.mulai), selesai: tanggal_(b.selesai), jenis: teks_(b.jenis), jenjang: teks_(b.jenjang),
    terpilih: json_(b.terpilih, []), dihapus: ya_(b.dihapus) };
}
function tanggal_(v) { return v instanceof Date ? Utilities.formatDate(v, ZONA, 'yyyy-MM-dd') : teks_(v).slice(0, 10); }
function semuaTantangan_() { return baca_('Tantangan').filter(function (b) { return teks_(b.id); }).map(bentukTantangan_).filter(function (t) { return !t.dihapus; }); }
function publikTantangan_(t) { return { id: t.id, judul: t.judul, deskripsi: t.deskripsi, mulai: t.mulai, selesai: t.selesai, jenis: t.jenis, jenjang: t.jenjang, terpilih: t.terpilih }; }
function hariIni_() { return Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd'); }

function ikutTantangan_(id, d) {
  var t = semuaTantangan_().filter(function (x) { return x.id === teks_(id); })[0], h = hariIni_();
  if (!t || t.mulai > h || t.selesai < h) tolak_('isian', 'Tantangan ini sudah ditutup. Kirim karya tanpa ikut tantangan.');
  if (t.jenis && t.jenis !== d.jenis) tolak_('isian', 'Jenis karya ini tidak sesuai dengan tantangan yang dipilih.');
  if (t.jenjang && t.jenjang !== d.jenjang) tolak_('isian', 'Jenjang karya ini tidak sesuai dengan tantangan yang dipilih.');
  return t.id;
}

function simpanTantangan_(m, siapa) {
  var b = { judul: wajib_(m.judul, 80, 'Judul tantangan'), deskripsi: wajib_(m.deskripsi, 600, 'Penjelasan tantangan'), mulai: teks_(m.mulai), selesai: teks_(m.selesai),
    jenis: teks_(m.jenis) ? salah_(MASTER.jenis, m.jenis, 'Jenis karya') : '', jenjang: teks_(m.jenjang) ? salah_(Object.keys(MASTER.jenjang), m.jenjang, 'Jenjang') : '' };
  [b.mulai, b.selesai].forEach(function (x) { if (!/^\d{4}-\d{2}-\d{2}$/.test(x) || isNaN(new Date(x).getTime())) tolak_('isian', 'Isi tanggal mulai dan selesai.'); });
  if (b.selesai < b.mulai) tolak_('isian', 'Tanggal selesai tidak boleh sebelum tanggal mulai.');
  kunci_(function () {
    var semua = baca_('Tantangan').filter(function (x) { return teks_(x.id); }).map(bentukTantangan_), ada = teks_(m.id) ? semua.filter(function (x) { return x.id === teks_(m.id) && !x.dihapus; })[0] : null;
    if (teks_(m.id) && !ada) tolak_('tidak_ada', 'Tantangan tidak ditemukan.');
    if (ada) ubah_('Tantangan', ada._baris, b);
    else {
      do { b.id = acak_(6); } while (semua.some(function (x) { return x.id === b.id; }));
      b.terpilih = '[]'; b.dibuat = teksWaktu_(); b.oleh = siapa.pengguna; tambah_('Tantangan', [b]);
    }
    barisLog_(siapa.pengguna, ada ? 'mengubah tantangan' : 'membuat tantangan', b.judul);
  });
  segarkan_();
  return semuaTantangan_().map(publikTantangan_);
}

function hapusTantangan_(m, siapa) {
  kunci_(function () {
    var t = semuaTantangan_().filter(function (x) { return x.id === teks_(m.id); })[0];
    if (!t) tolak_('tidak_ada', 'Tantangan tidak ditemukan.');
    ubah_('Tantangan', t._baris, { dihapus: 'ya' });
    barisLog_(siapa.pengguna, 'menghapus tantangan', t.judul);
  });
  segarkan_();
  return semuaTantangan_().map(publikTantangan_);
}

function pilihTantangan_(m, siapa) {
  kunci_(function () {
    var t = semuaTantangan_().filter(function (x) { return x.id === teks_(m.id); })[0], k = terbit_(m.karya);
    if (!t || k.tantangan !== t.id) tolak_('tidak_ada', 'Karya ini tidak ikut tantangan tersebut.');
    var l = t.terpilih.filter(function (x) { return x !== k.id; });
    if (m.nilai === true) l.push(k.id);
    ubah_('Tantangan', t._baris, { terpilih: JSON.stringify(l) });
    barisLog_(siapa.pengguna, m.nilai === true ? 'memilih karya tantangan' : 'membatalkan karya terpilih tantangan', t.judul + ': ' + k.judul);
  });
  segarkan_();
  return semuaTantangan_().map(publikTantangan_);
}

/* ---------- Cadangan: salinan Spreadsheet di Google Drive, otomatis tiap Minggu dini hari ---------- */

var SIMPAN_CADANGAN = 8;

function folderCadangan_() {
  var prop = PropertiesService.getScriptProperties(), id = prop.getProperty('FOLDER_CADANGAN');
  if (id) { try { return DriveApp.getFolderById(id); } catch (x) {} }
  var f = DriveApp.createFolder('Taneyan: cadangan Spreadsheet');
  prop.setProperty('FOLDER_CADANGAN', f.getId());
  return f;
}

/* Dipanggil pemicu mingguan. Salinan lama dibuang ke sampah Drive, yang tersimpan paling banyak SIMPAN_CADANGAN. */
function cadangkan() {
  var f = folderCadangan_(), nama = 'Taneyan cadangan ' + Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd HH.mm'), l = [], it;
  DriveApp.getFileById(buku_().getId()).makeCopy(nama, f);
  it = f.getFiles();
  while (it.hasNext()) { var x = it.next(); if (/^Taneyan cadangan /.test(x.getName())) l.push(x); }
  l.sort(function (a, b) { return b.getDateCreated().getTime() - a.getDateCreated().getTime(); }).slice(SIMPAN_CADANGAN).forEach(function (x) { x.setTrashed(true); });
  PropertiesService.getScriptProperties().setProperty('CADANGAN_TERAKHIR', String(Date.now()));
  catat_('sistem', 'mencadangkan Spreadsheet', nama);
  return nama;
}

function cadangkanSekarang() { beritahu_('Cadangan tersimpan: ' + cadangkan() + '\n\nLetaknya di folder "Taneyan: cadangan Spreadsheet" di Google Drive.'); }

/* Jalankan sekali dari menu Taneyan atau editor. Aman diulang: pemicu lama diganti. */
function pasangCadangan() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'cadangkan') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('cadangkan').timeBased().everyWeeks(1).onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(2).create();
  PropertiesService.getScriptProperties().setProperty('CADANGAN_JADWAL', 'ya');
  var nama = cadangkan();
  beritahu_('Cadangan mingguan aktif: setiap Minggu dini hari. ' + SIMPAN_CADANGAN + ' salinan terakhir disimpan di folder "Taneyan: cadangan Spreadsheet" di Google Drive.\n\nCadangan pertama: ' + nama);
}

function infoCadangan_() {
  var p = PropertiesService.getScriptProperties();
  return { terakhir: Number(p.getProperty('CADANGAN_TERAKHIR')) || 0, mingguan: p.getProperty('CADANGAN_JADWAL') === 'ya', simpan: SIMPAN_CADANGAN };
}

/* ---------- Pemasangan, dijalankan dari editor atau menu Spreadsheet ---------- */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Taneyan')
    .addItem('Pasang atau perbaiki tab', 'pasang').addItem('Buat kata sandi baru untuk admin', 'sandiBaru').addItem('Segarkan portal sekarang', 'segarkan')
    .addSeparator().addItem('Cadangkan Spreadsheet sekarang', 'cadangkanSekarang').addItem('Aktifkan cadangan mingguan', 'pasangCadangan').addToUi();
}

/* Dipakai setelah mengubah isi Spreadsheet secara langsung, supaya portal tidak menunggu 5 menit. */
function segarkan() { segarkan_(); beritahu_('Portal menampilkan data terbaru.'); }

/* Aman dijalankan berulang: tab dan data yang sudah ada tidak ditimpa. */
function pasang() {
  rapikanTab_();
  var punya = {};
  baca_('Pengaturan').forEach(function (x) { punya[teks_(x.kunci)] = true; });
  tambah_('Pengaturan', PENGATURAN_AWAL.filter(function (p) { return !punya[p[0]]; }).map(function (p) { return { kunci: p[0], nilai: p[1], keterangan: p[2] }; }));
  folder_(); // memicu izin Drive sekarang, bukan saat guru pertama mengunggah
  segarkan_();
  if (!daftarAkun_().length) sandiBaru(); else beritahu_('Semua tab siap dipakai.');
}

function rapikanTab_() {
  var b = SpreadsheetApp.getActiveSpreadsheet();
  PropertiesService.getScriptProperties().setProperty('BUKU', b.getId());
  BUKU_ = null;
  b.setSpreadsheetTimeZone(ZONA);
  Object.keys(TAB).forEach(function (nama) {
    var l = b.getSheetByName(nama);
    if (!l) l = b.insertSheet(nama);
    // Tab baru hanya punya 26 kolom.
    var tambahKolom = l.getLastColumn() + (l.getLastRow() === 0 ? TAB[nama] : TAB[nama].filter(function (k) { return kepala_(l).indexOf(k) < 0; })).length - l.getMaxColumns();
    if (tambahKolom > 0) l.insertColumnsAfter(l.getMaxColumns(), tambahKolom);
    if (l.getLastRow() === 0) { l.getRange(1, 1, l.getMaxRows(), TAB[nama].length).setNumberFormat('@'); }
    if (l.getLastRow() === 0) l.getRange(1, 1, 1, TAB[nama].length).setValues([TAB[nama]]).setFontWeight('bold').setBackground('#EBBB62');
    else {
      var ada = kepala_(l), kurang = TAB[nama].filter(function (k) { return ada.indexOf(k) < 0; });
      if (kurang.length) {
        l.getRange(1, ada.length + 1, l.getMaxRows(), kurang.length).setNumberFormat('@');
        l.getRange(1, ada.length + 1, 1, kurang.length).setValues([kurang]).setFontWeight('bold').setBackground('#EBBB62');
      }
    }
    l.setFrozenRows(1);
  });
  var la = b.getSheetByName('Akun'), ks = kepala_(la).indexOf('sandi_baru');
  la.getRange(1, ks + 1, 1, 1).setNote('Ketik kata sandi baru di baris akunnya, lalu tekan Enter. Minimal ' + SANDI_MIN + ' karakter. Sel akan kosong sendiri, tandanya sudah diganti.');
  SpreadsheetApp.flush();
}

/* Kata sandi hanya tampil sekali dan tidak tersimpan sebagai teks. */
function sandiBaru() {
  rapikanTab_();
  var sandi = acak_(10), isi = sandiAcak_(sandi), ada = daftarAkun_().filter(function (a) { return a.pengguna === 'admin'; })[0];
  isi.pengguna = 'admin'; isi.nama = 'Admin Taneyan'; isi.peran = 'admin'; isi.aktif = 'ya'; isi.wajib_ganti = '';
  if (ada) ubah_('Akun', ada._baris, isi); else tambah_('Akun', [isi]);
  CacheService.getScriptCache().remove('gagal_' + sidik_('admin').slice(0, 24));
  beritahu_('Masuk dashboard dengan pengguna  admin  dan kata sandi  ' + sandi + '\n\nCatat sekarang. Kata sandi ini tidak ditampilkan lagi.');
}

function beritahu_(pesan) {
  Logger.log(pesan);
  try { SpreadsheetApp.getUi().alert('Taneyan', pesan, SpreadsheetApp.getUi().ButtonSet.OK); } catch (x) {}
}
