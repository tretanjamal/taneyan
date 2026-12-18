Kerangka.dasbor(async function (a) {
  'use strict';
  const { $, $$, esc } = U, { kepala, main } = Dsb, p = S.pengaturan(), notif = S.notif(), contoh = S.semua().filter((k) => k.contoh).length;
  /* cadangan Spreadsheet: salinan utuh di Google Drive, dibuat mingguan oleh pemicu waktu Apps Script */
  const cadangan = () => { const c = S.cadangan(); if (!c) return '';
    return `<section class="panel sempit-panel"><h2>Cadangan Spreadsheet</h2><p class="info-cadangan ${c.mingguan ? 'ok' : ''}">${ikon(c.mingguan ? 'cek' : 'jam')}<span>${c.mingguan ? 'Cadangan mingguan aktif, setiap Minggu dini hari.' : 'Cadangan mingguan belum diaktifkan.'} ${c.terakhir ? `Cadangan terakhir ${U.lalu(c.terakhir)} (${U.tgl(c.terakhir)}).` : 'Belum ada cadangan.'}</span></p>
      <p class="jarak">Salinan utuh Spreadsheet disimpan di Google Drive pemilik, folder <strong>Taneyan: cadangan Spreadsheet</strong>. ${c.simpan} salinan terbaru disimpan, yang lebih lama dibuang ke sampah Drive.</p>
      <p class="bantu">${c.mingguan ? 'Untuk mencadangkan saat ini juga, buka Spreadsheet lalu pilih menu <strong>Taneyan &gt; Cadangkan Spreadsheet sekarang</strong>.' : 'Untuk mengaktifkan, buka Spreadsheet lalu pilih menu <strong>Taneyan &gt; Aktifkan cadangan mingguan</strong>. Google akan meminta izin sekali.'}</p></section>`; };
  const b = Object.assign({ judul: '', teks: '', tautan: '', tombol: '', sampai: '', warna: 'hijau', gambar: '' }, p.banner);
  const WARNA = [['hijau', 'Hijau'], ['biru', 'Biru'], ['kuning', 'Kuning'], ['merah', 'Merah']];
  const formBanner = `<form class="panel formulir sempit-panel" id="f-banner" novalidate><h2>Banner beranda</h2>
    <p class="bantu">Tampil di beranda portal, di bawah gambar taneyan dan di atas tantangan karya. Seluruh banner bisa diklik dan membuka tautan yang diisi. Kosongkan judul untuk menyembunyikannya.</p>
    <p class="info-banner" id="status-banner"></p>
    <label>Judul<input name="judul" maxlength="80" value="${esc(b.judul)}" placeholder="Misalnya: Lomba gim edukasi tingkat kabupaten"></label>
    <label>Keterangan singkat<input name="teks" maxlength="160" value="${esc(b.teks)}" placeholder="Boleh dikosongkan"></label>
    <label>Tautan tujuan<input name="tautan" type="url" maxlength="600" value="${esc(b.tautan)}" placeholder="https://"></label>
    <div class="dua-isian"><label>Tulisan tombol<input name="tombol" maxlength="30" value="${esc(b.tombol)}" placeholder="Selengkapnya"></label><label>Tampil sampai<input name="sampai" type="date" value="${esc(b.sampai)}"></label></div>
    <fieldset class="pilih-warna"><legend>Warna</legend>${WARNA.map(([v, t]) => `<label class="baris-radio"><input type="radio" name="warna" value="${v}" ${b.warna === v ? 'checked' : ''}><span class="contoh-warna warna-${v}"></span>${t}</label>`).join('')}</fieldset>
    <div class="isian"><label for="banner-gambar">Gambar (boleh tidak ada)</label><p class="bantu">Gambar tampil di sisi kiri banner, dipotong menjadi 8:5. Pilih JPG, PNG, atau WebP.</p><input id="banner-gambar" type="file" accept="image/jpeg,image/png,image/webp"> <button class="tbl kecil" type="button" id="hapus-gambar"${b.gambar ? '' : ' hidden'}>Hapus gambar</button></div>
    <div><p class="label-pratinjau">Pratinjau</p><div id="pratinjau-banner"></div></div>
    <p class="galat" role="alert" hidden></p>
    <div class="aksi"><button class="tbl" type="button" id="sembunyikan-banner"${b.judul ? '' : ' hidden'}>Sembunyikan banner</button><button class="tbl utama">Simpan banner</button></div></form>`;
  main.innerHTML = kepala('Pengaturan') + `<form class="panel formulir sempit-panel" id="f-set"><h2>Pengumpulan karya</h2><label>Target karya terbit per kecamatan<input name="jumlah" type="number" min="1" max="500" value="${p.target}" required></label><label>Pengumuman di bagian atas portal<input name="pengumuman" maxlength="200" value="${esc(p.pengumuman)}" placeholder="Boleh dikosongkan"></label>${notif ? `<label>Email penerima pemberitahuan<input name="surelNotif" maxlength="300" value="${esc(notif.isi)}" placeholder="nama@gmail.com"></label><p class="bantu">${!notif.siap ? 'Kirim email otomatis belum dipasang (berkas Surel.gs).' : notif.penerima.length ? `Pemberitahuan karya dan foto yang menunggu diperiksa dikirim ke <b>${notif.penerima.map(esc).join(', ')}</b>.` : 'Belum ada penerima. Isi alamat email untuk menerima pemberitahuan karya dan foto yang menunggu diperiksa.'} Paling banyak 5 alamat, dipisahkan koma.</p>` : ''}<label class="baris-radio"><input type="checkbox" name="terima" ${p.terima ? 'checked' : ''}><span>Terima kiriman karya baru</span></label><button class="tbl utama">Simpan pengaturan</button></form>
    ${formBanner}
    <section class="panel sempit-panel"><h2>Penyimpanan</h2>${S.contoh ? '<p>Situs ini berjalan dalam mode contoh. Data hanya tersimpan di peramban ini. Untuk menyambungkannya ke Spreadsheet, ikuti <strong>dokumen/pemasangan.md</strong>.</p>' : '<p>Tersambung ke Google Spreadsheet. Perubahan langsung di Spreadsheet tampil di portal paling lambat 5 menit, atau segera lewat menu <strong>Taneyan &gt; Segarkan portal sekarang</strong>.</p>'}</section>
    ${cadangan()}
    <section class="panel sempit-panel"><h2>Karya contoh</h2><p class="jarak">${contoh ? `Ada ${contoh} karya contoh yang ditandai di kolom contoh. Hapus sebelum portal dipakai sungguhan.` : 'Muat 42 karya rekaan untuk keperluan presentasi. Semuanya ditandai dan bisa dihapus sekaligus.'}</p><button class="tbl ${contoh ? 'bahaya-garis' : ''}" type="button" id="contoh">${contoh ? 'Hapus karya contoh' : 'Muat karya contoh'}</button></section>
    <section class="panel sempit-panel"><h2>Gambar tampilan</h2><p>Semua gambar punya ilustrasi bawaan. Gambar buatan sendiri akan menggantikannya begitu disimpan di folder <strong>aset/gambar</strong>.</p><div class="aset-kisi"><div><b>${ASET.length}</b>slot gambar</div><div><b>${ASET.filter((x) => x.prioritas === 1).length}</b>disarankan lebih dulu</div><div><b id="ada">0</b>sudah terpasang</div></div><a class="tbl" href="../aset/prompt/prompt-gambar.html">${ikon('gambar')}Buka prompt gambar</a></section>
    ${S.contoh ? '<section class="panel sempit-panel"><h2>Atur ulang mode contoh</h2><p class="jarak">Menghapus semua karya kiriman, akun tambahan, dan perubahan di perangkat ini, lalu memuat kembali data contoh.</p><button class="tbl bahaya-garis" type="button" id="reset">Atur ulang mode contoh</button></section>' : ''}`;
  /* hitung gambar yang sudah ada di folder aset */
  let n = 0;
  ASET.forEach((x) => { const coba = (f) => { if (!f.length) return; const i = new Image(); i.onload = () => { $('#ada').textContent = ++n; }; i.onerror = () => coba(f.slice(1)); i.src = `../aset/gambar/${x.berkas}.${f[0]}`; }; coba(x.berkas === 'halaman/bagikan' ? ['jpg'] : ['webp', 'png', 'jpg']); });
  const f = $('#f-set'), e = f.elements;
  f.onsubmit = async (ev) => { ev.preventDefault(); const b = $('button', f), lama = b.innerHTML; if (await U.tekan(b, 'Menyimpan…', () => S.ubah('simpanPengaturan', { target: e.jumlah.value, terima: e.terima.checked, pengumuman: e.pengumuman.value, surelNotif: e.surelNotif ? e.surelNotif.value : undefined }))) { b.disabled = false; b.innerHTML = lama; U.pesan('Pengaturan disimpan'); } };
  /* ---- banner beranda ---- */
  const fb = $('#f-banner'), eb = fb.elements;
  let gambarBaru = '', hapusGambar = false, simpanan = b;
  const isiBanner = () => ({ judul: eb.judul.value.trim(), teks: eb.teks.value.trim(), tautan: eb.tautan.value.trim(), tombol: eb.tombol.value.trim(), sampai: eb.sampai.value, warna: eb.warna.value || 'hijau', gambar: hapusGambar ? '' : simpanan.gambar });
  function pratinjau() {
    const x = isiBanner(), st = $('#status-banner');
    $('#pratinjau-banner').innerHTML = x.judul ? Kerangka.banner(Object.assign({}, x, { tautan: x.tautan || 'https://taneyan.com/' }), gambarBaru) : '<p class="bantu">Isi judul untuk melihat pratinjau.</p>';
    $$('#pratinjau-banner a').forEach((a) => { a.onclick = (e) => e.preventDefault(); });
    const tampil = Kerangka.bannerTampil(simpanan);
    st.className = 'info-banner' + (tampil ? ' ok' : ''); st.innerHTML = tampil ? `${ikon('cek')}Sedang tampil di beranda${simpanan.sampai ? ' sampai ' + U.tgl(simpanan.sampai) : ''}.` : simpanan.judul ? `${ikon('jam')}Tidak tampil: tanggal tampilnya sudah lewat.` : 'Belum ada banner di beranda.';
    $('#sembunyikan-banner').hidden = !simpanan.judul;
  }
  fb.addEventListener('input', async (e) => {
    if (e.target.id === 'banner-gambar') {
      const f = e.target.files[0]; if (!f) return;
      try { if (!/^image\/(jpeg|png|webp)$/.test(f.type)) throw 0; gambarBaru = await U.kecilkan(f); hapusGambar = false; $('#hapus-gambar').hidden = false; } catch (x) { e.target.value = ''; U.pesan('Gambar tidak bisa dibaca. Pilih berkas JPG, PNG, atau WebP yang lain.', true); }
    }
    pratinjau();
  });
  $('#hapus-gambar').onclick = () => { gambarBaru = ''; hapusGambar = true; $('#banner-gambar').value = ''; $('#hapus-gambar').hidden = true; pratinjau(); };
  async function kirimBanner(tombol, x, pesan) {
    const g = $('.galat', fb); g.hidden = true;
    let h;
    if (!await U.tekan(tombol, 'Menyimpan…', async () => { h = await S.ubah('simpanBanner', Object.assign({}, x, { gambar: gambarBaru, hapusGambar: hapusGambar && !gambarBaru })); })) return;
    tombol.disabled = false; tombol.innerHTML = tombol.id === 'sembunyikan-banner' ? 'Sembunyikan banner' : 'Simpan banner';
    simpanan = Object.assign({}, h.banner); gambarBaru = ''; hapusGambar = false; $('#banner-gambar').value = ''; $('#hapus-gambar').hidden = !simpanan.gambar;
    U.pesan(pesan); pratinjau();
  }
  fb.onsubmit = (e) => {
    e.preventDefault();
    const x = isiBanner(), g = $('.galat', fb);
    const salah = !x.judul ? 'Isi judul banner. Untuk menyembunyikan banner, tekan Sembunyikan banner.' : !/^https?:\/\/\S+\.\S+/.test(x.tautan) ? 'Isi tautan tujuan lengkap, diawali https://' : x.sampai && x.sampai < new Date().toLocaleDateString('sv') ? 'Tanggal tampil sampai sudah lewat.' : '';
    if (salah) { g.textContent = salah; g.hidden = false; return; }
    kirimBanner($('button.utama', fb), x, 'Banner disimpan dan tampil di beranda.');
  };
  $('#sembunyikan-banner').onclick = async () => {
    if (!await U.tanya({ judul: 'Sembunyikan banner?', isi: 'Banner hilang dari beranda. Isinya dikosongkan.', ya: 'Sembunyikan' })) return;
    eb.judul.value = ''; eb.teks.value = ''; eb.tautan.value = ''; eb.tombol.value = ''; eb.sampai.value = ''; hapusGambar = !!simpanan.gambar; gambarBaru = '';
    kirimBanner($('#sembunyikan-banner'), { judul: '', teks: '', tautan: '', tombol: '', sampai: '', warna: eb.warna.value }, 'Banner disembunyikan.');
  };
  pratinjau();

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
