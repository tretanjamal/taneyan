/* Uji backend/Kode.gs di atas tiruan Google. Jalankan: node alat/uji.mjs */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import '../js/contoh/gas-tiruan.js';

const kode = fs.readFileSync(new URL('../backend/Kode.gs', import.meta.url), 'utf8');
let s, sandi, lulus = 0;
const baris = (n) => s.simpanan.lembar[n].isi, klien = () => crypto.randomUUID();
const kolom = (tab, id, nama) => { const b = baris(tab), k = b[0]; return b.find((x) => x[0] === id)[k.indexOf(nama)]; };
const setel = (tab, kunci, nama, v) => { const b = baris(tab), k = b[0]; b.find((x) => x[0] === kunci)[k.indexOf(nama)] = v; };
const kirim = (aksi, isi) => s.kirim({ ...isi, aksi });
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
const daftarBaru = (d = rpm()) => { const k = ok(kirim('kirim', d)).kode, b = baris('Karya'), kp = b[0]; return { kode: k, id: b.find((x) => x[kp.indexOf('kode')] === k)[0] }; };
const N = { kurikulum: 4, isi: 4, sajian: 4, mendalam: 4 };
const nilai = (token, id, x = {}) => kirim('nilai', { token, id, putusan: 'terbit', nilai: N, versi: JSON.parse(kolom('Karya', id, 'riwayat')).length, ...x });
function uji(nama, f) {
  s = GasTiruan(kode); s.pasang(); sandi = /kata sandi {2}(\S+)/.exec(s.log.join('\n'))[1];
  try { f(); lulus++; console.log('  lulus  ' + nama); } catch (x) { console.log('  GAGAL  ' + nama + '\n' + x.stack); process.exitCode = 1; }
}

