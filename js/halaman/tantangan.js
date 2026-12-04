/* Tantangan karya: tema dengan tenggat dari admin. Karya ikut saat dikirim, admin memilih karya terpilih. */
Kerangka.publik(async function () {
  'use strict';
  const { $, esc, angka, ke, kartu, kosong, param, tgl } = U, wadah = $('#wadah');
  const hari = new Date().toLocaleDateString('sv'), sisa = (t) => Math.round((new Date(t.selesai) - new Date(hari)) / 864e5);
  const keadaan = (t) => t.mulai > hari ? 'nanti' : t.selesai < hari ? 'selesai' : 'jalan';
  const karya = (t) => S.terbit().filter((k) => k.tantangan === t.id).sort((a, b) => b.tglTerbit - a.tglTerbit);
  const batas = (t) => [t.jenis && D.JENIS[t.jenis] ? D.JENIS[t.jenis].nama : 'Semua jenis karya', t.jenjang && D.JENJANG[t.jenjang] ? 'jenjang ' + D.JENJANG[t.jenjang].nama : 'semua jenjang'].join(', ');
  const label = (t) => ({ jalan: sisa(t) > 0 ? `Sisa ${sisa(t)} hari` : 'Hari terakhir', nanti: `Dibuka ${tgl(t.mulai)}`, selesai: 'Sudah selesai' })[keadaan(t)];
  const l = S.tantangan().slice().sort((a, b) => ({ jalan: 0, nanti: 1, selesai: 2 })[keadaan(a)] - ({ jalan: 0, nanti: 1, selesai: 2 })[keadaan(b)] || (keadaan(a) === 'selesai' ? b.selesai.localeCompare(a.selesai) : a.selesai.localeCompare(b.selesai)));
  const id = param.get('id');
  const remah = (akhir) => `<nav aria-label="Remah roti"><ol class="remah"><li><a href="../index.html">Beranda</a></li>${akhir ? `<li><a href="${ke('halaman/tantangan.html')}">Tantangan karya</a></li><li aria-current="page">${esc(akhir)}</li>` : '<li aria-current="page">Tantangan karya</li>'}</ol></nav>`;

  if (id) {
    const t = l.find((x) => x.id === id);
    if (!t) { document.title = 'Tantangan tidak ditemukan, Taneyan'; wadah.innerHTML = kosong('Tantangan tidak ditemukan', 'Tantangan ini sudah dihapus admin. Lihat tantangan lain yang sedang berjalan.', ke('halaman/tantangan.html'), 'Lihat semua tantangan'); return; }
    const semua = karya(t), pilih = semua.filter((k) => (t.terpilih || []).includes(k.id)), lain = semua.filter((k) => !pilih.includes(k));
    const kirimKe = ke('halaman/kirim.html', Object.assign({ tantangan: t.id }, t.jenis ? { jenis: t.jenis } : {}));
    document.title = t.judul + ', tantangan karya Taneyan';
    $('meta[name=description]').content = t.deskripsi.slice(0, 160);
    wadah.innerHTML = `${remah(t.judul)}
      <section class="tantangan-kepala ${keadaan(t)}"><div><p class="tantangan-status">${ikon('bendera')}${label(t)}</p><h1>${esc(t.judul)}</h1><p class="tantangan-ket">${esc(t.deskripsi)}</p>
        <dl class="rincian"><div><dt>Periode</dt><dd>${tgl(t.mulai)} sampai ${tgl(t.selesai)}</dd></div><div><dt>Untuk</dt><dd>${esc(batas(t))}</dd></div><div><dt>Karya terbit</dt><dd>${angka(semua.length)}</dd></div></dl>
        ${keadaan(t) === 'jalan' ? `<div class="aksi"><a class="tbl utama" href="${kirimKe}">${ikon('kirim')}Ikut tantangan ini</a></div><p class="bantu">Kirim karya seperti biasa, lalu pilih tantangan ini di langkah terakhir. Karya tampil di sini setelah terbit.</p>` : ''}</div></section>
      ${pilih.length ? `<section class="bagian"><div class="kepala-bagian"><h2>${ikon('bintang')}Karya terpilih</h2></div><div class="kisi">${pilih.map(kartu).join('')}</div></section>` : ''}
      <section class="bagian"><div class="kepala-bagian"><h2>${pilih.length ? 'Karya lain yang ikut' : 'Karya yang ikut'} (${angka(lain.length)})</h2></div>${lain.length ? `<div class="kisi">${lain.map(kartu).join('')}</div>` : `<div class="kosong kecil"><p>${keadaan(t) === 'selesai' ? 'Tidak ada karya terbit dari tantangan ini.' : 'Belum ada karya terbit. Karya yang ikut tampil di sini setelah diperiksa kurator.'}</p></div>`}</section>`;
    return;
  }

  const kartuT = (t) => { const n = karya(t).length; return `<a class="kartu-tantangan ${keadaan(t)}" href="${ke('halaman/tantangan.html', { id: t.id })}"><span class="tantangan-status">${ikon('bendera')}${label(t)}</span><strong>${esc(t.judul)}</strong><span class="ket">${esc(t.deskripsi)}</span><span class="kaki-kartu">${tgl(t.mulai)} sampai ${tgl(t.selesai)} · ${angka(n)} karya${(t.terpilih || []).length ? ` · ${t.terpilih.length} terpilih` : ''}</span></a>`; };
  const grup = (k) => l.filter((t) => keadaan(t) === k);
  wadah.innerHTML = `${remah('')}<header class="kepala-halaman"><h1>Tantangan karya</h1><p>Tema pilihan dengan tenggat waktu. Kirim karya sesuai tema, karya terbaik dipilih admin dan tampil paling depan.</p></header>
    ${l.length ? [['jalan', 'Sedang berjalan'], ['nanti', 'Akan dibuka'], ['selesai', 'Sudah selesai']].filter(([k]) => grup(k).length).map(([k, j]) => `<section class="bagian"><div class="kepala-bagian"><h2>${j}</h2></div><div class="daftar-tantangan">${grup(k).map(kartuT).join('')}</div></section>`).join('')
      : kosong('Belum ada tantangan', 'Tantangan karya akan diumumkan di sini. Sementara itu, kirim karya seperti biasa.', ke('halaman/kirim.html'), 'Kirim karya')}`;
}, document.getElementById('wadah'));
