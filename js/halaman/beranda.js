/* ilustrasi tampil dulu, jendelanya menyala setelah data dimuat */
U.isi('taneyan', gambarTaneyan({}, (k) => U.ke('halaman/jelajah.html', { kec: k })));
Kerangka.publik(function () {
  'use strict';
  const { $, $$, esc, ke, kartu, isi, jenis } = U, t = S.terbit();
  const perKec = t.reduce((o, k) => { o[k.guru.kecamatan] = (o[k.guru.kecamatan] || 0) + 1; return o; }, {});

  /* ilustrasi taneyan */
  isi('taneyan', gambarTaneyan(perKec, (k) => ke('halaman/jelajah.html', { kec: k })));
  const ket = $('#ket-rumah'), awal = ket.innerHTML;
  $$('.rumah').forEach((r) => {
    const buka = () => { ket.innerHTML = `<strong>${r.dataset.kec}</strong>${r.dataset.n} karya terbit. Pilih rumahnya untuk melihat.`; };
    r.addEventListener('mouseenter', buka); r.addEventListener('focus', buka);
    r.addEventListener('mouseleave', () => { ket.innerHTML = awal; }); r.addEventListener('blur', () => { ket.innerHTML = awal; });
  });

  Object.keys(D.JENIS).forEach((j) => { isi('n-' + j, t.filter((k) => k.jenis === j).length + ' karya terbit'); });

  const pilihan = t.filter((k) => k.pilihan).sort((a, b) => b.dipakai - a.dipakai), u = pilihan[0];
  if (u) isi('pilihan', `<a class="unggulan" href="${ke('halaman/karya.html', { id: u.id })}">${Grafis.sampul(u)}<span class="unggulan-isi">${jenis(u.jenis)}<h3>${esc(u.judul)}</h3><p>${esc(u.deskripsi)}</p><p>${esc(u.guru.nama)}, ${esc(u.guru.sekolah)}</p></span></a>
    <div class="baris-karya">${pilihan.slice(1, 6).filter((_, i) => i < 4).map((k) => `<a href="${ke('halaman/karya.html', { id: k.id })}">${Grafis.sampul(k)}<span class="isi">${jenis(k.jenis)}<strong>${esc(k.judul)}</strong><span>${esc(k.mapel)}, ${esc(k.kelas)}</span><span>${esc(k.guru.nama)}</span></span></a>`).join('')}</div>`);
  else $('#bagian-pilihan').hidden = true;

  isi('baru', t.slice().sort((a, b) => b.tglTerbit - a.tglTerbit).slice(0, 8).map(kartu).join(''));

  const n = t.reduce((o, k) => { o[k.mapel] = (o[k.mapel] || 0) + 1; return o; }, {});
  isi('mapel', Object.entries(n).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([m, x]) => `<a href="${ke('halaman/jelajah.html', { mapel: m })}">${esc(m)}<span>${x} karya</span></a>`).join(''));
  $('#bagian-mapel').hidden = !t.length; $('#bagian-baru').hidden = !t.length;
});
