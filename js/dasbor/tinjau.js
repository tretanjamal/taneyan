Kerangka.dasbor(async function (a) {
  'use strict';
  const { $, esc, ke, jam, param } = U, { J, kepala, main } = Dsb;
  let k = null;
  try { k = await S.tinjau(param.get('id')); } catch (e) { if (e.galat !== 'tidak_ada') throw e; }
  if (!k) { main.innerHTML = '<div class="kosong"><h1>Karya tidak ditemukan</h1><p>Karya mungkin sudah dihapus.</p><a class="tbl utama" href="karya.html">Semua karya</a></div>'; return; }
  document.title = k.judul + ', Dashboard Taneyan';
  const boleh = k.boleh, admin = a.peran === 'admin', nilaiBisa = boleh && k.status === 'baru', nilai = k.nilai || {};
  /* Kabari guru lewat WhatsApp setelah keputusan. Pesan dikirim dari HP petugas lewat wa.me. */
  const PUTUS = ['Karya diterbitkan', 'Diminta revisi', 'Tidak diterbitkan'], terakhir = (f) => { for (let i = k.riwayat.length - 1; i >= 0; i--) if (f(k.riwayat[i])) return i; return -1; };
  const sudahKabar = terakhir((r) => r.aksi === 'Guru dikabari lewat WhatsApp') > terakhir((r) => PUTUS.includes(r.aksi));
  const bisaKabar = boleh && ['terbit', 'revisi', 'ditolak'].includes(k.status) && /^62\d{8,13}$/.test(k.kontak || '');
  const alamat = (h, x) => new URL(ke(h, x), location.href).href.replace(/\?$/, '');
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
${U.tautanKarya(k)}${cat}`,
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
  const kabar = bisaKabar ? `<section class="panel kabar${sudahKabar ? '' : ' sorot'}" id="kabar"><h2>${ikon('wa')}Kabari guru</h2><p class="bantu">${sudahKabar ? 'Guru sudah dikabari tentang keputusan ini. Kirim lagi bila perlu.' : 'Kirim pesan WhatsApp berisi keputusan dan catatan kurator. Pesan dibuka di WhatsApp kamu, tinggal tekan kirim.'}</p><a class="tbl wa" id="kirim-wa" href="https://wa.me/${k.kontak}?text=${encodeURIComponent(pesanWa())}" target="_blank" rel="noopener noreferrer">${ikon('wa')}${sudahKabar ? 'Kirim ulang pesan' : 'Kirim pesan WhatsApp'}</a></section>` : '';
  const mirip = S.semua().filter((x) => x.id !== k.id && x.jenis === k.jenis && x.mapel === k.mapel && x.topik.toLowerCase() === k.topik.toLowerCase());
  main.innerHTML = `<a class="balik" href="${nilaiBisa ? 'antrean' : 'karya'}.html">${ikon('kembali')}${nilaiBisa ? 'Antrean verifikasi' : 'Semua karya'}</a>${kepala(esc(k.judul), `${J[k.jenis].nama}, ${esc(k.mapel)} ${esc(k.kelas)}`, U.status(k.status))}
    <div class="tinjau"><div><div id="isi" class="panggung ${k.jenis}"></div><section class="panel"><h2>Deskripsi</h2><p>${esc(k.deskripsi)}</p><h2>Tujuan pembelajaran</h2><p>${esc(k.tujuan)}</p><h2>Rincian</h2><dl class="rincian"><div><dt>Topik</dt><dd>${esc(k.topik)}</dd></div>${k.isi.alat ? `<div><dt>Dibuat dengan</dt><dd>${esc(k.isi.alat)}</dd></div>` : ''}<div><dt>Izin pemakaian</dt><dd>${esc(D.LISENSI[k.lisensi])}</dd></div><div><dt>Kode lacak</dt><dd>${boleh ? S.rapikanKode(k.kode) : 'Hanya untuk kurator terkait dan admin'}</dd></div></dl></section></div>
    <div><section class="panel"><h2>Pengirim</h2>${k.foto ? `<div class="foto-tinjau">${U.foto(k)}</div>` : ''}<dl class="rincian"><div><dt>Nama</dt><dd>${esc(k.guru.nama)}</dd></div><div><dt>Sekolah</dt><dd>${esc(k.guru.sekolah)}</dd></div><div><dt>Kecamatan</dt><dd>${esc(k.guru.kecamatan)}</dd></div>${boleh ? `<div><dt>WhatsApp</dt><dd>${/^62\d+$/.test(k.kontak) ? `<a href="https://wa.me/${k.kontak}" target="_blank" rel="noopener noreferrer">${esc(k.kontak)}</a>` : esc(k.kontak)}</dd></div>${k.email ? `<div><dt>Email belajar.id</dt><dd>${esc(k.email)}</dd></div>` : ''}${k.nip ? `<div><dt>${k.kepegawaian === 'non' ? 'NUPTK' : k.kepegawaian === 'asn' ? 'NIP' : 'NIP/NUPTK'}</dt><dd>${esc(k.nip)}</dd></div>` : ''}` : ''}</dl></section>
    ${kabar}${mirip.length ? `<section class="panel peringatan"><h2>Topik serupa sudah ada</h2><ul>${mirip.map((m) => `<li><a href="tinjau.html?id=${m.id}">${esc(m.judul)}</a>, ${esc(m.guru.nama)}</li>`).join('')}</ul></section>` : ''}
    ${nilaiBisa ? `<form class="panel" id="f-nilai" novalidate><h2>Penilaian</h2>${D.RUBRIK.map(([i, t, kt]) => `<fieldset class="rubrik"><legend>${t}</legend><p class="bantu">${kt}</p><div>${['Kurang', 'Cukup', 'Baik', 'Sangat baik'].map((x, n) => `<label><input type="radio" name="${i}" value="${n + 1}"><span>${x}</span></label>`).join('')}</div></fieldset>`).join('')}<div class="isian"><label for="catatan">Catatan untuk guru</label><p class="bantu" id="cat-b">Wajib diisi bila meminta revisi atau tidak menerbitkan.</p><textarea id="catatan" rows="4" maxlength="600" aria-describedby="cat-b"></textarea></div><p class="galat" role="alert" hidden></p><div class="keputusan"><button class="tbl hijau" type="button" data-p="terbit">${ikon('cek')}Terbitkan</button><button class="tbl" type="button" data-p="revisi">${ikon('ulang')}Minta revisi</button><button class="tbl bahaya-garis" type="button" data-p="ditolak">${ikon('silang')}Jangan terbitkan</button></div></form>`
      : `${k.nilai ? `<section class="panel"><h2>Hasil penilaian</h2><dl class="nilai">${D.RUBRIK.map(([i, t]) => `<div><dt>${t}</dt><dd><span class="takar" role="img" aria-label="${nilai[i]} dari 4">${[1, 2, 3, 4].map((x) => `<i class="${x <= nilai[i] ? 'isi' : ''}"></i>`).join('')}</span></dd></div>`).join('')}</dl>${k.catatan ? `<h3>Catatan</h3><p>${esc(k.catatan)}</p>` : ''}</section>` : ''}${!boleh && k.status === 'baru' ? `<section class="panel"><p class="bantu">${a.peran === 'pimpinan' ? 'Peran pimpinan hanya melihat. Penilaian dilakukan kurator.' : 'Karya ini di luar jenjang yang kamu periksa.'}</p></section>` : ''}`}
    ${admin ? `<section class="panel"><h2>Tindakan admin</h2><div class="keputusan">${k.status === 'terbit' ? `<a class="tbl" href="${ke('halaman/karya.html', { id: k.id })}">${ikon('luar')}Lihat di portal</a><button class="tbl" type="button" id="pilihan">${ikon('bintang')}${k.pilihan ? 'Hapus dari pilihan kurator' : 'Jadikan pilihan kurator'}</button>` : ''}${k.status !== 'baru' ? `<button class="tbl" type="button" id="tarik">${ikon('ulang')}${k.status === 'terbit' ? 'Tarik dari portal' : 'Kembalikan ke antrean'}</button>` : ''}<button class="tbl bahaya-garis" type="button" id="hapus">${ikon('hapus')}Hapus karya</button></div></section>` : ''}
    <section class="panel"><h2>Riwayat</h2><ul class="riwayat">${k.riwayat.slice().reverse().map((r) => `<li><span>${esc(r.aksi)}<small>${esc(r.oleh)}</small>${r.catatan ? `<em>${esc(r.catatan)}</em>` : ''}</span><time>${jam(r.t)}</time></li>`).join('')}</ul></section></div></div>`;
  Penampil.tampil($('#isi'), k, true);

  const f = $('#f-nilai');
  if (f) f.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    const g = $('.galat', f), n = {}; D.RUBRIK.forEach(([i]) => { const c = $(`[name=${i}]:checked`, f); if (c) n[i] = +c.value; });
    const c = $('#catatan').value.trim(), p = b.dataset.p;
    const salah = Object.keys(n).length < 4 ? 'Isi keempat aspek penilaian terlebih dahulu.' : p !== 'terbit' && c.length < 10 ? 'Tulis catatan agar guru tahu apa yang perlu diperbaiki.' : p === 'terbit' && Object.values(n).some((x) => x === 1) ? 'Karya dengan nilai Kurang belum bisa diterbitkan. Minta revisi atau ubah penilaian.' : '';
    g.hidden = !salah; g.textContent = salah; if (salah) return;
    const jadi = await U.tekan(b, 'Menyimpan…', () => S.ubah('nilai', { id: k.id, putusan: p, nilai: n, catatan: c, versi: k.riwayat.length }));
    if (!jadi) return;
    U.titip({ terbit: 'Karya diterbitkan. Kabari gurunya lewat WhatsApp.', revisi: 'Permintaan revisi dicatat. Kabari gurunya lewat WhatsApp.', ditolak: 'Keputusan dicatat. Kabari gurunya lewat WhatsApp.' }[p]);
    history.replaceState(null, '', 'tinjau.html?id=' + encodeURIComponent(k.id) + '#kabar'); location.reload();
  });
  const tWa = $('#kirim-wa');
  if (tWa) {
    if (location.hash === '#kabar') $('#kabar').scrollIntoView({ block: 'center' });
    tWa.addEventListener('click', () => { if (!sudahKabar) S.ubah('kabari', { id: k.id }).catch(() => {}); });
  }
  const klik = (i, fn) => { const x = document.getElementById(i); if (x) x.onclick = fn; };
  klik('pilihan', async (e) => { if (await U.tekan(e.currentTarget, 'Menyimpan…', () => S.ubah('pilihan', { id: k.id, nilai: !k.pilihan }))) { U.titip(k.pilihan ? 'Dihapus dari pilihan kurator' : 'Ditambahkan ke pilihan kurator'); location.reload(); } });
  klik('tarik', async (e) => { const b = e.currentTarget; if (!await U.tanya({ judul: 'Kembalikan ke antrean?', isi: `“${k.judul}” tidak tampil di portal sampai diperiksa lagi.`, ya: 'Kembalikan' })) return; if (await U.tekan(b, 'Menyimpan…', () => S.ubah('tarik', { id: k.id }))) { U.titip('Karya dikembalikan ke antrean'); location.reload(); } });
  klik('hapus', async (e) => { const b = e.currentTarget; if (!await U.tanya({ judul: 'Hapus karya ini?', isi: `“${k.judul}” akan dihapus dan kode lacaknya tidak berlaku lagi.`, ya: 'Hapus karya', bahaya: true })) return; if (await U.tekan(b, 'Menghapus…', () => S.ubah('hapus', { id: k.id }))) { U.titip('Karya dihapus'); location.href = 'karya.html'; } });
});
