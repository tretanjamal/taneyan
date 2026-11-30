# Batas demo dan kebutuhan versi sungguhan

## Batas demo

- Data tersimpan di peramban masing-masing. Karya dari satu perangkat tidak muncul di perangkat lain.
- Login hanya simulasi dan bisa dilewati orang yang paham teknis. Jangan masukkan data guru atau murid yang sebenarnya.
- Peta wilayah memakai ubin yang mendekati letak kecamatan, bukan batas wilayah sebenarnya.
- Diuji di Microsoft Edge (Chromium). Firefox dan Safari belum diuji.
- Tidak memakai logo resmi pemerintah.

## Yang diperlukan untuk versi sungguhan

- Server, basis data, dan penyimpanan berkas (menggantikan `js/inti/store.js`).
- Login dengan kata sandi yang di-hash dan pemeriksaan hak akses di server.
- Pemeriksaan berkas unggahan, dan gim dijalankan dari domain terpisah.
- Kode lacak yang lebih panjang, atau verifikasi lewat WhatsApp/email sebelum revisi.
- Notifikasi saat status berubah.
- Cadangan data, kebijakan privasi, domain, dan logo resmi dengan izin dinas.

## Data yang bisa disambungkan

Jumlah guru, sekolah, dan murid per kecamatan tersedia di portal data terbuka Kabupaten Sampang (ckan.sampangkab.go.id). Data itu bisa menjadi dasar target tiap kecamatan.

## Membuat ulang aset

`node alat/buat-aset.js` membuat ulang logo, ilustrasi, dan `aset/prompt/PROMPT-GAMBAR.md`.
