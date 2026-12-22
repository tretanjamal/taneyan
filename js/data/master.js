/* Data master dan pembuat data contoh. */
(function () {
  'use strict';

  const NAMA = { nama: 'Taneyan', panjang: 'Tempat Aneka Karya Pembelajaran', wilayah: 'Guru Kabupaten Sampang' };

  const KECAMATAN = ['Sampang', 'Torjun', 'Pangarengan', 'Camplong', 'Omben', 'Kedungdung', 'Jrengik', 'Sreseh',
    'Tambelangan', 'Banyuates', 'Robatal', 'Karang Penang', 'Ketapang', 'Sokobanah'];

  /* Posisi ubin [kolom, baris], mendekati letak geografis (utara di atas). */
  const PETA = { 'Banyuates': [1, 1], 'Ketapang': [2, 1], 'Sokobanah': [4, 1], 'Tambelangan': [1, 2], 'Robatal': [2, 2],
    'Karang Penang': [3, 2], 'Jrengik': [1, 3], 'Kedungdung': [2, 3], 'Omben': [3, 3], 'Sreseh': [1, 4], 'Torjun': [2, 4],
    'Sampang': [3, 4], 'Camplong': [4, 4], 'Pangarengan': [2, 5] };

  const JENIS = {
    gim: { nama: 'Media Pembelajaran Interaktif', pendek: 'MPI', tag: 'Media Pembelajaran Interaktif', aksi: 'Mainkan', warna: '#B8352F', tua: '#8C2724',
      ket: 'Multimedia interaktif dan permainan yang bisa langsung dimainkan murid.' },
    video: { nama: 'Video pembelajaran', pendek: 'Video', tag: 'Video', aksi: 'Tonton', warna: '#1F6FA8', tua: '#15507B',
      ket: 'Penjelasan materi, demonstrasi, atau dokumentasi praktik di kelas.' },
    rpm: { nama: 'Perencanaan pembelajaran mendalam', pendek: 'Perencanaan', tag: 'Perencanaan', aksi: 'Baca', warna: '#D0951F', tua: '#8A5F0C',
      ket: 'Rancangan pembelajaran yang berkesadaran, bermakna, dan menggembirakan.' }
  };

  const JENJANG = {
    PAUD: { nama: 'PAUD/TK', kelas: ['Fase Fondasi'], mapel: ['Pengembangan PAUD'] },
    SD: { nama: 'SD', kelas: ['Fase A', 'Fase B', 'Fase C'],
      mapel: ['Matematika', 'Bahasa Indonesia', 'IPAS', 'Pendidikan Pancasila', 'Pendidikan Agama', 'Bahasa Inggris', 'Bahasa Madura', 'Seni Budaya', 'PJOK', 'Koding dan KA', 'Bimbingan dan Konseling'] },
    SMP: { nama: 'SMP', kelas: ['Fase D'],
      mapel: ['Matematika', 'Bahasa Indonesia', 'IPA', 'IPS', 'Pendidikan Pancasila', 'Pendidikan Agama', 'Bahasa Inggris', 'Bahasa Madura', 'Seni Budaya', 'PJOK', 'Informatika', 'Koding dan KA', 'Bimbingan dan Konseling'] },
    SMA: { nama: 'SMA/SMK/MA', kelas: ['Fase E', 'Fase F'],
      mapel: ['Matematika', 'Bahasa Indonesia', 'Fisika', 'Kimia', 'Biologi', 'Sejarah', 'Geografi', 'Ekonomi', 'Sosiologi', 'Pendidikan Pancasila', 'Pendidikan Agama', 'Bahasa Inggris', 'Bahasa Madura', 'Seni Budaya', 'PJOK', 'Informatika', 'Koding dan KA', 'Bimbingan dan Konseling', 'Mapel Kejuruan'] },
    /* Paket A setara SD, Paket B setara SMP, Paket C setara SMA. ket menggantikan FASE_KET. */
    PKBM: { nama: 'PKBM', kelas: ['Fase A', 'Fase B', 'Fase C', 'Fase D', 'Fase E', 'Fase F'],
      ket: { 'Fase A': 'Paket A, Fase A (setara kelas 1 dan 2)', 'Fase B': 'Paket A, Fase B (setara kelas 3 dan 4)', 'Fase C': 'Paket A, Fase C (setara kelas 5 dan 6)', 'Fase D': 'Paket B, Fase D (setara kelas 7 sampai 9)', 'Fase E': 'Paket C, Fase E (setara kelas 10)', 'Fase F': 'Paket C, Fase F (setara kelas 11 dan 12)' },
      mapel: ['Matematika', 'Bahasa Indonesia', 'IPAS', 'IPA', 'IPS', 'Fisika', 'Kimia', 'Biologi', 'Sejarah', 'Geografi', 'Ekonomi', 'Sosiologi', 'Pendidikan Pancasila', 'Pendidikan Agama', 'Bahasa Inggris', 'Bahasa Madura', 'Seni Budaya', 'PJOK', 'Informatika', 'Koding dan KA', 'Bimbingan dan Konseling', 'Pemberdayaan dan Keterampilan'] }
  };
  const FASE = { 'Kelompok A': 'Fondasi', 'Kelompok B': 'Fondasi', 'Kelas 1': 'A', 'Kelas 2': 'A', 'Kelas 3': 'B', 'Kelas 4': 'B',
    'Kelas 5': 'C', 'Kelas 6': 'C', 'Kelas 7': 'D', 'Kelas 8': 'D', 'Kelas 9': 'D', 'Kelas 10': 'E', 'Kelas 11': 'F', 'Kelas 12': 'F' };

  const FASE_KET = { 'Fase Fondasi': 'Fase Fondasi (PAUD/TK)', 'Fase A': 'Fase A (kelas 1 dan 2)', 'Fase B': 'Fase B (kelas 3 dan 4)', 'Fase C': 'Fase C (kelas 5 dan 6)', 'Fase D': 'Fase D (kelas 7 sampai 9)', 'Fase E': 'Fase E (kelas 10)', 'Fase F': 'Fase F (kelas 11 dan 12)' };

  const ketFase = (j, x) => ((JENJANG[j] || {}).ket || {})[x] || FASE_KET[x] || x;

  const DPL = ['Keimanan dan ketakwaan', 'Kewargaan', 'Penalaran kritis', 'Kreativitas', 'Kolaborasi', 'Kemandirian', 'Kesehatan', 'Komunikasi'];
  const ALAT = ['Gemini', 'ChatGPT', 'Claude', 'Canva', 'Scratch', 'Unity', 'Articulate Storyline', 'Lumi', 'Smart Apps Creator', 'Wordwall', 'Buatan sendiri (HTML5)', 'Lainnya'];
  const LISENSI = {
    'by-nc-sa': 'Boleh dipakai dan diubah untuk tujuan nonkomersial, dengan menyebut nama pembuat (CC BY-NC-SA)',
    'by-nc-nd': 'Boleh dipakai, tidak boleh diubah, dengan menyebut nama pembuat (CC BY-NC-ND)',
    'by': 'Boleh dipakai bebas asal menyebut nama pembuat (CC BY)'
  };
  const STATUS = {
    baru: { nama: 'Menunggu verifikasi', ikon: 'jam' },
    revisi: { nama: 'Perlu revisi', ikon: 'ulang' },
    terbit: { nama: 'Terbit', ikon: 'cek' },
    ditolak: { nama: 'Tidak diterbitkan', ikon: 'silang' }
  };
  const RUBRIK = [
    ['kurikulum', 'Kesesuaian kurikulum', 'Selaras dengan CP, tujuan pembelajaran, dan fase murid'],
    ['isi', 'Ketepatan isi', 'Konsep benar, bahasa jelas, bebas SARA'],
    ['sajian', 'Penyajian', 'Mudah dipakai, rapi, terbaca di HP murid'],
    ['mendalam', 'Pembelajaran mendalam', 'Berkesadaran, bermakna, dan menggembirakan']
  ];

  const AKUN = [
    { user: 'admin', sandi: 'demo', nama: 'Admin Contoh', peran: 'admin', jenjang: [], aktif: true },
    { user: 'kurator', sandi: 'demo', nama: 'Kurator Contoh', peran: 'kurator', jenjang: ['PAUD', 'SD', 'SMP'], aktif: true },
    { user: 'kurator.sd', sandi: 'demo', nama: 'Kurator SD Contoh', peran: 'kurator', jenjang: ['SD'], aktif: true },
    { user: 'pimpinan', sandi: 'demo', nama: 'Pimpinan Contoh', peran: 'pimpinan', jenjang: [], aktif: true }
  ];
  const PERAN = {
    admin: { nama: 'Admin', ket: 'Mengelola semua karya, akun, dan pengaturan' },
    kurator: { nama: 'Kurator', ket: 'Memeriksa dan menerbitkan karya sesuai jenjangnya' },
    pimpinan: { nama: 'Pimpinan', ket: 'Melihat ringkasan, wilayah, dan laporan tanpa mengubah data' }
  };

  const HARI = 864e5;
  const acak = (n) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); };
  const ABJAD = 'ACDEFHJKMNPRTUVWXY3479';
  const kode = (n) => { let s = ''; for (let i = 0; i < 5; i++) s += ABJAD[Math.floor(acak(n * 7 + i) * ABJAD.length)]; return s; };

  function buatContoh(kini) {
    const { G, K } = window.CONTOH;
    return K.map((r, i) => {
      const [jenis, judul, jenjang, kelas, mapel, topik, g, hari, status, dipakai, deskripsi, tujuan, isi, pilihan] = r;
      const tgl = kini - hari * HARI - Math.floor(acak(i) * HARI / 2);
      const selesai = Math.min(kini - HARI / 8, tgl + (1 + Math.floor(acak(i + 50) * 5)) * HARI);
      const riwayat = [{ t: tgl, oleh: G[g][0], aksi: 'Karya dikirim' }];
      let catatan = '', nilai = null;
      const beri = (aksi, n, c) => { nilai = n; catatan = c || ''; riwayat.push({ t: selesai, oleh: 'Kurator Contoh', aksi, catatan }); };
      if (status === 'terbit') beri('Karya diterbitkan', { kurikulum: 4, isi: 3 + Math.round(acak(i + 1)), sajian: 3 + Math.round(acak(i + 2)), mendalam: 2 + Math.round(acak(i + 3) * 2) });
      if (status === 'revisi') beri('Diminta revisi', { kurikulum: 3, isi: 2, sajian: 2, mendalam: 3 }, jenis === 'video'
        ? 'Isi sudah tepat. Mohon perjelas contoh bacaan ikhfa dan tambahkan teks pada menit awal agar terbaca di HP.'
        : 'Langkah verifikasi informasi perlu dirinci. Mohon tambahkan asesmen awal dan contoh pesan yang dipakai.');
      if (status === 'ditolak') beri('Tidak diterbitkan', { kurikulum: 2, isi: 2, sajian: 2, mendalam: 1 }, 'Isinya kumpulan soal tanpa rancangan pembelajaran. Silakan kirim kembali sebagai perencanaan yang lengkap.');
      return { id: kode(i + 1), contoh: true, jenis, judul, jenjang, kelas: 'Fase ' + FASE[kelas], mapel, topik, deskripsi, tujuan, isi,
        lisensi: i % 5 === 0 ? 'by' : 'by-nc-sa',
        guru: { nama: G[g][0], sekolah: G[g][1], kecamatan: G[g][2], kontak: '08xx-xxxx-xx' + (10 + g), nip: '' },
        status, tgl, tglTerbit: status === 'terbit' ? selesai : null, nilai, catatan, riwayat,
        dipakai, dilihat: dipakai ? dipakai * 3 + Math.floor(acak(i + 9) * 60) : 0, pilihan: !!pilihan };
    });
  }

  /* batas panjang judul karya, dipakai formulir dan server */
  const MAKS_JUDUL = 50;
  window.D = { NAMA, MAKS_JUDUL, KECAMATAN, PETA, JENIS, JENJANG, FASE_KET, ketFase, DPL, ALAT, LISENSI, STATUS, RUBRIK, AKUN, PERAN, HARI, ABJAD, buatContoh };
})();
