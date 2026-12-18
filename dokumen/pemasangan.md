# Menyambungkan Spreadsheet

Dikerjakan sekali, sekitar 5 menit, dengan akun Google yang akan menyimpan data dan berkas guru. Sebaiknya akun khusus, karena izin skrip mencakup seluruh Spreadsheet dan Drive akun itu.

1. Buka [sheets.new](https://sheets.new), beri nama **Taneyan**. Biarkan berstatus *Dibatasi*.
2. **Ekstensi > Apps Script**. Hapus isi editor, tempel seluruh isi `backend/Kode.gs`, lalu simpan (Ctrl+S).
3. Pilih fungsi **pasang**, klik **Jalankan**, dan setujui izinnya. Pada layar "Google belum memverifikasi aplikasi ini": **Lanjutan > Buka**.
4. Kotak di Spreadsheet (atau Log eksekusi) menampilkan **kata sandi admin**. Catat, lalu tekan OK. Kata sandi hanya tampil sekali. Bila hilang, pakai menu **Taneyan > Buat kata sandi baru untuk admin**.
5. **Terapkan > Deployment baru > Aplikasi web**. Jalankan sebagai **Saya**, akses **Siapa saja**. Salin URL yang berakhiran `/exec`.
6. Di folder proyek: `node alat/sambung.mjs URL`. Perintah ini memeriksa bahwa dashboard tertutup tanpa login, menyimpan alamat, mengunggah ke GitHub, lalu Cloudflare Pages menerbitkannya di taneyan.com.

Setelah mengubah `Kode.gs`: tempel ulang, lalu **Terapkan > Kelola deployment > Edit > Versi baru**. Jangan membuat deployment baru, karena alamatnya berubah. Sesudahnya jalankan menu **Taneyan > Pasang atau perbaiki tab** supaya tab dan pengaturan baru ikut dibuat.

## Setelah tersambung

- Masuk sebagai `admin`, buka **Akun dan akses**, lalu tambahkan kurator dan pimpinan. Mereka diminta mengganti kata sandi saat pertama masuk.
- Untuk presentasi, **Pengaturan > Muat karya contoh**. Hapus lagi sebelum dipakai sungguhan.
- Mode contoh tetap bisa dibuka di alamat yang sama dengan menambahkan `?contoh=1`. Datanya terpisah dari Spreadsheet.

## Akun guru

Guru masuk ke akun untuk mengirim karya. Satu guru satu akun, semua karyanya terkumpul di **Akun saya**.

- Kiriman dari sebelum ada akun: buka **Dashboard > Akun guru > Buatkan akun untuk kiriman lama**. Kiriman dikelompokkan per guru menurut email belajar.id (atau nomor WhatsApp bila email kosong). Nama pengguna memakai email itu, kata sandi sementara dibuat acak.
- Kata sandi sementara hanya tampil di tab browser itu. Tekan **Kirim pesan** pada tiap guru untuk membuka WhatsApp dengan pesan yang sudah terisi. Bila tab terlanjur ditutup, tekan **Sandi sementara** untuk membuat yang baru.
- Guru wajib mengganti kata sandi sementara saat pertama masuk.
- Setelah memutuskan karya (terbit, perlu revisi, ditolak), halaman tinjau menampilkan tombol **Kabari guru** untuk mengirim kabar lewat WhatsApp.

## Kirim kata sandi lewat email sekaligus (opsional)

Dengan berkas ini, **Dashboard > Akun guru** punya tombol untuk mengirim kata sandi sementara ke email semua guru sekaligus. Emailnya dikirim otomatis dari Gmail akun pemilik Spreadsheet.

1. Di Apps Script, tambah berkas skrip bernama **Surel**, tempel isi `backend/Surel.gs`, simpan.
2. Pilih fungsi **izinkanSurel**, **Jalankan**, dan setujui izin tambahan (mengirim email atas nama Anda).
3. Baru setelah itu **Terapkan > Kelola deployment > Edit > Versi baru**. Jangan terbalik: versi baru yang belum diberi izin membuat semua permintaan ke backend gagal.

Kuota Gmail biasa sekitar 100 penerima per hari. Bila guru lebih banyak, sisanya dikirim keesokan harinya dengan tombol yang sama. WhatsApp tidak bisa dikirim sekaligus tanpa layanan berbayar WhatsApp Business, jadi tetap satu per satu lewat tombol Kirim WhatsApp.

## Masuk dengan Google (opsional)

1. Di [Google Cloud Console](https://console.cloud.google.com/apis/credentials) buat **OAuth client ID** jenis *Web application*. Pada *Authorized JavaScript origins* isi `https://taneyan.com`, `https://yukmain.id`, dan `https://tretanjamal.github.io`.
2. Di Apps Script, tambah berkas skrip bernama **Google**, tempel isi `backend/Google.gs`, simpan.
3. Pilih fungsi **izinkanGoogle**, **Jalankan**, dan setujui izin tambahan (menghubungi layanan Google).
4. Terapkan versi baru seperti di atas, lalu isi Client ID di tab Pengaturan pada baris **google_client_id**.
5. Agar petugas bisa masuk dashboard dengan Google, isi email Google mereka di **Dashboard > Akun petugas > Email Google**.

Tanpa langkah ini, tombol Google tidak tampil dan semua tetap memakai nama pengguna dan kata sandi.

## Tab di Spreadsheet

| Tab | Isi |
| --- | --- |
| Karya | Satu baris untuk satu karya. Kolom boleh digeser, judulnya jangan diubah |
| Sampul | Gambar sampul yang diunggah guru |
| Akun | Admin, kurator, dan pimpinan. Kata sandi tersimpan sebagai sidik, bukan teks |
| Kontributor | Akun guru, dibuat otomatis. Kata sandi bisa diganti lewat kolom **sandi_baru**, sama seperti tab Akun |
| Pengaturan | Pengumpulan buka atau tutup, target, pengumuman, ukuran berkas, Client ID Google |
| Log | Siapa melakukan apa, dan kapan |

Berkas guru ada di folder Drive **Taneyan: berkas karya guru**. Folder itu tidak perlu dan jangan dibagikan. Portal mengantarkan isinya setelah memeriksa bahwa karyanya sudah terbit.

## Mengubah data langsung di Spreadsheet

Boleh. Perubahan tampil di portal paling lambat 5 menit, atau segera lewat menu **Taneyan > Segarkan portal sekarang**.

Untuk mengganti kata sandi, ketik di kolom **sandi_baru** pada tab Akun atau Kontributor, lalu tekan Enter. Selnya langsung kosong, tandanya kata sandi sudah diganti. Akun baru cukup ditulis di baris kosong. Peran yang dikosongkan menjadi pimpinan, yaitu hanya melihat.

## Data pribadi

Tab Karya dan Kontributor memuat nomor WhatsApp, email belajar.id, dan NIP atau NUPTK guru. Bagikan Spreadsheet hanya kepada orang yang memang bertugas. Semuanya tidak pernah tampil di portal, dan di dashboard hanya terlihat oleh admin dan kurator jenjang terkait.
