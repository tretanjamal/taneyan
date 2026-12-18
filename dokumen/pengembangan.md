# Catatan pengembangan

## Cara kerja

- Halaman mengambil dan mengubah data lewat `js/inti/store.js`, yang memanggil `js/inti/api.js`.
- **Tersambung:** permintaan dikirim ke `backend/Kode.gs` di Apps Script. Data di Spreadsheet, berkas di Drive.
- **Mode contoh:** `backend/Kode.gs` yang sama dijalankan di peramban di atas tiruan Google. Data hanya di perangkat itu.
- Semua izin diperiksa di `Kode.gs`. Aksi dashboard dan peran yang boleh memakainya tertulis di satu tempat, yaitu `DASBOR_`. Yang tidak tertulis selalu ditolak.

## Perintah

```
node alat/uji.mjs            Uji backend
node alat/server-lokal.mjs   Jalankan di komputer sendiri (JEDA=1500 meniru server lambat)
node alat/bangun.mjs         Wajib setelah mengubah master.js, Kode.gs, CSS, atau JS
node alat/sambung.mjs URL    Sambungkan ke Spreadsheet, lalu terbitkan
node alat/buat-aset.js       Buat ulang logo, ilustrasi, dan PROMPT-GAMBAR.md
```

## Penerbitan

- `https://taneyan.com/` disusun Cloudflare Pages (proyek `taneyan`) setiap ada simpanan baru di cabang `main`: perintah `node alat/terbit.mjs`, hasilnya folder `_situs`. Lama penyusunan sekitar 2 menit. Bila data gagal diambil, situs sebelumnya dipertahankan.
- Cloudflare Pages membuang akhiran `.html`: `/halaman/akun.html` dialihkan ke `/halaman/akun`. Tautan di kode boleh tetap memakai `.html`.
- `https://yukmain.id/taneyan/` (alamat lama) dialihkan ke taneyan.com lewat aturan pengalihan di Cloudflare, domain yukmain.id.
- `.github/workflows/cek-data.yml` memeriksa data tiap 20 menit dan memicu terbit ulang lewat simpanan kosong. Paket gratis Cloudflare Pages membatasi 500 penyusunan per bulan.

## Batas yang perlu diketahui

- Apps Script membatasi 30 permintaan yang berjalan bersamaan untuk satu akun Google. Cukup untuk uji coba, tetapi portal sekabupaten yang ramai sebaiknya pindah ke server dan basis data sendiri.
- Satu permintaan biasanya selesai dalam 1 sampai 3 detik. Daftar publik disimpan sementara 5 menit supaya tidak terasa lambat.
- Berkas paling besar 15 MB (bisa dinaikkan sampai 20 MB di tab Pengaturan). Video sebaiknya lewat YouTube.
- Peta wilayah memakai ubin yang mendekati letak kecamatan, bukan batas wilayah sebenarnya.

## Data yang bisa disambungkan

Jumlah guru, sekolah, dan murid per kecamatan tersedia di portal data terbuka Kabupaten Sampang (ckan.sampangkab.go.id). Data itu bisa menjadi dasar target tiap kecamatan.

## Salinan statis dan gambar WhatsApp

Saat situs diterbitkan, `alat/halaman-bagikan.mjs` membuat `k/<ID>/index.html` (pratinjau WhatsApp), `data/daftar.json`, `k/<ID>/karya.json`, `k/<ID>/isi-<waktu terbit>.json` (berkas karya), dan semua gambar di `k/g/`. Pengunjung melihat salinan ini dulu, lalu data terbaru diambil dari Apps Script di belakang. Berkasnya tidak disimpan di repo.

Karya yang baru disetujui belum punya salinan statis sampai situs terbit lagi; sementara itu halaman bagikan dan sampulnya dibuat langsung oleh Cloudflare Pages Function `functions/k/[[jalur]].js`. `node alat/perlu-terbit.mjs` mencetak `ya` bila data sudah berubah sejak terbit terakhir. Pemeriksaan ini dijalankan GitHub tiap 20 menit. Agar situs terbit seketika begitu admin menyetujui karya, buat *deploy hook* di pengaturan proyek Cloudflare Pages, lalu isikan alamatnya sebagai Script Property `PENERBIT` di Apps Script. Alamat itu rahasia.

## Email otomatis

`Surel.gs` mengirim email ke guru setiap kali karyanya diputuskan (terbit, minta revisi, atau tidak diterbitkan) dan saat menjadi Pilihan Kurator, dan ke admin saat ada karya atau foto galeri yang menunggu. Alamat admin diatur di Pengaturan; bila kosong dipakai email akun admin yang aktif. Kuota Gmail biasa sekitar 100 email per hari.

Lokasi pengunjung: `functions/lokasi.js` memberi perkiraan negara, provinsi, dan kota dari Cloudflare; `kunjung_` menjumlahkannya per bulan di Script Properties `LOKASI_yyyy-mm`. Guru dan petugas yang sedang masuk dicatat menurut kecamatan akunnya (kunci berakhiran `|@Kecamatan`). Kunjungan sebelum 18 Desember 2026 dimasukkan sekali oleh `awaliLokasi_` ke Kabupaten Sampang dan disebar ke tanggal sebelumnya; rinciannya di `LOKASI_LAMA`. Alamat IP tidak disimpan. Testimoni beranda ada di tab `Testimoni`, fotonya di tab `Sampul` dengan id `T:<id>`.

Login: sesi petugas disimpan di localStorage (semua tab) dan di Script Properties `SESI_<sidik token>`, berlaku sampai Keluar diklik atau setahun tidak dipakai. Token guru berlaku setahun dan diperbarui otomatis lewat `saya`. Mengganti kata sandi mematikan semua login akun itu.

PDF di HP digambar dengan PDF.js 6.5.438 (`aset/pustaka/pdfjs-6.5.438`, dari paket npm `pdfjs-dist`, berkas `legacy/build` dan `standard_fonts`, lisensi Apache 2.0) karena Chrome Android tidak punya penampil PDF. Di komputer tetap memakai penampil bawaan peramban. Saat menaikkan versi, ganti nama foldernya dan alamatnya di `js/karya/dokumen.js`.
