/* Kode lacak disimpan di bagian # alamat supaya tidak ikut terkirim ke server situs. */
Kerangka.publik(function () {
  'use strict';
  const { $, esc, ke } = U, f = $('#f-lacak'), inp = $('#kode'), wadah = $('#hasil');
  inp.placeholder = 'Contoh: ABCD-2345';

  function tampil(k) {
    const tahap = [['Dikirim', true], ['Diperiksa kurator', k.status !== 'baru'], [k.status === 'ditolak' ? 'Tidak diterbitkan' : k.status === 'revisi' ? 'Menunggu revisi' : 'Terbit', k.status === 'terbit' || k.status === 'ditolak']];
    wadah.innerHTML = `<section class="hasil-lacak"><div class="ringkas">${Grafis.sampul(Object.assign({}, k, { id: k.id || k.kode }))}<div><h2>${esc(k.judul)}</h2><p>${D.JENIS[k.jenis].nama}, ${esc(k.mapel)} ${esc(k.kelas)}</p>${U.status(k.status)}</div></div>
      <ol class="tahap">${tahap.map(([t, s]) => `<li class="${s ? 'lewat' : ''}">${ikon(s ? 'cek' : 'jam')}${t}</li>`).join('')}</ol>
      ${k.catatan ? `<div class="catatan"><h3>Catatan kurator</h3><p>${esc(k.catatan)}</p>${k.status === 'revisi' ? `<a class="tbl utama" href="${ke('halaman/kirim.html')}#revisi=${k.kode}">Perbaiki dan kirim ulang</a>` : ''}</div>` : ''}
      ${k.status === 'terbit' ? `<a class="tbl utama" href="${ke('halaman/karya.html', { id: k.id })}">Lihat di portal</a>` : ''}
      <h3>Riwayat</h3><ul class="riwayat">${k.riwayat.slice().reverse().map((r) => `<li><span>${esc(r.aksi)}</span><time>${U.jam(r.t)}</time></li>`).join('')}</ul></section>`;
  }
  async function cari() {
    const kode = decodeURIComponent(location.hash.slice(1)).toUpperCase().replace(/[^0-9A-Z]/g, '');
    wadah.innerHTML = ''; inp.value = kode ? S.rapikanKode(kode) : '';
    if (!kode) return;
    await U.jalankan(async () => {
      try { tampil(await S.lacak(kode)); } catch (e) {
        if (e.galat !== 'tidak_ada') throw e;
        wadah.innerHTML = `<div class="kosong"><h2>Kode ${esc(S.rapikanKode(kode))} tidak ditemukan</h2><p>Periksa kembali hurufnya. Kode berisi delapan huruf atau angka, tanpa huruf O, I, L dan angka 0 atau 1.</p></div>`;
      }
    }, wadah);
  }
  f.onsubmit = (e) => { e.preventDefault(); const b = '#' + inp.value.toUpperCase().replace(/[^0-9A-Z]/g, ''); if (location.hash === b) cari(); else location.hash = b; };
  addEventListener('hashchange', cari);
  return cari();
}, document.getElementById('hasil'));
