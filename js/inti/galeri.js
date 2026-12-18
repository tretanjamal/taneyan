/* Taneyan, https://taneyan.com. Dibuat oleh Jamaluddin (https://yukmain.id/cv/), 2026. */
/* Galeri kelas: susunan foto dan tampilan besarnya. Dipakai beranda dan halaman galeri. */
(function () {
  'use strict';
  const { esc, ke, tgl } = U;
  const gambar = (x) => `<img data-sampul="G:${esc(x.id)}" data-versi="${esc(x.gambar)}" alt="${esc(x.keterangan || 'Karya ' + x.judul + ' dipakai di kelas')}" hidden>`;
  const kisi = (l) => `<ul class="galeri">${l.map((x) => `<li><button type="button" data-foto="${esc(x.id)}"><span class="galeri-foto">${gambar(x)}</span><span class="galeri-ket"><strong>${esc(x.judul || 'Karya Taneyan')}</strong><span>${esc(x.nama)}, ${esc(x.sekolah)}</span></span></button></li>`).join('')}</ul>`;
  function pasang(wadah, daftar) {
    wadah.onclick = (e) => {
      const b = e.target.closest('[data-foto]'), x = b && daftar.find((y) => y.id === b.dataset.foto); if (!x) return;
      const d = document.createElement('dialog'), asal = b.querySelector('img'); d.className = 'foto-besar'; d.setAttribute('aria-label', 'Foto kelas');
      d.innerHTML = `${asal && asal.src ? `<img src="${esc(asal.src)}" alt="${esc(asal.alt)}">` : gambar(x)}<div><p>${x.keterangan ? esc(x.keterangan) : 'Karya dipakai di kelas.'}</p><p class="bantu"><b>${esc(x.nama)}</b>, ${esc(x.sekolah)}. ${tgl(x.t)}</p><div class="aksi"><button class="tbl" type="button">Tutup</button>${x.karya ? `<a class="tbl utama" href="${ke('halaman/karya.html', { id: x.karya })}">Buka karyanya</a>` : ''}</div></div>`;
      d.addEventListener('click', (y) => { if (y.target === d || y.target.closest('button')) d.close(); });
      d.addEventListener('close', () => { d.remove(); b.focus(); });
      document.body.append(d); d.showModal();
    };
  }
  window.Galeri = { kisi, pasang };
})();
