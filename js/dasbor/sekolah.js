/* Sebaran sekolah: sekolah resmi di Kabupaten Sampang yang sudah dan belum punya guru berkontribusi. */
Kerangka.dasbor(async function (akun) {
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
  /* Rapikan nama sekolah: semua karya (bukan hanya yang terakhir) dikelompokkan per tulisan dan kecamatan.
     Yang tidak ada di daftar resmi diberi saran; yang ada tetapi tulisannya beda bisa disamakan. */
  const admin = akun.peran === 'admin', rapikan = new Map();
  S.semua().filter((k) => !k.contoh).forEach((k) => {
    const kn = Sekolah.kunci(k.guru.sekolah) + '|' + k.guru.kecamatan, s = Sekolah.cari(k.guru.sekolah, k.guru.kecamatan);
    if (s && s.nama === k.guru.sekolah && s.kecamatan === k.guru.kecamatan) return;
    const r = rapikan.get(kn) || { id: 'r' + rapikan.size, nama: k.guru.sekolah, kec: k.guru.kecamatan, resmi: s, guru: new Set(), karya: 0 };
    r.guru.add(k.guru.nama); r.karya++; rapikan.set(kn, r);
  });
  const kata = (t) => String(t).toLowerCase().replace(/\b(tk|sd|smp|mi|mts|sma|smk|ma|slb)\s*\.?\s*negeri\b/g, '$1n').replace(/\./g, ' ').split(/[^a-z0-9]+/).filter((x) => x && x !== 'uptd');
  /* saran memakai kata khas (nama desa atau yayasan); kata umum seperti SDN atau angka hanya penentu urutan */
  const UMUM = new Set(['tk', 'tkn', 'kb', 'ra', 'paud', 'sps', 'tpa', 'sd', 'sdn', 'mi', 'mis', 'min', 'smp', 'smpn', 'mts', 'mtsn', 'sma', 'sman', 'smas', 'smk', 'smkn', 'smks', 'ma', 'man', 'mas', 'slb', 'slbn', 'negeri', 'swasta', 'satu', 'atap']);
  const saran = (r) => {
    const a = kata(r.nama), khas = a.filter((x) => !UMUM.has(x) && !/^\d+$/.test(x));
    const nilai = (s) => { const b = kata(s.nama), k = khas.filter((x) => b.includes(x)).length; return k ? k * 10 + a.filter((x) => b.includes(x)).length - Math.abs(a.length - b.length) / 10 : 0; };
    const lain = Sekolah.semua().filter((s) => s.kunci === Sekolah.kunci(r.nama) && s.kecamatan !== r.kec);
    const atas = lain.concat(Sekolah.diKecamatan(r.kec).map((s) => [nilai(s), s]).filter(([n]) => n > 0).sort((x, y) => y[0] - x[0]).slice(0, 6).map(([, s]) => s));
    return { atas, semua: atas.concat(Sekolah.diKecamatan(r.kec).filter((s) => !atas.includes(s)).sort((x, y) => x.nama.localeCompare(y.nama, 'id', { numeric: true }))) };
  };
  rapikan.forEach((r) => { if (!r.resmi) Object.assign(r, { saran: saran(r) }); });
  const semua = Sekolah.semua(), ada = (s) => ikut.has(s), persen = (a, b) => !b ? 0 : a && a / b < 0.005 ? '<1' : Math.round(a / b * 100);

  const STATUS = [['negeri', 'Negeri'], ['swasta', 'Swasta']], KEADAAN = [['belum', 'Belum berkontribusi'], ['sudah', 'Sudah berkontribusi']];
  const f = { jenjang: param.get('jenjang') in D.JENJANG ? param.get('jenjang') : '', status: ['negeri', 'swasta'].includes(param.get('status')) ? param.get('status') : '', kec: D.KECAMATAN.includes(param.get('kec')) ? param.get('kec') : '', keadaan: param.get('keadaan') === 'sudah' ? 'sudah' : param.get('keadaan') === 'semua' ? '' : 'belum', cari: param.get('cari') || '' };
  const cocok = (s, abaikanKeadaan) => (!f.jenjang || s.jenjang === f.jenjang) && (!f.status || (f.status === 'negeri') === s.negeri) && (!f.kec || s.kecamatan === f.kec)
    && (abaikanKeadaan || !f.keadaan || (f.keadaan === 'sudah') === ada(s)) && (abaikanKeadaan || !f.cari || s.nama.toLowerCase().includes(f.cari.toLowerCase()) || s.npsn.includes(f.cari));

  const ubin = (judul, l) => { const n = l.filter(ada).length; return `<div><dt>${judul}</dt><dd>${angka(n)} <small>dari ${angka(l.length)}</small></dd><dd class="kpi-ket">${persen(n, l.length)}% sudah berkontribusi</dd></div>`; };
  const kpi = `<dl class="kpi kpi-sekolah">${ubin('Semua sekolah', semua)}${Object.keys(D.JENJANG).map((j) => ubin(D.JENJANG[j].nama, semua.filter((s) => s.jenjang === j))).join('')}${ubin('Sekolah negeri', semua.filter((s) => s.negeri))}${ubin('Sekolah swasta', semua.filter((s) => !s.negeri))}</dl>`;
  const sumber = `<p class="sumber-data">Sumber daftar sekolah: Data Referensi Kemendikdasmen (referensi.data.kemendikdasmen.go.id), diambil ${tgl(Sekolah.diambil())}. ${angka(semua.length)} satuan pendidikan PAUD, SD, SMP, dan SMA sederajat, negeri dan swasta.</p>`;

  main.innerHTML = kepala('Sebaran sekolah', `${angka(ikut.size)} dari ${angka(semua.length)} sekolah resmi sudah punya guru yang mengirim karya.`, `<button class="tbl" type="button" id="sasaran">${ikon('cetak')}Cetak daftar sasaran</button><button class="tbl" type="button" id="unduh">${ikon('unduh')}Unduh CSV</button>`) + kpi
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
    const baris = l.slice(0, BATAS).map((s) => { const a = ikut.get(s); return `<tr><th scope="row">${a ? `<a href="../halaman/sekolah.html?npsn=${esc(s.npsn)}" target="_blank" rel="noopener">${esc(s.nama)}</a>` : esc(s.nama)}<small>${s.bentuk} ${s.negeri ? 'negeri' : 'swasta'}, NPSN ${esc(s.npsn)}</small></th><td>${esc(s.kecamatan)}</td><td>${a ? `<span class="tanda-sekolah sudah">${ikon('cek')}Sudah</span>` : '<span class="tanda-sekolah">Belum</span>'}</td><td class="ang">${a ? a.guru : ''}</td><td class="ang">${a ? a.terbit : ''}</td></tr>`; }).join('');
    const rp = [...rapikan.values()].filter((r) => !f.kec || r.kec === f.kec).sort((a, b) => a.kec.localeCompare(b.kec) || a.nama.localeCompare(b.nama));
    const ejaan = rp.filter((r) => r.resmi), belum = rp.filter((r) => !r.resmi);
    const nm = (r, s, i) => `<option value="${i}">${esc(s.nama)}${s.kecamatan !== r.kec ? ' (Kec. ' + esc(s.kecamatan) + ')' : ''}</option>`;
    const pilihan = (r) => { const n = r.saran.atas.length; return (n ? '' : '<option value="" selected disabled>Pilih nama resmi</option>') + (n ? `<optgroup label="Paling mirip">${r.saran.atas.map((s, i) => nm(r, s, i)).join('')}</optgroup>` : '')
      + `<optgroup label="Sekolah lain di Kecamatan ${esc(r.kec)}">${r.saran.semua.slice(n).map((s, i) => nm(r, s, i + n)).join('')}</optgroup>`; };
    const kecBaru = (r, s) => s.kecamatan !== r.kec ? ` <small>(pindah ke Kecamatan ${esc(s.kecamatan)})</small>` : '';
    $('#isi').innerHTML = `<section class="panel"><h2>Sekolah berkontribusi per kecamatan</h2><p class="bantu">${f.jenjang || f.status ? `Hanya ${[f.jenjang && D.JENJANG[f.jenjang].nama, f.status && 'sekolah ' + f.status].filter(Boolean).join(', ')}. ` : ''}Panjang batang menunjukkan jumlah sekolah, angka di kanan menunjukkan persentase yang sudah berkontribusi.</p>
        ${legenda([[W_SUDAH, 'Sudah berkontribusi'], [W_BELUM, 'Belum berkontribusi']])}<ul class="batang-kec" aria-label="Sekolah berkontribusi per kecamatan">${r.map((x) => `<li tabindex="0" data-tip="${x.k}|${x.n} dari ${x.t} sekolah sudah berkontribusi|${x.t - x.n} sekolah belum"><span class="bk-nama">${x.k}</span><span class="bk-rel">${x.n ? `<i style="width:${x.n / m * 100}%;background:${W_SUDAH}"></i>` : ''}${x.t - x.n ? `<i style="width:${(x.t - x.n) / m * 100}%;background:${W_BELUM}"></i>` : ''}</span><b>${x.p}%</b></li>`).join('')}</ul>
        <details class="lihat-tabel"><summary>Lihat sebagai tabel</summary>${tabel(['Kecamatan', ['Sekolah', 'ang'], ['Sudah', 'ang'], ['Belum', 'ang'], ['Persen', 'ang']], r.map((x) => `<tr><th scope="row">${x.k}</th><td class="ang">${x.t}</td><td class="ang">${x.n}</td><td class="ang">${x.t - x.n}</td><td class="ang">${x.p}%</td></tr>`).join(''))}</details></section>
      ${belum.length ? `<section class="panel" id="rapikan-belum"><h2>Nama sekolah yang belum cocok dengan daftar resmi (${belum.length})</h2><p class="bantu">Tulisan ini tidak ada di daftar resmi, sehingga belum dihitung di atas.${admin ? ' Pilih nama resmi yang benar, lalu ganti. Nama di akun guru dan di semua karyanya ikut diganti.' : ' Admin bisa menggantinya dengan nama resmi.'}</p>
        ${tabel(['Tertulis', 'Kecamatan', 'Guru', admin ? 'Ganti dengan nama resmi' : 'Saran nama resmi'], belum.map((r) => `<tr data-r="${r.id}"><th scope="row">${esc(r.nama)}</th><td>${esc(r.kec)}</td><td>${esc([...r.guru].join(', '))}<small>${r.karya} karya</small></td>
          <td>${admin ? `<div class="ganti-sekolah"><select aria-label="Nama resmi untuk ${esc(r.nama)}">${pilihan(r)}</select><button class="tbl kecil" type="button" data-ganti="${r.id}">Ganti</button></div>`
            : r.saran.atas.length ? esc(r.saran.atas[0].nama) + kecBaru(r, r.saran.atas[0]) : '<span class="bantu">Tidak ada saran</span>'}</td></tr>`).join(''), 'tabel-rapikan')}</section>` : ''}
      ${ejaan.length ? `<section class="panel" id="rapikan-ejaan"><div class="kepala-panel"><h2>Tulisan sekolah yang berbeda dari nama resmi (${ejaan.length})</h2>${admin ? `<button class="tbl" type="button" data-samakan-semua>${ikon('cek')}Samakan semua</button>` : ''}</div><p class="bantu">Sudah dikenali dan dihitung di atas, tetapi tulisannya belum persis sama dengan nama resmi.</p>
        ${tabel(['Tertulis', 'Nama resmi', 'Guru', ...(admin ? [''] : [])], ejaan.map((r) => `<tr data-r="${r.id}"><th scope="row">${esc(r.nama)}<small>${esc(r.kec)}</small></th><td>${esc(r.resmi.nama)}${kecBaru(r, r.resmi)}</td><td>${esc([...r.guru].join(', '))}<small>${r.karya} karya</small></td>${admin ? `<td><button class="tbl kecil" type="button" data-samakan="${r.id}">Samakan</button></td>` : ''}</tr>`).join(''), 'tabel-rapikan')}</section>` : ''}
      <section class="panel"><div class="kepala-panel"><h2>${f.keadaan === 'belum' ? 'Sekolah yang belum berkontribusi' : f.keadaan === 'sudah' ? 'Sekolah yang sudah berkontribusi' : 'Daftar sekolah'} (${angka(l.length)})</h2></div>
        ${l.length ? tabel(['Sekolah', 'Kecamatan', 'Keadaan', ['Guru', 'ang'], ['Karya terbit', 'ang']], baris, 'tabel-sekolah') : '<p class="bantu">Tidak ada sekolah yang cocok dengan saringan ini.</p>'}
        ${l.length > BATAS ? `<p class="bantu">Menampilkan ${BATAS} dari ${angka(l.length)} sekolah. Persempit dengan saringan, atau unduh CSV untuk daftar lengkap.</p>` : ''}</section>`;
    return l;
  }

  /* mengganti tulisan sekolah lewat backend, lalu memuat ulang data */
  const cariR = (id) => [...rapikan.values()].find((r) => r.id === id);
  const kirimGanti = (r, s) => S.ubah('gantiSekolah', { lama: r.nama, kecamatan: r.kec, baru: s.nama, kecamatanBaru: s.kecamatan });
  $('#isi').addEventListener('click', async (e) => {
    const g = e.target.closest('[data-ganti]'), sm = e.target.closest('[data-samakan]'), semuaB = e.target.closest('[data-samakan-semua]');
    if (!g && !sm && !semuaB) return;
    let daftar;
    if (g) { const r = cariR(g.dataset.ganti), v = g.previousElementSibling.value; if (v === '') { U.pesan('Pilih dulu nama sekolah resmi.'); return; } daftar = [[r, r.saran.semua[Number(v)]]]; }
    else if (sm) { const r = cariR(sm.dataset.samakan); daftar = [[r, r.resmi]]; }
    else daftar = [...rapikan.values()].filter((r) => r.resmi).map((r) => [r, r.resmi]);
    const [r0, s0] = daftar[0];
    if (!await U.tanya({ judul: daftar.length > 1 ? `Samakan ${daftar.length} tulisan sekolah?` : 'Ganti nama sekolah?', isi: daftar.length > 1 ? 'Setiap tulisan diganti dengan nama resminya, di akun guru dan di semua karyanya.' : `"${r0.nama}" (${r0.kec}) diganti menjadi "${s0.nama}" (${s0.kecamatan}), di akun guru dan di semua karyanya.`, ya: 'Ganti' })) return;
    const b = g || sm || semuaB; let n = 0;
    if (await U.tekan(b, 'Menyimpan…', async () => { for (const [r, s] of daftar) { const h = await kirimGanti(r, s); n += h.karya; } })) {
      U.titip(`Nama sekolah dirapikan di ${n} karya.`); location.reload();
    }
  });

  let l = gambar(), jeda = 0;
  const saring = $('#saring');
  const ubah = (e) => { f[e.target.name] = e.target.value; alamat(Object.assign({}, f, { keadaan: f.keadaan || 'semua' })); l = gambar(); };
  saring.onchange = ubah;
  saring.oninput = (e) => { if (e.target.name !== 'cari') return; clearTimeout(jeda); jeda = setTimeout(() => ubah(e), 250); };
  saring.onsubmit = (e) => e.preventDefault();
  /* Daftar sasaran: sekolah yang belum berkontribusi, satu kecamatan per halaman kertas, dengan kolom untuk dicentang
     saat sekolah sudah dihubungi. Untuk dibawa pengawas, K3S, atau ketua KKG/MGMP. Mengikuti saringan jenjang, status, dan kecamatan. */
  $('#sasaran').onclick = () => {
    const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const batas = [f.jenjang && D.JENJANG[f.jenjang].nama, f.status && 'sekolah ' + f.status].filter(Boolean).join(', ') || 'semua jenjang, negeri dan swasta';
    const kec = D.KECAMATAN.filter((k) => !f.kec || k === f.kec).map((k) => { const x = semua.filter((s) => cocok(s, true) && s.kecamatan === k); return { k, semua: x.length, belum: x.filter((s) => !ada(s)).sort((a, b) => b.negeri - a.negeri || a.jenjang.localeCompare(b.jenjang) || a.nama.localeCompare(b.nama, 'id', { numeric: true })) }; }).filter((r) => r.belum.length);
    const n = kec.reduce((t, r) => t + r.belum.length, 0);
    if (!n) { U.pesan('Semua sekolah pada saringan ini sudah berkontribusi.'); return; }
    let el = $('#cetak-sasaran'); if (!el) { el = document.createElement('article'); el.id = 'cetak-sasaran'; document.body.append(el); }
    el.innerHTML = kec.map((r) => `<section class="sasaran-kec"><header class="kop-laporan"><img src="../aset/logo/lambang.svg" alt="" width="48" height="48"><div><p>${esc(D.NAMA.nama)}, ${esc(D.NAMA.panjang)}</p><h2>Sekolah sasaran Kecamatan ${esc(r.k)}</h2><p>${angka(r.belum.length)} dari ${angka(r.semua)} sekolah belum punya guru yang mengirim karya (${esc(batas)}). Keadaan ${tgl}.</p></div></header>
      <table><thead><tr><th class="ang">No</th><th>Nama sekolah</th><th>Bentuk</th><th>NPSN</th><th>Sudah dihubungi</th><th>Catatan</th></tr></thead><tbody>${r.belum.map((s, i) => `<tr><td class="ang">${i + 1}</td><td>${esc(s.nama)}</td><td>${esc(s.bentuk)} ${s.negeri ? 'negeri' : 'swasta'}</td><td>${esc(s.npsn)}</td><td class="kotak-centang">&#9744;</td><td></td></tr>`).join('')}</tbody></table>
      <p class="sumber-data">Guru mendaftar di yukmain.id/taneyan, lalu mengirim karya lewat menu Kirim karya. Sekolah dihitung berkontribusi setelah ada guru yang mengirim karya.</p></section>`).join('');
    document.body.classList.add('cetak-sasaran');
    const selesai = () => { document.body.classList.remove('cetak-sasaran'); removeEventListener('afterprint', selesai); };
    addEventListener('afterprint', selesai);
    U.pesan(`Menyiapkan ${angka(n)} sekolah di ${kec.length} kecamatan. Pilih printer atau Simpan sebagai PDF.`);
    setTimeout(() => window.print(), 50);
  };
  $('#unduh').onclick = () => {
    const s = (v) => { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    const brs = l.map((x) => { const a = ikut.get(x); return [x.npsn, x.nama, x.bentuk, x.negeri ? 'Negeri' : 'Swasta', x.kecamatan, a ? 'Sudah' : 'Belum', a ? a.guru : 0, a ? a.terbit : 0]; });
    U.unduh(`sebaran-sekolah-${new Date().toLocaleDateString('sv')}.csv`, new Blob([String.fromCharCode(0xfeff) + [['NPSN', 'Nama sekolah', 'Bentuk', 'Status', 'Kecamatan', 'Keadaan', 'Guru', 'Karya terbit'], ...brs].map((r) => r.map(s).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    U.pesan(`Daftar ${angka(l.length)} sekolah diunduh`);
  };
});
