/* Ikon garis, satu gaya untuk seluruh situs. */
(function () {
  'use strict';
  const P = {
    bola: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5.500 5 11.500 0 17M12 3.500c-5 5.500-5 11.500 0 17"/>', kutip: '<path d="M10 7H5v6h5zM10 13c0 2.500-1.500 4-4 4.500M19 7h-5v6h5zM19 13c0 2.500-1.500 4-4 4.500"/>',
    bendera: '<path d="M5 21V4"/><path d="M5 4h12l-2.500 4 2.500 4H5"/>', pena: '<path d="M4 20l4-1L19 8l-3-3L5 16l-1 4z"/><path d="M14 7l3 3"/>',
    obrol: '<path d="M4 5h16v11H10l-6 4z"/><path d="M8 9.500h8M8 12.500h5"/>', sekolah: '<path d="M3 21h18"/><path d="M5 21V10l7-5 7 5v11"/><path d="M10 21v-5h4v5"/>',
    cari: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l5 5"/>', kirim: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v5h16v-5"/>',
    jam: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', ulang: '<path d="M4 12a8 8 0 1 1 2.500 5.800"/><path d="M4 19v-5h5"/>',
    cek: '<path d="M4 12.500l5 5L20 6.500"/>', silang: '<path d="M6 6l12 12M18 6L6 18"/>', kembali: '<path d="M14 5l-7 7 7 7"/>', lanjut: '<path d="M10 5l7 7-7 7"/>',
    ringkasan: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>', periksa: '<path d="M5 4h14v16H5z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>', daftar: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    peta: '<path d="M12 21s-7-6.500-7-12a7 7 0 0 1 14 0c0 5.500-7 12-7 12z"/><circle cx="12" cy="9" r="2.500"/>', orang: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500"/>',
    setelan: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', riwayat: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/>',
    keluar: '<path d="M10 4H5v16h5M9 12h11M16 8l4 4-4 4"/>', unduh: '<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>', cetak: '<path d="M7 8V3h10v5M7 17H4V8h16v9h-3"/><path d="M7 14h10v7H7z"/>',
    luar: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', bintang: '<path d="M12 3.500l2.600 5.600 6 .7-4.500 4.100 1.200 6L12 17l-5.300 2.900 1.200-6-4.500-4.100 6-.7z"/>',
    gim: '<rect x="2.500" y="7" width="19" height="11" rx="5"/><path d="M8 10.500v4M6 12.500h4"/><circle cx="16" cy="11.500" r=".8"/><circle cx="18" cy="13.500" r=".8"/>', video: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>', rpm: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7M9 7h3"/>',
    kunci: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', hapus: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>', salin: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V4h12"/>',
    rumah: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', wa: '<path d="M4 20l1.200-4.200A8.200 8.200 0 1 1 8.300 19z"/><path d="M9 8.500c-.6 2.800 3.700 7 6.500 6.300l.6-1.700-2-1-1 1c-1.200-.5-2-1.300-2.500-2.500l1-1-1-2z"/>',
    layar: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', buku: '<path d="M12 6q-4-2.500-9-1.500V18q5-1 9 1.500 4-2.500 9-1.500V4.500Q16 3.500 12 6zM12 6v13.500"/>', mata: '<path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', surat: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', gambar: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="10" r="1.500"/><path d="M4 17l5-4 3 2.500 4-4.500 4 4"/>'
  };
  window.ikon = (n, kelas) => `<svg class="ikon ${kelas || ''}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
})();
