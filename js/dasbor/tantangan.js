/* Tantangan karya: admin membuat tema bertenggat, lalu memilih karya terbaik dari karya terbit yang ikut. */
Kerangka.dasbor(async function () {
  'use strict';
  const { $, esc, angka, opsi, tgl } = U, { J, JID, kepala, main } = Dsb;
  let daftar = S.tantangan().slice(), sunting = null;
  const hari = () => new Date().toLocaleDateString('sv');
  const keadaan = (t) => t.mulai > hari() ? 'nanti' : t.selesai < hari() ? 'selesai' : 'jalan';
  const NAMA = { jalan: 'Sedang berjalan', nanti: 'Akan dibuka', selesai: 'Sudah selesai' };
  const ikutan = (t) => S.semua().filter((k) => k.tantangan === t.id);
  const publik = (t) => `../halaman/tantangan.html?id=${encodeURIComponent(t.id)}`;
  /* tanggal awal bawaan: hari ini sampai akhir bulan */
  const akhirBulan = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).toLocaleDateString('sv'); };

  function formulir(t) {
    const x = t || { judul: '', deskripsi: '', mulai: hari(), selesai: akhirBulan(), jenis: '', jenjang: '' };
    return `<form class="panel formulir" id="f-tantangan" novalidate><h2>${t ? 'Ubah tantangan' : 'Tantangan baru'}</h2>
      <label>Judul tantangan<input name="judul" maxlength="80" required value="${esc(x.judul)}" placeholder="Misalnya: Gim pecahan untuk kelas 4"></label>
      <label>Penjelasan<textarea name="deskripsi" rows="4" maxlength="600" required placeholder="Tema, karya seperti apa yang dicari, dan hal yang akan dinilai">${esc(x.deskripsi)}</textarea></label>
      <div class="dua-isian"><label>Mulai<input type="date" name="mulai" required value="${esc(x.mulai)}"></label><label>Selesai<input type="date" name="selesai" required value="${esc(x.selesai)}"></label></div>
      <div class="dua-isian"><label>Jenis karya<select name="jenis">${opsi(JID.map((j) => [j, J[j].nama]), x.jenis, 'Semua jenis')}</select></label><label>Jenjang<select name="jenjang">${opsi(Object.entries(D.JENJANG).map(([i, j]) => [i, j.nama]), x.jenjang, 'Semua jenjang')}</select></label></div>
      <p class="galat" role="alert" hidden></p>
      <div class="aksi">${t ? '<button class="tbl" type="button" id="batal-ubah">Batal</button>' : ''}<button class="tbl utama">${t ? 'Simpan perubahan' : 'Umumkan tantangan'}</button></div></form>`;
  }

  function kartu(t) {
    const l = ikutan(t), terbit = l.filter((k) => k.status === 'terbit').sort((a, b) => (t.terpilih.includes(b.id) - t.terpilih.includes(a.id)) || b.tglTerbit - a.tglTerbit), tunggu = l.length - terbit.length;
    const batas = [t.jenis ? J[t.jenis].nama : 'Semua jenis', t.jenjang ? D.JENJANG[t.jenjang].nama : 'semua jenjang'].join(', ');
    return `<article class="panel kartu-tantangan-admin ${keadaan(t)}" data-id="${esc(t.id)}"><div class="kepala-panel"><div><p class="us-jenis">${NAMA[keadaan(t)]}</p><h2>${esc(t.judul)}</h2></div>
        <div class="aksi"><a class="tbl" href="${publik(t)}" target="_blank" rel="noopener">${ikon('luar')}Lihat di portal</a><button class="tbl" type="button" data-ubah>${ikon('pena')}Ubah</button><button class="tbl bahaya-garis" type="button" data-hapus>${ikon('hapus')}Hapus</button></div></div>
      <p>${esc(t.deskripsi)}</p><p class="bantu">${tgl(t.mulai)} sampai ${tgl(t.selesai)}. Untuk ${esc(batas)}. ${angka(terbit.length)} karya terbit${tunggu ? `, ${tunggu} masih diperiksa atau perlu revisi` : ''}.</p>
      ${terbit.length ? `<ul class="ikut-daftar">${terbit.map((k) => { const p = t.terpilih.includes(k.id); return `<li class="${p ? 'terpilih' : ''}"><span><a href="tinjau.html?id=${esc(k.id)}">${esc(k.judul)}</a><small>${esc(k.guru.nama)}, ${esc(k.guru.sekolah)}</small></span><button class="tbl ${p ? 'utama' : ''}" type="button" data-pilih="${esc(k.id)}" data-nilai="${p ? '0' : '1'}" aria-pressed="${p}">${ikon('bintang')}${p ? 'Terpilih' : 'Pilih'}</button></li>`; }).join('')}</ul>`
        : '<p class="bantu">Belum ada karya terbit yang ikut tantangan ini.</p>'}</article>`;
  }

  function gambar() {
    const urut = daftar.slice().sort((a, b) => ({ jalan: 0, nanti: 1, selesai: 2 })[keadaan(a)] - ({ jalan: 0, nanti: 1, selesai: 2 })[keadaan(b)] || b.mulai.localeCompare(a.mulai));
    main.innerHTML = kepala('Tantangan karya', 'Umumkan tema dengan tenggat waktu. Guru memilih tantangan saat mengirim karya, lalu Anda memilih karya terbaik untuk tampil paling depan.', '<a class="tbl" href="../halaman/tantangan.html" target="_blank" rel="noopener">' + ikon('luar') + 'Halaman tantangan</a>')
      + `<div class="dua-kolom tantangan-admin"><div>${urut.length ? urut.map(kartu).join('') : '<section class="panel"><p class="bantu">Belum ada tantangan. Buat tantangan pertama lewat formulir di samping. Tantangan yang sedang berjalan tampil di beranda portal.</p></section>'}</div><div id="wadah-form">${formulir(sunting)}</div></div>`;
    pasangForm();
  }

  function pasangForm() {
    const f = $('#f-tantangan'), g = $('.galat', f), b = $('button.utama', f);
    const batal = $('#batal-ubah'); if (batal) batal.onclick = () => { sunting = null; $('#wadah-form').innerHTML = formulir(null); pasangForm(); };
    f.onsubmit = async (e) => {
      e.preventDefault(); g.hidden = true;
      const d = Object.fromEntries(new FormData(f));
      const salah = !d.judul.trim() ? 'Isi judul tantangan.' : !d.deskripsi.trim() ? 'Isi penjelasan tantangan.' : !d.mulai || !d.selesai ? 'Isi tanggal mulai dan selesai.' : d.selesai < d.mulai ? 'Tanggal selesai tidak boleh sebelum tanggal mulai.' : '';
      if (salah) { g.textContent = salah; g.hidden = false; return; }
      if (sunting) d.id = sunting.id;
      let h;
      if (!await U.tekan(b, 'Menyimpan…', async () => { h = await S.ubah('simpanTantangan', d); })) return;
      daftar = h; U.pesan(sunting ? 'Tantangan diperbarui.' : 'Tantangan diumumkan di portal.'); sunting = null; gambar();
    };
  }

  main.onclick = async (e) => {
    const k = e.target.closest('[data-id]'); if (!k) return;
    const t = daftar.find((x) => x.id === k.dataset.id);
    if (e.target.closest('[data-ubah]')) { sunting = t; $('#wadah-form').innerHTML = formulir(t); pasangForm(); $('#f-tantangan').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('#f-tantangan [name=judul]').focus({ preventScroll: true }); return; }
    const hapus = e.target.closest('[data-hapus]');
    if (hapus) {
      if (!await U.tanya({ judul: 'Hapus tantangan ini?', isi: `"${t.judul}" hilang dari portal. Karya yang ikut tetap terbit seperti biasa.`, ya: 'Hapus tantangan', bahaya: true })) return;
      let h;
      if (await U.tekan(hapus, 'Menghapus…', async () => { h = await S.ubah('hapusTantangan', { id: t.id }); })) { daftar = h; if (sunting && sunting.id === t.id) sunting = null; U.pesan('Tantangan dihapus.'); gambar(); }
      return;
    }
    const p = e.target.closest('[data-pilih]');
    if (p) {
      const nilai = p.dataset.nilai === '1'; let h;
      if (await U.tekan(p, 'Menyimpan…', async () => { h = await S.ubah('pilihTantangan', { id: t.id, karya: p.dataset.pilih, nilai }); })) { daftar = h; U.pesan(nilai ? 'Karya ditandai terpilih.' : 'Tanda terpilih dibatalkan.'); gambar(); }
    }
  };
  gambar();
});
