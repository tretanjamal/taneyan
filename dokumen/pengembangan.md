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

- `https://tretanjamal.github.io/taneyan/` diperbarui otomatis setiap ada unggahan ke GitHub.
- `https://yukmain.id/taneyan/` disusun oleh `terbitkan.yml` di repo `yukmain`: setiap hari pukul 03.00 WIB, atau segera dengan `gh workflow run terbitkan.yml --repo tretanjamal/yukmain`.

## Batas yang perlu diketahui

- Apps Script membatasi 30 permintaan yang berjalan bersamaan untuk satu akun Google. Cukup untuk uji coba, tetapi portal sekabupaten yang ramai sebaiknya pindah ke server dan basis data sendiri.
- Satu permintaan biasanya selesai dalam 1 sampai 3 detik. Daftar publik disimpan sementara 5 menit supaya tidak terasa lambat.
- Berkas paling besar 15 MB (bisa dinaikkan sampai 20 MB di tab Pengaturan). Video sebaiknya lewat YouTube.
- Peta wilayah memakai ubin yang mendekati letak kecamatan, bukan batas wilayah sebenarnya.
- yukmain.id dan github.io dipakai bersama proyek lain di peramban yang sama. Kalau portal ini menjadi resmi, sebaiknya pakai domain sendiri.

## Data yang bisa disambungkan

Jumlah guru, sekolah, dan murid per kecamatan tersedia di portal data terbuka Kabupaten Sampang (ckan.sampangkab.go.id). Data itu bisa menjadi dasar target tiap kecamatan.

## Salinan statis dan gambar WhatsApp

Saat situs diterbitkan, `alat/halaman-bagikan.mjs` membuat `k/<ID>/index.html` (pratinjau WhatsApp), `data/daftar.json`, `k/<ID>/karya.json`, `k/<ID>/isi-<waktu terbit>.json` (berkas karya), dan semua gambar di `k/g/`. Pengunjung melihat salinan ini dulu, lalu data terbaru diambil dari Apps Script di belakang. Berkasnya tidak disimpan di repo.

Karya yang baru disetujui belum punya halaman bagikan sampai situs terbit lagi. `node alat/perlu-terbit.mjs` mencetak `ya` bila data sudah berubah sejak terbit terakhir. Agar situs terbit sendiri begitu admin menyetujui karya, isi Script Property `GITHUB_TOKEN` di Apps Script dengan token fine-grained GitHub: hanya repo yukmain, izin Actions read and write.

## Email otomatis

`Surel.gs` mengirim email ke guru saat karya terbit dan saat menjadi Pilihan Kurator, dan ke admin saat ada karya atau foto galeri yang menunggu. Alamat admin diatur di Pengaturan; bila kosong dipakai email akun admin yang aktif. Kuota Gmail biasa sekitar 100 email per hari.
