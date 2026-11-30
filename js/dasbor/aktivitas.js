(function () {
  'use strict';
  const a = Kerangka.dasbor(); if (!a) return;
  const { esc, jam } = U, { kepala, tabel, main } = Dsb;
  main.innerHTML = kepala('Catatan aktivitas', 'Paling banyak 200 aktivitas terakhir di perangkat ini.') + `<section class="panel">${tabel(['Waktu', 'Pelaku', 'Aktivitas'], S.db.log.map((l) => `<tr><td class="tak-patah">${jam(l.t)}</td><td>${esc(l.oleh)}</td><td>${esc(l.aksi)}</td></tr>`).join(''))}</section>`;
})();
