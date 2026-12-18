# Taneyan

**Tempat Aneka Karya Pembelajaran.** Demo usulan portal dan dashboard pengumpulan karya guru PAUD, SD, dan SMP di Kabupaten Sampang: media pembelajaran interaktif (MPI), video pembelajaran, serta perencanaan pembelajaran mendalam.

> Ini usulan, bukan situs resmi pemerintah. Semua nama guru, sekolah, dan karya contoh adalah rekaan.

## Alamat

- **https://taneyan.com/** (alamat lama https://yukmain.id/taneyan/ dialihkan ke sini)
- https://tretanjamal.github.io/taneyan/

Data disimpan di Google Spreadsheet, berkas di Google Drive. Cara menyambungkannya: [dokumen/pemasangan.md](dokumen/pemasangan.md). Selama belum tersambung, situs berjalan dalam mode contoh dan data hanya tersimpan di peramban.

## Mencoba

Buka salah satu alamat di atas, atau `index.html` langsung di Chrome atau Edge. Setelah tersambung ke Spreadsheet, mode contoh tetap bisa dibuka dengan `?contoh=1`.

Akun di mode contoh, semuanya dengan kata sandi `demo`. Akun ini tidak ada di Spreadsheet yang sebenarnya.

| Nama pengguna | Bisa melakukan |
|---|---|
| `admin` | Semua: karya, akun, pengaturan |
| `kurator` | Memeriksa karya PAUD, SD, dan SMP |
| `kurator.sd` | Memeriksa karya SD saja |
| `pimpinan` | Melihat ringkasan, wilayah, dan laporan |

## Susunan folder

```
index.html            Beranda
halaman/              Jelajah, karya, kirim, lacak, panduan, tentang, masuk
dasbor/               Ringkasan, antrean, tinjau, karya, wilayah, akun, pengaturan, aktivitas, sandi
backend/Kode.gs       Backend Apps Script untuk Spreadsheet
aset/
  logo/               Lambang dan logo (SVG)
  ilustrasi/          Ilustrasi bawaan (SVG)
  gambar/             Tempat gambar buatan sendiri
  prompt/             Prompt gambar siap pakai
css/                  dasar, komponen, portal, dasbor, cetak
js/
  data/               Data master, karya contoh, daftar gambar
  inti/               Sambungan ke backend, penyimpanan, kerangka halaman
  contoh/             Mode contoh: tiruan layanan Google
  grafis/             Ikon, sampul otomatis, ilustrasi isometrik
  karya/              Gim contoh dan penampil karya
  halaman/  dasbor/   Skrip tiap halaman
alat/                 Uji, server lokal, sambung, bangun, pembuat aset
dokumen/              Alur presentasi dan catatan pengembangan
```

## Mengganti gambar

Semua halaman sudah punya ilustrasi bawaan. Untuk memakai gambar sendiri:

1. Buka `aset/prompt/prompt-gambar.html`, lalu salin prompt yang diinginkan.
2. Buat gambarnya dengan rasio yang tertulis.
3. Simpan di `aset/gambar/` dengan nama yang tertulis, akhiran `.webp`, `.png`, atau `.jpg`.
4. Muat ulang halaman. Hapus berkasnya untuk kembali ke ilustrasi bawaan.

## Dokumen

- [Alur presentasi 5 menit](dokumen/alur-presentasi.md)
- [Menyambungkan Spreadsheet](dokumen/pemasangan.md)
- [Catatan pengembangan](dokumen/pengembangan.md)
