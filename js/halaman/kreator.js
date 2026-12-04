/* Halaman kreator: semua karya terbit dari satu guru. */
Kerangka.publik(async function () {
  'use strict';
  const { $, esc, angka, ke, kartu, kosong, param, jenis } = U, wadah = $('#wadah'), id = param.get('id') || '';
  const l = id ? S.terbit().filter((k) => k.kreator === id).sort((a, b) => b.tglTerbit - a.tglTerbit) : [];
  if (!l.length) {
    document.title = 'Kreator tidak ditemukan, Taneyan';
    wadah.innerHTML = kosong('Kreator tidak ditemukan', 'Belum ada karya terbit dari guru ini. Coba jelajahi karya lain.', ke('halaman/jelajah.html'), 'Jelajahi karya');
    return;
  }
  const t = l[0], g = t.guru, jumlah = (f) => l.reduce((n, k) => n + (k[f] || 0), 0);
  const perJenis = Object.keys(D.JENIS).map((j) => [j, l.filter((k) => k.jenis === j).length]).filter((x) => x[1]);
  const mapel = [...new Set(l.map((k) => k.mapel))];
  document.title = g.nama + ', kreator di Taneyan';
  $('meta[name=description]').content = `${l.length} karya pembelajaran ${g.nama}, ${g.sekolah}, Kecamatan ${g.kecamatan}, Kabupaten Sampang.`;
  if (S.contoh || l.every((k) => k.contoh)) $('meta[name=robots]').content = 'noindex';
  else document.head.insertAdjacentHTML('beforeend', `<link rel="canonical" href="https://yukmain.id/taneyan/halaman/kreator.html?id=${encodeURIComponent(id)}">`);
  wadah.innerHTML = `<nav aria-label="Remah roti"><ol class="remah"><li><a href="../index.html">Beranda</a></li><li><a href="${ke('halaman/jelajah.html')}">Jelajahi karya</a></li><li aria-current="page">${esc(g.nama)}</li></ol></nav>
    <section class="profil-kepala kreator">${U.foto(t)}<div><p class="kreator-label">Kreator</p><h1>${esc(g.nama)}</h1><p><span id="nama-sekolah">${esc(g.sekolah)}</span>, Kecamatan ${esc(g.kecamatan)}</p><p class="kreator-jenis">${perJenis.map(([j, n]) => `${jenis(j)}<b>${n}</b>`).join('')}</p></div>
      <div class="profil-aksi"><button class="tbl" type="button" id="salin">${ikon('salin')}Salin tautan</button><a class="tbl wa" href="https://wa.me/?text=${encodeURIComponent(`Karya pembelajaran ${g.nama} (${g.sekolah}) di Taneyan\n${location.href}`)}" target="_blank" rel="noopener noreferrer">${ikon('wa')}Bagikan</a></div></section>
    <dl class="profil-angka"><div><dt>Karya terbit</dt><dd>${angka(l.length)}</dd></div><div><dt>Dipakai di kelas</dt><dd>${angka(jumlah('dilihat'))}</dd></div><div><dt>Mata pelajaran</dt><dd>${angka(mapel.length)}</dd></div></dl>
    <section class="bagian-kreator"><div class="kepala-bagian"><h2>Semua karya (${angka(l.length)})</h2></div><div class="kisi">${l.map(kartu).join('')}</div></section>`;
  $('#salin').onclick = () => U.salin(location.href, 'Tautan disalin');
  if (window.Sekolah) Sekolah.muat().then(() => { const s = Sekolah.cari(g.sekolah, g.kecamatan); if (s) $('#nama-sekolah').innerHTML = `<a href="${ke('halaman/sekolah.html', { npsn: s.npsn })}">${esc(g.sekolah)}</a>`; }).catch(() => {});
}, document.getElementById('wadah'));
