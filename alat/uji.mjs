/* Uji backend/Kode.gs di atas tiruan Google. Jalankan: node alat/uji.mjs */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import '../js/contoh/gas-tiruan.js';
import { JENIS, halamanKarya, namaRapi } from './halaman-karya.mjs';
import { susunKepala, pasangKepala, judulSemua } from './kepala-halaman.mjs';

const kodeSurel = '\n' + fs.readFileSync(new URL('../backend/Surel.gs', import.meta.url), 'utf8');
const kode = fs.readFileSync(new URL('../backend/Kode.gs', import.meta.url), 'utf8'), kodeGoogle = '\n' + fs.readFileSync(new URL('../backend/Google.gs', import.meta.url), 'utf8');
let s, sandi, guru, lulus = 0;
const baris = (n) => s.simpanan.lembar[n].isi, klien = () => crypto.randomUUID();
const kolom = (tab, id, nama) => { const b = baris(tab), k = b[0]; return b.find((x) => x[0] === id)[k.indexOf(nama)]; };
const setel = (tab, kunci, nama, v) => { const b = baris(tab), k = b[0]; b.find((x) => x[0] === kunci)[k.indexOf(nama)] = v; };
/* kirim dan revisi memakai akun guru bawaan bila token tidak disebut */
const kirim = (aksi, isi = {}) => s.kirim({ ...((aksi === 'kirim' || aksi === 'revisi') && !('token' in isi) ? { token: guru } : {}), ...isi, aksi });
const ok = (r) => { assert.equal(r.ok, true, r.galat + ': ' + r.pesan); return r.data; };
const galat = (r, g) => { assert.equal(r.ok, false, 'seharusnya ditolak: ' + JSON.stringify(r).slice(0, 200)); assert.equal(r.galat, g, r.pesan); };
const b64 = (t) => Buffer.from(t, 'latin1').toString('base64');
const rencana = { sumber: 'formulir', dpl: ['Kolaborasi'], kesiapan: 'a', pedagogis: 'b', lingkungan: 'c', memahami: 'd', mengaplikasi: 'e', merefleksi: 'f', asesmen: 'g' };
const G = { nama: 'Siti Aminah', sekolah: 'SDN Uji', kecamatan: 'Torjun', kontak: '0812 3456 7890', email: 'Siti.Aminah12@guru.sd.belajar.id', kepegawaian: 'asn', nip: '199001012020121001' }, PNG = 'data:image/png;base64,AAAA', FOTO = 'data:image/webp;base64,CCCC';
const rpm = (x = {}) => ({ sampul: PNG, foto: FOTO, idKlien: klien(), jenis: 'rpm', judul: 'Air Bersih', jenjang: 'SD', kelas: 'Fase C', mapel: 'IPAS', topik: 'Air', deskripsi: 'D', tujuan: 'T', lisensi: 'by', isi: rencana, guru: G, ...x });
const video = (x = {}) => rpm({ jenis: 'video', isi: { sumber: 'tautan', tautan: 'https://youtu.be/abc12345678' }, ...x });
const gim = (b = { nama: 'a.html', data: b64('<h1>x</h1>') }, x = {}) => rpm({ jenis: 'gim', isi: { sumber: 'berkas', alat: 'Scratch' }, berkas: b, ...x });
const masuk = (pengguna, sd) => ok(kirim('masuk', { pengguna, sandi: sd })).token;
const admin = () => masuk('admin', sandi);
const buat = (pengguna, peran, jenjang = []) => { s.akun({ pengguna, nama: pengguna, peran, jenjang: jenjang.join(','), sandi: 'rahasia123' }); return masuk(pengguna, 'rahasia123'); };
const akunBaru = (pengguna, profil = G, foto = FOTO) => { const t = ok(kirim('daftarKontributor', { pengguna, sandi: 'rahasia123', nama: (profil || G).nama })).token; if (profil) ok(kirim('ubahProfil', { token: t, ...profil, foto })); return t; };
const idAkun = (t = guru) => ok(kirim('saya', { token: t })).profil.id;
const daftarBaru = (d = rpm()) => { const k = ok(kirim('kirim', d)).kode, b = baris('Karya'), kp = b[0]; return { kode: k, id: b.find((x) => x[kp.indexOf('kode')] === k)[0] }; };
/* karya lama sebelum ada akun: tanpa kontributor, foto tersimpan per karya */
const lama = (d = rpm(), ubah = {}) => { const k = daftarBaru(d); setel('Karya', k.id, 'kontributor', ''); setel('Karya', k.id, 'foto', 's1'); Object.entries(ubah).forEach(([n, v]) => setel('Karya', k.id, n, v)); baris('Sampul').push([k.id + '#foto', FOTO]); return k; };
/* data diri yang sudah lengkap berubah lewat usulan yang disetujui admin */
const setujuiSemua = () => { const t = admin(); ok(kirim('usulan', { token: t })).filter((u) => u.status === 'menunggu').forEach((u) => ok(kirim('putuskanUsulan', { token: t, id: u.id, setuju: true }))); };
const profilDisetujui = (isi) => { ok(kirim('ubahProfil', isi)); setujuiSemua(); };
const GID = '123-abc.apps.googleusercontent.com';
const GT = (x = {}) => ({ aud: GID, iss: 'https://accounts.google.com', email_verified: 'true', email: 'Guru.Baru@guru.sd.belajar.id', name: 'Guru Baru', sub: '1234567890', exp: String(Math.floor(Date.now() / 1000) + 3600), ...x });
const N = { kurikulum: 4, isi: 4, sajian: 4, mendalam: 4 };
const nilai = (token, id, x = {}) => kirim('nilai', { token, id, putusan: 'terbit', nilai: N, versi: JSON.parse(kolom('Karya', id, 'riwayat')).length, ...x });
function uji(nama, f, tambahan = '') {
  s = GasTiruan(kode + tambahan); s.pasang(); sandi = /kata sandi {2}(\S+)/.exec(s.log.join('\n'))[1]; guru = akunBaru('siti');
  try { f(); lulus++; console.log('  lulus  ' + nama); } catch (x) { console.log('  GAGAL  ' + nama + '\n' + x.stack); process.exitCode = 1; }
}

