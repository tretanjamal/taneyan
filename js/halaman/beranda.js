/* ilustrasi tampil dulu, jendelanya menyala setelah data dimuat */
U.isi('taneyan', gambarTaneyan({}, (k) => U.ke('halaman/jelajah.html', { kec: k })));
Kerangka.publik(function () {
  'use strict';
  const { $, $$, esc, ke, kartu, isi, jenis } = U, t = S.terbit();
  const perKec = t.reduce((o, k) => { o[k.guru.kecamatan] = (o[k.guru.kecamatan] || 0) + 1; return o; }, {});

  /* ilustrasi taneyan */
  isi('taneyan', gambarTaneyan(perKec, (k) => ke('halaman/jelajah.html', { kec: k })));
  /* nama kecamatan muncul di samping rumah yang ditunjuk */
  const wadah = $('#taneyan'), label = document.createElement('div'); label.className = 'label-rumah'; label.setAttribute('aria-hidden', 'true'); wadah.append(label);
  $$('.rumah').forEach((r) => {
    const buka = () => {
      const a = $('.atap', r).getBoundingClientRect(), w = wadah.getBoundingClientRect();
      label.innerHTML = `<strong>${r.dataset.kec}</strong>${r.dataset.n} karya`;
      const kiri = a.right + label.offsetWidth + 14 > Math.min(innerWidth, w.right + 60);
      label.className = 'label-rumah tampil' + (kiri ? ' kiri' : '');
      label.style.left = (kiri ? a.left - w.left - label.offsetWidth - 10 : a.right - w.left + 10) + 'px';
      label.style.top = (a.top - w.top + a.height / 2) + 'px';
    };
    const tutup = () => { label.classList.remove('tampil'); };
    r.addEventListener('mouseenter', buka); r.addEventListener('focus', buka); r.addEventListener('mouseleave', tutup); r.addEventListener('blur', tutup);
  });

  Object.keys(D.JENIS).forEach((j) => { isi('n-' + j, t.filter((k) => k.jenis === j).length + ' karya terbit'); });

  const pilihan = t.filter((k) => k.pilihan).sort((a, b) => b.dipakai - a.dipakai), u = pilihan[0];
  if (u) isi('pilihan', U.bungkus(u, `<a class="unggulan" href="${ke('halaman/karya.html', { id: u.id })}">${Grafis.sampul(u)}<span class="unggulan-isi">${jenis(u.jenis)}<h3>${esc(u.judul)}</h3><p>${esc(u.deskripsi)}</p><p>${esc(u.guru.nama)}, ${esc(u.guru.sekolah)}</p></span></a>`) + `
    <div class="baris-karya">${pilihan.slice(1, 6).filter((_, i) => i < 4).map((k) => U.bungkus(k, `<a href="${ke('halaman/karya.html', { id: k.id })}">${Grafis.sampul(k)}<span class="isi">${jenis(k.jenis)}<strong>${esc(k.judul)}</strong><span>${esc(k.mapel)}, ${esc(k.kelas)}</span><span>${esc(k.guru.nama)}</span></span></a>`)).join('')}</div>`);
  else $('#bagian-pilihan').hidden = true;

  /* baru terbit: 8 karya dulu, tombol menambah 8 lagi */
  const urutBaru = t.slice().sort((a, b) => b.tglTerbit - a.tglTerbit), wadahBaru = $('#baru');
  let tampil = 0;
  const tombolLagi = document.createElement('p'); tombolLagi.className = 'lagi';
  const tambahBaru = () => {
    wadahBaru.insertAdjacentHTML('beforeend', urutBaru.slice(tampil, tampil + 8).map(kartu).join(''));
    tampil = Math.min(urutBaru.length, tampil + 8);
    const sisa = urutBaru.length - tampil;
    tombolLagi.innerHTML = sisa > 0 ? `<button class="tbl" type="button">Tampilkan ${Math.min(8, sisa)} karya lagi</button><span>${tampil} dari ${urutBaru.length} karya</span>` : `<a class="tbl" href="${ke('halaman/jelajah.html')}">Jelajahi semua dengan saringan</a><span>Semua ${urutBaru.length} karya sudah tampil</span>`;
    const tb = $('button', tombolLagi); if (tb) tb.onclick = () => { const k = wadahBaru.children.length; tambahBaru(); const el = wadahBaru.children[k]; if (el) { const a = el.querySelector('a') || el; a.focus({ preventScroll: true }); } };
  };
  wadahBaru.innerHTML = ''; wadahBaru.after(tombolLagi); tambahBaru();

  const n = t.reduce((o, k) => { o[k.mapel] = (o[k.mapel] || 0) + 1; return o; }, {});
  isi('mapel', Object.entries(n).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([m, x]) => `<a href="${ke('halaman/jelajah.html', { mapel: m })}" style="${Grafis.warnaMapel(m)}">${Grafis.motifMapel(m)}<strong>${esc(m)}</strong><span>${x} karya</span></a>`).join(''));
  $('#bagian-mapel').hidden = !t.length; $('#bagian-baru').hidden = !t.length;
});
