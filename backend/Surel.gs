/* =====================================================================
   Kirim email otomatis (opsional). Tempel sebagai berkas skrip ketiga
   bernama Surel. Berkas ini meminta izin tambahan: mengirim email
   atas nama akun Google pemilik Spreadsheet.
   Urutannya: tempel, simpan, jalankan izinkanSurel dan setujui izinnya,
   baru Terapkan > Kelola deployment > Versi baru.
   Kuota Gmail biasa sekitar 100 penerima per hari.
   ===================================================================== */

/* Dipakai Kode.gs untuk mengirim kata sandi sementara ke guru. */
function kirimSurel_(ke, judul, isi) {
  MailApp.sendEmail({ to: ke, subject: judul, body: isi, name: 'Taneyan' });
}

/* Sisa email yang boleh dikirim hari ini. */
function sisaSurel_() {
  return MailApp.getRemainingDailyQuota();
}

/* Jalankan sekali dari editor untuk memberi izin sebelum versi baru diterapkan. */
function izinkanSurel() {
  Logger.log('Siap mengirim email. Sisa kuota hari ini: ' + MailApp.getRemainingDailyQuota());
}
