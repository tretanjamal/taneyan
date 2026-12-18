Kerangka.publik(async function () {
  'use strict';
  const { $, esc, angka, tgl, ke, kartu, kosong, param, jenis } = U, wadah = $('#wadah');
  let k = null;
  try { k = await S.detail(param.get('id')); } catch (e) { if (e.galat !== 'tidak_ada') throw e; }
  if (!k) { wadah.innerHTML = `<div class="isi">${kosong('Karya tidak ditemukan', 'Karya ini belum terbit atau sudah ditarik. Coba cari karya lain.', ke('halaman/jelajah.html'), 'Jelajahi karya', 'h1')}</div>`; document.title = 'Karya tidak ditemukan, Taneyan'; $('meta[name=robots]').content = 'noindex'; return; }
  U.mesin(`${k.judul}, ${k.mapel} ${k.kelas}`, String(k.deskripsi || '').slice(0, 160), k.contoh ? '' : 'karya?id=' + k.id);
  const mirip = S.terbit().filter((x) => x.id !== k.id).map((x) => [x, (x.mapel === k.mapel) * 3 + (x.jenjang === k.jenjang) * 2 + (x.jenis !== k.jenis) + (x.topik === k.topik) * 4]).sort((a, b) => b[1] - a[1]).slice(0, 4).map((x) => x[0]);
  /* tantangan yang diikuti karya ini, bila tantangannya masih ada */
  function tantangan() {
    const t = S.tantangan().find((x) => x.id === k.tantangan); if (!t) return '';
    const pilih = (t.terpilih || []).includes(k.id);
    return `<a class="lencana-tantangan${pilih ? ' terpilih' : ''}" href="${ke('halaman/tantangan.html', { id: t.id })}">${ikon(pilih ? 'bintang' : 'bendera')}<span>${pilih ? 'Karya terpilih' : 'Ikut tantangan'}<strong>${esc(t.judul)}</strong></span></a>`;
  }
  const r = [['Mata pelajaran', k.mapel], ['Fase', D.FASE_KET[k.kelas] || k.kelas], ['Topik', k.topik], ['Dibuat dengan', k.isi.alat], ['Durasi', k.isi.durasi], ['Terbit', tgl(k.tglTerbit)]].filter((x) => x[1]);
  wadah.innerHTML = `<nav class="remah-karya" aria-label="Remah roti"><ol class="remah"><li><a href="../index.html">Beranda</a></li><li><a href="${ke('halaman/jelajah.html', { jenis: k.jenis })}">${D.JENIS[k.jenis].nama}</a></li><li aria-current="page">${esc(k.judul)}</li></ol></nav>
    <div class="detail"><header class="karya-kepala">${jenis(k.jenis)}<h1>${esc(k.judul)}</h1><a class="pembuat" href="${ke('halaman/kreator.html', { id: k.kreator || '' })}" title="Lihat semua karya ${esc(U.namaRapi(k.guru.nama))}">${U.foto(k)}<span><strong>${esc(U.namaRapi(k.guru.nama))}</strong><span>${esc(k.guru.sekolah)}<br>Kecamatan ${esc(k.guru.kecamatan)}</span><span class="lihat-kreator">Lihat semua karyanya ${ikon('lanjut')}</span></span></a></header>
    <div class="karya-isi"><div id="isi" class="panggung ${k.jenis}"></div><div class="aksi" id="aksi"></div></div>
    <aside><p>${esc(k.deskripsi)}</p><dl class="rincian">${r.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
    <h2>Tujuan pembelajaran</h2><p>${esc(k.tujuan)}</p>${k.isi.petunjuk ? `<h2>Petunjuk untuk guru</h2><p>${esc(k.isi.petunjuk)}</p>` : ''}
    ${tantangan()}<div class="pakai"${k.dilihat ? '' : ' hidden'}><p><strong id="jml">${angka(k.dilihat || 0)}</strong> kali dikunjungi</p></div><p class="lisensi">${esc(D.LISENSI[k.lisensi])}</p></aside></div>
    <section class="bagian cerita-kelas" id="cerita"><div class="kepala-bagian"><h2>Cerita dari kelas</h2><a href="${ke('halaman/galeri.html', { karya: k.id })}#unggah">Unggah foto kelas</a></div><div id="cerita-isi"></div></section>
    <section class="bagian"><div class="kepala-bagian"><h2>Cocok dipakai bersama</h2></div><div class="kisi">${mirip.map(kartu).join('')}</div></section>`;
  const isi = $('#isi');
  let tautan = U.tautanTerbaik(k);
  Penampil.tampil(isi, k);
  const diLuar = k.isi.sumber === 'tautan' && isi.classList.contains('luar'); /* hanya bisa dibuka di situsnya, jadi tidak ada yang perlu dibesarkan */
  /* iPhone tidak punya layar penuh untuk halaman, jadi bingkainya dibesarkan menutupi layar dengan tombol Tutup */
  /* di HP, MPI dan video dibuka mendatar. Android memutar layarnya; iPhone tidak mengizinkan, jadi isinya yang diputar (kelas putar). */
  const mendatar = k.jenis !== 'rpm' && matchMedia('(pointer:coarse)').matches;
  const besar = () => {
    const t = document.createElement('button'), tutup = () => { isi.classList.remove('penuh', 'putar'); document.body.classList.remove('diam'); t.remove(); removeEventListener('keydown', esk); $('#aksi .utama').focus(); }, esk = (e) => { if (e.key === 'Escape') tutup(); };
    t.type = 'button'; t.className = 'tutup-penuh' + (mendatar ? ' putar' : ''); t.innerHTML = ikon('silang') + 'Tutup'; t.onclick = tutup; addEventListener('keydown', esk);
    isi.classList.add('penuh'); if (mendatar) isi.classList.add('putar'); document.body.classList.add('diam'); document.body.append(t); t.focus();
  };
  /* berlaku juga untuk tombol layar penuh milik pemutar video */
  if (mendatar) document.addEventListener('fullscreenchange', async () => {
    const f = document.fullscreenElement; if (!f || !isi.contains(f)) return;
    try { await screen.orientation.lock('landscape'); } catch (e) { if (document.fullscreenElement === isi && matchMedia('(orientation:portrait)').matches) { await document.exitFullscreen(); besar(); } }
  });
  function layarPenuh() {
    if (isi.requestFullscreen) isi.requestFullscreen().catch(besar); else besar();
  }
  const aksi = [k.isi.sumber === 'formulir' ? ['cetak', 'Cetak atau simpan PDF', () => window.print()] : ['layar', 'Layar penuh', layarPenuh], ['salin', '<span>Salin<span class="lebih"> tautan</span></span>', () => U.salin(tautan, 'Tautan disalin')]];
  /* sertifikat hanya untuk pemilik karya */
  const akunSaya = S.kontributor(), milikSaya = !!(akunSaya && akunSaya.profil && akunSaya.profil.id === k.kreator);
  $('#aksi').innerHTML = `<a class="tbl wa" href="${U.wa(k)}" target="_blank" rel="noopener noreferrer">${ikon('wa')}<span>Bagikan<span class="lebih"> ke WhatsApp</span></span></a>${milikSaya ? `<a class="tbl" href="${ke('halaman/sertifikat.html', { id: k.id })}">${ikon('unduh')}Sertifikat</a>` : ''}`;
  // karya yang baru terbit belum punya halaman bagikan sampai situs diterbitkan ulang
  if (!S.contoh) fetch(U.tautanBagikan(k), { method: 'HEAD', cache: 'no-store' }).then((r) => { const a = $('#aksi a.wa'); if (r.ok) { tautan = U.tautanBagikan(k); if (a) a.href = U.wa(k, tautan); } }).catch(() => {});
  if (diLuar) aksi.shift();
  aksi.forEach(([i, t, f]) => { const b = document.createElement('button'); b.className = 'tbl'; b.type = 'button'; b.innerHTML = ikon(i) + t; b.onclick = f; if (i === 'salin') $('#aksi').append(b); else { b.classList.add('utama'); $('#aksi').prepend(b); } });
  /* simpan di HP: isi karya dan berkasnya tetap bisa dibuka saat tidak ada sinyal */
  if (S.luring.bisa() && S.luring.cocok(k) && !k.contoh) {
    const b = document.createElement('button'), tulis = () => { const ada = S.luring.ada(k.id); b.innerHTML = ikon(ada ? 'cek' : 'unduh') + (ada ? 'Tersimpan di HP ini' : 'Simpan untuk tanpa internet'); b.setAttribute('aria-pressed', ada); b.classList.toggle('tersimpan', ada); b.disabled = false; };
    b.type = 'button'; b.className = 'tbl simpan-luring'; tulis();
    b.onclick = async () => {
      if (S.luring.ada(k.id)) {
        if (!await U.tanya({ judul: 'Hapus dari HP ini?', isi: 'Karya ini tidak bisa lagi dibuka tanpa internet. Saat ada sinyal tetap bisa dibuka seperti biasa.', ya: 'Hapus dari HP' })) return;
        await S.luring.hapus(k.id); U.pesan('Karya dihapus dari HP ini.'); tulis(); return;
      }
      if (await U.tekan(b, 'Menyimpan…', () => S.luring.simpan(k, S.terbit().find((x) => x.id === k.id) || k))) U.pesan('Tersimpan. Buka dari Beranda kapan saja, juga saat tidak ada internet.');
      tulis();
    };
    $('#aksi').append(b);
  }
  if (!k.kreator) { const p = $('.pembuat'); p.removeAttribute('href'); $('.lihat-kreator').remove(); }
  /* tautan ke halaman sekolah bila sekolahnya ada di daftar resmi */
  if (window.Sekolah) Sekolah.muat().then(() => { const s = Sekolah.cari(k.guru.sekolah, k.guru.kecamatan); if (s) $('.detail aside').insertAdjacentHTML('afterbegin', `<a class="ke-sekolah" href="${ke('halaman/sekolah.html', { npsn: s.npsn })}">${ikon('sekolah')}Karya lain dari ${esc(s.nama)}</a>`); }).catch(() => {});
  if (!k.contoh) S.lihat(k.id).then((n) => { if (n) { $('#jml').textContent = angka(n); $('.pakai').hidden = false; } });
  cerita();
  /* isi tampil dari salinan statis: pastikan karyanya masih terbit dan ceritanya terbaru */
  if (k.segar) k.segar.then((n) => { if (JSON.stringify(n.cerita) !== JSON.stringify(k.cerita)) { k.cerita = n.cerita; cerita(); } }).catch((e) => { if (e.galat === 'tidak_ada') { S.lupakanPublik(); location.reload(); } });

  /* Cerita guru lain yang sudah memakai karya ini. Tampil setelah diperiksa admin. */
  function cerita() {
    const l = k.cerita || [], akun = S.kontributor(), p = akun && akun.profil, milik = p && p.id && p.id === k.kreator;
    const daftar = l.length ? `<ul class="daftar-cerita">${l.map((c) => `<li><blockquote>${esc(c.isi)}</blockquote><p>${esc(c.nama)}<span>${esc(c.sekolah)}, ${tgl(c.t)}</span></p></li>`).join('')}</ul>`
      : '<p class="bantu">Belum ada cerita. Jadilah guru pertama yang menceritakan pengalaman memakai karya ini di kelas.</p>';
    const isian = milik ? '<p class="bantu">Cerita ditulis oleh guru lain yang memakai karya Bapak/Ibu di kelasnya.</p>'
      : `<details class="tulis-cerita"><summary class="tbl">${ikon('pena')}Tulis cerita dari kelas saya</summary><form id="f-cerita" class="formulir" novalidate>
        <p class="bantu">Ceritakan singkat bagaimana karya ini dipakai dan tanggapan murid. Cerita tampil setelah diperiksa admin.</p>
        ${p && p.nama ? `<p class="sebagai">Ditulis sebagai <b>${esc(p.nama)}</b>${p.sekolah ? `, ${esc(p.sekolah)}` : ''}</p>` : `<div class="kolom-isian"><label>Nama guru<input name="nama" maxlength="80" autocomplete="name" required></label><label>Nama sekolah<input name="sekolah" maxlength="80" autocomplete="organization" placeholder="UPTD SDN Pamolaan 2" required></label></div>`}
        <label>Cerita<textarea name="isi" rows="4" maxlength="500" required placeholder="Misalnya: saya pakai di kelas 4 untuk membuka pelajaran. Murid jadi lebih berani bertanya."></textarea></label>
        <label class="jebakan" aria-hidden="true">Situs<input name="situs" tabindex="-1" autocomplete="off"></label>
        <p class="galat" role="alert" hidden></p><button class="tbl utama" type="submit">Kirim cerita</button></form></details>`;
    $('#cerita-isi').innerHTML = daftar + isian;
    const f = $('#f-cerita'); if (!f) return;
    f.onsubmit = async (e) => {
      e.preventDefault();
      const v = (n) => (f.elements[n] ? f.elements[n].value.trim() : ''), g = $('.galat', f), b = $('button[type=submit]', f);
      const salah = f.elements.nama && !v('nama') ? 'Isi nama guru.' : f.elements.sekolah && !v('sekolah') ? 'Isi nama sekolah.' : v('isi').length < 15 ? 'Ceritakan sedikit lebih panjang, paling sedikit 15 huruf.' : '';
      g.hidden = !salah; g.textContent = salah; if (salah) return;
      await U.tekan(b, 'Mengirim…', async () => {
        await S.kirimCerita({ id: k.id, nama: v('nama'), sekolah: v('sekolah'), isi: v('isi'), situs: v('situs') });
        f.closest('details').outerHTML = `<p class="info-draf">${ikon('cek')}Terima kasih, ceritanya terkirim. Cerita tampil di sini setelah diperiksa admin.</p>`;
      });
    };
  }
}, document.getElementById('wadah'));