uji('SHA-256 tiruan sama dengan yang asli', () => { const t = admin(), k = Object.keys(s.simpanan.cache).find((x) => x.startsWith('sesi_')); assert.equal(k, 'sesi_' + createHash('sha256').update(t).digest('hex')); });
uji('pasang aman dijalankan dua kali', () => { const a = JSON.stringify(s.simpanan.lembar); s.pasang(); assert.equal(JSON.stringify(s.simpanan.lembar), a); });
uji('kata sandi tidak tersimpan sebagai teks', () => { assert.ok(!JSON.stringify(s.simpanan).includes(sandi)); });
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
  [['nilai', { id: k.id, putusan: 'terbit', nilai: N, versi: 1 }], ['pilihan', { id: k.id }], ['tarik', { id: k.id }], ['hapus', { id: k.id }], ['akun', {}], ['tambahAkun', {}], ['ubahAkun', {}], ['sandiAkun', {}], ['simpanPengaturan', {}], ['log', {}], ['imporContoh', {}], ['hapusContoh', {}]].forEach(([a, d]) => galat(kirim(a, { ...d, token: t }), 'akses'));
  const teks = JSON.stringify(kirim('data', { token: t })) + JSON.stringify(kirim('tinjau', { token: t, id: k.id })); ['6281234567890', '199001012020121001', k.kode].forEach((x) => assert.ok(!teks.includes(x), 'bocor: ' + x));
});
uji('kurator hanya menilai jenjangnya', () => {
  const sd = daftarBaru(), smp = daftarBaru(rpm({ jenjang: 'SMP', kelas: 'Fase D', mapel: 'IPA' })), t = buat('kur', 'kurator', ['SD']);
  galat(nilai(t, smp.id), 'akses'); ok(nilai(t, sd.id));
  const teks = JSON.stringify(kirim('tinjau', { token: t, id: smp.id })); ['6281234567890', smp.kode].forEach((x) => assert.ok(!teks.includes(x)));
  assert.ok(JSON.stringify(kirim('tinjau', { token: t, id: sd.id })).includes('6281234567890'));
  ['pilihan', 'hapus', 'tarik', 'akun', 'log', 'simpanPengaturan'].forEach((a) => galat(kirim(a, { token: t, id: sd.id }), 'akses'));
});
uji('peran tidak dikenal menjadi pimpinan', () => { const t = buat('aneh', 'superadmin'); assert.equal(ok(kirim('data', { token: t })).siapa.peran, 'pimpinan'); });
uji('peran dibaca ulang tiap permintaan', () => { const t = buat('x', 'admin'); ok(kirim('akun', { token: t })); setel('Akun', 'x', 'peran', 'pimpinan'); galat(kirim('akun', { token: t }), 'akses'); });
uji('akun dinonaktifkan langsung keluar', () => { const t = buat('kur', 'kurator', ['SD']); ok(kirim('ubahAkun', { token: admin(), pengguna: 'kur', aktif: false })); galat(kirim('data', { token: t }), 'sesi'); galat(kirim('masuk', { pengguna: 'kur', sandi: 'rahasia123' }), 'login'); });
uji('admin tidak bisa menonaktifkan diri sendiri', () => galat(kirim('ubahAkun', { token: admin(), pengguna: 'admin', aktif: false }), 'akses'));
uji('keluar mematikan sesi', () => { const t = admin(); ok(kirim('keluar', { token: t })); galat(kirim('data', { token: t }), 'sesi'); });
uji('salah sandi 8 kali terkunci, nama lain tidak', () => { for (let i = 0; i < 8; i++) galat(kirim('masuk', { pengguna: 'ADMIN ', sandi: 'x' + i }), 'login'); galat(kirim('masuk', { pengguna: 'admin', sandi }), 'terkunci'); buat('lain', 'pimpinan'); });
uji('akun baru wajib ganti sandi dulu', () => {
  ok(kirim('tambahAkun', { token: admin(), pengguna: 'kurator.sd', nama: 'Kurator', peran: 'kurator', jenjang: ['SD'], sandi: 'sementara1' }));
  const t = masuk('kurator.sd', 'sementara1'); galat(kirim('data', { token: t }), 'wajib_ganti'); galat(kirim('gantiSandi', { token: t, lama: 'salah', baru: 'sandibaru9' }), 'login'); galat(kirim('gantiSandi', { token: t, lama: 'sementara1', baru: 'sementara1' }), 'isian'); galat(kirim('gantiSandi', { token: t, lama: 'sementara1', baru: 'pendek' }), 'isian');
  const b = ok(kirim('gantiSandi', { token: t, lama: 'sementara1', baru: 'sandibaru9' })); galat(kirim('data', { token: t }), 'sesi'); ok(kirim('data', { token: b.token }));
});
uji('sandi sementara dari admin', () => { const l = buat('kur', 'kurator', ['SD']), p = ok(kirim('sandiAkun', { token: admin(), pengguna: 'kur' })).sandi; galat(kirim('data', { token: l }), 'sesi'); galat(kirim('data', { token: masuk('kur', p) }), 'wajib_ganti'); });
uji('ganti sandi lewat Spreadsheet', () => { const l = admin(), k = baris('Akun')[0].indexOf('sandi_baru') + 1; s.ketik('Akun', 2, k, 'katasandi-baru'); assert.equal(kolom('Akun', 'admin', 'sandi_baru'), ''); galat(kirim('data', { token: l }), 'sesi'); masuk('admin', 'katasandi-baru'); s.ketik('Akun', 2, k, 'dari-hp-123', true); masuk('admin', 'dari-hp-123'); assert.ok(!JSON.stringify(s.simpanan).includes('dari-hp-123')); });
uji('alur revisi sampai terbit', () => {
  const k = daftarBaru(), t = admin(); galat(kirim('revisi', { ...rpm(), kode: k.kode }), 'status'); ok(nilai(t, k.id, { putusan: 'revisi', catatan: 'Tambahkan asesmen.' }));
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
  ok(p('rpm', 'a.pdf', '%PDF-1.7')); ok(p('video', 'a.mp4', '\0\0\0\x18ftypmp42')); ok(p('video', 'a.webm', '\x1a\x45\xdf\xa3')); galat(kirim('kirim', rpm({ isi: { sumber: 'berkas' } })), 'isian');
  assert.equal(Object.keys(s.simpanan.berkas).length, 3);
});
uji('berkas terlalu besar ditolak', () => { setel('Pengaturan', 'maks_mb', 'nilai', '1'); galat(kirim('kirim', gim({ nama: 'a.html', data: 'A'.repeat(1500000) })), 'isian'); assert.equal(Object.keys(s.simpanan.berkas).length, 0); });
uji('revisi dengan berkas baru membuang berkas lama', () => { const k = daftarBaru(gim()), t = admin(); ok(nilai(t, k.id, { putusan: 'revisi', catatan: 'Perbesar tombolnya.' })); const lama = Object.keys(s.simpanan.berkas)[0]; ok(kirim('revisi', { ...gim({ nama: 'b.html', data: b64('<h1>baru</h1>') }), kode: k.kode })); assert.equal(Object.keys(s.simpanan.berkas).length, 1); assert.notEqual(Object.keys(s.simpanan.berkas)[0], lama); });
uji('revisi tanpa berkas baru memakai berkas lama', () => { const k = daftarBaru(gim()), t = admin(); ok(nilai(t, k.id, { putusan: 'revisi', catatan: 'Perbaiki judulnya.' })); ok(kirim('revisi', { ...gim(null), berkas: undefined, kode: k.kode })); assert.equal(Object.keys(s.simpanan.berkas).length, 1); assert.equal(kolom('Karya', k.id, 'berkas_nama'), 'a.html'); });
uji('isian di luar pilihan ditolak', () => [{ jenis: 'lain' }, { jenis: '__proto__' }, { jenjang: 'SMA' }, { jenjang: 'constructor' }, { kelas: 'Kelas 9' }, { mapel: 'Sihir' }, { lisensi: 'x' }, { judul: '   ' }, { idKlien: 'x' }, { sampul: '' }, { guru: { ...G, kecamatan: 'Bangkalan' } }, { guru: { ...G, kontak: 'abc' } }, { guru: { ...G, kontak: 'a@guru.sd.belajar.id' } }, { guru: { ...G, email: '' } }, { guru: { ...G, email: 'a@gmail.com' } }, { guru: { ...G, email: 'a@palsubelajar.id' } }, { guru: { ...G, email: 'a@belajar.id.evil.com' } }, { guru: { ...G, nip: '' } }, { guru: { ...G, nip: '123' } }, { guru: { ...G, kepegawaian: 'non' } }, { guru: { ...G, kepegawaian: 'lain' } }, { guru: null }, { isi: null }, { isi: { ...rencana, dpl: [] } }, { isi: { ...rencana, dpl: ['a', 'b'] } }, { isi: { ...rencana, memahami: '' } }, { isi: { sumber: 'bawaan' } }, { isi: { sumber: 'tautan', tautan: 'https://a.id' } }].forEach((x, i) => { const r = kirim('kirim', rpm(x)); assert.equal(r.ok, false, 'lolos ke-' + i); assert.ok(['isian', 'permintaan'].includes(r.galat), i + ' ' + r.galat + ' ' + r.pesan); }));
uji('tautan berbahaya ditolak', () => ['javascript:alert(1)', 'data:text/html,x', 'ftp://a.id', 'https://', 'https://a.id/"onload=', 'https://a.id/<b>', 'http://localhost/x', ' '].forEach((t) => galat(kirim('kirim', video({ isi: { sumber: 'tautan', tautan: t } })), 'isian')));
uji('rumus tidak pernah masuk ke sel', () => { const k = daftarBaru(rpm({ judul: '=IMPORTXML("x")', topik: '+1', deskripsi: '-2', tujuan: '@SUM(A1)', guru: { ...G, nama: '=A1', sekolah: "'=B1", kecamatan: 'Omben', kontak: '+62 812-3456-7890' }, isi: { ...rencana, kesiapan: '=1+1' } })); assert.equal(kolom('Karya', k.id, 'judul'), 'IMPORTXML("x")'); assert.equal(kolom('Karya', k.id, 'kontak'), '6281234567890'); baris('Karya').flat().concat(baris('Log').flat()).forEach((v) => assert.ok(!/^[=+\-@]/.test(String(v)), 'sel: ' + v)); });
uji('sampul hanya gambar dan muat di satu sel', () => { galat(kirim('kirim', rpm({ sampul: 'data:text/html;base64,AAAA' })), 'isian'); galat(kirim('kirim', rpm({ sampul: 'data:image/png;base64,"><script>' })), 'isian'); galat(kirim('kirim', rpm({ sampul: 'data:image/png;base64,' + 'A'.repeat(50000) })), 'isian'); const k = daftarBaru(rpm({ sampul: 'data:image/png;base64,AAAA' })); assert.deepEqual(ok(kirim('sampul', { ids: [k.id] })), {}); ok(nilai(admin(), k.id)); assert.equal(ok(kirim('sampul', { ids: [k.id] }))[k.id], 'data:image/png;base64,AAAA'); });
uji('guru non-ASN memakai NUPTK', () => { const k = daftarBaru(rpm({ guru: { ...G, kepegawaian: 'non', nip: '1234 5678 9012 3456' } })); assert.equal(kolom('Karya', k.id, 'nip'), '1234567890123456'); assert.equal(kolom('Karya', k.id, 'email'), 'siti.aminah12@guru.sd.belajar.id'); const t = admin(); assert.equal(ok(kirim('tinjau', { token: t, id: k.id })).email, 'siti.aminah12@guru.sd.belajar.id'); ok(nilai(t, k.id)); assert.ok(!JSON.stringify(kirim('karya', { id: k.id })).includes('belajar.id') && !JSON.stringify(s.buka()).includes('belajar.id')); });
uji('Spreadsheet lama mendapat kolom baru tanpa memasang ulang', () => { const b = baris('Karya')[0]; b.splice(b.indexOf('email'), 3); s.simpanan.lembar.Karya.kolom = 41; const k = daftarBaru(); assert.equal(kolom('Karya', k.id, 'email'), 'siti.aminah12@guru.sd.belajar.id'); ok(nilai(admin(), k.id)); });
uji('revisi karya lama wajib melengkapi data pengirim', () => { const k = daftarBaru(), t = admin(); ok(nilai(t, k.id, { putusan: 'revisi', catatan: 'Lengkapi datanya.' })); ['email', 'nip', 'kepegawaian'].forEach((x) => setel('Karya', k.id, x, '')); galat(kirim('revisi', { ...rpm({ guru: { ...G, email: '', nip: '', kepegawaian: '' } }), kode: k.kode }), 'isian'); ok(kirim('revisi', { ...rpm(), kode: k.kode })); });
uji('foto pengirim: wajib, tampil setelah terbit, ikut terhapus', () => {
  const F = 'data:image/webp;base64,BBBB', t = admin(), a = daftarBaru(), k = daftarBaru(rpm({ foto: F })), id = k.id + '#foto'; assert.ok(kolom('Karya', a.id, 'foto')); galat(kirim('kirim', rpm({ foto: '' })), 'isian'); galat(kirim('kirim', rpm({ foto: 'data:text/html;base64,AAAA' })), 'isian');
  assert.deepEqual(ok(kirim('sampul', { ids: [id, k.id] })), {}); assert.equal(ok(kirim('sampulTinjau', { token: t, ids: [id] }))[id], F); ok(nilai(t, k.id)); assert.equal(ok(kirim('sampul', { ids: [id] }))[id], F); assert.equal(ok(kirim('sampul', { ids: [k.id] }))[k.id], PNG); assert.ok(s.buka().data.karya[0].foto);
  ok(kirim('hapus', { token: t, id: k.id })); assert.equal(baris('Sampul').length, 3);
});
uji('foto saat revisi: lama dipakai, bisa diganti, karya lama tanpa foto wajib melengkapi', () => {
  const k = daftarBaru(), t = admin(), id = k.id + '#foto', rv = () => ok(nilai(t, k.id, { putusan: 'revisi', catatan: 'Mohon diperbaiki.' })), lihat = () => ok(kirim('sampulTinjau', { token: t, ids: [id] }))[id], B = 'data:image/webp;base64,BBBB';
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

console.log('\n' + lulus + ' uji lulus' + (process.exitCode ? ', ada yang gagal.' : '.'));
