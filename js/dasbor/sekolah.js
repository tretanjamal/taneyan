/* Sebaran sekolah: sekolah resmi di Kabupaten Sampang yang sudah dan belum punya guru berkontribusi. */
Kerangka.dasbor(async function () {
  'use strict';
  const { $, esc, angka, opsi, param, alamat, tgl } = U, { kepala, tabel, legenda, idGuru, main } = Dsb;
  const W_SUDAH = '#1D6B4F', W_BELUM = '#A9C9BC', BATAS = 300;
  main.innerHTML = kepala('Sebaran sekolah', 'Sekolah di Kabupaten Sampang yang gurunya sudah dan belum mengirim karya.') + '<p class="bantu">Memuat daftar sekolah resmi…</p>';
  try { await Sekolah.muat(); } catch (e) { main.innerHTML = kepala('Sebaran sekolah') + '<section class="panel"><p class="galat">Daftar sekolah belum bisa dimuat. Periksa sambungan internet, lalu muat ulang halaman.</p></section>'; return; }

  /* Satu guru dihitung di satu sekolah, yaitu sekolah pada karya terakhirnya. */
  const guru = new Map();
  S.semua().filter((k) => !k.contoh).forEach((k) => { const i = idGuru(k), a = guru.get(i); if (!a || k.tgl > a.tgl) guru.set(i, k); });
  const karyaGuru = new Map();
  S.semua().filter((k) => !k.contoh).forEach((k) => { const i = idGuru(k); karyaGuru.set(i, (karyaGuru.get(i) || []).concat(k)); });
  const ikut = new Map(), asing = new Map();
  guru.forEach((k, i) => {
    const s = Sekolah.cari(k.guru.sekolah, k.guru.kecamatan), l = karyaGuru.get(i) || [];
    if (s) { const a = ikut.get(s) || { guru: 0, karya: 0, terbit: 0 }; a.guru++; a.karya += l.length; a.terbit += l.filter((x) => x.status === 'terbit').length; ikut.set(s, a); return; }
    const kn = Sekolah.kunci(k.guru.sekolah) + '|' + k.guru.kecamatan, a = asing.get(kn) || { nama: k.guru.sekolah, kec: k.guru.kecamatan, guru: [] };
    a.guru.push(k.guru.nama); asing.set(kn, a);
  });
  const semua = Sekolah.semua(), ada = (s) => ikut.has(s), persen = (a, b) => !b ? 0 : a && a / b < 0.005 ? '<1' : Math.round(a / b * 100);

  const STATUS = [['negeri', 'Negeri'], ['swasta', 'Swasta']], KEADAAN = [['belum', 'Belum berkontribusi'], ['sudah', 'Sudah berkontribusi']];
  const f = { jenjang: param.get('jenjang') in D.JENJANG ? param.get('jenjang') : '', status: ['negeri', 'swasta'].includes(param.get('status')) ? param.get('status') : '', kec: D.KECAMATAN.includes(param.get('kec')) ? param.get('kec') : '', keadaan: param.get('keadaan') === 'sudah' ? 'sudah' : param.get('keadaan') === 'semua' ? '' : 'belum', cari: param.get('cari') || '' };
  const cocok = (s, abaikanKeadaan) => (!f.jenjang || s.jenjang === f.jenjang) && (!f.status || (f.status === 'negeri') === s.negeri) && (!f.kec || s.kecamatan === f.kec)
    && (abaikanKeadaan || !f.keadaan || (f.keadaan === 'sudah') === ada(s)) && (abaikanKeadaan || !f.cari || s.nama.toLowerCase().includes(f.cari.toLowerCase()) || s.npsn.includes(f.cari));

  const ubin = (judul, l) => { const n = l.filter(ada).length; return `<div><dt>${judul}</dt><dd>${angka(n)} <small>dari ${angka(l.length)}</small></dd><dd class="kpi-ket">${persen(n, l.length)}% sudah berkontribusi</dd></div>`; };
  const kpi = `<dl class="kpi kpi-sekolah">${ubin('Semua sekolah', semua)}${Object.keys(D.JENJANG).map((j) => ubin(D.JENJANG[j].nama, semua.filter((s) => s.jenjang === j))).join('')}${ubin('Sekolah negeri', semua.filter((s) => s.negeri))}${ubin('Sekolah swasta', semua.filter((s) => !s.negeri))}</dl>`;
  const sumber = `<p class="sumber-data">Sumber daftar sekolah: Data Referensi Kemendikdasmen (referensi.data.kemendikdasmen.go.id), diambil ${tgl(Sekolah.diambil())}. ${angka(semua.length)} satuan pendidikan PAUD, SD, dan SMP sederajat, negeri dan swasta.</p>`;

  main.innerHTML = kepala('Sebaran sekolah', `${angka(ikut.size)} dari ${angka(semua.length)} sekolah resmi sudah punya guru yang mengirim karya.`, `<button class="tbl" type="button" id="unduh">${ikon('unduh')}Unduh CSV</button>`) + kpi
    + `<form class="saring-dasbor" id="saring"><label>Jenjang<select name="jenjang">${opsi(Object.entries(D.JENJANG).map(([i, j]) => [i, j.nama]), f.jenjang, 'Semua jenjang')}</select></label>
      <label>Status<select name="status">${opsi(STATUS, f.status, 'Negeri dan swasta')}</select></label>
      <label>Kecamatan<select name="kec">${opsi(D.KECAMATAN.map((k) => [k, k]), f.kec, 'Semua kecamatan')}</select></label>
      <label>Keadaan<select name="keadaan">${opsi(KEADAAN, f.keadaan, 'Semua sekolah')}</select></label>
      <label>Cari<input type="search" name="cari" value="${esc(f.cari)}" placeholder="Nama sekolah atau NPSN" autocomplete="off"></label></form>
    <div id="isi"></div>${sumber}`;

  function gambar() {
    const dasar = semua.filter((s) => cocok(s, true)), l = semua.filter((s) => cocok(s)).sort((a, b) => a.kecamatan.localeCompare(b.kecamatan) || a.nama.localeCompare(b.nama, 'id', { numeric: true }));
    const r = D.KECAMATAN.filter((k) => !f.kec || k === f.kec).map((k) => { const x = dasar.filter((s) => s.kecamatan === k), n = x.filter(ada).length; return { k, n, t: x.length, p: persen(n, x.length) }; }).sort((a, b) => (b.t ? b.n / b.t : 0) - (a.t ? a.n / a.t : 0) || a.k.localeCompare(b.k));
    const m = Math.max(1, ...r.map((x) => x.t));
    const baris = l.slice(0, BATAS).map((s) => { const a = ikut.get(s); return `<tr><th scope="row">${esc(s.nama)}<small>${s.bentuk} ${s.negeri ? 'negeri' : 'swasta'}, NPSN ${esc(s.npsn)}</small></th><td>${esc(s.kecamatan)}</td><td>${a ? `<span class="tanda-sekolah sudah">${ikon('cek')}Sudah</span>` : '<span class="tanda-sekolah">Belum</span>'}</td><td class="ang">${a ? a.guru : ''}</td><td class="ang">${a ? a.terbit : ''}</td></tr>`; }).join('');
    const sa = [...asing.values()].filter((a) => !f.kec || a.kec === f.kec).sort((a, b) => a.kec.localeCompare(b.kec) || a.nama.localeCompare(b.nama));
    $('#isi').innerHTML = `<section class="panel"><h2>Sekolah berkontribusi per kecamatan</h2><p class="bantu">${f.jenjang || f.status ? `Hanya ${[f.jenjang && D.JENJANG[f.jenjang].nama, f.status && 'sekolah ' + f.status].filter(Boolean).join(', ')}. ` : ''}Panjang batang menunjukkan jumlah sekolah, angka di kanan menunjukkan persentase yang sudah berkontribusi.</p>
        ${legenda([[W_SUDAH, 'Sudah berkontribusi'], [W_BELUM, 'Belum berkontribusi']])}<ul class="batang-kec" aria-label="Sekolah berkontribusi per kecamatan">${r.map((x) => `<li tabindex="0" data-tip="${x.k}|${x.n} dari ${x.t} sekolah sudah berkontribusi|${x.t - x.n} sekolah belum"><span class="bk-nama">${x.k}</span><span class="bk-rel">${x.n ? `<i style="width:${x.n / m * 100}%;background:${W_SUDAH}"></i>` : ''}${x.t - x.n ? `<i style="width:${(x.t - x.n) / m * 100}%;background:${W_BELUM}"></i>` : ''}</span><b>${x.p}%</b></li>`).join('')}</ul>
        <details class="lihat-tabel"><summary>Lihat sebagai tabel</summary>${tabel(['Kecamatan', ['Sekolah', 'ang'], ['Sudah', 'ang'], ['Belum', 'ang'], ['Persen', 'ang']], r.map((x) => `<tr><th scope="row">${x.k}</th><td class="ang">${x.t}</td><td class="ang">${x.n}</td><td class="ang">${x.t - x.n}</td><td class="ang">${x.p}%</td></tr>`).join(''))}</details></section>
      <section class="panel"><div class="kepala-panel"><h2>${f.keadaan === 'belum' ? 'Sekolah yang belum berkontribusi' : f.keadaan === 'sudah' ? 'Sekolah yang sudah berkontribusi' : 'Daftar sekolah'} (${angka(l.length)})</h2></div>
        ${l.length ? tabel(['Sekolah', 'Kecamatan', 'Keadaan', ['Guru', 'ang'], ['Karya terbit', 'ang']], baris, 'tabel-sekolah') : '<p class="bantu">Tidak ada sekolah yang cocok dengan saringan ini.</p>'}
        ${l.length > BATAS ? `<p class="bantu">Menampilkan ${BATAS} dari ${angka(l.length)} sekolah. Persempit dengan saringan, atau unduh CSV untuk daftar lengkap.</p>` : ''}</section>
      ${sa.length ? `<section class="panel"><h2>Nama sekolah yang belum cocok dengan daftar resmi (${sa.length})</h2><p class="bantu">Ejaan nama sekolah di akun guru ini berbeda dari daftar resmi, sehingga belum dihitung di atas. Minta guru memilih nama sekolah dari daftar saat mengubah data diri.</p>
        ${tabel(['Nama sekolah tertulis', 'Kecamatan', 'Guru'], sa.map((a) => `<tr><th scope="row">${esc(a.nama)}</th><td>${esc(a.kec)}</td><td>${esc(a.guru.join(', '))}</td></tr>`).join(''))}</section>` : ''}`;
    return l;
  }

  let l = gambar(), jeda = 0;
  const saring = $('#saring');
  const ubah = (e) => { f[e.target.name] = e.target.value; alamat(Object.assign({}, f, { keadaan: f.keadaan || 'semua' })); l = gambar(); };
  saring.onchange = ubah;
  saring.oninput = (e) => { if (e.target.name !== 'cari') return; clearTimeout(jeda); jeda = setTimeout(() => ubah(e), 250); };
  saring.onsubmit = (e) => e.preventDefault();
  $('#unduh').onclick = () => {
    const s = (v) => { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    const brs = l.map((x) => { const a = ikut.get(x); return [x.npsn, x.nama, x.bentuk, x.negeri ? 'Negeri' : 'Swasta', x.kecamatan, a ? 'Sudah' : 'Belum', a ? a.guru : 0, a ? a.terbit : 0]; });
    U.unduh(`sebaran-sekolah-${new Date().toLocaleDateString('sv')}.csv`, new Blob([String.fromCharCode(0xfeff) + [['NPSN', 'Nama sekolah', 'Bentuk', 'Status', 'Kecamatan', 'Keadaan', 'Guru', 'Karya terbit'], ...brs].map((r) => r.map(s).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    U.pesan(`Daftar ${angka(l.length)} sekolah diunduh`);
  };
});
