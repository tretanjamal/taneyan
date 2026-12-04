/* Bagian yang dipakai bersama oleh halaman dashboard. */
(function () {
  'use strict';
  const { esc, opsi, param, alamat, $ } = U, J = D.JENIS, JID = Object.keys(J);
  const kepala = (j, k, aksi) => `<header class="judul-dasbor"><div><h1>${j}</h1>${k ? `<p>${k}</p>` : ''}</div>${aksi ? `<div class="aksi">${aksi}</div>` : ''}</header>`;
  const tabel = (kep, isi, kelas) => `<div class="gulir" tabindex="0" role="region" aria-label="Tabel"><table${kelas ? ` class="${kelas}"` : ''}><thead><tr>${kep.map((k) => { const [t, c] = Array.isArray(k) ? k : [k]; return `<th scope="col"${c ? ` class="${c}"` : ''}>${t}</th>`; }).join('')}</tr></thead><tbody>${isi}</tbody></table></div>`;
  const legenda = (l) => `<ul class="legenda-grafik">${(l || JID.map((j) => [J[j].warna, J[j].pendek])).map(([w, t]) => `<li><i style="background:${w}"></i>${t}</li>`).join('')}</ul>`;

  /* saringan periode dan jenjang; gambar(data, saringan) dipanggil tiap berubah */
  function periode(wadah, gambar) {
    const f = { hari: ['30', '90', '180'].includes(param.get('hari')) ? param.get('hari') : '', jenjang: param.get('jenjang') in D.JENJANG ? param.get('jenjang') : '' };
    wadah.innerHTML = `<form class="saring-dasbor"><label>Periode kirim<select name="hari">${opsi([['30', '30 hari terakhir'], ['90', '90 hari terakhir'], ['180', '180 hari terakhir']], f.hari, 'Semua waktu')}</select></label><label>Jenjang<select name="jenjang">${opsi(Object.entries(D.JENJANG).map(([i, j]) => [i, j.nama]), f.jenjang, 'Semua jenjang')}</select></label></form>`;
    const jalan = () => gambar(S.semua().filter((k) => (!f.hari || k.tgl >= Date.now() - f.hari * D.HARI) && (!f.jenjang || k.jenjang === f.jenjang)), f);
    $('form', wadah).onchange = (e) => { f[e.target.name] = e.target.value; alamat(f); jalan(); };
    jalan();
  }

  function csv(l) {
    const s = (v) => { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    const kep = ['Kode', 'Judul', 'Jenis', 'Jenjang', 'Kelas', 'Mata pelajaran', 'Topik', 'Guru', 'Sekolah', 'Kecamatan', 'Status', 'Dikirim', 'Terbit', 'Dipakai', ...D.RUBRIK.map((r) => r[1])], ptg = (t) => t ? new Date(t).toLocaleDateString('sv') : '';
    const brs = l.map((k) => [k.kode || '', k.judul, J[k.jenis].nama, D.JENJANG[k.jenjang].nama, k.kelas, k.mapel, k.topik, k.guru.nama, k.guru.sekolah, k.guru.kecamatan, D.STATUS[k.status].nama, ptg(k.tgl), ptg(k.tglTerbit), k.dilihat || 0, ...D.RUBRIK.map((r) => k.nilai ? k.nilai[r[0]] : '')]);
    U.unduh(`data-karya-${ptg(Date.now())}.csv`, new Blob([String.fromCharCode(0xfeff) + [kep, ...brs].map((r) => r.map(s).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    U.pesan(`Data ${l.length} karya diunduh`);
  }
  const idGuru = (k) => k.kontributor || ('n:' + k.guru.nama + '|' + k.guru.sekolah).toLowerCase();
  /* Satu guru dihitung di satu sekolah (dari karya terakhirnya). Ejaan yang hanya beda huruf besar, spasi, tanda baca, atau awalan UPTD dianggap sama. */
  const kunciSekolah = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^uptdn?/, '');
  const jumlahSekolah = (l) => { const g = new Map(); l.forEach((k) => { const i = idGuru(k), a = g.get(i); if (!a || k.tgl > a.tgl) g.set(i, k); }); return new Set([...g.values()].map((k) => kunciSekolah(k.guru.sekolah)).filter(Boolean)).size; };
  window.Dsb = { J, JID, idGuru, jumlahSekolah, kepala, tabel, legenda, periode, csv, main: document.getElementById('utama') };
})();
