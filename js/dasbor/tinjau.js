(function () {
  'use strict';
  const a = Kerangka.dasbor(); if (!a) return;
  const { $, esc, ke, jam, param } = U, { J, kepala, main } = Dsb, k = S.karya(param.get('id'));
  if (!k) { main.innerHTML = '<div class="kosong"><h1>Karya tidak ditemukan</h1><p>Karya mungkin sudah dihapus.</p><a class="tbl utama" href="karya.html">Semua karya</a></div>'; return; }
  document.title = k.judul + ', Dashboard Taneyan';
  const boleh = S.bolehPeriksa(a, k), admin = a.peran === 'admin', nilaiBisa = boleh && k.status === 'baru', nilai = k.nilai || {};
  const mirip = S.db.karya.filter((x) => x.id !== k.id && x.jenis === k.jenis && x.mapel === k.mapel && x.topik.toLowerCase() === k.topik.toLowerCase());
  main.innerHTML = `<a class="balik" href="${nilaiBisa ? 'antrean' : 'karya'}.html">${ikon('kembali')}${nilaiBisa ? 'Antrean verifikasi' : 'Semua karya'}</a>${kepala(esc(k.judul), `${J[k.jenis].nama}, ${esc(k.mapel)} ${esc(k.kelas)}`, U.status(k.status))}
    <div class="tinjau"><div><div id="isi" class="panggung ${k.jenis}"></div><section class="panel"><h2>Deskripsi</h2><p>${esc(k.deskripsi)}</p><h2>Tujuan pembelajaran</h2><p>${esc(k.tujuan)}</p><h2>Rincian</h2><dl class="rincian"><div><dt>Topik</dt><dd>${esc(k.topik)}</dd></div>${k.isi.alat ? `<div><dt>Dibuat dengan</dt><dd>${esc(k.isi.alat)}</dd></div>` : ''}<div><dt>Izin pemakaian</dt><dd>${esc(D.LISENSI[k.lisensi])}</dd></div><div><dt>Kode lacak</dt><dd>${boleh ? k.id : 'Hanya untuk kurator terkait dan admin'}</dd></div></dl></section></div>
    <div><section class="panel"><h2>Pengirim</h2><dl class="rincian"><div><dt>Nama</dt><dd>${esc(k.guru.nama)}</dd></div><div><dt>Sekolah</dt><dd>${esc(k.guru.sekolah)}</dd></div><div><dt>Kecamatan</dt><dd>${esc(k.guru.kecamatan)}</dd></div>${boleh ? `<div><dt>Kontak</dt><dd>${esc(k.guru.kontak)}</dd></div>${k.guru.nip ? `<div><dt>NIP/NUPTK</dt><dd>${esc(k.guru.nip)}</dd></div>` : ''}` : ''}</dl></section>
    ${mirip.length ? `<section class="panel peringatan"><h2>Topik serupa sudah ada</h2><ul>${mirip.map((m) => `<li><a href="tinjau.html?id=${m.id}">${esc(m.judul)}</a>, ${esc(m.guru.nama)}</li>`).join('')}</ul></section>` : ''}
    ${nilaiBisa ? `<form class="panel" id="f-nilai" novalidate><h2>Penilaian</h2>${D.RUBRIK.map(([i, t, kt]) => `<fieldset class="rubrik"><legend>${t}</legend><p class="bantu">${kt}</p><div>${['Kurang', 'Cukup', 'Baik', 'Sangat baik'].map((x, n) => `<label><input type="radio" name="${i}" value="${n + 1}"><span>${x}</span></label>`).join('')}</div></fieldset>`).join('')}<div class="isian"><label for="catatan">Catatan untuk guru</label><p class="bantu" id="cat-b">Wajib diisi bila meminta revisi atau tidak menerbitkan.</p><textarea id="catatan" rows="4" maxlength="600" aria-describedby="cat-b"></textarea></div><p class="galat" role="alert" hidden></p><div class="keputusan"><button class="tbl hijau" type="button" data-p="terbit">${ikon('cek')}Terbitkan</button><button class="tbl" type="button" data-p="revisi">${ikon('ulang')}Minta revisi</button><button class="tbl bahaya-garis" type="button" data-p="ditolak">${ikon('silang')}Jangan terbitkan</button></div></form>`
      : `${k.nilai ? `<section class="panel"><h2>Hasil penilaian</h2><dl class="nilai">${D.RUBRIK.map(([i, t]) => `<div><dt>${t}</dt><dd><span class="takar" role="img" aria-label="${nilai[i]} dari 4">${[1, 2, 3, 4].map((x) => `<i class="${x <= nilai[i] ? 'isi' : ''}"></i>`).join('')}</span></dd></div>`).join('')}</dl>${k.catatan ? `<h3>Catatan</h3><p>${esc(k.catatan)}</p>` : ''}</section>` : ''}${!boleh && k.status === 'baru' ? `<section class="panel"><p class="bantu">${a.peran === 'pimpinan' ? 'Peran pimpinan hanya melihat. Penilaian dilakukan kurator.' : 'Karya ini di luar jenjang yang kamu periksa.'}</p></section>` : ''}`}
    ${admin ? `<section class="panel"><h2>Tindakan admin</h2><div class="keputusan">${k.status === 'terbit' ? `<a class="tbl" href="${ke('halaman/karya.html', { id: k.id })}">${ikon('luar')}Lihat di portal</a><button class="tbl" type="button" id="pilihan">${ikon('bintang')}${k.pilihan ? 'Hapus dari pilihan kurator' : 'Jadikan pilihan kurator'}</button>` : ''}${k.status !== 'baru' ? `<button class="tbl" type="button" id="tarik">${ikon('ulang')}${k.status === 'terbit' ? 'Tarik dari portal' : 'Kembalikan ke antrean'}</button>` : ''}<button class="tbl bahaya-garis" type="button" id="hapus">${ikon('hapus')}Hapus karya</button></div></section>` : ''}
    <section class="panel"><h2>Riwayat</h2><ul class="riwayat">${k.riwayat.slice().reverse().map((r) => `<li><span>${esc(r.aksi)}<small>${esc(r.oleh)}</small>${r.catatan ? `<em>${esc(r.catatan)}</em>` : ''}</span><time>${jam(r.t)}</time></li>`).join('')}</ul></section></div></div>`;
  Penampil.tampil($('#isi'), k);

  const simpan = (aksi) => { S.catat(a.nama, aksi + ' “' + k.judul + '”'); S.simpan(); };
  const f = $('#f-nilai');
  if (f) f.addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    const g = $('.galat', f), n = {}; D.RUBRIK.forEach(([i]) => { const c = $(`[name=${i}]:checked`, f); if (c) n[i] = +c.value; });
    const c = $('#catatan').value.trim(), p = b.dataset.p;
    const salah = Object.keys(n).length < 4 ? 'Isi keempat aspek penilaian terlebih dahulu.' : p !== 'terbit' && c.length < 10 ? 'Tulis catatan agar guru tahu apa yang perlu diperbaiki.' : p === 'terbit' && Object.values(n).some((x) => x === 1) ? 'Karya dengan nilai Kurang belum bisa diterbitkan. Minta revisi atau ubah penilaian.' : '';
    g.hidden = !salah; g.textContent = salah; if (salah) return;
    const now = Date.now(); k.status = p; k.nilai = n; k.catatan = c; if (p === 'terbit') k.tglTerbit = now;
    k.riwayat.push({ t: now, oleh: a.nama, aksi: { terbit: 'Karya diterbitkan', revisi: 'Diminta revisi', ditolak: 'Tidak diterbitkan' }[p], catatan: c });
    simpan({ terbit: 'Menerbitkan', revisi: 'Meminta revisi', ditolak: 'Tidak menerbitkan' }[p]);
    U.titip({ terbit: 'Karya diterbitkan di portal', revisi: 'Permintaan revisi dicatat. Guru melihatnya lewat kode lacak.', ditolak: 'Keputusan dicatat. Guru melihat catatannya lewat kode lacak.' }[p]);
    location.href = 'antrean.html';
  });
  const klik = (i, fn) => { const x = document.getElementById(i); if (x) x.onclick = fn; };
  klik('pilihan', () => { k.pilihan = !k.pilihan; simpan(k.pilihan ? 'Menjadikan pilihan' : 'Menghapus dari pilihan'); U.titip(k.pilihan ? 'Ditambahkan ke pilihan kurator' : 'Dihapus dari pilihan kurator'); location.reload(); });
  klik('tarik', async () => { if (!await U.tanya({ judul: 'Kembalikan ke antrean?', isi: `“${k.judul}” tidak tampil di portal sampai diperiksa lagi.`, ya: 'Kembalikan' })) return; k.status = 'baru'; k.tglTerbit = null; k.pilihan = false; k.riwayat.push({ t: Date.now(), oleh: a.nama, aksi: 'Dikembalikan ke antrean' }); simpan('Mengembalikan ke antrean'); U.titip('Karya dikembalikan ke antrean'); location.reload(); });
  klik('hapus', async () => { if (!await U.tanya({ judul: 'Hapus karya ini?', isi: `“${k.judul}” akan dihapus permanen dan kode lacaknya tidak berlaku lagi.`, ya: 'Hapus karya', bahaya: true })) return; S.db.karya = S.db.karya.filter((x) => x !== k); simpan('Menghapus'); U.titip('Karya dihapus'); location.href = 'karya.html'; });
})();
