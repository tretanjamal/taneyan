Kerangka.publik(async function () {
  'use strict';
  const { $, esc, angka, tgl, ke, kartu, kosong, param, jenis } = U, wadah = $('#wadah');
  let k = null;
  try { k = await S.detail(param.get('id')); } catch (e) { if (e.galat !== 'tidak_ada') throw e; }
  if (!k) { wadah.innerHTML = `<div class="isi">${kosong('Karya tidak ditemukan', 'Karya ini belum terbit atau sudah ditarik. Coba cari karya lain.', ke('halaman/jelajah.html'), 'Jelajahi karya')}</div>`; document.title = 'Karya tidak ditemukan, Taneyan'; $('meta[name=robots]').content = 'noindex'; return; }
  document.title = k.judul + ', Taneyan';
  /* mesin pencari: alamat utama di yukmain.id, karya contoh tidak diindeks */
  $('meta[name=description]').content = k.deskripsi;
  if (k.contoh || S.contoh) $('meta[name=robots]').content = 'noindex';
  else document.head.insertAdjacentHTML('beforeend', `<link rel="canonical" href="https://yukmain.id/taneyan/halaman/karya.html?id=${esc(k.id)}">`);
  const mirip = S.terbit().filter((x) => x.id !== k.id).map((x) => [x, (x.mapel === k.mapel) * 3 + (x.jenjang === k.jenjang) * 2 + (x.jenis !== k.jenis) + (x.topik === k.topik) * 4]).sort((a, b) => b[1] - a[1]).slice(0, 4).map((x) => x[0]);
  const r = [['Mata pelajaran', k.mapel], ['Fase', D.FASE_KET[k.kelas] || k.kelas], ['Topik', k.topik], ['Dibuat dengan', k.isi.alat], ['Durasi', k.isi.durasi], ['Terbit', tgl(k.tglTerbit)]].filter((x) => x[1]);
  wadah.innerHTML = `<nav aria-label="Remah roti"><ol class="remah"><li><a href="../index.html">Beranda</a></li><li><a href="${ke('halaman/jelajah.html', { jenis: k.jenis })}">${D.JENIS[k.jenis].nama}</a></li><li aria-current="page">${esc(k.judul)}</li></ol></nav>
    <div class="detail"><div><div id="isi" class="panggung ${k.jenis}"></div><div class="aksi" id="aksi"></div></div>
    <aside>${jenis(k.jenis)}<h1>${esc(k.judul)}</h1><a class="pembuat" href="${ke('halaman/kreator.html', { id: k.kreator || '' })}" title="Lihat semua karya ${esc(k.guru.nama)}">${U.foto(k)}<span><strong>${esc(k.guru.nama)}</strong><span>${esc(k.guru.sekolah)}<br>Kecamatan ${esc(k.guru.kecamatan)}</span><span class="lihat-kreator">Lihat semua karyanya ${ikon('lanjut')}</span></span></a>
    <p>${esc(k.deskripsi)}</p><dl class="rincian">${r.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
    <h2>Tujuan pembelajaran</h2><p>${esc(k.tujuan)}</p>${k.isi.petunjuk ? `<h2>Petunjuk untuk guru</h2><p>${esc(k.isi.petunjuk)}</p>` : ''}
    <p class="dilihat">${ikon('mata')}<span><strong id="jml-lihat">${angka(k.dilihat || 0)}</strong> kali dilihat</span></p><div class="pakai"><p><strong id="jml">${angka(k.dipakai)}</strong> guru sudah memakainya di kelas</p><button class="tbl" id="pakai" type="button"></button></div><p class="lisensi">${esc(D.LISENSI[k.lisensi])}</p></aside></div>
    <section class="bagian"><div class="kepala-bagian"><h2>Cocok dipakai bersama</h2></div><div class="kisi">${mirip.map(kartu).join('')}</div></section>`;
  const isi = $('#isi'), tp = $('#pakai');
  Penampil.tampil(isi, k);
  const aksi = [k.isi.sumber === 'formulir' ? ['cetak', 'Cetak atau simpan PDF', () => window.print()] : ['layar', 'Layar penuh', () => isi.requestFullscreen && isi.requestFullscreen().catch(() => U.pesan('Peramban ini tidak mengizinkan layar penuh.', true))], ['salin', 'Salin tautan', () => U.salin(U.tautanKarya(k), 'Tautan disalin')]];
  $('#aksi').innerHTML = `<a class="tbl wa" href="${U.wa(k)}" target="_blank" rel="noopener noreferrer">${ikon('wa')}Bagikan ke WhatsApp</a>`;
  aksi.forEach(([i, t, f]) => { const b = document.createElement('button'); b.className = 'tbl'; b.type = 'button'; b.innerHTML = ikon(i) + t; b.onclick = f; $('#aksi').append(b); });
  const segar = () => { const s = S.sudahPakai(k.id); tp.disabled = s; tp.innerHTML = s ? ikon('cek') + 'Sudah kamu tandai' : 'Saya sudah memakainya'; $('#jml').textContent = angka(k.dipakai); };
  tp.onclick = async () => { if (await U.tekan(tp, 'Menyimpan…', async () => { k.dipakai = await S.pakai(k.id); })) segar(); };
  segar();
  if (!k.kreator) { const p = $('.pembuat'); p.removeAttribute('href'); $('.lihat-kreator').remove(); }
  if (!k.contoh) S.lihat(k.id).then((n) => { if (n !== null) $('#jml-lihat').textContent = angka(n); });
}, document.getElementById('wadah'));
