# Taneyan

**Tempat Aneka Karya Pembelajaran.** Demo usulan portal dan dashboard pengumpulan karya guru PAUD, SD, dan SMP di Kabupaten Sampang: MPI dan gim edukasi, video pembelajaran, serta perencanaan pembelajaran mendalam.

> Ini demo, bukan situs resmi pemerintah. Semua nama guru, sekolah, karya, dan angka hanya contoh.

## Cara membuka

Buka `index.html` di Chrome atau Edge. Tidak perlu memasang apa pun. Internet dipakai untuk memuat huruf dan membuka karya di situs lain, seperti YouTube.

## Akun dashboard

| Nama pengguna | Kata sandi | Bisa melakukan |
|---|---|---|
| `admin` | `demo` | Semua: karya, akun, pengaturan |
| `kurator` | `demo` | Memeriksa karya PAUD, SD, dan SMP |
| `kurator.sd` | `demo` | Memeriksa karya SD saja |
| `pimpinan` | `demo` | Melihat ringkasan, wilayah, dan laporan |

Di halaman Masuk, peran bisa dipilih langsung tanpa mengetik.

## Susunan folder

```
index.html            Beranda
halaman/              Jelajah, karya, kirim, lacak, panduan, tentang, masuk
dasbor/               Ringkasan, antrean, tinjau, karya, wilayah, akun, pengaturan, aktivitas
aset/
  logo/               Lambang dan logo (SVG)
  ilustrasi/          Ilustrasi bawaan (SVG)
  gambar/             Tempat gambar buatan sendiri
  prompt/             Prompt gambar siap pakai
css/                  dasar, komponen, portal, dasbor, cetak
js/
  data/               Data master, karya contoh, daftar gambar
  inti/               Penyimpanan, alat bantu, kerangka halaman
  grafis/             Ikon, sampul otomatis, ilustrasi isometrik
  karya/              Gim contoh dan penampil karya
  halaman/  dasbor/   Skrip tiap halaman
alat/                 Pembuat logo, ilustrasi, dan daftar prompt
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
- [Batas demo dan kebutuhan versi sungguhan](dokumen/pengembangan.md)
