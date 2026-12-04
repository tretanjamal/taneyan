/* Halaman sekolah: guru dan karya terbit dari satu sekolah resmi (?npsn=).
   Tanpa npsn: daftar sekolah yang gurunya sudah berkarya, per kecamatan. */
Kerangka.publik(async function () {
  'use strict';
  const { $, esc, angka, ke, kartu, kosong, param, alamat } = U, wadah = $('#wadah'), npsn = param.get('npsn') || '';
  wadah.innerHTML = '<p class="bantu">Memuat daftar sekolah…</p>';
  await Sekolah.muat();
  /* karya terbit dikelompokkan ke sekolah resmi menurut tulisan sekolah dan kecamatan gurunya */
  const per = new Map();
  S.terbit().forEach((k) => { const s = Sekolah.cari(k.guru.sekolah, k.guru.kecamatan); if (s) per.set(s, (per.get(s) || []).concat(k)); });
  const guruDari = (l) => { const g = new Map(); l.forEach((k) => { const i = k.kreator || k.guru.nama; const x = g.get(i) || { k, n: 0, dipakai: 0 }; x.n++; x.dipakai += k.dilihat || 0; if (k.tglTerbit > x.k.tglTerbit) x.k = k; g.set(i, x); }); return [...g.values()].sort((a, b) => b.n - a.n || a.k.guru.nama.localeCompare(b.k.guru.nama)); };
  const remah = (akhir) => `<nav aria-label="Remah roti"><ol class="remah"><li><a href="../index.html">Beranda</a></li>${akhir ? `<li><a href="${ke('halaman/sekolah.html')}">Sekolah</a></li><li aria-current="page">${esc(akhir)}</li>` : '<li aria-current="page">Sekolah</li>'}</ol></nav>`;
  const lencana = `<span class="lambang-sekolah" aria-hidden="true">${ikon('sekolah')}</span>`;
  const kanonik = (q) => { if (S.contoh) $('meta[name=robots]').content = 'noindex'; else document.head.insertAdjacentHTML('beforeend', `<link rel="canonical" href="https://yukmain.id/taneyan/halaman/sekolah.html${q}">`); };

  if (npsn) return satuSekolah();
  return direktori();

  function satuSekolah() {
    const s = Sekolah.semua().find((x) => x.npsn === npsn);
    if (!s) { document.title = 'Sekolah tidak ditemukan, Taneyan'; $('meta[name=robots]').content = 'noindex'; wadah.innerHTML = kosong('Sekolah tidak ditemukan', 'NPSN ini tidak ada di daftar sekolah Kabupaten Sampang.', ke('halaman/sekolah.html'), 'Lihat semua sekolah'); return; }
    const l = (per.get(s) || []).slice().sort((a, b) => b.tglTerbit - a.tglTerbit), g = guruDari(l), dipakai = l.reduce((n, k) => n + (k.dilihat || 0), 0);
    document.title = s.nama + ', sekolah di Taneyan';
    $('meta[name=description]').content = l.length ? `${l.length} karya pembelajaran dari ${g.length} guru ${s.nama}, Kecamatan ${s.kecamatan}, Kabupaten Sampang.` : `${s.nama}, Kecamatan ${s.kecamatan}, Kabupaten Sampang.`;
    if (!l.length || l.every((k) => k.contoh)) $('meta[name=robots]').content = 'noindex'; else kanonik('?npsn=' + encodeURIComponent(npsn));
    wadah.innerHTML = remah(s.nama) + `<section class="profil-kepala kreator">${lencana}<div><p class="kreator-label">Sekolah</p><h1>${esc(s.nama)}</h1><p>${esc(s.bentuk)} ${s.negeri ? 'negeri' : 'swasta'}, Kecamatan ${esc(s.kecamatan)}. NPSN ${esc(s.npsn)}</p></div>
      <div class="profil-aksi"><button class="tbl" type="button" id="salin">${ikon('salin')}Salin tautan</button><a class="tbl wa" href="https://wa.me/?text=${encodeURIComponent(`Karya guru ${s.nama} di Taneyan\n${location.href}`)}" target="_blank" rel="noopener noreferrer">${ikon('wa')}Bagikan</a></div></section>`
      + (l.length ? `<dl class="profil-angka"><div><dt>Guru berkarya</dt><dd>${angka(g.length)}</dd></div><div><dt>Karya terbit</dt><dd>${angka(l.length)}</dd></div><div><dt>Dipakai di kelas</dt><dd>${angka(dipakai)}</dd></div></dl>
        <section class="bagian-kreator"><div class="kepala-bagian"><h2>Guru (${angka(g.length)})</h2></div><ul class="daftar-guru-sekolah">${g.map((x) => { const isi = `${U.foto(x.k)}<span><strong>${esc(x.k.guru.nama)}</strong><small>${angka(x.n)} karya, dipakai ${angka(x.dipakai)} kali</small></span>`; return `<li>${x.k.kreator ? `<a href="${ke('halaman/kreator.html', { id: x.k.kreator })}">${isi}</a>` : `<div>${isi}</div>`}</li>`; }).join('')}</ul></section>
        <section class="bagian-kreator"><div class="kepala-bagian"><h2>Semua karya (${angka(l.length)})</h2></div><div class="kisi">${l.map(kartu).join('')}</div></section>`
        : `<section class="panel ajak-sekolah"><h2>Belum ada karya terbit dari sekolah ini</h2><p>Bapak/Ibu guru ${esc(s.nama)} bisa menjadi yang pertama. Kirim gim, video, atau perencanaan pembelajaran buatan sendiri agar bisa dipakai guru lain di Sampang.</p><a class="tbl utama" href="${ke('halaman/kirim.html')}">${ikon('kirim')}Kirim karya</a></section>`);
    $('#salin').onclick = () => U.salin(location.href, 'Tautan disalin');
  }

  function direktori() {
    const ada = [...per.entries()].filter(([, l]) => l.some((k) => !k.contoh) || S.contoh);
    document.title = 'Sekolah yang berkarya, Taneyan';
    $('meta[name=description]').content = `${ada.length} sekolah di Kabupaten Sampang yang gurunya sudah berbagi karya pembelajaran di Taneyan.`;
    kanonik('');
    let cari = param.get('cari') || '';
    wadah.innerHTML = remah('') + `<header class="kepala-halaman"><h1>Sekolah yang berkarya</h1><p>${angka(ada.length)} dari ${angka(Sekolah.semua().length)} sekolah di Kabupaten Sampang sudah punya guru yang berbagi karya. Cari sekolah Bapak/Ibu, termasuk yang belum berkarya.</p></header>
      <form class="cari-sekolah" role="search" onsubmit="return false"><label for="cari-sekolah">Cari sekolah</label><input id="cari-sekolah" type="search" placeholder="Nama sekolah atau NPSN" autocomplete="off" value="${esc(cari)}"></form><div id="hasil"></div>`;
    const hasil = $('#hasil');
    const baris = (s, l) => `<li><a href="${ke('halaman/sekolah.html', { npsn: s.npsn })}"><span><strong>${esc(s.nama)}</strong><small>${esc(s.bentuk)} ${s.negeri ? 'negeri' : 'swasta'}, NPSN ${esc(s.npsn)}</small></span>${l ? `<b>${angka(guruDari(l).length)} guru, ${angka(l.length)} karya</b>` : '<em>Belum berkarya</em>'}</a></li>`;
    function gambar() {
      const q = cari.trim().toLowerCase();
      if (q.length >= 3) {
        const l = Sekolah.semua().filter((s) => s.nama.toLowerCase().includes(q) || s.npsn.includes(q)).sort((a, b) => (per.has(b) - per.has(a)) || a.nama.localeCompare(b.nama, 'id', { numeric: true })).slice(0, 60);
        hasil.innerHTML = l.length ? `<ul class="daftar-sekolah">${l.map((s) => baris(s, per.get(s))).join('')}</ul>` : '<p class="bantu">Tidak ada sekolah dengan nama itu.</p>';
        return;
      }
      hasil.innerHTML = D.KECAMATAN.map((kec) => { const l = ada.filter(([s]) => s.kecamatan === kec).sort((a, b) => b[1].length - a[1].length || a[0].nama.localeCompare(b[0].nama, 'id', { numeric: true }));
        return `<section class="bagian-kreator"><div class="kepala-bagian"><h2>Kecamatan ${esc(kec)} <small>${angka(l.length)} sekolah</small></h2></div>${l.length ? `<ul class="daftar-sekolah">${l.map(([s, x]) => baris(s, x)).join('')}</ul>` : '<p class="bantu">Belum ada sekolah yang berkarya. Ayo jadi yang pertama.</p>'}</section>`; }).join('');
    }
    let jeda = 0;
    $('#cari-sekolah').oninput = (e) => { cari = e.target.value; clearTimeout(jeda); jeda = setTimeout(() => { alamat({ cari }); gambar(); }, 250); };
    gambar();
  }
}, document.getElementById('wadah'));
