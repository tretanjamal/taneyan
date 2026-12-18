Kerangka.dasbor(async function (a) {
  'use strict';
  const { $, $$, esc, ke, jam, param } = U, { J, kepala, main } = Dsb;
  let k = null;
  try { k = await S.tinjau(param.get('id')); } catch (e) { if (e.galat !== 'tidak_ada') throw e; }
  if (!k) { main.innerHTML = '<div class="kosong"><h1>Karya tidak ditemukan</h1><p>Karya mungkin sudah dihapus.</p><a class="tbl utama" href="karya.html">Semua karya</a></div>'; return; }
  document.title = k.judul + ', Dashboard Taneyan';
  const boleh = k.boleh, admin = a.peran === 'admin', nilaiBisa = boleh && k.status === 'baru', nilai = k.nilai || {};
  /* Kabari guru lewat WhatsApp setelah keputusan. Pesan dikirim dari HP petugas lewat wa.me. */
  const PUTUS = ['Karya diterbitkan', 'Diminta revisi', 'Tidak diterbitkan'], terakhir = (f) => { for (let i = k.riwayat.length - 1; i >= 0; i--) if (f(k.riwayat[i])) return i; return -1; };
  const sudahKabar = terakhir((r) => r.aksi === 'Guru dikabari lewat WhatsApp' || r.aksi === 'Guru dikabari lewat email') > terakhir((r) => PUTUS.includes(r.aksi));
  const adaWa = /^62\d{8,13}$/.test(k.kontak || ''), adaSurel = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(k.email || '');
  const bisaKabar = boleh && ['terbit', 'revisi', 'ditolak'].includes(k.status) && (adaWa || adaSurel);
  /* email dibuka di Gmail peramban ini; tanda tebal WhatsApp dibuang */
  const tautanSurel = (judul, isi) => `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(k.email)}&su=${encodeURIComponent(judul)}&body=${encodeURIComponent(isi.replace(/\*/g, ''))}`;
  const tautanWa = (isi) => `https://wa.me/${k.kontak}?text=${encodeURIComponent(isi)}`;
  const JUDUL_SUREL = { terbit: 'Karya Anda diterbitkan di Taneyan', revisi: 'Karya Anda perlu perbaikan', ditolak: 'Karya Anda belum dapat diterbitkan', hapus: 'Karya Anda dihapus dari Taneyan' };
  const tombolKabar = (isi, st, ulang) => `<div class="aksi">${adaWa ? `<a class="tbl wa" data-kabar href="${tautanWa(isi)}" target="_blank" rel="noopener noreferrer">${ikon('wa')}${ulang ? 'Kirim ulang WhatsApp' : 'Kirim WhatsApp'}</a>` : ''}${adaSurel ? `<a class="tbl" data-kabar href="${tautanSurel(JUDUL_SUREL[st] + ': ' + k.judul, isi)}" target="_blank" rel="noopener noreferrer">${ikon('surat')}${ulang ? 'Kirim ulang email' : 'Kirim email'}</a>` : ''}</div>`;
  const alamat = (h, x) => new URL(ke(h, x), location.href).href.replace(/\?$/, '');
  /* kalimat siap pakai untuk catatan revisi; bisa diketik sendiri atau diubah setelah dipilih */
  const KALIMAT = [
    ['Tautan terkunci', 'Tautan karya belum bisa dibuka karena izinnya masih terbatas. Mohon ubah izin berbaginya menjadi "siapa saja yang memiliki link", lalu kirim ulang.'],
    ['Karya tidak tampil', 'Karya belum bisa tampil di Taneyan. Mohon periksa berkas atau tautannya, dan pastikan pratinjaunya muncul sebelum mengirim ulang.'],
    ['Tombol bermasalah', 'Beberapa tombol atau bagian karya belum berfungsi saat dicoba. Mohon dicek kembali dari awal sampai selesai.', 'gim'],
    ['Suara atau gambar video', 'Suara atau gambar pada video kurang jelas. Mohon perbaiki kualitasnya agar murid mudah mengikuti.', 'video'],
    ['Rencana belum lengkap', 'Rencana pembelajaran belum lengkap. Mohon lengkapi langkah memahami, mengaplikasi, dan merefleksi beserta asesmennya.', 'rpm'],
    ['Sampul', 'Gambar sampul kurang jelas atau belum menggambarkan isi karya. Mohon ganti dengan tangkapan layar karya yang tajam dan mendatar.'],
    ['Deskripsi', 'Deskripsi masih terlalu singkat. Mohon jelaskan isi karya dan cara memakainya di kelas.'],
    ['Tujuan', 'Tujuan pembelajaran belum jelas. Mohon tuliskan kemampuan yang diharapkan dimiliki murid setelah memakai karya ini.'],
    ['Fase atau mapel', 'Jenjang, fase, atau mata pelajaran yang dipilih belum sesuai dengan isi karya. Mohon disesuaikan.'],
    ['Materi keliru', 'Ada materi atau kunci jawaban yang kurang tepat. Mohon diperiksa kembali dengan buku atau sumber tepercaya.'],
    ['Salah ketik', 'Masih ada salah ketik atau ejaan yang perlu dirapikan. Mohon dibaca ulang sebelum dikirim kembali.'],
    ['Petunjuk', 'Mohon tambahkan petunjuk pemakaian agar guru lain mudah memakai karya ini di kelasnya.'],
    ['Sumber', 'Mohon cantumkan sumber gambar, suara, atau bahan lain yang dipakai di dalam karya.'],
    ['Data murid', 'Karya menampilkan wajah atau data pribadi murid. Mohon pastikan ada izin orang tua, atau samarkan sebelum dikirim ulang.']
  ].filter((x) => !x[2] || x[2] === k.jenis);
  /* tautan di pesan: halaman bagikan menampilkan gambar karya di WhatsApp, dibuat beberapa saat setelah karya terbit */
  let tautanPesan = U.tautanKarya(k);
  const pesanWa = () => {
    const sapa = `Assalamu'alaikum Bapak/Ibu ${k.guru.nama},

Terima kasih telah mengirim karya *${k.judul}* (${J[k.jenis].nama}, ${k.mapel} ${k.kelas}) ke Taneyan.`;
    const cat = k.catatan ? `

Catatan kurator:
${k.catatan}` : '';
    const perbaiki = k.kontributor ? `Silakan masuk ke akun Taneyan Bapak/Ibu, buka *Akun saya*, lalu pilih *Perbaiki* pada karya ini:
${alamat('halaman/akun.html')}` : `Silakan buka tautan berikut, lalu pilih *Perbaiki dan kirim ulang*:
${alamat('halaman/lacak.html')}#${k.kode}
Kode lacak: *${S.rapikanKode(k.kode)}*`;
    const isi = {
      terbit: `

Alhamdulillah, karya tersebut sudah *diterbitkan* dan kini bisa dipakai guru lain di Kabupaten Sampang. Lihat dan bagikan di sini:
${tautanPesan}${cat}`,
      revisi: `

Karya tersebut *perlu sedikit perbaikan* sebelum diterbitkan.${cat}

${perbaiki}`,
      ditolak: `

Mohon maaf, karya tersebut *belum dapat diterbitkan* kali ini.${cat}

Bapak/Ibu tetap dapat mengirim karya lain kapan saja melalui ${alamat('halaman/kirim.html')}`
    }[k.status];
    return `${sapa}${isi}

Salam,
Kurator Taneyan`;
  };
  const kabar = bisaKabar ? `<section class="panel kabar${sudahKabar ? '' : ' sorot'}" id="kabar"><h2>${ikon('wa')}Kabari guru</h2><p class="bantu">${sudahKabar ? 'Guru sudah dikabari tentang keputusan ini. Kirim lagi bila perlu.' : `Kirim pesan berisi keputusan dan catatan kurator${adaWa && adaSurel ? ' lewat WhatsApp, email, atau keduanya' : adaWa ? ' lewat WhatsApp' : ' lewat email'}. Pesan sudah terisi, tinggal tekan kirim. Email dibuka di Gmail akun Google yang sedang masuk di peramban ini.`}</p>${k.status === 'terbit' && !S.contoh ? '<p class="info-gambar" id="info-gambar" role="status">Memeriksa gambar karya untuk WhatsApp…</p>' : ''}<div id="tombol-kabar">${tombolKabar(pesanWa(), k.status, sudahKabar)}</div></section>` : '';
  const mirip = S.semua().filter((x) => x.id !== k.id && x.jenis === k.jenis && x.mapel === k.mapel && x.topik.toLowerCase() === k.topik.toLowerCase());
  main.innerHTML = `<a class="balik" href="${nilaiBisa ? 'antrean' : 'karya'}.html">${ikon('kembali')}${nilaiBisa ? 'Antrean verifikasi' : 'Semua karya'}</a>${kepala(esc(k.judul), `${J[k.jenis].nama}, ${esc(k.mapel)} ${esc(k.kelas)}`, U.status(k.status))}
    <div class="tinjau"><div><div id="isi" class="panggung ${k.jenis}"></div><section class="panel"><h2>Deskripsi</h2><p>${esc(k.deskripsi)}</p><h2>Tujuan pembelajaran</h2><p>${esc(k.tujuan)}</p><h2>Rincian</h2><dl class="rincian"><div><dt>Topik</dt><dd>${esc(k.topik)}</dd></div>${k.isi.alat ? `<div><dt>Dibuat dengan</dt><dd>${esc(k.isi.alat)}</dd></div>` : ''}<div><dt>Izin pemakaian</dt><dd>${esc(D.LISENSI[k.lisensi])}</dd></div><div><dt>Kode lacak</dt><dd>${boleh ? S.rapikanKode(k.kode) : 'Hanya untuk kurator terkait dan admin'}</dd></div></dl></section></div>
    <div><section class="panel"><h2>Pengirim</h2>${k.foto ? `<div class="foto-tinjau">${U.foto(k)}</div>` : ''}<dl class="rincian"><div><dt>Nama</dt><dd>${esc(k.guru.nama)}</dd></div><div><dt>Sekolah</dt><dd>${esc(k.guru.sekolah)}</dd></div><div><dt>Kecamatan</dt><dd>${esc(k.guru.kecamatan)}</dd></div>${boleh ? `<div><dt>WhatsApp</dt><dd>${/^62\d+$/.test(k.kontak) ? `<a href="https://wa.me/${k.kontak}" target="_blank" rel="noopener noreferrer">${esc(k.kontak)}</a>` : esc(k.kontak)}</dd></div>${k.email ? `<div><dt>Email belajar.id</dt><dd>${esc(k.email)}</dd></div>` : ''}${k.nip ? `<div><dt>${k.kepegawaian === 'non' ? 'NUPTK' : k.kepegawaian === 'asn' ? 'NIP' : 'NIP/NUPTK'}</dt><dd>${esc(k.nip)}</dd></div>` : ''}` : ''}</dl></section>
    ${kabar}${mirip.length ? `<section class="panel peringatan"><h2>Topik serupa sudah ada</h2><ul>${mirip.map((m) => `<li><a href="tinjau.html?id=${m.id}">${esc(m.judul)}</a>, ${esc(m.guru.nama)}</li>`).join('')}</ul></section>` : ''}
    ${nilaiBisa ? `<form class="panel" id="f-nilai" novalidate><h2>Penilaian</h2>${D.RUBRIK.map(([i, t, kt]) => `<fieldset class="rubrik"><legend>${t}</legend><p class="bantu">${kt}</p><div>${['Kurang', 'Cukup', 'Baik', 'Sangat baik'].map((x, n) => `<label><input type="radio" name="${i}" value="${n + 1}"><span>${x}</span></label>`).join('')}</div></fieldset>`).join('')}<div class="isian"><label for="catatan">Catatan untuk guru</label><p class="bantu" id="cat-b">Wajib diisi bila meminta revisi atau tidak menerbitkan. Ketuk kalimat siap pakai, atau ketik sendiri.</p><div class="kalimat" role="group" aria-label="Kalimat siap pakai">${KALIMAT.map((x, i) => `<button type="button" data-kalimat="${i}" title="${esc(x[1])}">${x[0]}</button>`).join('')}</div><textarea id="catatan" rows="4" maxlength="600" aria-describedby="cat-b"></textarea></div><p class="galat" role="alert" hidden></p><div class="keputusan"><button class="tbl hijau" type="button" data-p="terbit">${ikon('cek')}Terbitkan</button><button class="tbl" type="button" data-p="revisi">${ikon('ulang')}Minta revisi</button><button class="tbl bahaya-garis" type="button" data-p="ditolak">${ikon('silang')}Jangan terbitkan</button></div></form>`
      : `${k.nilai ? `<section class="panel"><h2>Hasil penilaian</h2><dl class="nilai">${D.RUBRIK.map(([i, t]) => `<div><dt>${t}</dt><dd><span class="takar" role="img" aria-label="${nilai[i]} dari 4">${[1, 2, 3, 4].map((x) => `<i class="${x <= nilai[i] ? 'isi' : ''}"></i>`).join('')}</span></dd></div>`).join('')}</dl>${k.catatan ? `<h3>Catatan</h3><p>${esc(k.catatan)}</p>` : ''}</section>` : ''}${!boleh && k.status === 'baru' ? `<section class="panel"><p class="bantu">${a.peran === 'pimpinan' ? 'Peran pimpinan hanya melihat. Penilaian dilakukan kurator.' : 'Karya ini di luar jenjang yang kamu periksa.'}</p></section>` : ''}`}
    ${admin ? `<section class="panel"><h2>Tindakan admin</h2><div class="keputusan">${k.status === 'terbit' ? `<a class="tbl" href="${ke('halaman/karya.html', { id: k.id })}">${ikon('luar')}Lihat di portal</a><button class="tbl" type="button" id="pilihan">${ikon('bintang')}${k.pilihan ? 'Hapus dari pilihan kurator' : 'Jadikan pilihan kurator'}</button>` : ''}<button class="tbl" type="button" id="ganti-sampul">${ikon('gambar')}Ganti sampul</button>${k.status !== 'baru' ? `<button class="tbl" type="button" id="tarik">${ikon('ulang')}${k.status === 'terbit' ? 'Tarik dari portal' : 'Kembalikan ke antrean'}</button>` : ''}<button class="tbl bahaya-garis" type="button" id="hapus">${ikon('hapus')}Hapus karya</button></div></section>` : ''}
    <section class="panel"><h2>Riwayat</h2><ul class="riwayat">${k.riwayat.slice().reverse().map((r) => `<li><span>${esc(r.aksi)}<small>${esc(r.oleh)}</small>${r.catatan ? `<em>${esc(r.catatan)}</em>` : ''}</span><time>${jam(r.t)}</time></li>`).join('')}</ul></section></div></div>`;
  Penampil.tampil($('#isi'), k, true);

  const f = $('#f-nilai');
  if (f) {
    const c = $('#catatan'), tombol = $$('[data-kalimat]', f), tandai = () => tombol.forEach((b) => b.setAttribute('aria-pressed', c.value.includes(KALIMAT[b.dataset.kalimat][1])));
    tombol.forEach((b) => { b.onclick = () => {
      const x = KALIMAT[b.dataset.kalimat][1], v = c.value;
      const baru = v.includes(x) ? v.replace(x, '').replace(/\n{2,}/g, '\n').trim() : (v.trim() ? v.trim() + '\n' : '') + x;
      if (baru.length > 600) return U.pesan('Catatan paling banyak 600 huruf. Hapus sebagian dulu.', true);
      c.value = baru; tandai();
    }; });
    c.oninput = tandai; tandai();
  }
  if (f) f.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    const g = $('.galat', f), n = {}; D.RUBRIK.forEach(([i]) => { const c = $(`[name=${i}]:checked`, f); if (c) n[i] = +c.value; });
    const c = $('#catatan').value.trim(), p = b.dataset.p;
    const salah = Object.keys(n).length < 4 ? 'Isi keempat aspek penilaian terlebih dahulu.' : p !== 'terbit' && c.length < 10 ? 'Tulis catatan agar guru tahu apa yang perlu diperbaiki.' : p === 'terbit' && Object.values(n).some((x) => x === 1) ? 'Karya dengan nilai Kurang belum bisa diterbitkan. Minta revisi atau ubah penilaian.' : '';
    g.hidden = !salah; g.textContent = salah; if (salah) return;
    let h; const jadi = await U.tekan(b, 'Menyimpan…', async () => { h = await S.ubah('nilai', { id: k.id, putusan: p, nilai: n, catatan: c, versi: k.riwayat.length }); });
    if (!jadi) return;
    U.titip({ terbit: h && h.surel ? 'Karya diterbitkan dan gurunya sudah dikabari lewat email.' : 'Karya diterbitkan. Email otomatis tidak terkirim, kabari gurunya lewat WhatsApp.', revisi: h && h.surel ? 'Permintaan revisi dicatat dan gurunya sudah dikabari lewat email.' : 'Permintaan revisi dicatat. Email otomatis tidak terkirim, kabari gurunya lewat WhatsApp.', ditolak: h && h.surel ? 'Keputusan dicatat dan gurunya sudah dikabari lewat email.' : 'Keputusan dicatat. Email otomatis tidak terkirim, kabari gurunya lewat WhatsApp.' }[p]);
    history.replaceState(null, '', 'tinjau.html?id=' + encodeURIComponent(k.id) + '#kabar'); location.reload();
  });
  if ($('#kabar')) {
    if (location.hash === '#kabar') $('#kabar').scrollIntoView({ block: 'center' });
    let dicatat = sudahKabar;
    $('#kabar').addEventListener('click', (e) => { if (e.target.closest('[data-kabar]') && !dicatat) { dicatat = true; S.ubah('kabari', { id: k.id }).catch(() => {}); } });
    /* halaman bagikan ditunggu sampai jadi, lalu tautan di pesan diganti supaya gambar karya yang muncul */
    const info = $('#info-gambar'), mulai = Date.now();
    const tunggu = async () => {
      let ada = false; try { ada = (await fetch(U.tautanBagikan(k), { method: 'HEAD', cache: 'no-store' })).ok; } catch (e) { /* dicoba lagi */ }
      if (!info.isConnected) return;
      if (ada) { tautanPesan = U.tautanBagikan(k); info.className = 'info-gambar siap'; info.innerHTML = `${ikon('cek')}Gambar karya siap muncul di WhatsApp.`; $('#tombol-kabar').innerHTML = tombolKabar(pesanWa(), k.status, sudahKabar); return; }
      info.innerHTML = `${ikon('jam')}<span>Gambar karya untuk WhatsApp sedang disiapkan. Kalau dikirim sekarang, yang muncul masih gambar Taneyan. Halaman ini memeriksa sendiri, biarkan terbuka.</span>`;
      if (Date.now() - mulai < 36e5) setTimeout(tunggu, 20000);
    };
    if (info) tunggu();
  }
  const klik = (i, fn) => { const x = document.getElementById(i); if (x) x.onclick = fn; };
  klik('pilihan', async (e) => { let h; if (await U.tekan(e.currentTarget, 'Menyimpan…', async () => { h = await S.ubah('pilihan', { id: k.id, nilai: !k.pilihan }); })) { U.titip(k.pilihan ? 'Dihapus dari pilihan kurator' : h && h.surel ? 'Ditambahkan ke pilihan kurator. Gurunya dikabari lewat email.' : 'Ditambahkan ke pilihan kurator. Email ke guru tidak terkirim.'); location.reload(); } });
  klik('ganti-sampul', (e) => {
    const asal = e.currentTarget, d = document.createElement('dialog'); let baru = ''; d.className = 'ganti-sampul'; d.setAttribute('aria-labelledby', 'gs-judul');
    d.innerHTML = `<h2 id="gs-judul">Ganti sampul</h2><p class="bantu">Pilih gambar asli yang utuh: JPG, PNG, atau WebP. Gambar tidak dipotong. Bentuk selain mendatar 8:5 diberi latar di sisinya.</p><div id="gs-pra">${Grafis.sampul(k)}</div><input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Gambar sampul baru"><p class="galat" role="alert" hidden></p><div class="aksi"><button class="tbl" type="button" data-batal>Batal</button><button class="tbl utama" type="button" data-simpan disabled>Simpan sampul</button></div>`;
    const simpan = $('[data-simpan]', d), g = $('.galat', d);
    $('input', d).onchange = async (x) => {
      const f = x.target.files[0]; baru = ''; simpan.disabled = true; g.hidden = true; if (!f) return;
      try { if (!/^image\/(jpeg|png|webp)$/.test(f.type)) throw 0; baru = await U.kecilkan(f); $('#gs-pra', d).innerHTML = `<span class="sampul"><img src="${baru}" alt="Pratinjau sampul baru"></span>`; simpan.disabled = false; } catch (y) { x.target.value = ''; g.textContent = 'Gambar tidak bisa dibaca. Pilih berkas JPG, PNG, atau WebP yang lain.'; g.hidden = false; }
    };
    $('[data-batal]', d).onclick = () => d.close();
    simpan.onclick = async () => { if (await U.tekan(simpan, 'Menyimpan…', () => S.ubah('gantiSampul', { id: k.id, sampul: baru }))) { U.titip('Sampul diganti.'); location.reload(); } };
    d.addEventListener('close', () => { d.remove(); asal.focus(); });
    document.body.append(d); d.showModal();
  });
  klik('tarik', async (e) => { const b = e.currentTarget; if (!await U.tanya({ judul: 'Kembalikan ke antrean?', isi: `“${k.judul}” tidak tampil di portal sampai diperiksa lagi.`, ya: 'Kembalikan' })) return; if (await U.tekan(b, 'Menyimpan…', () => S.ubah('tarik', { id: k.id }))) { U.titip('Karya dikembalikan ke antrean'); location.reload(); } });
  klik('hapus', async (e) => { const b = e.currentTarget; if (!await U.tanya({ judul: 'Hapus karya ini?', isi: `“${k.judul}” akan dihapus dan kode lacaknya tidak berlaku lagi.`, ya: 'Hapus karya', bahaya: true })) return; if (await U.tekan(b, 'Menghapus…', () => S.ubah('hapus', { id: k.id }))) { if (adaWa || adaSurel) layarHapus(); else { U.titip('Karya dihapus'); location.href = 'karya.html'; } } });
  /* setelah dihapus, data guru masih ada di halaman ini: tawarkan mengabari gurunya */
  function layarHapus() {
    const pesan = (alasan) => `Assalamu'alaikum Bapak/Ibu ${k.guru.nama},

Terima kasih telah mengirim karya *${k.judul}* (${J[k.jenis].nama}, ${k.mapel} ${k.kelas}) ke Taneyan.

Dengan berat hati kami sampaikan bahwa karya tersebut telah *dihapus* dari Taneyan.${alasan ? `

Alasan:
${alasan}` : ''}

Bapak/Ibu tetap dapat mengirim karya lain kapan saja melalui ${alamat('halaman/kirim.html')}

Salam,
Admin Taneyan`;
    main.innerHTML = `<a class="balik" href="karya.html">${ikon('kembali')}Semua karya</a>${kepala('Karya dihapus', esc(k.judul))}
      <section class="panel kabar sorot sempit-panel" id="kabar"><h2>${ikon('wa')}Kabari guru</h2><p class="bantu">“${esc(k.judul)}” dari ${esc(k.guru.nama)} sudah dihapus. Beri tahu gurunya bila perlu. Alasan boleh dikosongkan.</p>
      <label class="isian">Alasan penghapusan<textarea id="alasan" rows="3" maxlength="500" placeholder="Misalnya: berkas tidak bisa dibuka, atau karya ganda"></textarea></label><div id="tombol-hapus">${tombolKabar(pesan(''), 'hapus')}</div></section>`;
    const al = $('#alasan');
    al.oninput = () => { $('#tombol-hapus').innerHTML = tombolKabar(pesan(al.value.trim()), 'hapus'); };
    al.focus();
  }
});
