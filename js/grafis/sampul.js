/* Taneyan, https://taneyan.com. Dibuat oleh Jamaluddin (https://yukmain.id/cv/), 2026. */
/* Sampul karya. Urutan: gambar unggahan guru, gambar di aset/gambar/sampul, lalu sampul otomatis ini. */
(function () {
  'use strict';
  /* [dasar, dasar lebih gelap] tiap mata pelajaran */
  const W = { 'Matematika': ['#1E4D73', '#173C5B'], 'Bahasa Indonesia': ['#86392C', '#6B2C21'], 'IPAS': ['#2A6A4B', '#20533A'], 'IPA': ['#1F646A', '#174E53'], 'IPS': ['#7B5A1B', '#614614'],
    'Pendidikan Pancasila': ['#8A2E38', '#6D232C'], 'Pendidikan Agama': ['#285C4B', '#1E483A'], 'Bahasa Inggris': ['#3A4C8A', '#2D3C6F'], 'Bahasa Madura': ['#74375A', '#5B2A46'], 'Seni Budaya': ['#94451F', '#773617'],
    'PJOK': ['#28669A', '#1E517C'], 'Informatika': ['#38406A', '#2B3253'], 'Koding dan KA': ['#4A3D78', '#3A2F60'], 'Bimbingan dan Konseling': ['#5A6628', '#464F1E'], 'Pemberdayaan dan Keterampilan': ['#8A4B2A', '#6E3A1F'], 'Pengembangan PAUD': ['#A7641F', '#875018'] };
  const a = '#F5EBD6', b = '#E6B04A', c = 'rgba(255,255,255,.26)';
  /* motif tanpa garis tepi, berpusat di (0,0), kira-kira 150 satuan */
  const M = {
    'Matematika': `<circle r="70" fill="${c}"/><path d="M0 0V-70A70 70 0 0 1 60.600 35z" fill="${b}"/><path d="M0 0L60.600 35A70 70 0 0 1-60.600 35z" fill="${a}"/>`,
    'Bahasa Indonesia': `<path d="M-4-52Q-40-72-82-56V44Q-40 30-4 52z" fill="${a}"/><path d="M4-52Q40-72 82-56V44Q40 30 4 52z" fill="${b}"/><path d="M-66-30Q-40-38-18-28M-66-6Q-40-14-18-4M-66 18Q-40 10-18 20" stroke="rgba(0,0,0,.2)" stroke-width="7" stroke-linecap="round" fill="none"/>`,
    'IPAS': `<path d="M-5 76V-10H5V76z" fill="${a}"/><path d="M0 30Q-78 26-80-48-8-44 0 30z" fill="${a}"/><path d="M0-4Q72-12 68-82 0-72 0-4z" fill="${b}"/>`,
    'IPA': `<path d="M-20-76h40v12h-6v36L62 48q8 24-16 24h-92q-24 0-16-24l48-76v-36h-6z" fill="${c}"/><path d="M-37 8h74l25 40q8 24-16 24h-92q-24 0-16-24z" fill="${b}"/><circle cx="-12" cy="42" r="10" fill="${a}"/><circle cx="22" cy="52" r="6" fill="${a}"/><circle cx="8" cy="24" r="5" fill="${a}"/>`,
    'IPS': `<circle r="70" fill="${c}"/><path d="M-70 0A70 70 0 0 1-18-67Q14-44-8-18T-20 34-46 53A70 70 0 0 1-70 0z" fill="${a}"/><path d="M22-12Q52-34 69-12A70 70 0 0 1 40 57Q16 46 24 22T22-12z" fill="${b}"/>`,
    'Pendidikan Pancasila': `<path d="M0-78L64-56V2Q60 56 0 80-60 56-64 2V-56z" fill="${a}"/><path d="M0-42l12 26 28 3-21 19 6 28L0 20l-25 14 6-28-21-19 28-3z" fill="${b}"/>`,
    'Pendidikan Agama': `<path d="M-58 74V4Q-58-36 0-76 58-36 58 4V74z" fill="${a}"/><path d="M-26 74V30Q-26 4 0-12 26 4 26 30V74z" fill="${b}"/><circle cy="-34" r="8" fill="${b}"/>`,
    'Bahasa Inggris': `<path d="M-80-60H40V26H-24L-52 52V26H-80z" fill="${a}"/><path d="M52-24H82V64H66V84L42 64H4V38H52z" fill="${b}"/><path d="M-56-32H16M-56-6H-8" stroke="rgba(0,0,0,.18)" stroke-width="9" stroke-linecap="round"/>`,
    'Bahasa Madura': `<g transform="rotate(-7)"><path d="M-86-50H86V-22H-86z" fill="${a}"/><path d="M-86-14H86V14H-86z" fill="${b}"/><path d="M-86 22H86V50H-86z" fill="${a}"/><path d="M-60-36H10M-60 0H36M-60 36H20" stroke="rgba(0,0,0,.2)" stroke-width="5" stroke-linecap="round" stroke-dasharray="14 9"/></g>`,
    'Seni Budaya': [0, 45, 90, 135, 180, 225, 270, 315].map((r, i) => `<path transform="rotate(${r})" d="M0-18Q24-44 0-82-24-44 0-18z" fill="${i % 2 ? b : a}"/>`).join('') + `<circle r="14" fill="${a}"/>`,
    'PJOK': `<circle r="72" fill="${a}"/><path d="M0-28L27-9 17 23H-17L-27-9z" fill="${b}"/><path d="M0-72A72 72 0 0 1 40-60L0-38-40-60A72 72 0 0 1 0-72zM68-24A72 72 0 0 1 66 30L42 6 46-18zM-68-24L-46-18-42 6-66 30A72 72 0 0 1-68-24zM-40 60L-24 34-4 36-6 72A72 72 0 0 1-40 60zM40 60A72 72 0 0 1 6 72L4 36 24 34z" fill="${b}"/>`,
    'Informatika': `<path d="M-80-62H80V36H-80z" fill="${a}"/><path d="M-18 36H18L24 60H50V70H-50V60H-24z" fill="${c}"/><path d="M-26-36L-50-13-26 10M26-36L50-13 26 10" fill="none" stroke="${b}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`,
    'Koding dan KA': `<rect x="-82" y="-64" width="112" height="36" rx="6" fill="${a}"/><rect x="-52" y="-18" width="134" height="36" rx="6" fill="${b}"/><rect x="-82" y="28" width="112" height="36" rx="6" fill="${a}"/>`,
    'Bimbingan dan Konseling': `<circle cx="-46" cy="-6" r="22" fill="${a}"/><path d="M-86 72V58A40 36 0 0 1-6 58V72z" fill="${a}"/><circle cx="46" cy="-6" r="22" fill="${b}"/><path d="M6 72V58A40 36 0 0 1 86 58V72z" fill="${b}"/><path d="M-34-88H34V-46H10L0-32-10-46H-34z" fill="${c}"/><circle cx="-15" cy="-67" r="4.5" fill="${a}"/><circle cy="-67" r="4.5" fill="${a}"/><circle cx="15" cy="-67" r="4.5" fill="${a}"/>`,
    'Pemberdayaan dan Keterampilan': `<path d="M-82-18H82V66H-82z" fill="${a}"/><path d="M-34-18V-46H34V-18H20V-32H-20V-18z" fill="${c}"/><path d="M-82-18H82V20H-82z" fill="${b}"/><path d="M-13 8H13V34H-13z" fill="${a}"/>`,
    'Pengembangan PAUD': `<rect x="-74" y="4" width="66" height="66" rx="4" fill="${a}"/><rect x="4" y="4" width="66" height="66" rx="33" fill="${b}"/><path d="M-2-78L38-6H-42z" fill="${c}"/>`
  };
  const K = [
    [/pecahan/i, M.Matematika],
    [/garam/i, `<path d="M-84 60L-26-56 32 60z" fill="${a}"/><path d="M-26-56L32 60H-6z" fill="rgba(0,0,0,.1)"/><path d="M4 60L44-16 84 60z" fill="${b}"/><circle cx="52" cy="-56" r="22" fill="${c}"/>`],
    [/siklus air|air bersih|wudu/i, `<path d="M0-82Q58-12 58 24A58 56 0 0 1-58 24Q-58-12 0-82z" fill="${a}"/><path d="M0-82Q58-12 58 24A58 56 0 0 1 0 80z" fill="${b}"/>`],
    [/planet|tata surya/i, `<ellipse rx="92" ry="24" transform="rotate(-18)" fill="none" stroke="${c}" stroke-width="12"/><circle r="50" fill="${a}"/><path d="M-50 0A50 50 0 0 0 50 0Q0 22-50 0z" fill="${b}"/><circle cx="66" cy="-62" r="11" fill="${b}"/>`],
    [/rantai makanan|ekosistem|bakau/i, `<path d="M-84 0Q-34-58 30-10L80-44V44L30 10Q-34 58-84 0z" fill="${a}"/><path d="M-14-30Q12 0-14 30-44 30-60 0-44-30-14-30z" fill="${b}"/><circle cx="-52" cy="-8" r="7" fill="rgba(0,0,0,.45)"/>`],
    [/magnet/i, `<path d="M-66-72V4A66 66 0 0 0 66 4V-72H24V4A24 24 0 0 1-24 4V-72z" fill="${b}"/><path d="M-66-72h42v30h-42zM24-72h42v30H24z" fill="${a}"/>`],
    [/perahu|jumlah 1/i, `<path d="M-86 24H86L64 66H-64z" fill="${b}"/><path d="M-6-82V14H-72z" fill="${a}"/><path d="M8-60V14H62z" fill="${c}"/>`],
    [/bilangan bulat/i, `<path d="M-90 24H90V34H-90z" fill="${a}"/>${[-70, -35, 0, 35, 70].map((x) => `<path d="M${x - 4} 12h8v34h-8z" fill="${a}"/>`).join('')}<path d="M-35 4Q0-92 70 0" fill="none" stroke="${b}" stroke-width="13" stroke-linecap="round"/><circle cx="-35" cy="29" r="16" fill="${b}"/>`],
    [/pythagoras/i, `<path d="M-30 30V-50L64 30z" fill="${a}"/><path d="M-30 34H64V84H-30z" fill="${c}"/><path d="M-34 30H-84V-50H-34z" fill="${b}"/>`],
    [/statistik|data$/i, `<path d="M-74 0h40v68h-40z" fill="${a}"/><path d="M-20-66h40V68h-40z" fill="${b}"/><path d="M34-30h40V68H34z" fill="${c}"/>`],
    [/pencernaan/i, `<path d="M-18-80V-24Q-74-20-70 32-64 80 4 64 76 44 60-16 50-50 18-36V-80z" fill="${a}"/><path d="M-44 28Q-8 6 42 18" fill="none" stroke="${b}" stroke-width="15" stroke-linecap="round"/>`],
    [/proklamasi/i, `<path d="M-70-82H-60V84H-70z" fill="${a}"/><path d="M-60-74Q-8-96 24-74T84-74V-30Q54-12 24-32T-60-30z" fill="${b}"/><path d="M-60-30Q-8-52 24-30T84-30V14Q54 32 24 12T-60 14z" fill="${a}"/>`],
    [/cuci tangan/i, `<circle cx="-24" cy="14" r="56" fill="${a}"/><circle cx="46" cy="-36" r="34" fill="${b}"/><circle cx="58" cy="50" r="20" fill="${c}"/>`],
    [/tetangga|pasar/i, `<path d="M-88 4Q-40-14-26-62L-40-82Q0-58 40-82L26-62Q40-14 88 4z" fill="${b}"/><path d="M-66 8H66V72H-66z" fill="${a}"/><path d="M-16 72V28H16V72z" fill="rgba(0,0,0,.28)"/>`],
    [/musyawarah/i, M['Bahasa Inggris']],
    [/kampungku|narasi/i, M['Bahasa Indonesia']],
    [/pesan|informasi|keamanan|literasi digital/i, `<path d="M0-82L66-58V2Q62 56 0 82-62 56-66 2V-58z" fill="${a}"/><circle cy="-12" r="19" fill="${b}"/><path d="M-9-6H9L14 40H-14z" fill="${b}"/>`]
  ];
  const motif = (k) => { const t = (k.judul || '') + ' ' + (k.topik || ''), x = K.find(([r]) => r.test(t)); return x ? x[1] : M[k.mapel] || M['Pengembangan PAUD']; };
  const slug = (t) => String(t).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  function otomatis(k) {
    const [d, g] = W[k.mapel] || ['#155065', '#0F3F50'], n = String(k.id || 'a').split('').reduce((s, x) => s + x.charCodeAt(0), 0), v = n % 3;
    let titik = '';
    for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) titik += `<circle cx="${22 + x * 22 + (y % 2) * 11}" cy="${28 + y * 22}" r="${1.6 + ((x * 2 + y + n) % 3) * 0.9}"/>`;
    const latar = [`<circle cx="290" cy="130" r="150" fill="${g}"/>`, `<path d="M170 0H400V250H110z" fill="${g}"/>`, `<path d="M150 250Q150 60 400 30V250z" fill="${g}"/>`][v];
    return `<svg viewBox="0 0 400 250" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><rect width="400" height="250" fill="${d}"/>${latar}<g fill="#fff" opacity=".2">${titik}</g><g transform="translate(268 126) scale(1.12)">${motif(k)}</g></svg>`;
  }
  const gambarAset = (nama) => { const akar = document.body.dataset.akar || ''; const srcset = ['beranda/ajakan-kirim', 'halaman/tentang'].includes(nama) ? ` srcset="${akar}aset/gambar/${nama}-800.webp 800w, ${akar}aset/gambar/${nama}.webp 1280w" sizes="(max-width: 1060px) 100vw, 760px"` : ''; return `<img src="${akar}aset/gambar/${nama}.webp"${srcset} alt="" data-aset="${akar}aset/gambar/${nama}" data-ke="0" hidden>`; };

  /* bila berkas belum ada, coba format lain lalu hapus diam-diam */
  addEventListener('error', (e) => { const i = e.target; if (!i || i.tagName !== 'IMG' || !i.dataset.aset) return; const f = ['webp', 'png', 'jpg'], n = +i.dataset.ke + 1; i.dataset.ke = n; i.removeAttribute('srcset'); if (n < f.length) i.src = i.dataset.aset + '.' + f[n]; else i.remove(); }, true);
  /* di document, karena peristiwa load pada gambar tidak sampai ke window */
  document.addEventListener('load', (e) => { const i = e.target; if (i && i.tagName === 'IMG' && i.dataset.aset) i.hidden = false; }, true);

  function sampul(k) {
    const versi = typeof k.sampul === 'string' && /^s\d+$/.test(k.sampul) ? k.sampul : '', aman = typeof k.sampul === 'string' && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(k.sampul);
    const nama = k.judul && k.contoh && window.ASET && ASET.some((x) => x.berkas === 'sampul/' + slug(k.judul)) ? 'sampul/' + slug(k.judul) : '';
    return `<span class="sampul">${aman ? `<img src="${k.sampul}" alt="">` : otomatis(k) + (versi ? `<img data-sampul="${k.id}" data-versi="${versi}" alt="" hidden>` : nama ? gambarAset(nama) : '')}</span>`;
  }
  /* kartu mata pelajaran di beranda */
  const warnaMapel = (m) => { const [d, g] = W[m] || ['#155065', '#0F3F50']; return `--a:${d};--b:${g}`; };
  const motifMapel = (m) => `<svg viewBox="-95 -95 190 190" aria-hidden="true">${M[m] || M['Pengembangan PAUD']}</svg>`;
  window.Grafis = { warnaMapel, motifMapel, sampul, gambarAset, slug, otomatis };
})();
