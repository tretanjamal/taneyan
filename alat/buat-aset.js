/* Membuat logo dan ilustrasi SVG di folder aset. Jalankan: node alat/buat-aset.js */
const fs = require('fs'), path = require('path');
require('../js/grafis/iso.js');
const I = globalThis.Iso, A = path.join(__dirname, '..', 'aset');
const tulis = (n, s) => { fs.mkdirSync(path.dirname(path.join(A, n)), { recursive: true }); fs.writeFileSync(path.join(A, n), s.replace(/ class="(nyala|padam|atap)"/g, '') + '\n'); };
/* kotak pandang dari batas bidang isometrik */
const svg = (b, isi) => { const [x0, y0, x1, y1, z, p = 16] = b, k = I.P(x0, y1, 0)[0] - p, n = I.P(x1, y0, 0)[0] + p, a = Math.min(I.P(x0, y0, z)[1], I.P(x1, y0, z)[1]) - p, w = I.P(x1, y1, -14)[1] + p; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${k} ${a} ${n - k} ${w - a}">${isi}</svg>`; };
const alas = (x0, y0, x1, y1, w) => I.kotak(x0, y0, -10, x1 - x0, y1 - y0, 10, w || ['#E3EAE6', '#A9BDB8', '#8FA8A4']);
const M = ['#C9493F', '#B8352F', '#8C2724'], B = ['#3E8DC6', '#1F6FA8', '#15507B'], K = ['#EBBB62', '#D0951F', '#A67212'], H = ['#3F8A66', '#1D6B4F', '#15513C'], P = ['#FFFFFF', '#DCE4E4', '#C3CFCF'], N = ['#24505F', '#153F4D', '#0D2E3A'];

/* ---- logo ---- */
const denah = (u, l, d) => `<path fill="${u}" d="M2 4h12v13H2zM18 4h12v13H18zM34 4h12v13H34z"/><path fill="${l}" d="M2 23h9v9H2z"/><path fill="${d}" d="M18 35h12v9H18zM34 35h12v9H34z"/>`;
tulis('logo/lambang.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${denah('#0D2E3A', '#B8352F', '#D0951F')}</svg>`);
tulis('logo/lambang-terang.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${denah('#FFFFFF', '#E56B5F', '#EBBB62')}</svg>`);
tulis('logo/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0D2E3A"/><g transform="translate(10 10) scale(.92)">${denah('#FFFFFF', '#E56B5F', '#EBBB62')}</g></svg>`);
for (const [n, t, l, d] of [['logo-taneyan', '#0D2E3A', '#B8352F', '#D0951F'], ['logo-taneyan-terang', '#FFFFFF', '#E56B5F', '#EBBB62']])
  tulis(`logo/${n}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 64"><g transform="translate(4 8)">${denah(t, l, d)}</g><text x="70" y="36" font-family="Plus Jakarta Sans,Segoe UI,Arial,sans-serif" font-weight="800" font-size="32" letter-spacing="-.8" fill="${t}">Taneyan</text><text x="71" y="55" font-family="Plus Jakarta Sans,Segoe UI,Arial,sans-serif" font-weight="500" font-size="14" fill="${t}" opacity=".78">Tempat Aneka Karya Pembelajaran</text></svg>`);
tulis('ilustrasi/pola.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="88" height="88" viewBox="0 0 88 88"><g fill="none" stroke="#fff" stroke-opacity=".045" stroke-width="1.5"><path d="M44 6Q62 26 44 44 26 26 44 6zM44 82Q62 62 44 44 26 62 44 82zM6 44Q26 26 44 44 26 62 6 44zM82 44Q62 26 44 44 62 62 82 44z"/></g><g fill="#fff" fill-opacity=".055"><circle cx="44" cy="44" r="3"/><circle cx="0" cy="0" r="3"/><circle cx="88" cy="0" r="3"/><circle cx="0" cy="88" r="3"/><circle cx="88" cy="88" r="3"/><circle cx="22" cy="22" r="1.500"/><circle cx="66" cy="22" r="1.500"/><circle cx="22" cy="66" r="1.500"/><circle cx="66" cy="66" r="1.500"/></g></svg>`);

/* ---- tiga jenis karya ---- */
{ // gim: tablet dengan papan permainan
  let s = alas(-20, -20, 220, 160) + I.kotak(10, 10, 0, 180, 120, 10, N) + I.atas(22, 20, 10.2, 156, 100, '#E9F0EE');
  const w = [P, B, K, M, H]; const peta = [[0, 1, 0, 2, 0, 0], [3, 0, 0, 0, 4, 0], [0, 0, 2, 0, 0, 1], [0, 4, 0, 3, 0, 0]];
  peta.forEach((b, j) => b.forEach((v, i) => { const x = 28 + i * 24.5, y = 25 + j * 23; s += v ? I.kotak(x, y, 10, 20, 18, [0, 20, 30, 14, 24][v], w[v]) : I.atas(x, y, 10.3, 20, 18, (i + j) % 2 ? '#D3E0DC' : '#DCE7E4'); }));
  tulis('ilustrasi/jenis-gim.svg', svg([-20, -20, 220, 160, 46], s));
}
{ // video: layar tegak, penggaris waktu, papan potong
  let s = alas(-20, -20, 220, 160) + I.kotak(80, 40, 0, 40, 34, 6, N) + I.kotak(94, 50, 6, 12, 10, 16, N) + I.kotak(6, 46, 22, 190, 12, 104, N) + I.depan(14, 188, 58.2, 32, 118, '#CFE3F1') + I.depan(14, 188, 58.3, 32, 62, '#3E8DC6') + I.poli([[70, 58.4, 60], [104, 58.4, 98], [140, 58.4, 60]], '#1D6B4F') + I.poli([[110, 58.4, 60], [142, 58.4, 86], [176, 58.4, 60]], '#2F7D5E') + I.bulat(46, 58.4, 100, 9, '#EBBB62') +
    I.poli([[88, 58.6, 58], [88, 58.6, 96], [122, 58.6, 77]], '#FFFFFF') + I.depan(22, 180, 58.6, 38, 41, 'rgba(255,255,255,.5)') + I.depan(22, 92, 58.7, 38, 41, '#EBBB62') + I.kotak(24, 100, 0, 70, 40, 8, M) + I.kotak(24, 96, 8, 70, 10, 10, P) + [0, 1, 2, 3].map((i) => I.depan(28 + i * 17, 36 + i * 17, 106.1, 8, 18, '#0D2E3A')).join('') + I.silinder(150, 116, 0, 20, 10, ['#EBBB62', '#A67212']) + I.piring(150, 116, 10.2, 8, '#A67212');
  tulis('ilustrasi/jenis-video.svg', svg([-20, -20, 220, 160, 110], s));
}
{ // perencanaan: tumpukan dokumen, penanda, pena
  let s = alas(-20, -20, 220, 160) + I.kotak(24, 14, 0, 130, 116, 8, K) + I.kotak(30, 8, 8, 130, 116, 6, P) + I.kotak(20, 18, 14, 130, 116, 6, P) + I.kotak(28, 22, 20, 122, 108, 3, P);
  s += I.atas(40, 34, 23.2, 58, 8, '#B8352F'); [50, 62, 74].forEach((y, i) => { s += I.atas(40, y, 23.2, [98, 98, 70][i], 4, '#C3CFCF'); });
  [[40, '#D0951F'], [74, '#1F6FA8'], [108, '#1D6B4F']].forEach(([x, c], i) => { s += I.kotak(x, 92, 23, 26, 28, [10, 16, 22][i], [c, c, '#0D2E3A'].map((q, n) => (n === 2 ? { '#D0951F': '#A67212', '#1F6FA8': '#15507B', '#1D6B4F': '#15513C' }[c] : n === 1 ? q : { '#D0951F': '#EBBB62', '#1F6FA8': '#3E8DC6', '#1D6B4F': '#3F8A66' }[c]))); });
  s += I.kotak(172, 24, 0, 10, 92, 8, M) + I.kotak(172, 116, 0, 10, 12, 8, ['#F2DFB8', '#E3C88F', '#C9AB6C']) + I.kotak(172, 14, 0, 10, 10, 8, N) + I.kotak(190, 60, 0, 20, 66, 5, B);
  tulis('ilustrasi/jenis-rpm.svg', svg([-20, -20, 220, 160, 46], s));
}
const jendela = (x0, n, jarak, y, z0, z1) => Array.from({ length: n }, (_, i) => I.depan(x0 + i * jarak, x0 + i * jarak + jarak * 0.55, y, z0, z1, '#6FA3BD')).join('');
{ // kirim: sekolah dengan halaman
  let s = alas(-40, -20, 320, 200, ['#C7D8CC', '#8FA8A4', '#76918F']) + I.atas(-10, 78, 0.2, 300, 104, '#EEF1EC') + I.atas(120, 78, 0.3, 40, 122, '#DDE3DC');
  s += I.pohon(-20, 20, 1.2) + I.kotak(10, 0, 0, 260, 60, 6, ['#C9C2B6', '#B4AD9F', '#9E978A']) + I.depan(12, 268, 58, 6, 52, '#F3EDE2') + I.samping(268, 2, 58, 6, 52, '#D3CCC0') + jendela(24, 4, 24, 58.2, 22, 42) + jendela(166, 4, 24, 58.2, 22, 42) + I.depan(128, 152, 58.2, 6, 40, '#1D6B4F') +
    I.poli([[2, 66, 50], [278, 66, 50], [258, 30, 78], [22, 30, 78]], '#A9482F') + I.poli([[278, -6, 50], [278, 66, 50], [258, 30, 78]], '#843522') + I.kotak(112, 52, 0, 56, 22, 56, ['#E9E1D3', '#F3EDE2', '#D3CCC0']) + I.depan(124, 156, 74.2, 0, 38, '#24505F') + I.poli([[106, 80, 54], [174, 80, 54], [140, 64, 80]], '#C8674B') + I.poli([[174, 48, 54], [174, 80, 54], [140, 64, 80]], '#843522');
  s += I.kotak(40, 120, 0, 12, 12, 4, P) + I.garis([46, 126, 4], [46, 126, 92], '#8FA8A4', 3) + I.depan(46, 78, 126, 80, 92, '#C9493F') + I.depan(46, 78, 126, 68, 80, '#FFFFFF');
  s += I.orang(96, 130, '#F4F1EA', { bawah: '#8C2724', s: 1.2 }) + I.orang(112, 142, '#F4F1EA', { bawah: '#8C2724', jilbab: '#F4F1EA', s: 1.2 }) + I.orang(190, 128, '#1F6FA8', { jilbab: '#C9DCE8', s: 1.45 }) + I.orang(212, 138, '#F4F1EA', { bawah: '#1D3F6E', s: 1.25 }) + I.orang(226, 122, '#F4F1EA', { bawah: '#1D3F6E', jilbab: '#F4F1EA', s: 1.25 }) + I.pohon(294, 30, 1.2) + I.pohon(296, 150, 1) + I.pohon(-18, 168, 0.95);
  tulis('ilustrasi/kirim.svg', svg([-40, -20, 320, 200, 84], s));
}
{ // masuk: papan data
  let s = alas(-20, -20, 240, 200) + I.kotak(0, 0, 0, 200, 160, 6, N) + I.atas(10, 10, 6.2, 180, 22, '#1D4C5B') + I.atas(16, 17, 6.3, 60, 8, '#EBBB62');
  [26, 44, 38, 62, 80].forEach((h, i) => { s += I.kotak(18 + i * 23, 44, 6, 15, 44, h, [B, B, B, B, K][i]); });
  s += I.kotak(140, 44, 6, 46, 44, 4, P) + I.silinder(163, 66, 10, 15, 8, ['#C9493F', '#8C2724']) + I.kotak(18, 102, 6, 106, 44, 4, P) + [110, 121, 132].map((y, i) => I.atas(26, y, 10.2, [88, 66, 76][i], 5, ['#3F8A66', '#C3CFCF', '#C3CFCF'][i])).join('') + I.kotak(140, 102, 6, 46, 44, 16, H);
  tulis('ilustrasi/masuk.svg', svg([-20, -20, 240, 200, 72], s));
}
{ // panduan: buku
  let s = alas(-20, -20, 200, 160) + I.kotak(10, 10, 0, 140, 100, 20, H) + I.kotak(14, 16, 3, 138, 96, 14, P) + I.kotak(10, 10, 20, 140, 100, 4, H) + I.kotak(22, 18, 24, 126, 88, 18, M) + I.kotak(20, 14, 42, 130, 92, 3, M) + I.kotak(30, 24, 45, 108, 74, 12, K) + I.atas(44, 38, 57.2, 80, 8, '#FFFFFF') + I.atas(44, 54, 57.2, 54, 6, '#F6E3B8') + I.kotak(166, 40, 0, 10, 90, 8, B) + I.kotak(166, 130, 0, 10, 10, 8, ['#F2DFB8', '#E3C88F', '#C9AB6C']);
  tulis('ilustrasi/panduan.svg', svg([-20, -20, 200, 160, 64], s));
}
{ // kosong: satu rumah di halaman sepi
  tulis('ilustrasi/kosong.svg', svg([-40, -30, 140, 130, 60], alas(-40, -30, 140, 130, ['#DCE7E1', '#B5C7C2', '#9DB2AE']) + I.atas(-20, 64, 0.2, 140, 46, '#EEF1EC') + I.siwalan(-20, 4, 0.9) + I.rumah(26, 6, { n: 0 }) + I.pohon(116, 110, 0.8)));
}
{ // tentang: taneyan dari dekat
  let s = alas(-100, -40, 260, 220, ['#C1D3C6', '#8FA8A4', '#76918F']) + I.atas(-40, 60, 0.2, 280, 104, '#EEF1EC') + [0, 1, 2, 3, 4, 5].map((k) => I.garis([-40 + k * 56, 60, 0.3], [-40 + k * 56, 164, 0.3], '#DDE3DC', 1)).join('') + [86, 112, 138].map((y) => I.garis([-40, y, 0.3], [240, y, 0.3], '#DDE3DC', 1)).join('');
  s += I.siwalan(-72, -14, 1.15) + [0, 1, 2].map((i) => I.rumah(i * 84 - 6, 2, { w: 64, d: 44, h: 32, nyala: 4, tinggi: 29, pintu: ['#1D6B4F', '#1F6FA8', '#8C2724'][i] })).join('') + I.langgar(-86, 88) + I.orang(40, 100, '#1D6B4F', { jilbab: '#E9DFCB', s: 1.5 }) + I.orang(62, 112, '#F4F1EA', { bawah: '#8C2724', s: 1.25 }) + I.orang(66, 92, '#F4F1EA', { bawah: '#8C2724', jilbab: '#F4F1EA', s: 1.25 }) + I.kotak(110, 104, 0, 30, 18, 11, ['#D9A75F', '#B9853F', '#9A6C30']) + I.kotak(116, 107, 11, 15, 10, 2, P) + I.orang(160, 112, '#B77E16', { peci: true, s: 1.5 }) + I.orang(182, 98, '#1F6FA8', { jilbab: '#C9DCE8', s: 1.5 }) + [0, 1].map((i) => I.rumah(62 + i * 84, 172, { w: 60, d: 36, h: 26, tinggi: 22, nyala: 2, atap: ['#8D5A35', '#6E4427', '#AC7850'], pintu: '#6E4427' })).join('') + I.pohon(-70, 190, 1.15) + I.pohon(246, 26, 1.1);
  tulis('ilustrasi/tentang.svg', svg([-100, -40, 260, 220, 66], s));
}
console.log('Aset dibuat di', A);

/* ---- daftar prompt dalam bentuk teks, sumbernya js/data/gambar.js ---- */
require('../js/data/gambar.js');
const G = globalThis.ASET;
tulis('prompt/PROMPT-GAMBAR.md', `# Prompt gambar Taneyan

Cara pakai: salin prompt, buat gambar dengan rasio yang tertulis, lalu simpan dengan nama berkas yang tertulis (akhiran .webp, .png, atau .jpg). Gambar otomatis menggantikan ilustrasi bawaan.

Versi dengan tombol salin: buka \`prompt-gambar.html\`.

${[...new Set(G.map((x) => x.grup))].map((g) => `## ${g}\n\n${G.filter((x) => x.grup === g).map((x) => `### ${x.judul}${x.prioritas === 1 ? ' (disarankan lebih dulu)' : ''}\n\n- Simpan sebagai: \`aset/gambar/${x.berkas}.png\`\n- Rasio ${x.rasio}, ukuran ${x.ukuran} piksel\n\n\`\`\`text\n${x.prompt}\n\`\`\``).join('\n\n')}`).join('\n\n')}`);
