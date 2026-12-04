Kerangka.dasbor(async function (a) {
  'use strict';
  const { $, esc } = U, { kepala, main } = Dsb, p = S.pengaturan(), contoh = S.semua().filter((k) => k.contoh).length;
  /* cadangan Spreadsheet: salinan utuh di Google Drive, dibuat mingguan oleh pemicu waktu Apps Script */
  const cadangan = () => { const c = S.cadangan(); if (!c) return '';
    return `<section class="panel sempit-panel"><h2>Cadangan Spreadsheet</h2><p class="info-cadangan ${c.mingguan ? 'ok' : ''}">${ikon(c.mingguan ? 'cek' : 'jam')}<span>${c.mingguan ? 'Cadangan mingguan aktif, setiap Minggu dini hari.' : 'Cadangan mingguan belum diaktifkan.'} ${c.terakhir ? `Cadangan terakhir ${U.lalu(c.terakhir)} (${U.tgl(c.terakhir)}).` : 'Belum ada cadangan.'}</span></p>
      <p class="jarak">Salinan utuh Spreadsheet disimpan di Google Drive pemilik, folder <strong>Taneyan: cadangan Spreadsheet</strong>. ${c.simpan} salinan terbaru disimpan, yang lebih lama dibuang ke sampah Drive.</p>
      <p class="bantu">${c.mingguan ? 'Untuk mencadangkan saat ini juga, buka Spreadsheet lalu pilih menu <strong>Taneyan &gt; Cadangkan Spreadsheet sekarang</strong>.' : 'Untuk mengaktifkan, buka Spreadsheet lalu pilih menu <strong>Taneyan &gt; Aktifkan cadangan mingguan</strong>. Google akan meminta izin sekali.'}</p></section>`; };
  main.innerHTML = kepala('Pengaturan') + `<form class="panel formulir sempit-panel" id="f-set"><h2>Pengumpulan karya</h2><label>Target karya terbit per kecamatan<input name="jumlah" type="number" min="1" max="500" value="${p.target}" required></label><label>Pengumuman di bagian atas portal<input name="pengumuman" maxlength="200" value="${esc(p.pengumuman)}" placeholder="Boleh dikosongkan"></label><label class="baris-radio"><input type="checkbox" name="terima" ${p.terima ? 'checked' : ''}><span>Terima kiriman karya baru</span></label><button class="tbl utama">Simpan pengaturan</button></form>
    <section class="panel sempit-panel"><h2>Penyimpanan</h2>${S.contoh ? '<p>Situs ini berjalan dalam mode contoh. Data hanya tersimpan di peramban ini. Untuk menyambungkannya ke Spreadsheet, ikuti <strong>dokumen/pemasangan.md</strong>.</p>' : '<p>Tersambung ke Google Spreadsheet. Perubahan langsung di Spreadsheet tampil di portal paling lambat 5 menit, atau segera lewat menu <strong>Taneyan &gt; Segarkan portal sekarang</strong>.</p>'}</section>
    ${cadangan()}
    <section class="panel sempit-panel"><h2>Karya contoh</h2><p class="jarak">${contoh ? `Ada ${contoh} karya contoh yang ditandai di kolom contoh. Hapus sebelum portal dipakai sungguhan.` : 'Muat 42 karya rekaan untuk keperluan presentasi. Semuanya ditandai dan bisa dihapus sekaligus.'}</p><button class="tbl ${contoh ? 'bahaya-garis' : ''}" type="button" id="contoh">${contoh ? 'Hapus karya contoh' : 'Muat karya contoh'}</button></section>
    <section class="panel sempit-panel"><h2>Gambar tampilan</h2><p>Semua gambar punya ilustrasi bawaan. Gambar buatan sendiri akan menggantikannya begitu disimpan di folder <strong>aset/gambar</strong>.</p><div class="aset-kisi"><div><b>${ASET.length}</b>slot gambar</div><div><b>${ASET.filter((x) => x.prioritas === 1).length}</b>disarankan lebih dulu</div><div><b id="ada">0</b>sudah terpasang</div></div><a class="tbl" href="../aset/prompt/prompt-gambar.html">${ikon('gambar')}Buka prompt gambar</a></section>
    ${S.contoh ? '<section class="panel sempit-panel"><h2>Atur ulang mode contoh</h2><p class="jarak">Menghapus semua karya kiriman, akun tambahan, dan perubahan di perangkat ini, lalu memuat kembali data contoh.</p><button class="tbl bahaya-garis" type="button" id="reset">Atur ulang mode contoh</button></section>' : ''}`;
  /* hitung gambar yang sudah ada di folder aset */
  let n = 0;
  ASET.forEach((x) => { const coba = (f) => { if (!f.length) return; const i = new Image(); i.onload = () => { $('#ada').textContent = ++n; }; i.onerror = () => coba(f.slice(1)); i.src = `../aset/gambar/${x.berkas}.${f[0]}`; }; coba(['webp', 'png', 'jpg']); });
  const f = $('#f-set'), e = f.elements;
  f.onsubmit = async (ev) => { ev.preventDefault(); const b = $('button', f), lama = b.innerHTML; if (await U.tekan(b, 'Menyimpan…', () => S.ubah('simpanPengaturan', { target: e.jumlah.value, terima: e.terima.checked, pengumuman: e.pengumuman.value }))) { b.disabled = false; b.innerHTML = lama; U.pesan('Pengaturan disimpan'); } };
  const c = $('#contoh');
  c.onclick = async () => {
    if (contoh && !await U.tanya({ judul: 'Hapus karya contoh?', isi: `${contoh} karya contoh dihapus. Karya kiriman guru tidak terpengaruh.`, ya: 'Hapus karya contoh', bahaya: true })) return;
    let h;
    if (!await U.tekan(c, contoh ? 'Menghapus…' : 'Memuat…', async () => { if (contoh) h = await S.ubah('hapusContoh', {}); else { if (!window.CONTOH) await U.skrip('js/data/contoh.js'); h = await S.ubah('imporContoh', { karya: D.buatContoh(Date.now()) }); } })) return;
    U.titip(contoh ? `${h.jumlah} karya contoh dihapus` : `${h.jumlah} karya contoh dimuat`); location.reload();
  };
  const r = $('#reset');
  if (r) r.onclick = async () => { if (!await U.tanya({ judul: 'Atur ulang mode contoh?', isi: 'Semua kiriman dan perubahan di perangkat ini akan dihapus.', ya: 'Atur ulang mode contoh', bahaya: true })) return; await Api.ulangContoh(); S.lupakanSesi(); S.hapusDraf(); U.titip('Data contoh dimuat kembali'); location.href = '../halaman/masuk.html'; };
});
