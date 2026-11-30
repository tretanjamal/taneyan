# Menyambungkan Spreadsheet

Dikerjakan sekali, sekitar 5 menit, dengan akun Google yang akan menyimpan data dan berkas guru. Sebaiknya akun khusus, karena izin skrip mencakup seluruh Spreadsheet dan Drive akun itu.

1. Buka [sheets.new](https://sheets.new), beri nama **Taneyan**. Biarkan berstatus *Dibatasi*.
2. **Ekstensi > Apps Script**. Hapus isi editor, tempel seluruh isi `backend/Kode.gs`, lalu simpan (Ctrl+S).
3. Pilih fungsi **pasang**, klik **Jalankan**, dan setujui izinnya. Pada layar "Google belum memverifikasi aplikasi ini": **Lanjutan > Buka**.
4. Kotak di Spreadsheet (atau Log eksekusi) menampilkan **kata sandi admin**. Catat, lalu tekan OK. Kata sandi hanya tampil sekali. Bila hilang, pakai menu **Taneyan > Buat kata sandi baru untuk admin**.
5. **Terapkan > Deployment baru > Aplikasi web**. Jalankan sebagai **Saya**, akses **Siapa saja**. Salin URL yang berakhiran `/exec`.
6. Di folder proyek: `node alat/sambung.mjs URL`. Perintah ini memeriksa bahwa dashboard tertutup tanpa login, menyimpan alamat, mengunggah ke GitHub, lalu menerbitkan ke yukmain.id/taneyan.

Setelah mengubah `Kode.gs`: tempel ulang, lalu **Terapkan > Kelola deployment > Edit > Versi baru**. Jangan membuat deployment baru, karena alamatnya berubah.

## Setelah tersambung

- Masuk sebagai `admin`, buka **Akun dan akses**, lalu tambahkan kurator dan pimpinan. Mereka diminta mengganti kata sandi saat pertama masuk.
- Untuk presentasi, **Pengaturan > Muat karya contoh**. Hapus lagi sebelum dipakai sungguhan.
- Mode contoh tetap bisa dibuka di alamat yang sama dengan menambahkan `?contoh=1`. Datanya terpisah dari Spreadsheet.

## Tab di Spreadsheet

| Tab | Isi |
| --- | --- |
| Karya | Satu baris untuk satu karya. Kolom boleh digeser, judulnya jangan diubah |
| Sampul | Gambar sampul yang diunggah guru |
| Akun | Admin, kurator, dan pimpinan. Kata sandi tersimpan sebagai sidik, bukan teks |
| Pengaturan | Pengumpulan buka atau tutup, target, pengumuman, ukuran berkas |
| Log | Siapa melakukan apa, dan kapan |

Berkas guru ada di folder Drive **Taneyan: berkas karya guru**. Folder itu tidak perlu dan jangan dibagikan. Portal mengantarkan isinya setelah memeriksa bahwa karyanya sudah terbit.

## Mengubah data langsung di Spreadsheet

Boleh. Perubahan tampil di portal paling lambat 5 menit, atau segera lewat menu **Taneyan > Segarkan portal sekarang**.

Untuk mengganti kata sandi, ketik di kolom **sandi_baru** pada tab Akun, lalu tekan Enter. Selnya langsung kosong, tandanya kata sandi sudah diganti. Akun baru cukup ditulis di baris kosong. Peran yang dikosongkan menjadi pimpinan, yaitu hanya melihat.

## Data pribadi

Tab Karya memuat nomor WhatsApp, email belajar.id, dan NIP atau NUPTK guru. Bagikan Spreadsheet hanya kepada orang yang memang bertugas. Semuanya tidak pernah tampil di portal, dan di dashboard hanya terlihat oleh admin dan kurator jenjang terkait.
