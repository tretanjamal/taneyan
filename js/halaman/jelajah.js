Kerangka.publik(function () {
  'use strict';
  const { $, $$, esc, opsi, kartu, param, alamat, kosong, ke } = U, PER = 12;
  const semuaMapel = (j) => [...new Set((j ? [j] : Object.keys(D.JENJANG)).flatMap((x) => D.JENJANG[x].mapel))];
  const sah = (v, l) => (l.includes(v) ? v : '');
  const f = { q: param.get('q') || '', jenis: sah(param.get('jenis'), Object.keys(D.JENIS)), jenjang: sah(param.get('jenjang'), Object.keys(D.JENJANG)), mapel: sah(param.get('mapel'), semuaMapel('')), kec: sah(param.get('kec'), D.KECAMATAN), urut: sah(param.get('urut'), ['populer', 'dipakai', 'judul']) };
  let tampil = PER;
  const form = $('#saring'), urut = $('#urut');
  const radio = (nama, daftar, pilih) => daftar.map(([v, t]) => `<label class="baris-radio"><input type="radio" name="${nama}" value="${v}"${v === pilih ? ' checked' : ''}><span>${t}</span></label>`).join('');
  function isiForm() {
    form.innerHTML = `<label>Cari<input name="q" type="search" value="${esc(f.q)}" placeholder="Judul, topik, atau guru"></label>
      <fieldset><legend>Jenis karya</legend>${radio('jenis', [['', 'Semua jenis'], ...Object.entries(D.JENIS).map(([i, j]) => [i, j.tag])], f.jenis)}</fieldset>
      <fieldset><legend>Jenjang</legend>${radio('jenjang', [['', 'Semua jenjang'], ...Object.entries(D.JENJANG).map(([i, j]) => [i, j.nama])], f.jenjang)}</fieldset>
      <label>Mata pelajaran<select name="mapel">${opsi(semuaMapel(f.jenjang), f.mapel, 'Semua mapel')}</select></label>
      <label>Kecamatan<select name="kec">${opsi(D.KECAMATAN, f.kec, 'Semua kecamatan')}</select></label>
      <button class="tbl" type="button" id="bersih">Hapus semua saringan</button>`;
    $('#bersih').onclick = () => { Object.assign(f, { q: '', jenis: '', jenjang: '', mapel: '', kec: '' }); isiForm(); gambar(true); };
  }
  const saring = () => { const kata = f.q.toLowerCase().split(/\s+/); return S.terbit().filter((k) => (!f.jenis || k.jenis === f.jenis) && (!f.jenjang || k.jenjang === f.jenjang) && (!f.mapel || k.mapel === f.mapel) && (!f.kec || k.guru.kecamatan === f.kec) &&
    kata.every((w) => [k.judul, k.topik, k.mapel, k.deskripsi, k.kelas, k.guru.nama, k.guru.sekolah, k.guru.kecamatan].join(' ').toLowerCase().includes(w)))
    .sort((a, b) => f.urut === 'populer' ? ((b.dilihat || 0) + b.dipakai * 5) - ((a.dilihat || 0) + a.dipakai * 5) || b.tglTerbit - a.tglTerbit : f.urut === 'dipakai' ? b.dipakai - a.dipakai : f.urut === 'judul' ? a.judul.localeCompare(b.judul) : b.tglTerbit - a.tglTerbit); };
  function gambar(ulang) {
    if (ulang) tampil = PER;
    const h = saring();
    $('#jumlah').textContent = h.length + ' karya ditemukan';
    $('#bersih').hidden = !['q', 'jenis', 'jenjang', 'mapel', 'kec'].some((x) => f[x]);
    $('#hasil').innerHTML = h.length ? `<div class="kisi">${h.slice(0, tampil).map(kartu).join('')}</div>${h.length > tampil ? `<div class="lagi"><button class="tbl" type="button" id="lagi">Tampilkan ${Math.min(PER, h.length - tampil)} karya lagi</button></div>` : ''}` : kosong('Belum ada karya untuk saringan ini', 'Hapus salah satu saringan, atau jadilah yang pertama mengirim.', ke('halaman/kirim.html'), 'Kirim karya');
    const l = $('#lagi'); if (l) l.onclick = () => { const n = tampil; tampil += PER; gambar(); const k = $$('#hasil .kartu')[n]; if (k) k.focus(); };
    alamat(f);
  }
  form.onsubmit = (e) => e.preventDefault();
  form.oninput = (e) => {
    f[e.target.name] = e.target.value.trim();
    if (e.target.name === 'jenjang') { const m = semuaMapel(f.jenjang); if (!m.includes(f.mapel)) f.mapel = ''; form.elements.mapel.innerHTML = opsi(m, f.mapel, 'Semua mapel'); }
    gambar(true);
  };
  urut.innerHTML = opsi([['', 'Terbaru'], ['populer', 'Terpopuler'], ['dipakai', 'Paling sering dipakai'], ['judul', 'Judul A sampai Z']], f.urut);
  urut.onchange = () => { f.urut = urut.value; gambar(true); };
  const ts = $('.saring-ringkas'); ts.onclick = () => { const b = form.classList.toggle('buka'); ts.setAttribute('aria-expanded', b); ts.textContent = b ? 'Tutup saringan' : 'Saring karya'; };
  isiForm(); gambar();
}, document.getElementById('hasil'));
