Kerangka.dasbor(async function (a) {
  'use strict';
  const { esc } = U, { kepala, tabel, main } = Dsb, l = await S.minta('log', {});
  main.innerHTML = kepala('Catatan aktivitas', 'Paling banyak 200 aktivitas terakhir. Catatan lengkap ada di tab Log Spreadsheet.') + `<section class="panel">${tabel(['Waktu', 'Pelaku', 'Aktivitas', 'Rincian'], l.map((b) => `<tr><td class="tak-patah">${esc(b.waktu.slice(0, 16))}</td><td>${esc(b.pelaku)}</td><td>${esc(b.aksi)}</td><td>${esc(b.rincian)}</td></tr>`).join(''))}</section>`;
});
