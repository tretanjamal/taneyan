/* Pilihan kurator: memeriksa lagi karya yang tampil di bagian atas beranda, dan mengeluarkannya dari pilihan. */
Kerangka.dasbor(async function () {
  'use strict';
  const { $, $$, esc, opsi, angka, tglPendek, jenis, ke } = U, { J, JID, kepala, main } = Dsb, DI_BERANDA = 5;
  const URUT = { baru: ['Terbit paling baru', (a, b) => (b.tglTerbit || b.tgl) - (a.tglTerbit || a.tgl)], lama: ['Terbit paling lama', (a, b) => (a.tglTerbit || a.tgl) - (b.tglTerbit || b.tgl)], ramai: ['Paling sering dikunjungi', (a, b) => (b.dilihat || 0) - (a.dilihat || 0)], sepi: ['Paling jarang dikunjungi', (a, b) => (a.dilihat || 0) - (b.dilihat || 0)] };
  const f = { jenis: '', urut: 'baru' }, semua = () => S.semua().filter((k) => k.pilihan && k.status === 'terbit');

  main.innerHTML = kepala('Pilihan kurator', `Beranda menampilkan ${DI_BERANDA} karya dari daftar ini, diacak setiap kali dibuka.`, `<a class="tbl" href="karya.html?status=terbit">${ikon('bintang')}Tambah dari semua karya</a><a class="tbl" href="../index.html#bagian-pilihan" target="_blank" rel="noopener">${ikon('luar')}Lihat di beranda</a>`)
    + `<form class="saring-dasbor" id="sp"><label>Jenis<select name="jenis">${opsi(JID.map((i) => [i, J[i].pendek]), '', 'Semua jenis')}</select></label><label>Urutkan<select name="urut">${Object.entries(URUT).map(([i, x]) => `<option value="${i}">${x[0]}</option>`).join('')}</select></label></form><p class="bantu" id="jml" role="status"></p><div id="daftar"></div>`;

  const kartu = (k) => `<article class="panel pilih-kartu" data-id="${esc(k.id)}">${Grafis.sampul(k)}<div class="pilih-isi"><h2><a href="tinjau.html?id=${encodeURIComponent(k.id)}">${esc(k.judul)}</a></h2><p>${esc(k.mapel)}, ${esc(k.kelas)}</p><p><b>${esc(k.guru.nama)}</b><br>${esc(k.guru.sekolah)}</p><p class="pilih-ket">${jenis(k.jenis)}<span>${angka(k.dilihat || 0)}x dikunjungi</span><span>Terbit ${tglPendek(k.tglTerbit || k.tgl)}</span></p></div>
    <div class="aksi"><a class="tbl kecil" href="${ke('halaman/karya.html', { id: k.id })}" target="_blank" rel="noopener">${ikon('luar')}Lihat</a><button class="tbl kecil bahaya-garis" type="button" data-hapus>${ikon('hapus')}Hapus dari pilihan</button></div></article>`;
  function gambar() {
    const s = semua(), l = s.filter((k) => !f.jenis || k.jenis === f.jenis).sort(URUT[f.urut][1]);
    $('#jml').textContent = `${f.jenis ? `${l.length} dari ${s.length}` : s.length} karya pilihan${s.length && s.length < DI_BERANDA ? `. Tambah ${DI_BERANDA - s.length} lagi supaya bagian ini di beranda penuh.` : ''}`;
    $('#daftar').innerHTML = l.length ? `<div class="pilih-kisi">${l.map(kartu).join('')}</div>` : s.length ? '<div class="kosong"><h2>Tidak ada pilihan untuk jenis ini</h2><p>Pilih jenis lain.</p></div>'
      : '<div class="kosong"><h2>Belum ada karya pilihan</h2><p>Buka satu karya yang sudah terbit, lalu tekan Jadikan pilihan kurator. Selama kosong, bagian ini tidak tampil di beranda.</p></div>';
  }
  $('#sp').onsubmit = (e) => e.preventDefault(); $('#sp').onchange = (e) => { f[e.target.name] = e.target.value; gambar(); };
  $('#daftar').onclick = async (e) => {
    const b = e.target.closest('[data-hapus]'); if (!b) return;
    const el = b.closest('[data-id]'), k = S.semua().find((x) => x.id === el.dataset.id), no = $$('.pilih-kartu').indexOf(el);
    if (!await U.tanya({ judul: 'Hapus dari pilihan kurator?', isi: `“${k.judul}” tidak lagi tampil di bagian Pilihan kurator. Karyanya tetap terbit, dan gurunya tidak dikabari.`, ya: 'Hapus dari pilihan', bahaya: true })) return;
    if (!await U.tekan(b, 'Menghapus…', () => S.ubah('pilihan', { id: k.id, nilai: false }))) return;
    k.pilihan = false; gambar(); U.pesan('Dihapus dari pilihan kurator.');
    const sisa = $$('.pilih-kartu [data-hapus]'); if (sisa.length) sisa[Math.min(no, sisa.length - 1)].focus({ preventScroll: true });
  };
  gambar();
});
