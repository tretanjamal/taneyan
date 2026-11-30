/* Ilustrasi taneyan di beranda: dua deret rumah, satu rumah untuk tiap kecamatan (barat ke timur). */
(function () {
  'use strict';
  const I = Iso;
  const UTARA = ['Tambelangan', 'Banyuates', 'Kedungdung', 'Robatal', 'Ketapang', 'Karang Penang', 'Sokobanah'];
  const SELATAN = ['Sreseh', 'Jrengik', 'Torjun', 'Pangarengan', 'Sampang', 'Omben', 'Camplong'];
  const ATAP = [['#A9482F', '#843522', '#C8674B'], ['#9C3E2C', '#782F21', '#BC5C44'], ['#B35337', '#8C3E28', '#D0765A']];
  const PINTU = ['#1D6B4F', '#1F6FA8', '#8C2724', '#B77E16'];
  const JARAK = 74;

  window.gambarTaneyan = function (hitung, url) {
    const rumah = (kec, i, y, s) => { const n = hitung[kec] || 0, x = i * JARAK;
      return `<a href="${url(kec)}" class="rumah" data-kec="${kec}" data-n="${n}" aria-label="Kecamatan ${kec}, ${n} karya terbit">${I.rumah(x, y, { nyala: Math.min(6, n), atap: ATAP[(i + s) % 3], pintu: PINTU[(i * 3 + s) % 4] })}</a>`; };
    const P = 7 * JARAK, tanah = I.kotak(-84, -26, -12, P + 108, 246, 12, ['#CFDCD6', '#8FA8A4', '#76918F']) + I.atas(-84, -26, 0.1, P + 108, 246, '#B9CFC2') +
      I.atas(-34, 52, 0.2, P + 58, 92, '#EEF1EC') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => I.garis([-34 + k * 52, 52, 0.3], [-34 + k * 52, 144, 0.3], '#DDE3DC', 1)).join('') + [75, 98, 121].map((y) => I.garis([-34, y, 0.3], [P + 24, y, 0.3], '#DDE3DC', 1)).join('');
    const isi = tanah +
      I.siwalan(-64, -6, 0.9) + UTARA.map((k, i) => rumah(k, i, 4, 0)).join('') +
      I.langgar(-72, 78) +
      I.orang(60, 92, '#F4F1EA', { bawah: '#8C2724' }) + I.orang(78, 100, '#F4F1EA', { bawah: '#8C2724', jilbab: '#F4F1EA' }) + I.orang(92, 84, '#1D6B4F', { jilbab: '#E9DFCB', s: 1.25 }) +
      I.orang(236, 96, '#B77E16', { peci: true, s: 1.25 }) + I.orang(258, 108, '#F4F1EA', { bawah: '#1D3F6E' }) + I.orang(252, 86, '#F4F1EA', { bawah: '#1D3F6E', jilbab: '#F4F1EA' }) +
      I.kotak(160, 92, 0, 22, 14, 9, ['#D9A75F', '#B9853F', '#9A6C30']) + I.kotak(164, 95, 9, 12, 8, 1.5, ['#FFFFFF', '#D5DDDD', '#BFCBCB']) +
      I.orang(392, 98, '#1F6FA8', { jilbab: '#C9DCE8', s: 1.25 }) + I.orang(410, 88, '#F4F1EA', { bawah: '#8C2724' }) + I.orang(414, 110, '#F4F1EA', { bawah: '#8C2724', jilbab: '#F4F1EA' }) + I.orang(472, 100, '#8C2724', { peci: true, s: 1.2 }) +
      SELATAN.map((k, i) => rumah(k, i, 158, 1)).join('') + I.pohon(-62, 186, 1.1) + I.pohon(P + 8, 8, 0.95) + I.pohon(P + 4, 196, 0.9);
    const k = [-84, 220], kiri = I.P(k[0], k[1], 0)[0] - 8, kanan = I.P(P + 24, -26, 0)[0] + 10, bawah = I.P(P + 24, 220, -12)[1] + 8;
    return `<svg viewBox="${kiri} -138 ${kanan - kiri} ${bawah + 138}" role="group" aria-label="Taneyan: satu rumah untuk tiap kecamatan">${isi}</svg>`;
  };
})();