uji('SHA-256 tiruan sama dengan yang asli', () => { const t = admin(), k = Object.keys(s.simpanan.cache).find((x) => x.startsWith('sesi_')); assert.equal(k, 'sesi_' + createHash('sha256').update(t).digest('hex')); });
uji('pasang aman dijalankan dua kali', () => { const a = JSON.stringify(s.simpanan.lembar); s.pasang(); assert.equal(JSON.stringify(s.simpanan.lembar), a); });
uji('kata sandi tidak tersimpan sebagai teks', () => { assert.ok(!JSON.stringify(s.simpanan).includes(sandi)); assert.ok(!JSON.stringify(s.simpanan).includes('rahasia123')); });
uji('kiriman masuk, belum tampil di portal', () => { const k = daftarBaru(); assert.equal(s.buka().data.karya.length, 0); galat(kirim('karya', { id: k.id }), 'tidak_ada'); });
uji('kiriman ganda tidak tercatat dua kali', () => { const d = rpm(), a = ok(kirim('kirim', d)), b = ok(kirim('kirim', d)); assert.equal(a.kode, b.kode); assert.equal(b.ulang, true); assert.equal(baris('Karya').length, 2); });
uji('kode lacak dan nomor publik berbeda', () => { const k = daftarBaru(); assert.notEqual(k.kode, k.id); assert.equal(k.kode.length, 8); galat(kirim('lacak', { kode: k.id }), 'tidak_ada'); });
uji('daftar publik tidak memuat data pribadi', () => {
  const k = daftarBaru(), t = admin(); ok(nilai(t, k.id, { catatan: 'CATATAN RAHASIA' }));
  const teks = JSON.stringify(s.buka()) + JSON.stringify(kirim('karya', { id: k.id }));
  ['6281234567890', '199001012020121001', k.kode, 'CATATAN RAHASIA', 'id_klien', 'riwayat'].forEach((x) => assert.ok(!teks.includes(x), 'bocor: ' + x));
  assert.ok(teks.includes('Siti Aminah'));
});
uji('lacak dan isian revisi tidak memuat kontak atau NIP', () => {
  const k = daftarBaru(), t = admin(); ok(nilai(t, k.id, { putusan: 'revisi', catatan: 'Tolong diperjelas.' }));
  const h = ok(kirim('lacak', { kode: k.kode })), teks = JSON.stringify(h); assert.equal(h.catatan, 'Tolong diperjelas.'); assert.ok(h.isian);
  ['6281234567890', '199001012020121001', k.id].forEach((x) => assert.ok(!teks.includes(x), 'bocor: ' + x));
});
uji('semua aksi dashboard tertutup tanpa login', () => {
  const aksi = [...kode.match(/var DASBOR_ = \{([\s\S]*?)\};/)[1].matchAll(/(\w+): \[/g)].map((x) => x[1]); assert.ok(aksi.length >= 16);
  aksi.forEach((a) => { galat(kirim(a, {}), 'sesi'); galat(kirim(a, { token: 'f'.repeat(64) }), 'sesi'); galat(kirim(a, { token: { $ne: 1 } }), 'sesi'); });
});
uji('aksi bawaan objek ditolak', () => ['constructor', '__proto__', 'toString', 'hasOwnProperty'].forEach((a) => galat(kirim(a, {}), 'permintaan')));
uji('permintaan rusak ditolak', () => { galat(s.kirim('bukan json'), 'permintaan'); galat(s.kirim('null'), 'permintaan'); galat(s.kirim('[]'), 'permintaan'); });
uji('pimpinan hanya melihat', () => {
  const k = daftarBaru(), t = buat('kabid', 'pimpinan'); ok(kirim('data', { token: t }));
  [['nilai', { id: k.id, putusan: 'terbit', nilai: N, versi: 1 }], ['pilihan', { id: k.id }], ['tarik', { id: k.id }], ['hapus', { id: k.id }], ['akun', {}], ['tambahAkun', {}], ['ubahAkun', {}], ['sandiAkun', {}], ['simpanPengaturan', {}], ['log', {}], ['imporContoh', {}], ['hapusContoh', {}], ['kabari', { id: k.id }], ['kontributor', {}], ['sandiKontributor', {}], ['ubahKontributor', {}], ['tandaiWa', {}], ['pindahkanLama', {}], ['surelSandi', { ids: [] }]].forEach(([a, d]) => galat(kirim(a, { ...d, token: t }), 'akses'));
  const teks = JSON.stringify(kirim('data', { token: t })) + JSON.stringify(kirim('tinjau', { token: t, id: k.id })); ['6281234567890', '199001012020121001', k.kode].forEach((x) => assert.ok(!teks.includes(x), 'bocor: ' + x));
});
uji('kurator hanya menilai jenjangnya', () => {
  const sd = daftarBaru(), smp = daftarBaru(rpm({ jenjang: 'SMP', kelas: 'Fase D', mapel: 'IPA' })), t = buat('kur', 'kurator', ['SD']);
  galat(nilai(t, smp.id), 'akses'); ok(nilai(t, sd.id));
  const teks = JSON.stringify(kirim('tinjau', { token: t, id: smp.id })); ['6281234567890', smp.kode].forEach((x) => assert.ok(!teks.includes(x)));
  assert.ok(JSON.stringify(kirim('tinjau', { token: t, id: sd.id })).includes('6281234567890'));
  ['pilihan', 'hapus', 'tarik', 'akun', 'log', 'simpanPengaturan', 'kontributor', 'pindahkanLama', 'sandiKontributor'].forEach((a) => galat(kirim(a, { token: t, id: sd.id }), 'akses'));
});
uji('peran tidak dikenal menjadi pimpinan', () => { const t = buat('aneh', 'superadmin'); assert.equal(ok(kirim('data', { token: t })).siapa.peran, 'pimpinan'); });
uji('peran dibaca ulang tiap permintaan', () => { const t = buat('x', 'admin'); ok(kirim('akun', { token: t })); setel('Akun', 'x', 'peran', 'pimpinan'); galat(kirim('akun', { token: t }), 'akses'); });
uji('akun dinonaktifkan langsung keluar', () => { const t = buat('kur', 'kurator', ['SD']); ok(kirim('ubahAkun', { token: admin(), pengguna: 'kur', aktif: false })); galat(kirim('data', { token: t }), 'sesi'); galat(kirim('masuk', { pengguna: 'kur', sandi: 'rahasia123' }), 'login'); });
uji('admin tidak bisa menonaktifkan diri sendiri', () => galat(kirim('ubahAkun', { token: admin(), pengguna: 'admin', aktif: false }), 'akses'));
uji('login petugas tersimpan walau cache dikosongkan, gugur setahun tidak dipakai', () => {
  const t = admin(), h = createHash('sha256').update(t).digest('hex'), c = 'sesi_' + h, p = 'SESI_' + h, P = s.simpanan.prop, C = s.simpanan.cache, kini = Date.now();
  delete C[c]; ok(kirim('data', { token: t })); assert.ok(C[c], 'cache terisi lagi'); assert.ok(!JSON.stringify(s.simpanan).includes(t), 'token tidak disimpan');
  const tua = { ...JSON.parse(P[p]), t: kini - 300 * 864e5 }; P[p] = JSON.stringify(tua); delete C[c]; ok(kirim('data', { token: t })); assert.ok(JSON.parse(P[p]).t >= kini, 'diperpanjang');
  P[p] = JSON.stringify({ ...tua, t: kini - 366 * 864e5 }); delete C[c]; galat(kirim('data', { token: t }), 'sesi'); admin(); assert.ok(!P[p], 'sesi usang dibuang');
});
uji('login petugas dari versi lama (hanya di cache) ikut disimpan', () => { const t = admin(), h = createHash('sha256').update(t).digest('hex'), P = s.simpanan.prop, o = JSON.parse(P['SESI_' + h]); delete P['SESI_' + h]; delete o.tetap; s.simpanan.cache['sesi_' + h].v = JSON.stringify(o); ok(kirim('data', { token: t })); assert.ok(P['SESI_' + h]); });
uji('keluar menghapus sesi yang tersimpan', () => { const t = admin(); ok(kirim('keluar', { token: t })); assert.ok(!Object.keys(s.simpanan.prop).some((k) => k === 'SESI_' + createHash('sha256').update(t).digest('hex'))); galat(kirim('data', { token: t }), 'sesi'); });
uji('login guru diperbarui sebelum habis', () => { assert.ok(!ok(kirim('saya', { token: guru })).token); const D0 = Date.now; let b; try { Date.now = () => D0() + 40 * 864e5; b = ok(kirim('saya', { token: guru })).token; } finally { Date.now = D0; } assert.ok(b && b !== guru); ok(kirim('saya', { token: b })); });
uji('keluar mematikan sesi', () => { const t = admin(); ok(kirim('keluar', { token: t })); galat(kirim('data', { token: t }), 'sesi'); });
uji('salah sandi 8 kali terkunci, nama lain tidak', () => { for (let i = 0; i < 8; i++) galat(kirim('masuk', { pengguna: 'ADMIN ', sandi: 'x' + i }), 'login'); galat(kirim('masuk', { pengguna: 'admin', sandi }), 'terkunci'); buat('lain', 'pimpinan'); });
uji('akun baru wajib ganti sandi dulu', () => {
  ok(kirim('tambahAkun', { token: admin(), pengguna: 'kurator.sd', nama: 'Kurator', peran: 'kurator', jenjang: ['SD'], sandi: 'sementara1' }));
  const t = masuk('kurator.sd', 'sementara1'); galat(kirim('data', { token: t }), 'wajib_ganti'); galat(kirim('gantiSandi', { token: t, lama: 'salah', baru: 'sandibaru9' }), 'login'); galat(kirim('gantiSandi', { token: t, lama: 'sementara1', baru: 'sementara1' }), 'isian'); galat(kirim('gantiSandi', { token: t, lama: 'sementara1', baru: 'pendek' }), 'isian');
  const b = ok(kirim('gantiSandi', { token: t, lama: 'sementara1', baru: 'sandibaru9' })); galat(kirim('data', { token: t }), 'sesi'); ok(kirim('data', { token: b.token }));
});
uji('sandi sementara dari admin', () => { const l = buat('kur', 'kurator', ['SD']), p = ok(kirim('sandiAkun', { token: admin(), pengguna: 'kur' })).sandi; galat(kirim('data', { token: l }), 'sesi'); galat(kirim('data', { token: masuk('kur', p) }), 'wajib_ganti'); });
uji('ganti sandi lewat Spreadsheet', () => { const l = admin(), k = baris('Akun')[0].indexOf('sandi_baru') + 1; s.ketik('Akun', 2, k, 'katasandi-baru'); assert.equal(kolom('Akun', 'admin', 'sandi_baru'), ''); galat(kirim('data', { token: l }), 'sesi'); masuk('admin', 'katasandi-baru'); s.ketik('Akun', 2, k, 'dari-hp-123', true); masuk('admin', 'dari-hp-123'); assert.ok(!JSON.stringify(s.simpanan).includes('dari-hp-123')); });
uji('alur revisi karya lama sampai terbit', () => {
  const k = lama(), t = admin(); galat(kirim('revisi', { ...rpm(), kode: k.kode }), 'status'); ok(nilai(t, k.id, { putusan: 'revisi', catatan: 'Tambahkan asesmen.' }));
  const d = rpm({ judul: 'Judul Baru', guru: { nama: 'Siti Aminah', sekolah: 'SDN Uji', kecamatan: 'Omben', kontak: '', nip: '' } });
  assert.equal(ok(kirim('revisi', { ...d, kode: k.kode })).ulang, false); assert.equal(ok(kirim('revisi', { ...d, kode: k.kode })).ulang, true);
  assert.equal(kolom('Karya', k.id, 'kontak'), '6281234567890'); assert.equal(kolom('Karya', k.id, 'nip'), '199001012020121001'); assert.equal(kolom('Karya', k.id, 'kecamatan'), 'Omben');
  assert.equal(ok(kirim('data', { token: t })).karya[0].ulang, 1); ok(nilai(t, k.id)); const p = s.buka().data.karya; assert.equal(p.length, 1); assert.equal(p[0].judul, 'Judul Baru'); galat(kirim('revisi', { ...rpm(), kode: k.kode }), 'status');
});
uji('penilaian atas versi lama ditolak', () => { const k = daftarBaru(), t = admin(); ok(nilai(t, k.id, { putusan: 'revisi', catatan: 'Tolong diperbaiki.' })); galat(nilai(t, k.id), 'bentrok'); ok(kirim('revisi', { ...rpm(), kode: k.kode })); galat(nilai(t, k.id, { versi: 1 }), 'bentrok'); ok(nilai(t, k.id)); });
uji('aturan penilaian', () => { const k = daftarBaru(), t = admin(); galat(nilai(t, k.id, { nilai: { ...N, isi: 5 } }), 'isian'); galat(nilai(t, k.id, { nilai: null }), 'isian'); galat(nilai(t, k.id, { nilai: { ...N, isi: 1 } }), 'isian'); galat(nilai(t, k.id, { putusan: 'revisi', catatan: 'pendek' }), 'isian'); galat(nilai(t, k.id, { putusan: 'hapus' }), 'isian'); });
uji('tarik menyembunyikan karya dari portal', () => { const k = daftarBaru(), t = admin(); ok(nilai(t, k.id)); ok(kirim('pilihan', { token: t, id: k.id, nilai: true })); assert.equal(s.buka().data.karya[0].pilihan, true); ok(kirim('tarik', { token: t, id: k.id })); assert.equal(s.buka().data.karya.length, 0); galat(kirim('karya', { id: k.id }), 'tidak_ada'); });
uji('hapus membuang baris, sampul, dan berkas', () => { const d = gim(undefined, { sampul: 'data:image/png;base64,AAAA' }), k = daftarBaru(d), lain = daftarBaru(), t = admin(); assert.equal(Object.keys(s.simpanan.berkas).length, 1); ok(kirim('hapus', { token: t, id: k.id })); assert.equal(Object.keys(s.simpanan.berkas).length, 0); assert.equal(baris('Sampul').length, 3); assert.equal(baris('Karya').length, 2); assert.equal(baris('Karya')[1][0], lain.id); galat(kirim('lacak', { kode: k.kode }), 'tidak_ada'); });
uji('berkas hanya bisa diambil setelah terbit', () => { const k = daftarBaru(gim()), t = admin(); galat(kirim('berkas', { id: k.id }), 'tidak_ada'); assert.equal(Buffer.from(ok(kirim('berkasTinjau', { token: t, id: k.id })).data, 'base64').toString(), '<h1>x</h1>'); ok(nilai(t, k.id)); assert.equal(ok(kirim('berkas', { id: k.id })).nama, 'a.html'); assert.ok(!JSON.stringify(kirim('karya', { id: k.id })).includes('berkas_id')); });
uji('berkas palsu ditolak', () => {
  const p = (j, nama, isi) => kirim('kirim', rpm({ jenis: j, isi: { sumber: 'berkas', alat: 'Scratch' }, berkas: { nama, data: b64(isi) } }));
  galat(p('gim', 'a.exe', 'MZ'), 'isian'); galat(p('rpm', 'a.pdf', 'bukan pdf'), 'isian'); galat(p('rpm', 'a.docx', '%PDF'), 'isian'); galat(p('video', 'a.mp4', 'xxxxxxxxxxxx'), 'isian'); galat(p('gim', 'a.html', ''), 'isian'); galat(p('rpm', 'a.html', '<h1>'), 'isian'); galat(p('rpm', 'constructor', 'x'), 'isian');
  ok(p('rpm', 'a.pdf', '%PDF-1.7')); galat(kirim('kirim', rpm({ isi: { sumber: 'berkas' } })), 'isian');
  assert.equal(Object.keys(s.simpanan.berkas).length, 1);
});
uji('berkas terlalu besar ditolak', () => { setel('Pengaturan', 'maks_mb', 'nilai', '1'); galat(kirim('kirim', gim({ nama: 'a.html', data: 'A'.repeat(1500000) })), 'isian'); assert.equal(Object.keys(s.simpanan.berkas).length, 0); });
uji('revisi dengan berkas baru membuang berkas lama', () => { const k = daftarBaru(gim()), t = admin(); ok(nilai(t, k.id, { putusan: 'revisi', catatan: 'Perbesar tombolnya.' })); const lama = Object.keys(s.simpanan.berkas)[0]; ok(kirim('revisi', { ...gim({ nama: 'b.html', data: b64('<h1>baru</h1>') }), kode: k.kode })); assert.equal(Object.keys(s.simpanan.berkas).length, 1); assert.notEqual(Object.keys(s.simpanan.berkas)[0], lama); });
uji('revisi tanpa berkas baru memakai berkas lama', () => { const k = daftarBaru(gim()), t = admin(); ok(nilai(t, k.id, { putusan: 'revisi', catatan: 'Perbaiki judulnya.' })); ok(kirim('revisi', { ...gim(null), berkas: undefined, kode: k.kode })); assert.equal(Object.keys(s.simpanan.berkas).length, 1); assert.equal(kolom('Karya', k.id, 'berkas_nama'), 'a.html'); });
uji('isian di luar pilihan ditolak', () => [{ jenis: 'lain' }, { jenis: '__proto__' }, { jenjang: 'SMA' }, { jenjang: 'constructor' }, { kelas: 'Kelas 9' }, { mapel: 'Sihir' }, { lisensi: 'x' }, { judul: '   ' }, { idKlien: 'x' }, { sampul: '' }, { isi: null }, { isi: { ...rencana, dpl: [] } }, { isi: { ...rencana, dpl: ['a', 'b'] } }, { isi: { ...rencana, memahami: '' } }, { isi: { sumber: 'bawaan' } }, { isi: { sumber: 'tautan', tautan: 'https://a.id' } }].forEach((x, i) => { const r = kirim('kirim', rpm(x)); assert.equal(r.ok, false, 'lolos ke-' + i); assert.ok(['isian', 'permintaan'].includes(r.galat), i + ' ' + r.galat + ' ' + r.pesan); }));
uji('tautan berbahaya ditolak', () => ['javascript:alert(1)', 'data:text/html,x', 'ftp://a.id', 'https://', 'https://a.id/"onload=', 'https://a.id/<b>', 'http://localhost/x', ' '].forEach((t) => galat(kirim('kirim', video({ isi: { sumber: 'tautan', tautan: t } })), 'isian')));
uji('rumus tidak pernah masuk ke sel', () => { profilDisetujui({ token: guru, ...G, nama: '=A1', sekolah: "'=B1", kecamatan: 'Omben', kontak: '+62 812-3456-7890' }); const k = daftarBaru(rpm({ judul: '=IMPORTXML("x")', topik: '+1', deskripsi: '-2', tujuan: '@SUM(A1)', isi: { ...rencana, kesiapan: '=1+1' } })); assert.equal(kolom('Karya', k.id, 'judul'), 'IMPORTXML("x")'); assert.equal(kolom('Karya', k.id, 'kontak'), '6281234567890'); ['Karya', 'Log', 'Kontributor'].forEach((n) => baris(n).flat().forEach((v) => assert.ok(!/^[=+\-@]/.test(String(v)), 'sel: ' + v))); });
uji('sampul hanya gambar dan muat di satu sel', () => { galat(kirim('kirim', rpm({ sampul: 'data:text/html;base64,AAAA' })), 'isian'); galat(kirim('kirim', rpm({ sampul: 'data:image/png;base64,"><script>' })), 'isian'); galat(kirim('kirim', rpm({ sampul: 'data:image/png;base64,' + 'A'.repeat(50000) })), 'isian'); const k = daftarBaru(rpm({ sampul: 'data:image/png;base64,AAAA' })); assert.deepEqual(ok(kirim('sampul', { ids: [k.id] })), {}); ok(nilai(admin(), k.id)); assert.equal(ok(kirim('sampul', { ids: [k.id] }))[k.id], 'data:image/png;base64,AAAA'); });
uji('guru non-ASN memakai NUPTK', () => { profilDisetujui({ token: guru, ...G, kepegawaian: 'non', nip: '1234 5678 9012 3456' }); const k = daftarBaru(); assert.equal(kolom('Karya', k.id, 'nip'), '1234567890123456'); assert.equal(kolom('Karya', k.id, 'kepegawaian'), 'non'); assert.equal(kolom('Karya', k.id, 'email'), 'siti.aminah12@guru.sd.belajar.id'); const t = admin(); assert.equal(ok(kirim('tinjau', { token: t, id: k.id })).email, 'siti.aminah12@guru.sd.belajar.id'); ok(nilai(t, k.id)); assert.ok(!JSON.stringify(kirim('karya', { id: k.id })).includes('belajar.id') && !JSON.stringify(s.buka()).includes('belajar.id')); });
uji('Spreadsheet lama mendapat kolom baru tanpa memasang ulang', () => {
  const b = baris('Karya')[0]; b.splice(b.indexOf('email'), 6); s.simpanan.lembar.Karya.kolom = 41; const i = baris('Akun')[0].indexOf('email'); baris('Akun').forEach((x) => x.splice(i, 1));
  const k = daftarBaru(); assert.equal(kolom('Karya', k.id, 'email'), 'siti.aminah12@guru.sd.belajar.id'); assert.equal(kolom('Karya', k.id, 'kontributor'), idAkun()); const t = admin(); ok(nilai(t, k.id));
  ok(kirim('ubahAkun', { token: t, pengguna: 'admin', email: 'Admin@Contoh.id' })); assert.equal(kolom('Akun', 'admin', 'email'), 'admin@contoh.id');
});
uji('tab Kontributor dibuat sendiri pada Spreadsheet lama', () => { delete s.simpanan.lembar.Kontributor; galat(kirim('kirim', rpm()), 'sesi_kontributor'); const t = akunBaru('baru'); assert.deepEqual(baris('Kontributor')[0].slice(0, 3), ['id', 'pengguna', 'nama']); ok(kirim('kirim', rpm({ token: t }))); });
uji('revisi karya lama wajib melengkapi data pengirim', () => { const k = lama(), t = admin(); ok(nilai(t, k.id, { putusan: 'revisi', catatan: 'Lengkapi datanya.' })); ['email', 'nip', 'kepegawaian'].forEach((x) => setel('Karya', k.id, x, '')); galat(kirim('revisi', { ...rpm({ guru: { ...G, email: '', nip: '', kepegawaian: '' } }), kode: k.kode }), 'isian'); ok(kirim('revisi', { ...rpm(), kode: k.kode })); });
uji('foto akun: wajib, tampil setelah karya terbit, tidak ikut terhapus', () => {
  const t = admin(), id = '@' + idAkun(), k = daftarBaru(), B = 'data:image/webp;base64,BBBB';
  assert.deepEqual(ok(kirim('sampul', { ids: [id] })), {}); assert.equal(ok(kirim('sampulTinjau', { token: t, ids: [id] }))[id], FOTO);
  ok(nilai(t, k.id)); assert.equal(ok(kirim('sampul', { ids: [id] }))[id], FOTO); assert.equal(s.buka().data.karya[0].fotoId, id);
  profilDisetujui({ token: guru, ...G, foto: B }); assert.equal(ok(kirim('sampul', { ids: [id] }))[id], B);
  ok(kirim('hapus', { token: t, id: k.id })); assert.ok(baris('Sampul').some((x) => x[0] === id));
});
uji('foto karya lama saat revisi: lama dipakai, bisa diganti, wajib bila kosong', () => {
  const k = lama(), t = admin(), id = k.id + '#foto', rv = () => ok(nilai(t, k.id, { putusan: 'revisi', catatan: 'Mohon diperbaiki.' })), lihat = () => ok(kirim('sampulTinjau', { token: t, ids: [id] }))[id], B = 'data:image/webp;base64,BBBB';
  rv(); assert.equal(ok(kirim('lacak', { kode: k.kode })).foto, FOTO); ok(kirim('revisi', { ...rpm({ foto: '' }), kode: k.kode })); assert.equal(lihat(), FOTO);
  rv(); ok(kirim('revisi', { ...rpm({ foto: B }), kode: k.kode })); assert.equal(lihat(), B);
  rv(); setel('Karya', k.id, 'foto', ''); galat(kirim('revisi', { ...rpm({ foto: '' }), kode: k.kode }), 'isian'); ok(kirim('revisi', { ...rpm(), kode: k.kode }));
});
uji('kolom jebakan robot', () => galat(kirim('kirim', rpm({ situs: 'http://spam' })), 'isian'));
uji('kiriman beruntun dibatasi', () => { for (let i = 0; i < 60; i++) ok(kirim('kirim', rpm())); galat(kirim('kirim', rpm()), 'sibuk'); });
uji('pengiriman ditutup', () => { const t = admin(); ok(kirim('simpanPengaturan', { token: t, target: 7, terima: false, pengumuman: '=Halo' })); galat(kirim('kirim', rpm()), 'tutup'); const p = s.buka().data.pengaturan; assert.equal(p.target, 7); assert.equal(p.terima, false); assert.equal(p.pengumuman, 'Halo'); galat(kirim('simpanPengaturan', { token: t, target: 0 }), 'isian'); });
uji('penanda pakai dihitung sekali per perangkat', () => { const k = daftarBaru(), p = klien(); galat(kirim('pakai', { id: k.id, perangkat: p }), 'tidak_ada'); ok(nilai(admin(), k.id)); assert.equal(ok(kirim('pakai', { id: k.id, perangkat: p })).dipakai, 1); assert.equal(ok(kirim('pakai', { id: k.id, perangkat: p })).dipakai, 1); assert.equal(ok(kirim('pakai', { id: k.id, perangkat: klien() })).dipakai, 2); });
uji('karya contoh dimuat sekali dan bisa dihapus sendiri', () => {
  const w = {}, t = admin(), asli = daftarBaru(); globalThis.window = w; ['master', 'contoh'].forEach((f) => new Function('window', 'D', fs.readFileSync(new URL('../js/data/' + f + '.js', import.meta.url), 'utf8'))(w, w.D));
  const karya = w.D.buatContoh(Date.now()); assert.equal(ok(kirim('imporContoh', { token: t, karya })).jumlah, 42); assert.equal(ok(kirim('imporContoh', { token: t, karya })).jumlah, 0); assert.equal(s.buka().data.karya.length, 33);
  const g = s.buka().data.karya.find((x) => x.judul === 'Panen Garam'); assert.equal(ok(kirim('karya', { id: g.id })).isi.mesin, 'hitung'); assert.equal(ok(kirim('hapusContoh', { token: t })).jumlah, 42); assert.equal(baris('Karya').length, 2); assert.equal(baris('Karya')[1][0], asli.id); delete globalThis.window;
});
uji('daftar besar tetap utuh lewat cache', () => { const t = admin(); for (let i = 0; i < 40; i++) { const b = baris('Karya'), k = daftarBaru(rpm({ deskripsi: 'é'.repeat(400) })); setel('Karya', k.id, 'status', 'terbit'); } const a = JSON.stringify(s.buka()), b = JSON.stringify(s.buka()); assert.equal(a, b); assert.equal(JSON.parse(a).data.karya.length, 40); Object.values(s.simpanan.cache).forEach((c) => assert.ok(Buffer.byteLength(c.v) <= 100000)); });
uji('kolom Spreadsheet boleh ditukar urutannya', () => { const k = daftarBaru(), b = baris('Karya'); b.forEach((x) => x.reverse()); const t = admin(); assert.equal(ok(kirim('tinjau', { token: t, id: k.id })).judul, 'Air Bersih'); const r = JSON.parse(b[1][b[0].indexOf('riwayat')]).length; ok(kirim('nilai', { token: t, id: k.id, putusan: 'terbit', nilai: N, versi: r })); assert.equal(s.buka().data.karya[0].judul, 'Air Bersih'); });
uji('gagal menyimpan tidak meninggalkan berkas yatim', () => { s.simpanan.lembar.Karya.isi[0][20] = 'rusak'; galat(kirim('kirim', gim()), 'server'); assert.equal(Object.keys(s.simpanan.berkas).length, 0); });
uji('galat tak terduga tidak membocorkan rincian', () => { s.simpanan.lembar.Karya.isi[0][0] = 'rusak'; const r = kirim('kirim', rpm()); galat(r, 'server'); assert.ok(!/Kolom|at |Kode/.test(r.pesan)); });

uji('tanpa akun tidak bisa mengirim', () => {
  galat(kirim('kirim', rpm({ token: '' })), 'sesi_kontributor'); galat(kirim('kirim', rpm({ token: { $ne: 1 } })), 'sesi_kontributor');
  const [id, , cap, ttd] = guru.split('.'); galat(kirim('kirim', rpm({ token: [id, Date.now() + 9e12, cap, ttd].join('.') })), 'sesi_kontributor');
  galat(kirim('kirim', rpm({ token: guru.slice(0, -1) + (guru.endsWith('a') ? 'b' : 'a') })), 'sesi_kontributor');
  assert.equal(baris('Karya').length, 1);
});
uji('akun kontributor: daftar, lengkapi data, lalu kirim', () => {
  const t = akunBaru('budi_01', null);
  galat(kirim('kirim', rpm({ token: t })), 'profil');
  galat(kirim('ubahProfil', { token: t, ...G, email: 'budi@guru.sd.belajar.id', foto: '' }), 'isian');
  galat(kirim('ubahProfil', { token: t, ...G, foto: FOTO }), 'kembar');
  ok(kirim('ubahProfil', { token: t, ...G, nama: 'Budi', email: 'budi@guru.sd.belajar.id', foto: FOTO }));
  const k = daftarBaru(rpm({ token: t, guru: { ...G, nama: 'Palsu' } }));
  assert.equal(kolom('Karya', k.id, 'guru'), 'Budi'); assert.equal(kolom('Karya', k.id, 'email'), 'budi@guru.sd.belajar.id'); assert.equal(kolom('Karya', k.id, 'kontributor'), idAkun(t));
  galat(kirim('daftarKontributor', { pengguna: 'BUDI_01', sandi: 'rahasia123', nama: 'x' }), 'kembar'); galat(kirim('daftarKontributor', { pengguna: 'a b', sandi: 'rahasia123', nama: 'x' }), 'isian'); galat(kirim('daftarKontributor', { pengguna: 'andi', sandi: 'pendek', nama: 'x' }), 'isian'); galat(kirim('daftarKontributor', { pengguna: 'andi', sandi: 'rahasia123', nama: '' }), 'isian');
  ok(kirim('masukKontributor', { pengguna: 'Budi_01', sandi: 'rahasia123' })); ok(kirim('masukKontributor', { pengguna: 'budi@guru.sd.belajar.id', sandi: 'rahasia123' })); galat(kirim('masukKontributor', { pengguna: 'budi_01', sandi: 'salah1234' }), 'login');
});
uji('data akun diperiksa seperti formulir', () => [{ kecamatan: 'Bangkalan' }, { kontak: 'abc' }, { kontak: 'a@guru.sd.belajar.id' }, { email: '' }, { email: 'a@gmail.com' }, { email: 'a@palsubelajar.id' }, { email: 'a@belajar.id.evil.com' }, { nip: '' }, { nip: '123' }, { kepegawaian: 'non' }, { kepegawaian: 'lain' }, { nama: ' ' }, { sekolah: '' }, { foto: 'data:text/html;base64,AAAA' }].forEach((x, i) => { const r = kirim('ubahProfil', { token: guru, ...G, ...x }); assert.equal(r.ok, false, 'lolos ke-' + i); assert.equal(r.galat, 'isian', i + ' ' + r.pesan); }));
uji('mengubah data akun memperbarui semua karyanya', () => {
  const a = daftarBaru(), b = daftarBaru(), t = admin(); ok(nilai(t, a.id));
  profilDisetujui({ token: guru, ...G, sekolah: 'SDN Baru', kecamatan: 'Omben' });
  [a, b].forEach((k) => { assert.equal(kolom('Karya', k.id, 'sekolah'), 'UPTD SDN BARU'); assert.equal(kolom('Karya', k.id, 'kecamatan'), 'Omben'); });
  assert.equal(s.buka().data.karya[0].guru.sekolah, 'UPTD SDN BARU');
  const h = ok(kirim('saya', { token: guru })); assert.equal(h.karya.length, 2); assert.equal(h.profil.fotoGambar, FOTO); assert.equal(h.karya.find((x) => x.id === a.id).status, 'terbit'); assert.ok(h.karya[0].kode);
});
uji('revisi karya berakun hanya oleh pemiliknya', () => {
  const k = daftarBaru(), lain = akunBaru('lain', { ...G, email: 'lain@guru.sd.belajar.id' }); ok(nilai(admin(), k.id, { putusan: 'revisi', catatan: 'Mohon diperbaiki.' }));
  galat(kirim('revisi', { ...rpm(), kode: k.kode, token: lain }), 'akses'); galat(kirim('revisi', { ...rpm(), kode: k.kode, token: '' }), 'sesi_kontributor');
  assert.equal(ok(kirim('saya', { token: lain })).karya.length, 0); ok(kirim('revisi', { ...rpm(), kode: k.kode })); assert.equal(ok(kirim('lacak', { kode: k.kode })).akun, true);
});
uji('kontributor mengganti kata sandi, sesi lama gugur', () => {
  galat(kirim('gantiSandiKontributor', { token: guru, lama: 'salah1234', baru: 'sandibaru9' }), 'login');
  const b = ok(kirim('gantiSandiKontributor', { token: guru, lama: 'rahasia123', baru: 'sandibaru9' }));
  galat(kirim('saya', { token: guru }), 'sesi_kontributor'); ok(kirim('saya', { token: b.token }));
  galat(kirim('masukKontributor', { pengguna: 'siti', sandi: 'rahasia123' }), 'login'); ok(kirim('masukKontributor', { pengguna: 'siti', sandi: 'sandibaru9' }));
  assert.ok(!JSON.stringify(s.simpanan).includes('sandibaru9'));
});
uji('kontributor dinonaktifkan admin tidak bisa mengirim', () => { const t = admin(), id = idAkun(); ok(kirim('ubahKontributor', { token: t, id, aktif: false })); galat(kirim('kirim', rpm()), 'sesi_kontributor'); galat(kirim('masukKontributor', { pengguna: 'siti', sandi: 'rahasia123' }), 'login'); ok(kirim('ubahKontributor', { token: t, id, aktif: true })); ok(kirim('masukKontributor', { pengguna: 'siti', sandi: 'rahasia123' })); });
uji('sandi sementara kontributor dari admin wajib diganti', () => {
  const t = admin(), id = idAkun(), h = ok(kirim('sandiKontributor', { token: t, id }));
  assert.equal(h.sandi.length, 10); assert.equal(h.kontak, '6281234567890'); galat(kirim('saya', { token: guru }), 'sesi_kontributor');
  const m = ok(kirim('masukKontributor', { pengguna: 'siti', sandi: h.sandi })); assert.equal(m.profil.wajibGanti, true);
  galat(kirim('kirim', rpm({ token: m.token })), 'wajib_ganti'); ok(kirim('saya', { token: m.token }));
  const b = ok(kirim('gantiSandiKontributor', { token: m.token, baru: 'sandibaru9' })); assert.equal(b.profil.wajibGanti, false); ok(kirim('kirim', rpm({ token: b.token })));
  assert.ok(!JSON.stringify(s.simpanan).includes(h.sandi)); ok(kirim('tandaiWa', { token: t, id })); assert.ok(ok(kirim('kontributor', { token: t })).kontributor[0].pesanWa > 0);
});
uji('sandi kontributor bisa diganti lewat Spreadsheet', () => { const k = baris('Kontributor')[0].indexOf('sandi_baru') + 1; s.ketik('Kontributor', 2, k, 'dari-sheet-1'); assert.equal(baris('Kontributor')[1][k - 1], ''); galat(kirim('saya', { token: guru }), 'sesi_kontributor'); const m = ok(kirim('masukKontributor', { pengguna: 'siti', sandi: 'dari-sheet-1' })); assert.equal(m.profil.wajibGanti, true); assert.ok(!JSON.stringify(s.simpanan).includes('dari-sheet-1')); });
uji('kiriman lama dipindahkan: satu akun per guru, karyanya tetap', () => {
  const t = admin(), R = { guru: 'Rina', email: 'rina@guru.smp.belajar.id', kontak: '6285700000009' };
  const a = [lama(), lama()], b = [lama(rpm(), R), lama(rpm(), { ...R, email: 'RINA@guru.smp.belajar.id' }), lama(rpm(), R)], c = lama(rpm(), { guru: 'Tanpa Email', email: '', kontak: '6285700000001' });
  lama(rpm(), { email: '', kontak: '' }); lama(rpm(), { contoh: 'ya', email: 'contoh@guru.sd.belajar.id' });
  const h = ok(kirim('pindahkanLama', { token: t }));
  assert.equal(h.lewati, 1); assert.equal(h.akun.length, 3);
  const si = h.akun.find((x) => x.pengguna === 'siti'), ri = h.akun.find((x) => x.pengguna === 'rina@guru.smp.belajar.id'), wa = h.akun.find((x) => x.pengguna === 'wa6285700000001');
  assert.equal(si.karya, 2); assert.equal(si.sandi, ''); assert.equal(ri.karya, 3); assert.equal(ri.sandi.length, 10); assert.equal(ri.kontak, '6285700000009'); assert.equal(wa.karya, 1);
  assert.equal(baris('Kontributor').length, 4); assert.equal(baris('Karya').length, 9);
  a.forEach((k) => assert.equal(kolom('Karya', k.id, 'kontributor'), idAkun())); assert.equal(new Set(b.map((k) => kolom('Karya', k.id, 'kontributor'))).size, 1); assert.equal(kolom('Karya', c.id, 'kontributor'), wa.id);
  assert.deepEqual(ok(kirim('pindahkanLama', { token: t })), { akun: [], lewati: 1 });
  const m = ok(kirim('masukKontributor', { pengguna: 'rina@guru.smp.belajar.id', sandi: ri.sandi })); assert.equal(m.profil.wajibGanti, true);
  const sy = ok(kirim('saya', { token: m.token })); assert.equal(sy.karya.length, 3); assert.equal(sy.profil.fotoGambar, FOTO); assert.equal(sy.profil.lengkap, true); assert.equal(sy.profil.nama, 'Rina');
  ok(nilai(t, b[0].id)); const p = s.buka().data.karya[0]; assert.equal(p.fotoId, '@' + ri.id); assert.equal(p.kreator, ri.id); assert.ok(!JSON.stringify(s.buka()).includes('rina@'));
  assert.ok(!JSON.stringify(s.simpanan).includes(ri.sandi));
});
uji('kunjungan dihitung sekali per perangkat', () => { const k = daftarBaru(), p = klien(); galat(kirim('lihat', { id: k.id, perangkat: p }), 'tidak_ada'); ok(nilai(admin(), k.id)); assert.equal(ok(kirim('lihat', { id: k.id, perangkat: p })).dilihat, 1); assert.equal(ok(kirim('lihat', { id: k.id, perangkat: p })).dilihat, 1); assert.equal(ok(kirim('lihat', { id: k.id, perangkat: klien() })).dilihat, 2); galat(kirim('lihat', { id: k.id, perangkat: 'x' }), 'permintaan'); assert.equal(s.buka().data.karya[0].dilihat, 2); assert.equal(ok(kirim('saya', { token: guru })).karya[0].dilihat, 2);
  ok(kirim('pakai', { id: k.id, perangkat: p })); assert.equal(ok(kirim('lihat', { id: k.id, perangkat: klien() })).dilihat, 4); assert.equal(String(kolom('Karya', k.id, 'dilihat')), '3'); assert.equal(ok(kirim('karya', { id: k.id })).dilihat, 4); });
uji('daftar publik memuat kreator tanpa data akun', () => {
  const k = daftarBaru(), id = idAkun(), l = lama(rpm(), { guru: 'Guru Lama' }); ok(nilai(admin(), k.id)); ok(nilai(admin(), l.id));
  const d = s.buka().data.karya, a = d.find((x) => x.id === k.id), b = d.find((x) => x.id === l.id); assert.equal(a.kreator, id); assert.ok(/^n[0-9a-f]{12}$/.test(b.kreator)); assert.equal(b.fotoId, l.id + '#foto');
  const teks = JSON.stringify(s.buka()) + JSON.stringify(kirim('karya', { id: k.id })); ['siti.aminah12', '6281234567890', '199001012020121001', '"siti"', 'garam'].forEach((x) => assert.ok(!teks.includes(x), 'bocor: ' + x));
});
uji('kabari guru dicatat setelah keputusan', () => { const k = daftarBaru(), t = admin(), kur = buat('kur', 'kurator', ['SMP']); galat(kirim('kabari', { token: t, id: k.id }), 'status'); ok(nilai(t, k.id)); galat(kirim('kabari', { token: kur, id: k.id }), 'akses'); ok(kirim('kabari', { token: t, id: k.id })); const r = JSON.parse(kolom('Karya', k.id, 'riwayat')); assert.equal(r.pop().aksi, 'Guru dikabari lewat WhatsApp'); });
uji('Google tertutup tanpa berkas Google.gs', () => { setel('Pengaturan', 'google_client_id', 'nilai', GID); globalThis.KREDENSIAL_GOOGLE = { 'a.b.c': GT() }; assert.equal(s.buka().data.pengaturan.googleClientId, ''); galat(kirim('masukGoogle', { kredensial: 'a.b.c' }), 'tutup'); galat(kirim('masukGoogleDasbor', { kredensial: 'a.b.c' }), 'tutup'); });
uji('gabungkan dua akun guru', () => {
  const t = admin(), benar = idAkun();
  lama(rpm(), { guru: 'Siti Aminah, S.Pd', email: 'siti.salah@guru.sd.belajar.id', kontak: '6281234567890' }); const k2 = lama(rpm(), { guru: 'Siti Aminah, S.Pd', email: 'siti.salah@guru.sd.belajar.id', kontak: '6281234567890' });
  const h = ok(kirim('pindahkanLama', { token: t })), salah = h.akun.find((x) => x.pengguna === 'siti.salah@guru.sd.belajar.id').id; daftarBaru();
  galat(kirim('gabungKontributor', { token: t, dari: benar, ke: benar }), 'isian'); galat(kirim('gabungKontributor', { token: t, dari: 'TIDAKADA', ke: benar }), 'tidak_ada');
  assert.equal(ok(kirim('gabungKontributor', { token: t, dari: salah, ke: benar })).pindah, 2);
  const d = ok(kirim('kontributor', { token: t })); assert.equal(d.kontributor.length, 1); assert.equal(d.kontributor[0].karya, 3); assert.ok(d.kontributor[0].foto);
  assert.equal(kolom('Karya', k2.id, 'kontributor'), benar); assert.equal(kolom('Karya', k2.id, 'email'), 'siti.aminah12@guru.sd.belajar.id'); assert.equal(kolom('Karya', k2.id, 'guru'), 'Siti Aminah');
  assert.ok(!baris('Sampul').some((x) => x[0] === '@' + salah)); galat(kirim('masukKontributor', { pengguna: 'siti.salah@guru.sd.belajar.id', sandi: h.akun.find((x) => x.id === salah).sandi }), 'login');
  assert.equal(ok(kirim('saya', { token: guru })).karya.length, 3);
  galat(kirim('gabungKontributor', { token: buat('kur2', 'kurator', ['SD']), dari: benar, ke: benar }), 'akses');
});
uji('email sandi massal tertutup tanpa Surel.gs', () => { const t = admin(); assert.equal(ok(kirim('kontributor', { token: t })).surel, false); galat(kirim('surelSandi', { token: t, ids: [idAkun()] }), 'tutup'); });
uji('email sandi massal: sandi baru sampai ke email guru', () => {
  const t = admin(); lama(rpm(), { guru: 'Rina', email: 'rina@guru.smp.belajar.id', kontak: '6285700000009' }); lama(rpm(), { guru: 'Rina', email: 'rina@guru.smp.belajar.id', kontak: '6285700000009' }); lama(rpm(), { guru: 'Tanpa Email', email: '', kontak: '6285700000001' });
  const h = ok(kirim('pindahkanLama', { token: t })), ri = h.akun.find((x) => x.pengguna === 'rina@guru.smp.belajar.id'), wa = h.akun.find((x) => x.pengguna === 'wa6285700000001');
  const d = ok(kirim('kontributor', { token: t })); assert.equal(d.surel, true); assert.equal(d.sisaSurel, 100);
  const r = ok(kirim('surelSandi', { token: t, ids: [ri.id, wa.id, 'TIDAKADA'] }));
  assert.deepEqual(r.hasil.map((x) => x.ok), [true, false, false]); assert.equal(r.sisa, 99);
  const m = s.simpanan.surel[0]; assert.equal(m.ke, 'rina@guru.smp.belajar.id'); assert.ok(m.isi.includes('Nama pengguna: rina@guru.smp.belajar.id') && m.isi.includes('(2 karya)') && m.isi.includes('https://taneyan.com/halaman/akun'));
  const sandiEmail = /Kata sandi sementara: (\S+)/.exec(m.isi)[1]; galat(kirim('masukKontributor', { pengguna: ri.pengguna, sandi: ri.sandi }), 'login');
  assert.equal(ok(kirim('masukKontributor', { pengguna: ri.pengguna, sandi: sandiEmail })).profil.wajibGanti, true);
  assert.ok(ok(kirim('kontributor', { token: t })).kontributor.find((x) => x.id === ri.id).pesanWa > 0);
  s.simpanan.surel.length = 100; assert.equal(ok(kirim('surelSandi', { token: t, ids: [ri.id] })).hasil[0].pesan, 'Kuota email hari ini habis');
  assert.ok(!JSON.stringify(baris('Log')).includes(sandiEmail));
}, kodeSurel);
uji('masuk dengan Google: kontributor dan petugas', () => {
  globalThis.KREDENSIAL_GOOGLE = { 'a.b.c': GT(), 'a.b.d': GT({ aud: 'lain' }), 'a.b.f': GT({ exp: '1000' }), 'a.b.g': GT({ email_verified: 'false' }), 'a.b.h': GT({ iss: 'https://jahat.example' }), 'a.b.s': GT({ email: 'siti.aminah12@guru.sd.belajar.id', sub: '5555555' }), 'a.b.k': GT({ email: 'kabid@gmail.com', sub: '9999999' }) };
  galat(kirim('masukGoogle', { kredensial: 'a.b.c' }), 'tutup');
  setel('Pengaturan', 'google_client_id', 'nilai', GID); assert.equal(s.buka().data.pengaturan.googleClientId, GID);
  assert.deepEqual(ok(kirim('masukGoogle', { kredensial: 'a.b.c' })), { baru: true, nama: 'Guru Baru', email: 'guru.baru@guru.sd.belajar.id' });
  ['a.b.d', 'a.b.f', 'a.b.g', 'a.b.h', 'x', 'a.b.zz'].forEach((x) => galat(kirim('masukGoogle', { kredensial: x }), 'google'));
  const d = ok(kirim('daftarKontributor', { kredensial: 'a.b.c' })); assert.equal(d.profil.pengguna, 'guru.baru@guru.sd.belajar.id'); assert.equal(d.profil.email, 'guru.baru@guru.sd.belajar.id'); assert.equal(d.profil.google, true); assert.equal(d.profil.punyaSandi, false);
  galat(kirim('daftarKontributor', { kredensial: 'a.b.c' }), 'kembar'); assert.equal(ok(kirim('masukGoogle', { kredensial: 'a.b.c' })).profil.id, d.profil.id); galat(kirim('masukKontributor', { pengguna: 'guru.baru@guru.sd.belajar.id', sandi: '' }), 'login');
  const sitiId = idAkun(), s1 = ok(kirim('masukGoogle', { kredensial: 'a.b.s' })); assert.equal(s1.profil.id, sitiId); galat(kirim('saya', { token: guru }), 'sesi_kontributor'); assert.equal(s1.profil.google, true); ok(kirim('kirim', rpm({ token: s1.token })));
  galat(kirim('masukGoogleDasbor', { kredensial: 'a.b.k' }), 'login'); buat('kabid', 'pimpinan'); const t = admin(); ok(kirim('ubahAkun', { token: t, pengguna: 'kabid', email: 'kabid@gmail.com' })); galat(kirim('ubahAkun', { token: t, pengguna: 'admin', email: 'kabid@gmail.com' }), 'isian'); galat(kirim('ubahAkun', { token: t, pengguna: 'admin', email: '=x@a.id' }), 'isian');
  const g = ok(kirim('masukGoogleDasbor', { kredensial: 'a.b.k' })); assert.equal(ok(kirim('data', { token: g.token })).siapa.pengguna, 'kabid');
  ok(kirim('ubahAkun', { token: t, pengguna: 'kabid', aktif: false })); galat(kirim('masukGoogleDasbor', { kredensial: 'a.b.k' }), 'login');
}, kodeGoogle);

uji('akun manual dan akun Google tersambung, tidak ganda', () => {
  globalThis.KREDENSIAL_GOOGLE = { 'a.b.p': GT({ sub: '2222222222', email: 'budi.pribadi@gmail.com', name: 'Budi Santoso' }), 'a.b.q': GT({ sub: '3333333333', email: 'ani.lain@gmail.com', name: 'Orang Lain' }), 'a.b.r': GT({ sub: '4444444444', email: 'siti.aminah12@guru.sd.belajar.id', name: 'Siti' }) };
  setel('Pengaturan', 'google_client_id', 'nilai', GID);
  const m = ok(kirim('daftarKontributor', { nama: 'Budi Santoso, S.Pd', pengguna: 'budi.s', sandi: 'rahasia123' }));
  const h = ok(kirim('masukGoogle', { kredensial: 'a.b.p' })); assert.equal(h.baru, true); assert.deepEqual(h.mirip, [{ akun: 'bu***s', sekolah: '' }]);
  galat(kirim('masukKontributor', { pengguna: 'budi.s', sandi: 'salah12345', kredensial: 'a.b.p' }), 'login');
  const t = ok(kirim('masukKontributor', { pengguna: 'budi.s', sandi: 'rahasia123', kredensial: 'a.b.p' }));
  assert.deepEqual(t.google, { ok: true }); assert.equal(t.profil.google, true); assert.equal(t.profil.id, m.profil.id); assert.equal(t.profil.email, '');
  assert.equal(ok(kirim('masukGoogle', { kredensial: 'a.b.p' })).profil.id, m.profil.id);
  galat(kirim('daftarKontributor', { kredensial: 'a.b.p' }), 'kembar');
  assert.equal(ok(kirim('masukKontributor', { pengguna: 'budi.s', sandi: 'rahasia123' })).profil.id, m.profil.id);
  // akun Google yang sama tidak bisa ditautkan ke akun lain; masuk dengan sandi tetap berhasil
  const ani = ok(kirim('daftarKontributor', { nama: 'Ani', pengguna: 'ani.w', sandi: 'rahasia123' }));
  galat(kirim('hubungkanGoogle', { token: ani.token, kredensial: 'a.b.p' }), 'kembar');
  const x = ok(kirim('masukKontributor', { pengguna: 'ani.w', sandi: 'rahasia123', kredensial: 'a.b.p' })); assert.equal(x.google.ok, false); assert.equal(x.profil.google, false);
  // dari halaman akun: hubungkan lalu putuskan
  const y = ok(kirim('hubungkanGoogle', { token: ani.token, kredensial: 'a.b.q' })); assert.equal(y.profil.google, true);
  galat(kirim('saya', { token: ani.token }), 'sesi_kontributor');
  assert.equal(ok(kirim('masukGoogle', { kredensial: 'a.b.q' })).profil.id, ani.profil.id);
  const z = ok(kirim('putuskanGoogle', { token: y.token })); assert.equal(z.profil.google, false);
  assert.equal(ok(kirim('masukGoogle', { kredensial: 'a.b.q' })).baru, true);
  // akun yang dibuat dengan Google belum punya sandi: tidak boleh diputuskan
  const g = ok(kirim('daftarKontributor', { kredensial: 'a.b.q' })); galat(kirim('putuskanGoogle', { token: g.token }), 'isian');
  // terakhir masuk tercatat dan tampil di dashboard
  const tm = ok(kirim('kontributor', { token: admin() })).kontributor.filter((x) => x.id === m.profil.id)[0]; assert.ok(tm.terakhirMasuk > 0);
  // email belajar.id di data diri cukup untuk tersambung otomatis
  const sid = idAkun(); assert.equal(ok(kirim('masukGoogle', { kredensial: 'a.b.r' })).profil.id, sid);
}, kodeGoogle);

uji('usulan data diri baru berlaku setelah disetujui admin', () => {
  const k = daftarBaru(), t = admin(); ok(nilai(t, k.id));
  const h = ok(kirim('ubahProfil', { token: guru, ...G, sekolah: 'SDN Usulan' }));
  assert.equal(h.profil.sekolah, 'UPTD SDN UJI'); assert.equal(kolom('Karya', k.id, 'sekolah'), 'UPTD SDN UJI'); assert.equal(h.usulan[0].status, 'menunggu'); assert.deepEqual(h.usulan[0].data, { sekolah: 'UPTD SDN USULAN' });
  galat(kirim('ubahProfil', { token: guru, ...G }), 'isian');
  galat(kirim('usulan', { token: buat('kur', 'kurator', ['SD']) }), 'akses');
  const u = ok(kirim('usulan', { token: t })); assert.equal(u.length, 1); assert.equal(u[0].lama.sekolah, 'UPTD SDN UJI'); assert.equal(u[0].guru.nama, 'Siti Aminah'); assert.equal(ok(kirim('data', { token: t })).usulan, 1);
  galat(kirim('putuskanUsulan', { token: t, id: u[0].id, setuju: false }), 'isian');
  ok(kirim('putuskanUsulan', { token: t, id: u[0].id, setuju: true })); galat(kirim('putuskanUsulan', { token: t, id: u[0].id, setuju: true }), 'isian');
  assert.equal(kolom('Kontributor', idAkun(), 'sekolah'), 'UPTD SDN USULAN'); assert.equal(kolom('Karya', k.id, 'sekolah'), 'UPTD SDN USULAN'); assert.equal(ok(kirim('saya', { token: guru })).usulan[0].status, 'disetujui');
});
uji('usulan ubah karya: hanya pemiliknya, ditolak dengan alasan, sampul ikut', () => {
  const k = daftarBaru(video()), t = admin(), lain = akunBaru('budi', { ...G, email: 'budi@guru.sd.belajar.id' }); ok(nilai(t, k.id));
  const isi = { id: k.id, judul: 'Air Bersih Baru', jenjang: 'SD', kelas: 'Fase C', mapel: 'IPAS', topik: 'Air', deskripsi: 'D', tujuan: 'T', durasi: '5 menit' };
  galat(kirim('ajukanUbahKarya', { token: lain, ...isi }), 'tidak_ada'); galat(kirim('ajukanUbahKarya', { token: guru, ...isi, mapel: 'Sihir' }), 'isian');
  galat(kirim('ajukanUbahKarya', { token: guru, ...isi, judul: 'Air Bersih', durasi: '' }), 'isian');
  let h = ok(kirim('ajukanUbahKarya', { token: guru, ...isi })); assert.equal(h.usulan.length, 1); assert.equal(kolom('Karya', k.id, 'judul'), 'Air Bersih');
  let u = ok(kirim('usulan', { token: t }))[0]; ok(kirim('putuskanUsulan', { token: t, id: u.id, setuju: false, catatan: 'Judul kurang jelas.' }));
  h = ok(kirim('saya', { token: guru })); assert.equal(h.usulan[0].status, 'ditolak'); assert.equal(h.usulan[0].catatan, 'Judul kurang jelas.'); assert.equal(kolom('Karya', k.id, 'judul'), 'Air Bersih');
  const B = 'data:image/webp;base64,BBBB';
  ok(kirim('ajukanUbahKarya', { token: guru, ...isi, sampul: B })); ok(kirim('ajukanUbahKarya', { token: guru, ...isi, judul: 'Air Bersih Kedua' }));
  u = ok(kirim('usulan', { token: t })).filter((x) => x.status === 'menunggu'); assert.equal(u.length, 1); assert.equal(u[0].gambarBaru, B); assert.equal(u[0].gambarLama, PNG); assert.equal(u[0].data.judul, 'Air Bersih Kedua');
  ok(kirim('putuskanUsulan', { token: t, id: u[0].id, setuju: true }));
  assert.equal(kolom('Karya', k.id, 'judul'), 'Air Bersih Kedua'); assert.equal(kolom('Karya', k.id, 'durasi'), '5 menit'); assert.equal(ok(kirim('sampul', { ids: [k.id] }))[k.id], B); assert.ok(!baris('Sampul').some((x) => x[0].startsWith('u:') && x[1]));
  assert.equal(ok(kirim('karya', { id: k.id })).judul, 'Air Bersih Kedua');
  ok(kirim('ajukanUbahKarya', { token: guru, ...isi, judul: 'Batal' })); u = ok(kirim('saya', { token: guru })).usulan.find((x) => x.status === 'menunggu');
  ok(kirim('batalUsulan', { token: guru, id: u.id })); assert.equal(ok(kirim('data', { token: t })).usulan, 0); galat(kirim('batalUsulan', { token: guru, id: u.id }), 'isian');
});
uji('tab Usulan dibuat sendiri pada Spreadsheet lama', () => { delete s.simpanan.lembar.Usulan; ok(kirim('ubahProfil', { token: guru, ...G, nama: 'Siti A' })); assert.equal(baris('Usulan')[0][0], 'id'); });

uji('nama sekolah ditulis dengan ejaan baku UPTD SDN', () => {
  profilDisetujui({ token: guru, ...G, sekolah: 'uptd sdn. Pamolaan2' }); assert.equal(kolom('Kontributor', idAkun(), 'sekolah'), 'UPTD SDN PAMOLAAN 2');
  galat(kirim('ubahProfil', { token: guru, ...G, sekolah: 'SDN Pamolaan 2' }), 'isian'); // ejaan lain dari sekolah yang sama bukan perubahan
  profilDisetujui({ token: guru, ...G, sekolah: 'MI Nurul Huda' }); assert.equal(kolom('Kontributor', idAkun(), 'sekolah'), 'MI Nurul Huda');
  ['SD Islam Terpadu Al Hikmah', 'SDIT Nurul Iman', 'SD Al Hikmah', 'SMP Islam Sampang', 'TK Al Hidayah', 'KB Melati'].forEach((x) => { profilDisetujui({ token: guru, ...G, sekolah: x }); assert.equal(kolom('Kontributor', idAkun(), 'sekolah'), x, 'swasta tanpa UPTD'); });
  profilDisetujui({ token: guru, ...G, sekolah: 'TK Negeri Pembina' }); assert.equal(kolom('Kontributor', idAkun(), 'sekolah'), 'UPTD TKN PEMBINA');
  profilDisetujui({ token: guru, ...G, sekolah: 'SMP Negeri 1 Sampang' }); assert.equal(kolom('Kontributor', idAkun(), 'sekolah'), 'UPTD SMPN 1 SAMPANG');
  profilDisetujui({ token: guru, ...G, sekolah: 'UPTDN Sokobanah Tengah 2' }); assert.equal(kolom('Kontributor', idAkun(), 'sekolah'), 'UPTD SDN SOKOBANAH TENGAH 2');
});
uji('jenjang PKBM menerima Paket A, B, dan C', () => {
  [['Fase A', 'IPAS'], ['Fase D', 'IPA'], ['Fase F', 'Pemberdayaan dan Keterampilan']].forEach(([kelas, mapel]) => assert.equal(kolom('Karya', daftarBaru(rpm({ jenjang: 'PKBM', kelas, mapel })).id, 'jenjang'), 'PKBM'));
  galat(kirim('kirim', rpm({ jenjang: 'PKBM', kelas: 'Fase Fondasi', mapel: 'IPAS' })), 'isian');
});
uji('SMA, SMK, MA negeri, dan PKBM ditulis tanpa UPTD', () => {
  [['UPTD SMAN 1 Sampang', 'SMAN 1 SAMPANG'], ['SMA Negeri 2 Sampang', 'SMAN 2 SAMPANG'], ['uptd smk negeri 1 omben', 'SMKN 1 OMBEN'], ['MA Negeri Sampang', 'MAN SAMPANG'], ['UPTD SMK Al Hikmah', 'SMK Al Hikmah'], ['SMAS Nurul Iman', 'SMAS Nurul Iman'], ['MA Nurul Huda', 'MA Nurul Huda'], ['UPTD PKBM Nurul Ulum', 'PKBM Nurul Ulum'], ['PKBM Fokus', 'PKBM Fokus']]
    .forEach(([x, y]) => { profilDisetujui({ token: guru, ...G, sekolah: x }); assert.equal(kolom('Kontributor', idAkun(), 'sekolah'), y); });
});
uji('karya yang ditautkan ke akun memakai nama dan sekolah akun', () => {
  const a = lama(rpm({ guru: { ...G, nama: 'SITI AMINAH,S.Pd', sekolah: 'uptd sdn uji' } })), t = admin();
  ok(kirim('pindahkanLama', { token: t })); assert.equal(kolom('Karya', a.id, 'guru'), 'Siti Aminah'); assert.equal(kolom('Karya', a.id, 'sekolah'), 'UPTD SDN UJI');
  setel('Karya', a.id, 'sekolah', 'SDN uji 2'); assert.equal(s.jalankan('seragamkanDataGuru'), 1); assert.equal(kolom('Karya', a.id, 'sekolah'), 'UPTD SDN UJI'); assert.equal(s.jalankan('seragamkanDataGuru'), 0);
  // ejaan lama di akun ikut dibakukan, karya tanpa akun juga
  const b = lama(rpm(), { sekolah: 'uptd sdn. Pamolaan2' });
  setel('Kontributor', idAkun(), 'sekolah', 'SDN uji'); assert.equal(s.jalankan('seragamkanDataGuru'), 1);
  assert.equal(kolom('Kontributor', idAkun(), 'sekolah'), 'UPTD SDN UJI'); assert.equal(kolom('Karya', a.id, 'sekolah'), 'UPTD SDN UJI'); assert.equal(kolom('Karya', b.id, 'sekolah'), 'UPTD SDN PAMOLAAN 2');
});

uji('cerita dari kelas: tampil setelah disetujui admin', () => {
  const k = daftarBaru(), t = admin(); ok(nilai(t, k.id));
  const isi = { id: k.id, perangkat: 'a'.repeat(32), nama: 'Budi', sekolah: 'sdn noreh 1', isi: 'Murid kelas 5 senang sekali memakainya.' };
  galat(kirim('kirimCerita', { ...isi, isi: 'pendek' }), 'isian');
  galat(kirim('kirimCerita', { ...isi, perangkat: 'x' }), 'permintaan');
  galat(kirim('kirimCerita', { ...isi, token: guru }), 'isian'); // pembuat karya tidak menulis cerita untuk karyanya sendiri
  ok(kirim('kirimCerita', isi)); galat(kirim('kirimCerita', isi), 'isian'); // satu perangkat sekali sehari per karya
  assert.deepEqual(ok(kirim('karya', { id: k.id })).cerita, []);
  assert.equal(ok(kirim('data', { token: t })).cerita.filter((c) => c.status === 'menunggu').length, 1);
  galat(kirim('cerita', { token: buat('kur', 'kurator', ['SD']) }), 'akses');
  const c = ok(kirim('cerita', { token: t }))[0]; assert.equal(c.sekolah, 'UPTD SDN NOREH 1'); assert.equal(c.judul, 'Air Bersih');
  ok(kirim('putuskanCerita', { token: t, id: c.id, status: 'tampil' }));
  const tampil = ok(kirim('karya', { id: k.id })).cerita; assert.equal(tampil.length, 1); assert.equal(tampil[0].nama, 'Budi'); assert.deepEqual(Object.keys(tampil[0]).sort(), ['isi', 'nama', 'sekolah', 't']);
  assert.equal(ok(kirim('saya', { token: guru })).karya[0].cerita, 1);
  const lain = akunBaru('budi', { ...G, nama: 'Budi Santoso', email: 'budi@guru.sd.belajar.id' });
  ok(kirim('kirimCerita', { id: k.id, perangkat: 'b'.repeat(32), token: lain, isi: 'Saya pakai untuk kelompok kecil di kelas.' }));
  assert.equal(ok(kirim('cerita', { token: t })).find((x) => x.status === 'menunggu').nama, 'Budi Santoso');
  ok(kirim('putuskanCerita', { token: t, id: c.id, status: 'ditolak' })); assert.equal(ok(kirim('karya', { id: k.id })).cerita.length, 0);
  galat(kirim('putuskanCerita', { token: t, id: c.id, status: 'hapus' }), 'isian');
  galat(kirim('kirimCerita', { ...isi, id: daftarBaru().id, perangkat: 'c'.repeat(32) }), 'tidak_ada'); // belum terbit
});
uji('tantangan karya: ikut saat dikirim, admin memilih karya terpilih', () => {
  const t = admin(), hari = (n) => new Date(Date.now() + 7 * 36e5 + n * 864e5).toISOString().slice(0, 10);
  galat(kirim('simpanTantangan', { token: t, judul: 'A', deskripsi: 'B', mulai: hari(2), selesai: hari(1) }), 'isian');
  galat(kirim('simpanTantangan', { token: t, judul: 'A', deskripsi: 'B', mulai: 'besok', selesai: hari(1) }), 'isian');
  galat(kirim('simpanTantangan', { token: buat('kur', 'kurator', ['SD']), judul: 'A', deskripsi: 'B', mulai: hari(0), selesai: hari(5) }), 'akses');
  let l = ok(kirim('simpanTantangan', { token: t, judul: 'Hari Pahlawan', deskripsi: 'Karya bertema pahlawan.', mulai: hari(-1), selesai: hari(10), jenis: 'rpm' }));
  const id = l[0].id;
  l = ok(kirim('simpanTantangan', { token: t, judul: 'Lalu', deskripsi: 'Sudah lewat.', mulai: hari(-20), selesai: hari(-10) }));
  const lewat = l.find((x) => x.judul === 'Lalu').id;
  assert.equal(s.buka().data.tantangan.length, 2);
  galat(kirim('kirim', rpm({ tantangan: lewat })), 'isian');
  galat(kirim('kirim', video({ tantangan: id })), 'isian'); // tantangan ini hanya untuk perencanaan
  const k = daftarBaru(rpm({ tantangan: id })); assert.equal(kolom('Karya', k.id, 'tantangan'), id);
  galat(kirim('pilihTantangan', { token: t, id, karya: k.id, nilai: true }), 'tidak_ada'); // belum terbit
  ok(nilai(t, k.id)); assert.equal(s.buka().data.karya[0].tantangan, id);
  l = ok(kirim('pilihTantangan', { token: t, id, karya: k.id, nilai: true })); assert.deepEqual(l.find((x) => x.id === id).terpilih, [k.id]);
  assert.deepEqual(s.buka().data.tantangan.find((x) => x.id === id).terpilih, [k.id]);
  galat(kirim('pilihTantangan', { token: t, id: lewat, karya: k.id, nilai: true }), 'tidak_ada');
  l = ok(kirim('pilihTantangan', { token: t, id, karya: k.id, nilai: false })); assert.deepEqual(l.find((x) => x.id === id).terpilih, []);
  ok(kirim('simpanTantangan', { token: t, id, judul: 'Hari Pahlawan 2026', deskripsi: 'Diubah.', mulai: hari(-1), selesai: hari(3), jenis: 'rpm' }));
  assert.equal(s.buka().data.tantangan.find((x) => x.id === id).judul, 'Hari Pahlawan 2026');
  ok(kirim('hapusTantangan', { token: t, id: lewat })); assert.equal(s.buka().data.tantangan.length, 1); assert.equal(ok(kirim('data', { token: t })).tantangan.length, 1);
  galat(kirim('simpanTantangan', { token: t, id: lewat, judul: 'A', deskripsi: 'B', mulai: hari(0), selesai: hari(1) }), 'tidak_ada');
});
uji('pengunjung portal bertambah setiap halaman dibuka atau dimuat ulang', () => {
  const lama = ok(kirim('daftar', {})).karya.reduce((n, k) => n + (k.dilihat || 0), 0), pr = s.simpanan.prop;
  delete pr.PENGUNJUNG; delete pr.PENGUNJUNG_LAMA; delete pr.PENGUNJUNG_SEJAK;
  const p = klien(), awal = ok(kirim('kunjung', { perangkat: p })).pengunjung;
  assert.equal(awal, lama + 1, 'kunjungan lama halaman karya ikut dihitung sekali');
  assert.equal(String(pr.PENGUNJUNG_LAMA), String(lama)); galat(kirim('kunjung', { perangkat: 'bukan perangkat' }), 'permintaan');
  assert.equal(ok(kirim('kunjung', { perangkat: p })).pengunjung, awal + 1);
  ok(kirim('daftar', {}));
  assert.equal(ok(kirim('kunjung', { perangkat: p })).pengunjung, awal + 2);
  const st = ok(kirim('daftar', {})).statistik; assert.equal(st.pengunjung, awal + 2); assert.match(st.sejak, /^\d{4}-\d{2}-\d{2}$/);
});
uji('admin merapikan nama sekolah di akun guru dan semua karyanya', () => {
  const id = idAkun(), a = daftarBaru(), b = daftarBaru(), c = daftarBaru();
  setel('Kontributor', id, 'sekolah', 'UPTD SDN Lepelle 1 Robatal'); setel('Kontributor', id, 'kecamatan', 'Robatal');
  [[a, 'UPTD SDN LEPELLE 1 ROBATAL', 'Robatal'], [b, 'uptd sdn lepelle 1  robatal.', 'Robatal'], [c, 'UPTD SDN LEPELLE 1 ROBATAL', 'Omben']].forEach(([k, n, kc]) => { setel('Karya', k.id, 'sekolah', n); setel('Karya', k.id, 'kecamatan', kc); });
  const isi = { lama: 'UPTD SDN LEPELLE 1 ROBATAL', kecamatan: 'Robatal', baru: 'UPTD SDN LEPELLE 1' };
  galat(kirim('gantiSekolah', { token: buat('pim', 'pimpinan'), ...isi }), 'akses'); galat(kirim('gantiSekolah', { token: guru, ...isi }), 'sesi');
  galat(kirim('gantiSekolah', { token: admin(), ...isi, kecamatan: 'Bukan' }), 'isian');
  assert.deepEqual(ok(kirim('gantiSekolah', { token: admin(), ...isi })), { kontributor: 1, karya: 2 });
  assert.equal(kolom('Kontributor', id, 'sekolah'), 'UPTD SDN LEPELLE 1'); assert.equal(kolom('Karya', a.id, 'sekolah'), 'UPTD SDN LEPELLE 1'); assert.equal(kolom('Karya', b.id, 'sekolah'), 'UPTD SDN LEPELLE 1');
  assert.equal(kolom('Karya', c.id, 'sekolah'), 'UPTD SDN LEPELLE 1 ROBATAL', 'kecamatan lain tidak ikut diganti');
  assert.deepEqual(ok(kirim('gantiSekolah', { token: admin(), ...isi })), { kontributor: 0, karya: 0 });
  ok(kirim('gantiSekolah', { token: admin(), lama: 'SDN Lepelle 1', kecamatan: 'Robatal', baru: 'UPTD SDN P.MANDANGIN 2', kecamatanBaru: 'Sampang' }));
  assert.equal(kolom('Kontributor', id, 'kecamatan'), 'Sampang'); assert.equal(kolom('Karya', a.id, 'kecamatan'), 'Sampang');
});
uji('banner beranda diatur admin dan tampil di daftar publik', () => {
  const awal = ok(kirim('daftar', {})).pengaturan.banner; assert.equal(awal.tampil, false);
  const isi = { judul: 'Lomba gim edukasi', teks: 'Daftar sampai akhir bulan', tautan: 'https://yukmain.id/lomba', tombol: 'Daftar', warna: 'biru', sampai: '' };
  galat(kirim('simpanBanner', { token: buat('pim', 'pimpinan'), ...isi }), 'akses');
  galat(kirim('simpanBanner', { token: admin(), ...isi, tautan: 'javascript:alert(1)' }), 'isian');
  galat(kirim('simpanBanner', { token: admin(), ...isi, sampai: 'besok' }), 'isian');
  const h = ok(kirim('simpanBanner', { token: admin(), ...isi, warna: 'ungu', gambar: PNG })).banner;
  assert.equal(h.tampil, true); assert.equal(h.warna, 'hijau'); assert.match(h.gambar, /^s\d+$/);
  const b = ok(kirim('daftar', {})).pengaturan.banner; assert.equal(b.judul, 'Lomba gim edukasi'); assert.equal(b.tautan, 'https://yukmain.id/lomba'); assert.equal(b.tampil, true);
  assert.equal(ok(kirim('sampul', { ids: ['#banner'] }))['#banner'], PNG);
  assert.equal(ok(kirim('simpanBanner', { token: admin(), ...isi, sampai: '2020-01-01' })).banner.tampil, false, 'tanggal lewat tidak tampil');
  const k = ok(kirim('simpanBanner', { token: admin(), judul: '', tautan: '', hapusGambar: true })).banner; assert.equal(k.tampil, false); assert.equal(k.gambar, '');
  assert.ok(!ok(kirim('sampul', { ids: ['#banner'] }))['#banner'], 'gambar banner terhapus');
});
uji('tanda bukan akun ganda tersimpan di server', () => {
  const t = admin(), a = idAkun(), b = idAkun(akunBaru('budi', { ...G, nama: 'Siti Aminah S.Pd', email: 'siti.lain@guru.sd.belajar.id', nip: '199001012020121002' })), kunci = [a, b].sort().join(',');
  assert.deepEqual(ok(kirim('kontributor', { token: t })).bukanGanda, []);
  assert.equal(ok(kirim('kontributor', { token: t })).kontributor.find((x) => x.id === a).nip, G.nip);
  galat(kirim('tandaiBukanGanda', { token: t, kunci: 'satu' }), 'isian'); galat(kirim('tandaiBukanGanda', { token: buat('pim', 'pimpinan'), kunci }), 'akses');
  assert.deepEqual(ok(kirim('tandaiBukanGanda', { token: t, kunci })), [kunci]); ok(kirim('tandaiBukanGanda', { token: t, kunci }));
  assert.deepEqual(ok(kirim('kontributor', { token: t })).bukanGanda, [kunci], 'tidak tercatat dua kali');
});
uji('email otomatis: karya masuk ke admin, semua keputusan dan pilihan kurator ke guru', () => {
  const t = admin(), surel = () => s.simpanan.surel || [];
  galat(kirim('simpanPengaturan', { token: t, target: 4, terima: true, pengumuman: '', surelNotif: 'bukan email' }), 'isian');
  ok(kirim('simpanPengaturan', { token: t, target: 4, terima: true, pengumuman: '', surelNotif: 'Admin@contoh.id' }));
  assert.ok(!JSON.stringify(s.buka()).includes('admin@contoh.id'), 'alamat admin tidak boleh publik');
  assert.deepEqual(ok(kirim('data', { token: t })).notif.penerima, ['admin@contoh.id']); assert.equal(ok(kirim('data', { token: buat('pim', 'pimpinan') })).notif, null);
  const d = rpm(), k = daftarBaru(d); ok(kirim('kirim', d)); assert.equal(surel().length, 1, 'kiriman ulang tidak mengirim email lagi'); assert.equal(surel()[0].ke, 'admin@contoh.id'); assert.ok(surel()[0].isi.includes('tinjau.html?id=' + k.id));
  assert.equal(ok(nilai(t, k.id, { putusan: 'revisi', catatan: 'Tolong diperbaiki.' })).surel, true); assert.equal(surel().length, 2);
  assert.equal(surel()[1].ke, 'siti.aminah12@guru.sd.belajar.id'); assert.match(surel()[1].judul, /perlu diperbaiki/); assert.ok(surel()[1].isi.includes('Tolong diperbaiki.') && /halaman\/(akun|lacak#)/.test(surel()[1].isi) && !/undefined|null/.test(surel()[1].isi));
  assert.equal(ok(kirim('tinjau', { token: t, id: k.id })).riwayat.at(-1).aksi, 'Guru dikabari lewat email'); surel().splice(1, 1);
  ok(kirim('revisi', { ...rpm(), kode: k.kode })); assert.match(surel()[1].judul, /^Revisi karya/);
  assert.equal(ok(nilai(t, k.id, { catatan: 'Bagus sekali.' })).surel, true);
  assert.equal(surel()[2].ke, 'siti.aminah12@guru.sd.belajar.id'); assert.ok(surel()[2].isi.includes('karya.html?id=' + k.id) && surel()[2].isi.includes('Bagus sekali.'));
  assert.ok(ok(kirim('tinjau', { token: t, id: k.id })).riwayat.some((r) => r.aksi === 'Guru dikabari lewat email'));
  assert.deepEqual(ok(kirim('pilihan', { token: t, id: k.id, nilai: true })), { pilihan: true, surel: true }); assert.match(surel()[3].judul, /Pilihan Kurator/);
  ok(kirim('pilihan', { token: t, id: k.id, nilai: true })); ok(kirim('pilihan', { token: t, id: k.id, nilai: false })); assert.equal(surel().length, 4);
  const tl = daftarBaru(); assert.equal(ok(nilai(t, tl.id, { putusan: 'ditolak', catatan: 'Karya serupa sudah ada.' })).surel, true); assert.match(surel().at(-1).judul, /Hasil pemeriksaan/); assert.ok(surel().at(-1).isi.includes('belum dapat diterbitkan'));
  s.simpanan.surel.length = 100; const l = daftarBaru(); assert.equal(ok(nilai(t, l.id)).surel, false, 'kuota habis tidak menggagalkan penerbitan');
}, kodeSurel);
uji('ingatkan akun lama lewat email tanpa mengubah kata sandi', () => {
  const t = admin(), a = idAkun(), b = idAkun(akunBaru('budi', { ...G, nama: 'Budi', email: 'budi@guru.sd.belajar.id', nip: '199001012020121002' }));
  setel('Kontributor', b, 'google', '12345'); const sandiLama = kolom('Kontributor', a, 'sandi');
  const r = ok(kirim('ingatkanAkun', { token: t, ids: [a, b, 'X'] })); assert.deepEqual(r.hasil.map((x) => x.ok), [true, false, false]);
  assert.equal(s.simpanan.surel.length, 1); assert.ok(s.simpanan.surel[0].isi.includes('Masuk dengan Google')); assert.equal(kolom('Kontributor', a, 'sandi'), sandiLama);
  assert.ok(ok(kirim('kontributor', { token: t })).kontributor.find((x) => x.id === a).diingatkan > 0); galat(kirim('ingatkanAkun', { token: buat('pim', 'pimpinan'), ids: [a] }), 'akses');
}, kodeSurel);
uji('galeri kelas: foto tampil setelah disetujui, bisa dihapus tuntas', () => {
  const t = admin(), k = daftarBaru(), alat = klien(), f = { id: k.id, perangkat: alat, nama: 'Rina', sekolah: 'SDN Uji 2', keterangan: 'Kelas 4', gambar: FOTO, izin: true };
  galat(kirim('kirimGaleri', f), 'tidak_ada'); ok(nilai(t, k.id)); galat(kirim('kirimGaleri', { ...f, izin: false }), 'isian'); galat(kirim('kirimGaleri', { ...f, gambar: '' }), 'isian'); galat(kirim('kirimGaleri', { ...f, gambar: 'data:text/html;base64,AAAA' }), 'isian');
  ok(kirim('kirimGaleri', f)); assert.equal(ok(kirim('data', { token: t })).galeri, 1);
  const g = ok(kirim('galeri', { token: t }))[0], id = 'G:' + g.id; assert.equal(g.sekolah, 'UPTD SDN UJI 2'); assert.deepEqual(s.buka().data.galeri, []); assert.ok(!ok(kirim('sampul', { ids: [id] }))[id], 'belum disetujui tidak boleh publik'); assert.equal(ok(kirim('sampulTinjau', { token: t, ids: [id] }))[id], FOTO);
  ok(kirim('putuskanGaleri', { token: t, id: g.id, status: 'tampil' })); const p = s.buka().data.galeri; assert.equal(p.length, 1); assert.equal(p[0].judul, 'Air Bersih'); assert.equal(ok(kirim('sampul', { ids: [id] }))[id], FOTO);
  ok(kirim('putuskanGaleri', { token: t, id: g.id, status: 'ditolak' })); assert.deepEqual(s.buka().data.galeri, []); assert.ok(!ok(kirim('sampul', { ids: [id] }))[id]);
  assert.deepEqual(ok(kirim('putuskanGaleri', { token: t, id: g.id, status: 'hapus' })), []); assert.ok(!baris('Sampul').some((x) => x[0] === id));
  for (let i = 0; i < 5; i++) ok(kirim('kirimGaleri', f)); galat(kirim('kirimGaleri', f), 'sibuk'); galat(kirim('putuskanGaleri', { token: buat('kur', 'kurator', ['SD']), id: g.id, status: 'tampil' }), 'akses');
});
uji('lokasi dari akun guru memakai kecamatannya', () => {
  for (const l of [{ negara: 'ID', wilayah: 'East Java', kota: 'Sampang', akun: true, kecamatan: 'Omben' }, { negara: 'ID', akun: true, kecamatan: 'Ngawur|<b>' }]) ok(kirim('kunjung', { perangkat: klien(), lokasi: l }));
  const b = Object.values(ok(kirim('lokasi', { token: admin() })).bulan)[0]; assert.equal(b['ID|East Java|Sampang|@Omben'], 1); assert.equal(b['ID|East Java|Sampang|@'], 1);
});
uji('kunjungan lama disebar sekali ke Kabupaten Sampang menurut tanggal terbit', () => {
  const hari = (n) => new Date(Date.now() + 7 * 36e5 - n * 864e5).toISOString().slice(0, 10), a = daftarBaru(), b = daftarBaru(); s.simpanan.prop ||= {};
  for (const [k, n] of [[a, 10], [b, 4]]) { setel('Karya', k.id, 'status', 'terbit'); setel('Karya', k.id, 'terbit', hari(n) + ' 08:00:00'); }
  setel('Karya', a.id, 'dilihat', '40'); setel('Karya', b.id, 'dilihat', '20');
  Object.assign(s.simpanan.prop, { PENGUNJUNG: '1003', PENGUNJUNG_LAMA: '60', PENGUNJUNG_SEJAK: hari(10), LOKASI_SEJAK: hari(1), ['LOKASI_' + hari(1).slice(0, 7)]: JSON.stringify({ 'ID|East Java|Surabaya': 3, ['#' + hari(1).slice(8)]: 3 }) }); delete s.simpanan.prop.LOKASI_LAMA;
  for (let i = 0; i < 2; i++) ok(kirim('kunjung', { perangkat: klien(), lokasi: { negara: 'ID', wilayah: 'East Java', kota: 'Surabaya' } }));
  const h = ok(kirim('lokasi', { token: admin() })), semua = (o) => Object.values(o).flatMap((x) => Object.values(x)).reduce((x, y) => x + y, 0), per = (n) => h.harian[hari(n).slice(0, 7)][hari(n).slice(8)] || 0;
  assert.equal(semua(h.bulan), 1005); assert.equal(semua(h.harian), 1005); assert.equal(Object.values(h.bulan).reduce((x, y) => x + (y['ID|East Java|Sampang'] || 0), 0), 1000);
  assert.ok(per(10) > 0 && per(2) > per(10)); assert.equal(per(1), 3); assert.equal(per(0), 2);
});
uji('video baru hanya dari YouTube, revisi boleh memakai tautan lamanya', () => {
  const v = (tautan) => kirim('kirim', video({ isi: { sumber: 'tautan', tautan } })), drive = 'https://drive.google.com/file/d/abcdefghijkl/view';
  for (const t of ['https://youtu.be/abc12345678?si=x', 'https://www.youtube.com/watch?app=desktop&v=abc12345678&t=3', 'https://m.youtube.com/shorts/abc12345678', 'https://youtube.com/live/abc12345678']) ok(v(t));
  for (const t of [drive, 'https://vimeo.com/123456', 'https://youtube.com.palsu.id/watch?v=abc12345678', 'https://youtu.be/pendek', 'https://palsu.id/?u=https://youtu.be/abc12345678']) galat(v(t), 'isian');
  galat(kirim('kirim', video({ isi: { sumber: 'berkas' }, berkas: { nama: 'a.mp4', data: 'AAAAIGZ0eXBpc29t' } })), 'isian');
  const a = daftarBaru(video()); setel('Karya', a.id, 'tautan', drive); setel('Karya', a.id, 'status', 'revisi');
  galat(kirim('revisi', { ...video({ isi: { sumber: 'tautan', tautan: drive + '?x' } }), token: guru, id: a.id, kode: a.kode }), 'isian');
  ok(kirim('revisi', { ...video({ isi: { sumber: 'tautan', tautan: drive } }), token: guru, id: a.id, kode: a.kode }));
});
uji('lokasi pengunjung dijumlahkan per kota tanpa identitas, hanya untuk admin', () => {
  const p = klien(), sp = { negara: 'ID', wilayah: 'East Java', kota: 'Sampang' }; for (const l of [sp, sp, { negara: 'ID', wilayah: 'East Java', kota: 'Sura|baya<b>' }, null, { negara: 'xx' }, 'ngawur']) ok(kirim('kunjung', { perangkat: p, lokasi: l }));
  galat(kirim('lokasi', { token: buat('pim', 'pimpinan') }), 'akses'); const h = ok(kirim('lokasi', { token: admin() })); assert.ok(h.sejak); const b = Object.values(h.bulan); assert.equal(b.length, 1);
  assert.equal(Object.values(Object.values(h.harian)[0]).reduce((x, y) => x + y, 0), 6); assert.ok(h.pengunjung >= 6); assert.equal(b[0]['ID|East Java|Sampang'], 2); assert.equal(b[0]['||'], 3); assert.equal(Object.keys(b[0]).length, 3); assert.ok(!JSON.stringify(h).includes('<') && !JSON.stringify(h).includes(p));
  for (let i = 0; i < 400; i++) ok(kirim('kunjung', { perangkat: p, lokasi: { negara: 'ID', wilayah: 'Provinsi panjang sekali', kota: 'Kota nomor ' + i } }));
  const c = Object.values(ok(kirim('lokasi', { token: admin() })).bulan)[0]; assert.ok(JSON.stringify(c).length < 9000); assert.equal(Object.values(c).reduce((x, y) => x + y, 0), 406);
});
uji('testimoni: admin menambah, mengurutkan, menyembunyikan, dan menghapus', () => {
  const t = admin(), isi = { token: t, nama: 'Ibu Rina', peran: 'Guru SDN Uji 1', isi: 'Murid jadi semangat.', foto: FOTO }, publik = () => s.buka().data.testimoni;
  galat(kirim('simpanTestimoni', { ...isi, token: buat('kur', 'kurator', ['SD']) }), 'akses'); galat(kirim('simpanTestimoni', { ...isi, nama: ' ' }), 'isian'); galat(kirim('simpanTestimoni', { ...isi, isi: '' }), 'isian'); galat(kirim('simpanTestimoni', { ...isi, foto: 'data:text/html;base64,AAAA' }), 'isian');
  const a = ok(kirim('simpanTestimoni', isi))[0]; const l = ok(kirim('simpanTestimoni', { ...isi, nama: 'Pak Budi', foto: '' })), b = l[1]; assert.equal(b.foto, ''); assert.deepEqual(publik().map((x) => x.nama), ['Ibu Rina', 'Pak Budi']);
  assert.equal(ok(kirim('sampul', { ids: ['T:' + a.id] }))['T:' + a.id], FOTO); assert.deepEqual(ok(kirim('geserTestimoni', { token: t, id: b.id, arah: -1 })).map((x) => x.id), [b.id, a.id]); ok(kirim('geserTestimoni', { token: t, id: b.id, arah: -1 }));
  const c = ok(kirim('simpanTestimoni', { ...isi, id: a.id, foto: '', isi: 'Diubah.', tampil: false })).find((x) => x.id === a.id); assert.equal(c.foto, a.foto, 'foto lama tetap'); assert.deepEqual(publik().map((x) => x.id), [b.id]);
  assert.ok(!ok(kirim('sampul', { ids: ['T:' + a.id] }))['T:' + a.id], 'yang disembunyikan tidak publik'); assert.equal(ok(kirim('sampulTinjau', { token: t, ids: ['T:' + a.id] }))['T:' + a.id], FOTO);
  assert.deepEqual(ok(kirim('hapusTestimoni', { token: t, id: a.id })).map((x) => x.id), [b.id]); assert.ok(!baris('Sampul').some((x) => x[0] === 'T:' + a.id)); galat(kirim('hapusTestimoni', { token: t, id: a.id }), 'tidak_ada');
});
uji('admin mengganti sampul karya', () => {
  const t = admin(), k = daftarBaru(); ok(nilai(t, k.id)); const lama = kolom('Karya', k.id, 'sampul');
  galat(kirim('gantiSampul', { token: buat('kur', 'kurator', ['SD']), id: k.id, sampul: FOTO }), 'akses'); galat(kirim('gantiSampul', { token: t, id: k.id, sampul: '' }), 'isian'); galat(kirim('gantiSampul', { token: t, id: k.id, sampul: 'data:text/html;base64,AAAA' }), 'isian');
  const h = ok(kirim('gantiSampul', { token: t, id: k.id, sampul: FOTO })); assert.notEqual(h.sampul, lama); assert.equal(s.buka().data.karya[0].sampul, h.sampul); assert.equal(ok(kirim('sampul', { ids: [k.id] }))[k.id], FOTO);
  const d = ok(kirim('tinjau', { token: t, id: k.id })); assert.equal(d.status, 'terbit'); assert.equal(d.riwayat.at(-1).aksi, 'Gambar sampul diganti admin');
});
uji('isi banyak karya hanya memuat yang terbit', () => {
  const t = admin(), a = daftarBaru(), b = daftarBaru(); ok(nilai(t, a.id));
  const h = ok(kirim('karyaBanyak', { ids: [a.id, b.id, 'X'] })), k = ok(kirim('karya', { id: a.id })); assert.deepEqual(Object.keys(h), [a.id]); assert.deepEqual(h[a.id], { isi: k.isi, lisensi: k.lisensi, cerita: k.cerita });
  assert.deepEqual(ok(kirim('karyaBanyak', {})), {});
});
uji('halaman bagikan: nama jenis sama dengan master, judul aman dari HTML', () => {
  const w = {}; new Function('window', fs.readFileSync(new URL('../js/data/master.js', import.meta.url), 'utf8'))(w); assert.deepEqual(JENIS, Object.fromEntries(Object.entries(w.D.JENIS).map(([i, x]) => [i, x.nama])));
  const h = halamanKarya({ id: 'ABC123', judul: '<b>"A"', jenis: 'gim', mapel: 'IPAS', kelas: 'Fase C', guru: { nama: 'Siti', sekolah: 'SDN' } }, 'https://taneyan.com/', 'sampul.webp'); assert.ok(h.includes('k/ABC123/sampul.webp') && !h.includes('<b>"A"') && h.includes('halaman/karya?id=ABC123'));
});
uji('tautan karya diperiksa sebelum dikirim', () => {
  const cek = (u, w) => { globalThis.WEB_TIRUAN = w || {}; const h = ok(kirim('cekTautan', { token: guru, tautan: u })).hasil; delete globalThis.WEB_TIRUAN; return h; }, yt = 'https://youtu.be/abc12345678', oe = 'https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(yt), u = 'https://contoh.id/gim';
  galat(kirim('cekTautan', { tautan: u }), 'sesi_kontributor'); galat(kirim('cekTautan', { token: guru, tautan: 'javascript:1' }), 'isian');
  assert.equal(cek(yt, { [oe]: { kode: 200 } }), 'bisa'); assert.equal(cek(yt, { [oe]: { kode: 401 } }), 'tidak'); assert.equal(cek('http://contoh.id/a'), 'tidak'); assert.equal(cek(u), 'bisa');
  assert.equal(cek(u, { [u]: { kode: 200, kepala: { 'X-Frame-Options': 'SAMEORIGIN' } } }), 'tidak'); assert.equal(cek(u, { [u]: { kode: 200, kepala: { 'Content-Security-Policy': "default-src *; frame-ancestors 'self'" } } }), 'tidak');
  assert.equal(cek(u, { [u]: { kode: 200, kepala: { 'content-security-policy': 'frame-ancestors *', 'x-frame-options': 'DENY' } } }), 'bisa'); assert.equal(cek(u, { [u]: { kode: 404 } }), 'tidak'); assert.equal(cek(u, { [u]: { kode: 503 } }), 'ragu');
  const g = 'https://drive.google.com/file/d/abcdefghijkl/preview'; assert.equal(cek(g, { [g]: { kode: 302, kepala: { Location: 'https://accounts.google.com/ServiceLogin?x' } } }), 'tidak'); assert.equal(cek(g), 'bisa');
});
uji('tab Cerita dan Tantangan dibuat sendiri pada Spreadsheet lama', () => { delete s.simpanan.lembar.Cerita; delete s.simpanan.lembar.Tantangan; assert.deepEqual(s.buka().data.tantangan, []); assert.equal(baris('Tantangan')[0][0], 'id'); const k = daftarBaru(); ok(nilai(admin(), k.id)); assert.deepEqual(ok(kirim('karya', { id: k.id })).cerita, []); assert.equal(baris('Cerita')[0][1], 'karya'); });
uji('nama rapi di alat sama dengan di situs', () => {
  const teks = fs.readFileSync(new URL('../js/inti/util.js', import.meta.url), 'utf8'), m = /const GELAR = [\s\S]*?\n  \}\n/.exec(teks)[0], situs = new Function(m + 'return namaRapi')();
  ['SARI RAKHMAWATI', 'Rahmawati,S.Pd.SD', "MOCH MI'ROD WIRANTO, S. Pd. SD., M.Pd", 'Sri Sunarsih.S,Pd.SD', 'Siti Khodijah S Pd', '', 'abd mudhar'].forEach((x) => assert.equal(namaRapi(x), situs(x)));
  assert.equal(namaRapi('SARI RAKHMAWATI'), 'Sari Rakhmawati');
});
uji('panjang judul karya dibatasi, judul lama tetap boleh', () => {
  const pas = 'a'.repeat(50), panjang = 'b'.repeat(51);
  ok(kirim('kirim', rpm({ judul: pas }))); galat(kirim('kirim', rpm({ judul: panjang })), 'isian');
  const a = daftarBaru(); setel('Karya', a.id, 'judul', panjang); setel('Karya', a.id, 'status', 'terbit');
  const ubah = (judul) => kirim('ajukanUbahKarya', { token: guru, id: a.id, judul, jenjang: 'SD', kelas: 'Fase C', mapel: 'IPAS', topik: 'Baru', deskripsi: 'D', tujuan: 'T' });
  galat(ubah(panjang + 'c'), 'isian'); ok(ubah(panjang)); ok(ubah('Pendek'));
});
uji('judul karya untuk mesin pencari', () => {
  const j = (judul, mapel = 'IPAS', kelas = 'Fase C') => judulSemua([{ id: 'A', judul, mapel, kelas, guru: { nama: 'X' } }]).get('A');
  assert.equal(j('Jelajah Tata Surya'), 'Jelajah Tata Surya, IPAS Kelas 5 dan 6');
  assert.equal(j('PERMAINAN BOLA DAN RAKET', 'PJOK', 'Fase B'), 'Permainan Bola dan Raket, PJOK Kelas 3 dan 4');
  assert.equal(j('media_pembelajaran_ipas_kelas_6_sd'), 'Media Pembelajaran IPAS Kelas 6 SD');
  assert.equal(j('SiPARU'), 'SiPARU, IPAS Kelas 5 dan 6');
  assert.equal(j("CHEF KIKO'S KITCHEN", 'Bahasa Inggris', 'Fase D'), "Chef Kiko's Kitchen, Bahasa Inggris Kelas 7 sampai 9");
  assert.ok(j('Rencana Pembelajaran Mendalam (RPM) Siklus Air Berbasis Game Edukatif dan Percobaan Sederhana').length <= 68);
  const g = (id, nama) => ({ id, judul: 'Siklus Air', mapel: 'IPAS', kelas: 'Fase C', guru: { nama } });
  assert.deepEqual([...judulSemua([g('A', 'Budi, S.Pd'), g('B', 'Siti')]).values()], ['Siklus Air oleh Budi, IPAS Kelas 5 dan 6', 'Siklus Air oleh Siti, IPAS Kelas 5 dan 6']);
});
uji('kepala halaman untuk mesin pencari', () => {
  const k = { id: 'ABC123', judul: 'Pecahan </script><b>$&', jenis: 'gim', mapel: 'Matematika', kelas: 'Fase C', topik: 'Pecahan', deskripsi: 'Belajar "pecahan"', tglTerbit: 1.79e12, kreator: 'KREATOR1', guru: { nama: 'SITI AMINAH,S.Pd', sekolah: 'UPTD SDN 1', kecamatan: 'Sampang' } };
  const h = susunKepala([k], 'https://taneyan.com/', () => 'https://taneyan.com/k/ABC123/sampul.jpg', () => ({ nama: 'UPTD SDN 1', npsn: '20528306', kecamatan: 'Sampang' }));
  assert.deepEqual(Object.keys(h).sort(), ['karya-ABC123', 'kreator-KREATOR1', 'sekolah-20528306']);
  for (const [n, f] of [['karya-ABC123', 'karya'], ['kreator-KREATOR1', 'kreator'], ['sekolah-20528306', 'sekolah']]) {
    const t = pasangKepala(fs.readFileSync(new URL(`../halaman/${f}.html`, import.meta.url), 'utf8'), h[n], 'https://taneyan.com/');
    ['<title>', 'rel="canonical"', 'property="og:title"', 'property="og:image"', 'name="description"', '<h1>'].forEach((x) => assert.equal(t.split(x).length, 2, f + ' ' + x));
    assert.ok(t.includes('Siti Aminah, S.Pd') && !t.includes('<b>$&') && t.includes('</html>')); JSON.parse(/ld\+json">(.*?)<\/script>/.exec(t)[1]);
  }
});
uji('daftar topik: tiap topik paling panjang 80 huruf, tanpa pengulangan, dan mapelnya ada di master', () => {
  const w = {}; ['master', 'topik'].forEach((f) => new Function('window', 'document', fs.readFileSync(new URL(`../js/data/${f}.js`, import.meta.url), 'utf8'))(w, {}));
  const mapel = new Set(Object.values(w.D.JENJANG).flatMap((j) => j.mapel));
  Object.entries(w.Topik.semua).forEach(([m, x]) => { assert.ok(mapel.has(m), m); Object.keys(x).forEach((f) => { const l = w.Topik.daftar(m, f); assert.ok(l.length && l.every((v) => v && v === v.trim() && v.length <= 80), m + f); assert.equal(new Set(l.map((v) => v.toLowerCase())).size, l.length, m + ' ' + f); }); });
});
uji('cadangan mingguan: salinan Spreadsheet di Drive, paling banyak 8', () => {
  s.jalankan('pasangCadangan'); assert.deepEqual(s.simpanan.pemicu, [{ fungsi: 'cadangkan', minggu: 1, hari: 'SUNDAY', jam: 2 }]);
  s.jalankan('pasangCadangan'); assert.equal(s.simpanan.pemicu.length, 1);
  for (let i = 0; i < 9; i++) s.jalankan('cadangkan');
  assert.equal(Object.values(s.simpanan.berkas).filter((b) => /^Taneyan cadangan /.test(b.nama)).length, 8);
  const d = ok(kirim('data', { token: admin() })).cadangan; assert.ok(d.mingguan); assert.ok(d.terakhir > 0); assert.equal(d.simpan, 8);
  assert.equal(ok(kirim('data', { token: buat('pim', 'pimpinan') })).cadangan, null);
});

console.log('\n' + lulus + ' uji lulus' + (process.exitCode ? ', ada yang gagal.' : '.'));
