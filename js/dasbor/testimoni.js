/* Testimoni: ditulis admin, tampil di beranda di bawah Galeri kelas. */
Kerangka.dasbor(async function () {
  'use strict';
  const { $, esc } = U, { kepala, main } = Dsb;
  let l = await S.minta('testimoni', {}), sunting = null, foto = '', hapusFoto = false;

  const formulir = (t) => { const x = t || { nama: '', peran: '', isi: '', foto: '' };
    return `<form class="panel formulir" id="f-testi" novalidate><h2>${t ? 'Ubah testimoni' : 'Tambah testimoni'}</h2>
      <label>Nama<input name="nama" maxlength="80" value="${esc(x.nama)}" placeholder="Contoh: Siti Aminah, S.Pd."></label>
      <label>Jabatan atau asal<input name="peran" maxlength="100" value="${esc(x.peran)}" placeholder="Contoh: Guru UPTD SDN Banyuanyar 1"></label>
      <label>Isi testimoni<textarea name="isi" rows="5" maxlength="400" placeholder="Tulis dengan kata-kata orangnya sendiri">${esc(x.isi)}</textarea><span class="bantu" id="sisa-huruf"></span></label>
      <div class="isian"><label for="t-foto">Foto</label><p class="bantu">Foto wajah, dipotong menjadi persegi. Tanpa foto, yang tampil adalah inisial namanya.</p><input id="t-foto" type="file" accept="image/jpeg,image/png,image/webp"> <button class="tbl kecil" type="button" id="buang-foto"${x.foto ? '' : ' hidden'}>Hapus foto</button></div>
      <div><p class="label-pratinjau">Pratinjau</p><div id="pra-testi"></div></div>
      <p class="bantu">Pastikan orangnya setuju nama, foto, dan ucapannya ditampilkan untuk umum.</p>
      <p class="galat" role="alert" hidden></p>
      <div class="aksi">${t ? '<button class="tbl" type="button" id="batal">Batal</button>' : ''}<button class="tbl utama">${t ? 'Simpan perubahan' : 'Tampilkan di beranda'}</button></div></form>`; };

  const kartu = (x, i) => `<article class="panel testi-admin${x.tampil ? '' : ' redup'}" data-id="${esc(x.id)}">${x.tampil ? '' : '<p class="us-jenis">Disembunyikan</p>'}${U.testimoni(x)}
    <div class="aksi"><button class="tbl kecil" type="button" data-geser="-1"${i ? '' : ' disabled'}>Naikkan</button><button class="tbl kecil" type="button" data-geser="1"${i < l.length - 1 ? '' : ' disabled'}>Turunkan</button><button class="tbl kecil" type="button" data-tampil>${x.tampil ? 'Sembunyikan' : 'Tampilkan'}</button><button class="tbl kecil" type="button" data-ubah>${ikon('pena')}Ubah</button><button class="tbl kecil bahaya-garis" type="button" data-hapus>${ikon('hapus')}Hapus</button></div></article>`;

  function gambar() {
    const n = l.filter((x) => x.tampil).length;
    main.innerHTML = kepala('Testimoni', 'Ucapan guru, kepala sekolah, atau dinas tentang Taneyan. Tampil di beranda, di bawah Galeri kelas.', `<a class="tbl" href="../index.html#bagian-testimoni" target="_blank" rel="noopener">${ikon('luar')}Lihat di beranda</a>`)
      + `<div class="dua-kolom testi-kisi"><div><h2 class="sub-dasbor">Tampil di beranda (${n})</h2>${n > 12 ? '<p class="bantu">Beranda menampilkan paling banyak 12 testimoni teratas.</p>' : ''}${l.length ? l.map(kartu).join('') : '<section class="panel"><p class="bantu">Belum ada testimoni. Bagian ini baru muncul di beranda setelah ada testimoni pertama.</p></section>'}</div><div id="wadah-form"></div></div>`;
    pasangForm();
  }
  function pasangForm() {
    foto = ''; hapusFoto = false; $('#wadah-form').innerHTML = formulir(sunting);
    const f = $('#f-testi'), g = $('.galat', f), e = f.elements, i = $('#t-foto');
    const pratinjau = () => { const x = { id: sunting ? sunting.id : '', nama: e.nama.value.trim(), peran: e.peran.value.trim(), isi: e.isi.value.trim(), foto: sunting && !hapusFoto ? sunting.foto : '' };
      $('#sisa-huruf').textContent = `${e.isi.value.length} dari 400 huruf`; $('#pra-testi').innerHTML = x.nama || x.isi ? U.testimoni(Object.assign(x, { nama: x.nama || 'Nama', isi: x.isi || 'Isi testimoni' }), foto) : '<p class="bantu">Isi formulir untuk melihat pratinjau.</p>'; };
    f.oninput = pratinjau; pratinjau();
    i.onchange = async () => { const b = i.files[0]; if (!b) return; try { if (!/^image\/(jpeg|png|webp)$/.test(b.type)) throw 0; foto = await U.kecilkan(b, true); hapusFoto = false; $('#buang-foto').hidden = false; } catch (x) { i.value = ''; U.pesan('Foto tidak bisa dibaca. Pilih foto JPG, PNG, atau WebP.', true); } pratinjau(); };
    $('#buang-foto').onclick = () => { foto = ''; hapusFoto = true; i.value = ''; i.dispatchEvent(new Event('change', { bubbles: true })); $('#buang-foto').hidden = true; pratinjau(); };
    const batal = $('#batal'); if (batal) batal.onclick = () => { sunting = null; pasangForm(); };
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const s = !e.nama.value.trim() ? 'Isi namanya terlebih dahulu.' : !e.isi.value.trim() ? 'Isi testimoninya terlebih dahulu.' : ''; g.hidden = !s; g.textContent = s; if (s) return;
      const baru = !sunting, d = { nama: e.nama.value, peran: e.peran.value, isi: e.isi.value, foto, hapusFoto, tampil: baru || sunting.tampil }; if (!baru) d.id = sunting.id;
      if (await U.tekan($('button.utama', f), 'Menyimpan…', async () => { l = await S.ubah('simpanTestimoni', d); })) { sunting = null; U.pesan(baru ? 'Testimoni tampil di beranda.' : 'Testimoni diperbarui.'); gambar(); }
    };
  }
  main.onclick = async (ev) => {
    const b = ev.target.closest('.testi-admin button'); if (!b) return;
    const x = l.find((y) => y.id === b.closest('[data-id]').dataset.id), jalan = async (aksi, isi, pesan) => { if (await U.tekan(b, 'Menyimpan…', async () => { l = await S.ubah(aksi, isi); })) { if (pesan) U.pesan(pesan); if (sunting) sunting = l.find((y) => y.id === sunting.id) || null; gambar(); } };
    if (b.dataset.geser) return jalan('geserTestimoni', { id: x.id, arah: +b.dataset.geser });
    if ('tampil' in b.dataset) return jalan('simpanTestimoni', { id: x.id, nama: x.nama, peran: x.peran, isi: x.isi, tampil: !x.tampil }, x.tampil ? 'Testimoni disembunyikan dari beranda.' : 'Testimoni tampil di beranda.');
    if ('ubah' in b.dataset) { sunting = x; pasangForm(); $('#f-testi').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('#f-testi [name=nama]').focus({ preventScroll: true }); return; }
    if (await U.tanya({ judul: 'Hapus testimoni ini?', isi: `Ucapan dan foto ${x.nama} dibuang dan tidak bisa dikembalikan.`, ya: 'Hapus', bahaya: true })) jalan('hapusTestimoni', { id: x.id }, 'Testimoni dihapus.');
  };
  gambar();
});
