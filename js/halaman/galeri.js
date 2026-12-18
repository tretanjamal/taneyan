/* Galeri kelas: semua foto yang sudah disetujui, dan formulir unggah untuk siapa saja. */
Kerangka.publik(function () {
  'use strict';
  const { $, esc, param, kosong } = U, l = S.galeri(), t = S.terbit().slice().sort((a, b) => a.judul.localeCompare(b.judul));
  const akun = S.kontributor(), p = akun && akun.profil, label = (k) => `${k.judul} (${U.namaRapi(k.guru.nama)})`;
  const dipilih = t.find((k) => k.id === param.get('karya'));
  $('#wadah').innerHTML = `${l.length ? Galeri.kisi(l) : kosong('Belum ada foto', 'Foto pertama bisa datang dari kelas Bapak/Ibu. Pilih karya yang dipakai, lalu unggah fotonya di bawah.')}
    <form class="panel-unggah formulir" id="unggah" novalidate><h2>Unggah foto kelas</h2>
      <p class="bantu">Bagikan suasana saat karya dari Taneyan dipakai di kelas. Foto tampil setelah disetujui admin.</p>
      <label>Karya yang dipakai<input name="karya" list="daftar-karya" autocomplete="off" placeholder="Ketik judul karya atau nama pembuatnya" value="${dipilih ? esc(label(dipilih)) : ''}"></label><datalist id="daftar-karya">${t.map((k) => `<option value="${esc(label(k))}"></option>`).join('')}</datalist>
      <div class="isian"><label for="foto-kelas">Foto</label><p class="bantu">JPG, PNG, atau WebP. Ukurannya diperkecil otomatis.</p><input id="foto-kelas" type="file" accept="image/jpeg,image/png,image/webp"><div id="prat-foto"></div></div>
      ${p && p.nama ? `<p class="sebagai">Dikirim sebagai <b>${esc(p.nama)}</b>${p.sekolah ? `, ${esc(p.sekolah)}` : ''}</p>` : ''}
      <div class="kolom-isian"${p && p.nama && p.sekolah ? ' hidden' : ''}><label>Nama<input name="nama" maxlength="80" autocomplete="name" value="${p && p.nama ? esc(p.nama) : ''}"></label><label>Nama sekolah<input name="sekolah" maxlength="80" autocomplete="organization" placeholder="UPTD SDN Pamolaan 2" value="${p && p.sekolah ? esc(p.sekolah) : ''}"></label></div>
      <label>Keterangan<input name="keterangan" maxlength="200" placeholder="Boleh dikosongkan. Misalnya: kelas 4 belajar pecahan berkelompok"></label>
      <label class="baris-radio"><input type="checkbox" name="izin"><span>Foto ini milik saya. Wajah murid yang terlihat ditampilkan dengan izin orang tua atau sekolah.</span></label>
      <label class="jebakan" aria-hidden="true">Situs<input name="situs" tabindex="-1" autocomplete="off"></label>
      <p class="galat" role="alert" hidden></p><button class="tbl utama" type="submit">${ikon('kirim')}Kirim foto</button></form>`;
  Galeri.pasang($('#wadah'), l);
  const f = $('#unggah'), e = f.elements, g = $('.galat', f);
  if (location.hash === '#unggah' || dipilih) f.scrollIntoView({ block: 'start' });
  let gambar = '';
  $('#foto-kelas').onchange = async (x) => {
    const b = x.target.files[0]; gambar = ''; $('#prat-foto').innerHTML = ''; g.hidden = true; if (!b) return;
    try { if (!/^image\/(jpeg|png|webp)$/.test(b.type)) throw 0; gambar = await U.kecilkanFoto(b); $('#prat-foto').innerHTML = `<img src="${gambar}" alt="Pratinjau foto">`; } catch (y) { x.target.value = ''; g.textContent = 'Foto tidak bisa dibaca. Pilih berkas JPG, PNG, atau WebP yang lain.'; g.hidden = false; }
  };
  const cari = (v) => { v = v.trim().toLowerCase(); if (!v) return null; const tepat = t.find((k) => label(k).toLowerCase() === v); if (tepat) return tepat; const m = t.filter((k) => label(k).toLowerCase().includes(v)); return m.length === 1 ? m[0] : null; };
  f.onsubmit = async (x) => {
    x.preventDefault();
    const k = cari(e.karya.value), salah = !e.karya.value.trim() ? 'Pilih karya yang dipakai.' : !k ? 'Karya tidak ditemukan. Pilih salah satu dari daftar yang muncul saat mengetik.' : !gambar ? 'Pilih foto terlebih dahulu.' : !e.nama.value.trim() ? 'Isi nama.' : !e.sekolah.value.trim() ? 'Isi nama sekolah.' : !e.izin.checked ? 'Centang persetujuan foto terlebih dahulu.' : '';
    g.hidden = !salah; g.textContent = salah; if (salah) return;
    if (await U.tekan($('button[type=submit]', f), 'Mengirim…', () => S.kirimGaleri({ id: k.id, gambar, nama: e.nama.value, sekolah: e.sekolah.value, keterangan: e.keterangan.value, izin: true, situs: e.situs.value }))) {
      f.innerHTML = `<h2>Foto terkirim</h2><p class="info-draf">${ikon('cek')}Terima kasih. Foto tampil di galeri setelah disetujui admin.</p><div class="aksi"><a class="tbl" href="galeri.html#unggah" id="foto-lagi">Unggah foto lain</a></div>`;
      $('#foto-lagi').onclick = (y) => { y.preventDefault(); location.reload(); };
    }
  };
}, document.getElementById('wadah'));
