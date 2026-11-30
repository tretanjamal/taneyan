(function () {
  'use strict';
  const a = Kerangka.dasbor(); if (!a) return;
  const { $ } = U, { kepala, main } = Dsb;
  main.innerHTML = kepala('Pengaturan') + `<form class="panel formulir sempit-panel" id="f-set"><h2>Pengumpulan karya</h2><label>Target karya terbit per kecamatan<input name="jumlah" type="number" min="1" max="500" value="${S.db.target}" required></label><label class="baris-radio"><input type="checkbox" name="terima" ${S.db.terima ? 'checked' : ''}><span>Terima kiriman karya baru</span></label><button class="tbl utama">Simpan pengaturan</button></form>
    <section class="panel sempit-panel"><h2>Gambar tampilan</h2><p>Semua gambar punya ilustrasi bawaan. Gambar buatan sendiri akan menggantikannya begitu disimpan di folder <strong>aset/gambar</strong>.</p><div class="aset-kisi"><div><b>${ASET.length}</b>slot gambar</div><div><b>${ASET.filter((x) => x.prioritas === 1).length}</b>disarankan lebih dulu</div><div><b id="ada">0</b>sudah terpasang</div></div><a class="tbl" href="../aset/prompt/prompt-gambar.html">${ikon('gambar')}Buka prompt gambar</a></section>
    <section class="panel sempit-panel"><h2>Atur ulang demo</h2><p style="margin-bottom:14px">Menghapus semua karya kiriman, akun tambahan, dan perubahan di perangkat ini, lalu memuat kembali data contoh.</p><button class="tbl bahaya-garis" type="button" id="reset">Atur ulang demo</button></section>`;
  /* hitung gambar yang sudah ada di folder aset */
  let n = 0;
  ASET.forEach((x) => { const coba = (f) => { if (!f.length) return; const i = new Image(); i.onload = () => { $('#ada').textContent = ++n; }; i.onerror = () => coba(f.slice(1)); i.src = `../aset/gambar/${x.berkas}.${f[0]}`; }; coba(['webp', 'png', 'jpg']); });
  const f = $('#f-set');
  f.onsubmit = (e) => { e.preventDefault(); S.db.target = Math.max(1, Math.min(500, parseInt(f.elements.jumlah.value, 10) || 1)); S.db.terima = f.elements.terima.checked; S.catat(a.nama, 'Mengubah pengaturan'); S.simpan(); U.pesan('Pengaturan disimpan'); };
  $('#reset').onclick = async () => { if (!await U.tanya({ judul: 'Atur ulang demo?', isi: 'Semua kiriman dan perubahan di perangkat ini akan dihapus.', ya: 'Atur ulang demo', bahaya: true })) return; await S.ulang(); U.titip('Data contoh dimuat kembali'); location.reload(); };
})();
