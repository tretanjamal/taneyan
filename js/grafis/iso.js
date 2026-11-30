/* Pustaka gambar isometrik. Dipakai di peramban (ilustrasi beranda) dan di alat/buat-aset.js. */
(function (g) {
  'use strict';
  const C = Math.cos(Math.PI / 6);
  const P = (x, y, z) => [+((x - y) * C).toFixed(1), +((x + y) / 2 - (z || 0)).toFixed(1)];
  const poli = (titik, isi, tambah) => `<path d="M${titik.map((t) => P(...t).join(' ')).join('L')}z" fill="${isi}" stroke="${isi}" stroke-width=".6" stroke-linejoin="round" ${tambah || ''}/>`;
  const atas = (x, y, z, w, d, isi, t) => poli([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], isi, t);
  const depan = (x0, x1, y, z0, z1, isi, t) => poli([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], isi, t);
  const samping = (x, y0, y1, z0, z1, isi, t) => poli([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], isi, t);
  const kotak = (x, y, z, w, d, h, [a, b, c]) => atas(x, y, z + h, w, d, a) + depan(x, x + w, y + d, z, z + h, b) + samping(x + w, y, y + d, z, z + h, c);
  const garis = (a, b, warna, tebal, t) => { const p = P(...a), q = P(...b); return `<path d="M${p.join(' ')}L${q.join(' ')}" stroke="${warna}" stroke-width="${tebal || 2}" stroke-linecap="round" fill="none" ${t || ''}/>`; };
  const bulat = (x, y, z, r, isi) => { const p = P(x, y, z); return `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${isi}"/>`; };
  /* lingkaran rebah di bidang datar */
  const piring = (x, y, z, r, isi) => { const p = P(x, y, z); return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${(r * 1.22).toFixed(1)}" ry="${(r * 0.71).toFixed(1)}" fill="${isi}"/>`; };
  const silinder = (x, y, z, r, h, [a, b]) => { const p = P(x, y, z), rx = r * 1.22, ry = r * 0.71; return `<path d="M${p[0] - rx} ${p[1] - h}V${p[1]}a${rx} ${ry} 0 0 0 ${rx * 2} 0V${p[1] - h}z" fill="${b}"/><ellipse cx="${p[0]}" cy="${p[1] - h}" rx="${rx}" ry="${ry}" fill="${a}"/>`; };
  const bayang = (x, y, r) => piring(x, y, 0.2, r, 'rgba(8,32,40,.16)');

  const orang = (x, y, baju, opsi) => { const o = opsi || {}, s = o.s || 1, p = P(x, y, 0);
    return bayang(x, y, 4 * s) + `<g transform="translate(${p[0]} ${p[1]}) scale(${s})"><path d="M-5 0V-11Q-5-17 0-17T5-11V0Q0 2.500-5 0z" fill="${baju}"/>${o.bawah ? `<path d="M-5-6V0Q0 2.500 5 0V-6Q0-4-5-6z" fill="${o.bawah}"/>` : ''}<circle cy="-21" r="4.400" fill="#C98D63"/>${o.jilbab ? `<path d="M-5-20a5 5 0 0 1 10 0q1.500 6-1 7.500-4 2-8 0-2.500-1.500-1-7.500zM-3-20a3 3 0 0 0 6 0q0-2-3-2t-3 2z" fill="${o.jilbab}" fill-rule="evenodd"/>` : o.peci ? `<path d="M-4.200-22V-25.500Q0-27.500 4.200-25.500V-22Q0-20.500-4.200-22z" fill="#16262C"/>` : '<path d="M-4.400-20.500a4.400 4.400 0 0 1 8.800 0q-2-2.500-4.400-2.500t-4.400 2.500z" fill="#2A211C"/>'}</g>`; };
  const pohon = (x, y, s, w) => { s = s || 1; const p = P(x, y, 0), c = w || ['#3F8A66', '#2F7153', '#57A37D']; return bayang(x, y, 13 * s) + `<g transform="translate(${p[0]} ${p[1]}) scale(${s})"><path d="M-2.500 0L-1.500-18H1.500L2.500 0z" fill="#7B5B41"/><ellipse cy="-32" rx="17" ry="19" fill="${c[1]}"/><ellipse cx="-3" cy="-36" rx="13" ry="14" fill="${c[0]}"/><ellipse cx="-6" cy="-41" rx="6.500" ry="6" fill="${c[2]}"/></g>`; };
  const siwalan = (x, y, s) => { s = s || 1; const p = P(x, y, 0), t = 62;
    return bayang(x, y, 10 * s) + `<g transform="translate(${p[0]} ${p[1]}) scale(${s})"><path d="M-2.400 0Q-.6-${t / 2}-1.400-${t}H1.400Q1.600-${t / 2} 2.400 0z" fill="#6E5B48"/>${[-100, -68, -36, 0, 36, 68, 100].map((r, i) => `<path transform="translate(0 -${t}) rotate(${r})" d="M0 2Q-9-10-5-24L0-19 5-24Q9-10 0 2z" fill="${i % 2 ? '#3F8A66' : '#2F7153'}"/>`).join('')}</g>`; };

  /* rumah bangsal Madura. o: {w,d,h,nyala,n,warna:[depan,samping],atap:[terang,gelap,bubungan],pintu} */
  function rumah(x, y, o) {
    o = o || {}; const w = o.w || 54, d = o.d || 38, h = o.h || 28, [wd, ws] = o.warna || ['#F3EDE2', '#D3CCC0'], at = o.atap || ['#A9482F', '#843522', '#C8674B'], e = 6, zr = h + (o.tinggi || 25), m = y + d / 2, n = o.nyala || 0;
    const lampu = (i) => (i < n ? 'nyala' : 'padam');
    const J = (i, a, b) => depan(x + a, x + b, y + d, h * 0.42, h * 0.8, i < n ? '#F2B83F' : '#6C8790', `class="${lampu(i)}"`);
    const S = (i, a, b) => samping(x + w, y + a, y + b, h * 0.42, h * 0.8, i < n ? '#E5A62E' : '#58737C', `class="${lampu(i)}"`);
    return bayangRumah(x, y, w, d) +
      kotak(x - 2, y - 2, 0, w + 4, d + 4, 3, ['#C9C2B6', '#B4AD9F', '#9E978A']) +
      depan(x, x + w, y + d, 3, h, wd) + samping(x + w, y, y + d, 3, h, ws) +
      depan(x + w * 0.42, x + w * 0.58, y + d, 3, h * 0.78, o.pintu || '#1D6B4F') + depan(x + w * 0.495, x + w * 0.505, y + d, 3, h * 0.78, 'rgba(0,0,0,.28)') +
      J(0, w * 0.08, w * 0.19) + J(1, w * 0.23, w * 0.34) + J(2, w * 0.66, w * 0.77) + J(3, w * 0.81, w * 0.92) + S(4, d * 0.16, d * 0.4) + S(5, d * 0.6, d * 0.84) +
      `<g class="atap">${poli([[x - e, y + d + e, h - 2], [x + w + e, y + d + e, h - 2], [x + w - 11, m, zr], [x + 11, m, zr]], at[0])}${poli([[x + w + e, y - e, h - 2], [x + w + e, y + d + e, h - 2], [x + w - 11, m, zr]], at[1])}</g>` +
      [0.33, 0.66].map((t) => garis([x - e + (11 + e) * t, y + d + e - (d / 2 + e) * t, h - 2 + (zr - h + 2) * t], [x + w + e - (11 + e) * t, y + d + e - (d / 2 + e) * t, h - 2 + (zr - h + 2) * t], 'rgba(255,255,255,.17)', 1)).join('') +
      (() => { const a = P(x + 5, m, zr + 6), b = P(x + 13, m, zr + 0.5), c = P(x + w - 13, m, zr + 0.5), f = P(x + w - 5, m, zr + 6); return `<path d="M${a.join(' ')}Q${b.join(' ')} ${P(x + 18, m, zr + 1).join(' ')}L${P(x + w - 18, m, zr + 1).join(' ')}Q${c.join(' ')} ${f.join(' ')}" fill="none" stroke="${at[2]}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`; })();
  }
  const bayangRumah = (x, y, w, d) => poli([[x + 4, y + d + 2, 0.2], [x + w + 4, y + d + 2, 0.2], [x + w + 4, y + 4, 0.2], [x + w + 20, y + 14, 0.2], [x + w + 18, y + d + 14, 0.2], [x + 14, y + d + 14, 0.2]], 'rgba(8,32,40,.13)').replace(/stroke="[^"]*" stroke-width=".6"/, '');
  /* langgar (kobhung) di ujung barat taneyan */
  const langgar = (x, y) => kotak(x - 3, y - 3, 0, 46, 46, 9, ['#C9C2B6', '#AFA798', '#989082']) + kotak(x, y, 9, 40, 40, 24, ['#EFE9DD', '#F3EDE2', '#D3CCC0']) + depan(x + 14, x + 26, y + 40, 9, 27, '#1D6B4F') + samping(x + 40, y + 8, y + 16, 17, 28, '#58737C') + samping(x + 40, y + 24, y + 32, 17, 28, '#58737C') +
    poli([[x - 6, y + 46, 31], [x + 46, y + 46, 31], [x + 20, y + 20, 58]], '#2C7658') + poli([[x + 46, y - 6, 31], [x + 46, y + 46, 31], [x + 20, y + 20, 58]], '#1F5B43') + bulat(x + 20, y + 20, 60, 3, '#E0A93F');

  g.Iso = { P, poli, atas, depan, samping, kotak, garis, bulat, piring, silinder, bayang, orang, pohon, siwalan, rumah, langgar };
})(typeof window !== 'undefined' ? window : globalThis);
