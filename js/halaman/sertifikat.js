/* Sertifikat karya terbit. Data diambil langsung dari Taneyan, sehingga halaman ini sekaligus menjadi bukti keaslian:
   kode QR di sertifikat membuka halaman ini, dan karya yang ditarik tidak lagi punya sertifikat.
   Lembar sertifikatnya hanya ditampilkan kepada akun pemilik karya; orang lain melihat keterangan keasliannya saja. */
Kerangka.publik(async function () {
  'use strict';
  const { $, esc, tgl, ke, kosong, param } = U, wadah = $('#wadah');
  let k = null;
  try { k = await S.detail(param.get('id')); } catch (e) { if (e.galat !== 'tidak_ada') throw e; }
  if (!k || !k.tglTerbit) {
    document.title = 'Sertifikat tidak ditemukan, Taneyan';
    wadah.innerHTML = kosong('Sertifikat tidak ditemukan', 'Karya ini belum terbit atau sudah ditarik, sehingga sertifikatnya tidak berlaku.', ke('halaman/jelajah.html'), 'Jelajahi karya');
    return;
  }
  const alamat = new URL(ke('halaman/sertifikat.html', { id: k.id }), location.href).href;
  const nomor = `TNY/${new Date(k.tglTerbit).getFullYear()}/${k.id}`;
  const jenjang = (D.JENJANG[k.jenjang] || {}).nama || k.jenjang;
  const sesi = S.kontributor(), nama = U.namaRapi(k.guru.nama);
  let pemilik = false;
  /* pemilik dipastikan oleh server, bukan dari catatan di peramban */
  if (sesi && sesi.profil && sesi.profil.id === k.kreator) try { pemilik = (await S.saya()).karya.some((x) => x.id === k.id); } catch (e) { if (e.galat !== 'sesi_kontributor') throw e; }
  if (!pemilik) {
    const masuk = S.kontributor();
    document.title = `Sertifikat ${k.judul}, Taneyan`;
    wadah.innerHTML = `<section class="sert-cek"><span class="sert-tanda">${ikon('cek')}</span><h1>Sertifikat ini sah</h1><p>Tercatat di Taneyan dengan nomor ${esc(nomor)}.</p>
      <dl class="rincian"><div><dt>Guru</dt><dd>${esc(nama)}</dd></div><div><dt>Sekolah</dt><dd>${esc(k.guru.sekolah)}</dd></div><div><dt>Karya</dt><dd>${esc(k.judul)}</dd></div><div><dt>Terbit</dt><dd>${tgl(k.tglTerbit)}</dd></div></dl>
      <a class="tbl utama" href="${ke('halaman/karya.html', { id: k.id })}">Lihat karya</a>
      <p class="bantu">${masuk ? 'Sertifikat hanya bisa diunduh dengan akun pemilik karya.' : `Pemilik karya ini? <a href="${ke('halaman/akun.html', { lanjut: 'sertifikat.html?id=' + k.id })}">Masuk untuk mengunduh</a>`}</p></section>`;
    return;
  }
  let qr = '';
  try { const q = qrcode(0, 'M'); q.addData(alamat); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true, alt: 'Kode QR verifikasi sertifikat' }); } catch (e) { /* sertifikat tetap tampil tanpa QR */ }
  document.title = `Sertifikat ${k.judul}, Taneyan`;
  wadah.innerHTML = `<div class="sertifikat-alat">
      <p class="sah">${ikon('cek')}<span><strong>Sertifikat sah.</strong> Data di bawah diambil langsung dari Taneyan: karya ini terbit pada ${tgl(k.tglTerbit)}.</span></p>
      <div class="aksi"><button class="tbl utama" type="button" id="cetak">${ikon('unduh')}Cetak atau simpan PDF</button><a class="tbl" href="${ke('halaman/karya.html', { id: k.id })}">Lihat karya</a></div>
      <p class="bantu">Di HP: ketuk Cetak atau simpan PDF, lalu pilih <b>Simpan sebagai PDF</b>. Pilih ukuran kertas A4 mendatar.</p>
    </div>
    <div class="sertifikat-gulir"><article class="sertifikat" aria-label="Sertifikat karya">
      <div class="sert-bingkai">
        <header class="sert-kepala"><img src="${U.akar}aset/logo/logo-taneyan.svg" alt="Taneyan" height="54"><span class="sert-nomor">No. ${esc(nomor)}</span></header>
        <p class="sert-jenis">Sertifikat Karya Terbit</p>
        <p class="sert-kecil">Diberikan kepada</p>
        <h1 class="sert-nama">${esc(nama)}</h1>
        <p class="sert-sekolah">${esc(k.guru.sekolah)}${k.guru.kecamatan ? `, Kecamatan ${esc(k.guru.kecamatan)}` : ''}</p>
        <p class="sert-kecil">atas karya ${esc(D.JENIS[k.jenis].nama)} berjudul</p>
        <h2 class="sert-judul">“${esc(k.judul)}”</h2>
        <p class="sert-kecil">${esc(k.mapel)}, ${esc(k.kelas)}, ${esc(jenjang)}. Telah diperiksa kurator dan diterbitkan di Taneyan pada ${tgl(k.tglTerbit)}.</p>
        <footer class="sert-kaki">
          <div class="sert-qr">${qr}<span>Pindai untuk memeriksa keaslian sertifikat</span></div>
          <div class="sert-ttd"><span>${tgl(k.tglTerbit)}</span><strong>Jamaluddin</strong><span>Pengelola Taneyan</span></div>
        </footer>
      </div>
    </article></div>`;
  $('#cetak').onclick = () => window.print();
});
