(function () {
  'use strict';
  const { $, esc, ke, param } = U, kode = (param.get('kode') || '').trim().toUpperCase(), k = kode && S.karya(kode);
  const inp = $('#kode'); inp.value = kode;
  /* contoh kode hanya diambil dari karya contoh, bukan kiriman guru */
  const c = S.db.karya.find((x) => x.status === 'revisi' && x.contoh); inp.placeholder = c ? 'Contoh: ' + c.id : 'Lima huruf';
  if (!kode) return;
  if (!k) { $('#hasil').innerHTML = `<div class="kosong"><h2>Kode ${esc(kode)} tidak ditemukan</h2><p>Periksa kembali hurufnya. Kode tidak memakai huruf O dan I, atau angka 0 dan 1.</p></div>`; return; }
  const tahap = [['Dikirim', true], ['Diperiksa kurator', k.status !== 'baru'], [k.status === 'ditolak' ? 'Tidak diterbitkan' : k.status === 'revisi' ? 'Menunggu revisi' : 'Terbit', k.status === 'terbit' || k.status === 'ditolak']];
  $('#hasil').innerHTML = `<section class="hasil-lacak"><div class="ringkas">${Grafis.sampul(k)}<div><h2>${esc(k.judul)}</h2><p>${D.JENIS[k.jenis].nama}, ${esc(k.mapel)} ${esc(k.kelas)}</p>${U.status(k.status)}</div></div>
    <ol class="tahap">${tahap.map(([t, s]) => `<li class="${s ? 'lewat' : ''}">${ikon(s ? 'cek' : 'jam')}${t}</li>`).join('')}</ol>
    ${k.catatan && k.status !== 'terbit' ? `<div class="catatan"><h3>Catatan kurator</h3><p>${esc(k.catatan)}</p>${k.status === 'revisi' ? `<a class="tbl utama" href="${ke('halaman/kirim.html', { revisi: k.id })}">Perbaiki dan kirim ulang</a>` : ''}</div>` : ''}
    ${k.status === 'terbit' ? `<a class="tbl utama" href="${ke('halaman/karya.html', { id: k.id })}">Lihat di portal</a>` : ''}
    <h3>Riwayat</h3><ul class="riwayat">${k.riwayat.slice().reverse().map((r) => `<li><span>${esc(r.aksi)}</span><time>${U.jam(r.t)}</time></li>`).join('')}</ul></section>`;
})();
