/* ilustrasi tampil dulu, jendelanya menyala setelah data dimuat */
U.isi('taneyan', gambarTaneyan({}, (k) => U.ke('halaman/jelajah.html', { kec: k })));
Kerangka.publik(function () {
  'use strict';
  const { $, $$, esc, ke, kartu, isi, jenis } = U, t = S.terbit();
  /* data terbaru datang setelah halaman tampil: angka di atas ikut diperbarui */
  let kini = t;
  addEventListener('taneyan:segar', () => { kini = S.terbit(); angkaBeranda(); }, { once: true });
  const perKec = t.reduce((o, k) => { o[k.guru.kecamatan] = (o[k.guru.kecamatan] || 0) + 1; return o; }, {});

  /* angka di bawah pencarian: karya terbit, guru kontributor, kunjungan ke halaman karya, dan kunjungan ke semua halaman Taneyan */
  const angkaBeranda = () => {
    const st = S.statistik();
    $('#ab-karya').textContent = U.angka(kini.length);
    /* guru dengan karya terbit: satu akun kreator, atau nama dan sekolah untuk karya lama */
    $('#ab-guru').textContent = U.angka(new Set(kini.map((k) => k.kreator || (k.guru.nama + '|' + k.guru.sekolah).toLowerCase())).size);
    /* hanya kunjungan ke halaman karya; hitungan unduhan lama (dipakai) tidak ikut */
    $('#ab-pakai').textContent = U.angka(kini.reduce((s, k) => s + Math.max(0, (k.dilihat || 0) - (k.dipakai || 0)), 0));
    $('#ab-pakai').parentElement.title = 'Jumlah kunjungan ke halaman semua karya';
    $('#ab-pengunjung').textContent = U.angka(st.pengunjung || 0);
    $('#ab-pengunjung').parentElement.hidden = !st.sejak; // disembunyikan sampai backend mulai menghitung
    $('#ab-pengunjung').parentElement.title = st.sejak ? 'Jumlah halaman Taneyan dibuka sejak ' + U.tgl(st.sejak) : 'Jumlah halaman Taneyan dibuka';
    $('#angka-beranda').hidden = false;
  };
  angkaBeranda();
  S.kunjung().then((h) => { if (h) angkaBeranda(); });

  /* banner dari admin (Pengaturan > Banner beranda) */
  const bn = S.pengaturan().banner;
  if (Kerangka.bannerTampil(bn)) { $('#banner-beranda').innerHTML = Kerangka.banner(bn); $('#banner-beranda').hidden = false; }

  /* karya yang disimpan untuk dibuka tanpa internet */
  const lr = S.luring.daftar();
  if (lr.length) {
    $('#luring-kisi').innerHTML = lr.map(kartu).join('');
    if (!navigator.onLine) $('#luring-ket').textContent = 'Sedang tidak ada internet. Karya di bawah ini tetap bisa dibuka.';
    $('#bagian-luring').hidden = false;
  }

  /* tantangan yang sedang berjalan diumumkan di bawah ilustrasi */
  const hari = new Date().toLocaleDateString('sv'), jalan = S.tantangan().filter((x) => x.mulai <= hari && hari <= x.selesai).sort((a, b) => a.selesai.localeCompare(b.selesai));
  if (jalan.length) {
    const tb = $('#tantangan-beranda'), sisa = (x) => Math.round((new Date(x.selesai) - new Date(hari)) / 864e5);
    tb.innerHTML = jalan.slice(0, 2).map((x) => `<a class="pita-tantangan" href="${ke('halaman/tantangan.html', { id: x.id })}">${ikon('bendera')}<span><b>Tantangan karya</b><strong>${esc(x.judul)}</strong></span><span class="sisa">${sisa(x) > 0 ? `Sisa ${sisa(x)} hari` : 'Hari terakhir'}</span>${ikon('lanjut')}</a>`).join('');
    tb.hidden = false;
  }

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

  /* pilihan kurator diacak setiap halaman dibuka, supaya semua karya bergantian menonjol; yang terakhir tampil besar tidak langsung berulang */
  const pilihan = t.filter((k) => k.pilihan);
  for (let i = pilihan.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pilihan[i], pilihan[j]] = [pilihan[j], pilihan[i]]; }
  try { if (pilihan.length > 1 && pilihan[0].id === sessionStorage.getItem('taneyan.sorotan')) pilihan.push(pilihan.shift()); if (pilihan[0]) sessionStorage.setItem('taneyan.sorotan', pilihan[0].id); } catch (x) { /* penyimpanan ditutup */ }
  const u = pilihan[0];
  if (u) isi('pilihan', U.bungkus(u, `<a class="unggulan" href="${ke('halaman/karya.html', { id: u.id })}">${Grafis.sampul(u)}<span class="unggulan-isi">${jenis(u.jenis)}<h3>${esc(u.judul)}</h3><p>${esc(u.deskripsi)}</p><p>${esc(u.guru.nama)}, ${esc(u.guru.sekolah)}${U.dilihat(u)}</p></span></a>`) + `
    <div class="baris-karya">${pilihan.slice(1, 6).filter((_, i) => i < 4).map((k) => U.bungkus(k, `<a href="${ke('halaman/karya.html', { id: k.id })}">${Grafis.sampul(k)}<span class="isi">${jenis(k.jenis)}<strong>${esc(k.judul)}</strong><span>${esc(k.mapel)}, ${esc(k.kelas)}</span><span>${esc(k.guru.nama)}</span>${U.dilihat(k)}</span></a>`)).join('')}</div>`);
  else $('#bagian-pilihan').hidden = true;

  /* sampul besar berbingkai 16:9, sedangkan gambar tersimpan 8:5: gambarnya tampil utuh dengan latar kabur di sisi.
     Bila tepi atas dan bawahnya polos (latar tambahan saat gambar 16:9 diunggah), gambar dipenuhkan karena tidak ada yang hilang. */
  const besar = $('.unggulan .sampul img');
  if (besar) {
    const paskan = () => {
      try {
        const w = 160, h = 100, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = w; c.height = h; g.drawImage(besar, 0, 0, w, h);
        const p = g.getImageData(0, 0, w, h).data, ramai = (a, b) => { let n = 0; for (let y = a; y < b; y++) for (let x = 1; x < w - 1; x++) for (let z = 0; z < 3; z++) { const i = (y * w + x) * 4 + z; n += Math.abs(2 * p[i] - p[i - 4] - p[i + 4]); } return n / ((b - a) * (w - 2) * 3); };
        besar.classList.toggle('penuh', Math.max(ramai(0, 4), ramai(96, 100)) < 1.9);
        const l = document.createElement('canvas'), k = l.getContext('2d'); l.width = 16; l.height = 9; l.className = 'latar-kabur'; l.setAttribute('aria-hidden', 'true');
        k.drawImage(besar, 0, -0.5, 16, 10); k.fillStyle = 'rgba(10,34,44,.28)'; k.fillRect(0, 0, 16, 9);
        besar.parentNode.querySelectorAll('.latar-kabur').forEach((x) => x.remove()); besar.before(l);
      } catch (x) { /* gambar tetap tampil tanpa latar kabur */ }
    };
    besar.addEventListener('load', paskan); if (besar.complete && besar.naturalWidth) paskan();
  }

  /* daftar karya dengan saringan: urutan, jenjang, jenis, mata pelajaran. Bawaan: terbaru. */
  const URUT = [['baru', 'Terbaru', 'Baru terbit'], ['populer', 'Terpopuler', 'Paling populer']];
  const f = { urut: 'baru', jenjang: '', jenis: '', mapel: '' }, wadahBaru = $('#baru'), alat = $('#saring-beranda');
  const ada = (kunci) => [...new Set(t.map(kunci))];
  const pilih = (id, label, semua, daftar) => `<label class="sr" for="${id}">${label}</label><select id="${id}"><option value="">${semua}</option>${daftar.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('')}</select>`;
  alat.innerHTML = `<div class="urut-tab" role="group" aria-label="Urutkan karya">${URUT.map(([v, n]) => `<button type="button" data-urut="${v}" aria-pressed="${v === f.urut}">${n}</button>`).join('')}</div>
    <div class="saring-pilih">${pilih('sb-jenjang', 'Jenjang', 'Jenjang', Object.keys(D.JENJANG).filter((j) => ada((k) => k.jenjang).includes(j)).map((j) => [j, D.JENJANG[j].nama]))}${pilih('sb-jenis', 'Jenis karya', 'Jenis', Object.keys(D.JENIS).filter((j) => ada((k) => k.jenis).includes(j)).map((j) => [j, D.JENIS[j].tag]))}${pilih('sb-mapel', 'Mata pelajaran', 'Mapel', [])}</div>`;
  const isiMapel = () => {
    const el = $('#sb-mapel'), m = ada((k) => (!f.jenjang || k.jenjang === f.jenjang) ? k.mapel : '').filter(Boolean).sort((x, y) => x.localeCompare(y));
    if (!m.includes(f.mapel)) f.mapel = '';
    el.innerHTML = `<option value="">Mapel</option>${m.map((x) => `<option${x === f.mapel ? ' selected' : ''}>${esc(x)}</option>`).join('')}`;
  };
  const skor = (k) => k.dilihat || 0;
  const susun = () => t.filter((k) => (!f.jenjang || k.jenjang === f.jenjang) && (!f.jenis || k.jenis === f.jenis) && (!f.mapel || k.mapel === f.mapel))
    .sort((a, b) => f.urut === 'populer' ? skor(b) - skor(a) || b.tglTerbit - a.tglTerbit : b.tglTerbit - a.tglTerbit);
  let urutBaru = [], tampil = 0;
  const tombolLagi = document.createElement('p'); tombolLagi.className = 'lagi'; wadahBaru.after(tombolLagi);
  const keJelajah = () => ke('halaman/jelajah.html', Object.assign({}, f.jenjang ? { jenjang: f.jenjang } : {}, f.jenis ? { jenis: f.jenis } : {}, f.mapel ? { mapel: f.mapel } : {}, f.urut === 'populer' ? { urut: 'populer' } : {}));
  const tambahBaru = () => {
    wadahBaru.insertAdjacentHTML('beforeend', urutBaru.slice(tampil, tampil + 8).map(kartu).join(''));
    tampil = Math.min(urutBaru.length, tampil + 8);
    const sisa = urutBaru.length - tampil;
    tombolLagi.innerHTML = !urutBaru.length ? '' : sisa > 0 ? `<button class="tbl" type="button">Tampilkan ${Math.min(8, sisa)} karya lagi</button><span>${tampil} dari ${urutBaru.length} karya</span>` : `<a class="tbl" href="${keJelajah()}">Jelajahi dengan saringan lengkap</a><span>Semua ${urutBaru.length} karya sudah tampil</span>`;
    const tb = $('button', tombolLagi); if (tb) tb.onclick = () => { const n = wadahBaru.children.length; tambahBaru(); const el = wadahBaru.children[n]; if (el) (el.querySelector('a') || el).focus({ preventScroll: true }); };
  };
  const gambarBaru = () => {
    urutBaru = susun(); tampil = 0;
    $('#judul-karya').textContent = URUT.find((x) => x[0] === f.urut)[2];
    $('#semua-karya').href = keJelajah();
    wadahBaru.innerHTML = urutBaru.length ? '' : `<div class="kosong kecil"><p>Belum ada karya untuk pilihan ini.</p><button class="tbl" type="button" id="sb-reset">Tampilkan semua karya</button></div>`;
    const rs = $('#sb-reset'); if (rs) rs.onclick = () => { Object.assign(f, { jenjang: '', jenis: '', mapel: '' }); ['sb-jenjang', 'sb-jenis'].forEach((i) => { $('#' + i).value = ''; }); isiMapel(); gambarBaru(); };
    tambahBaru();
  };
  alat.addEventListener('click', (e) => { const b = e.target.closest('[data-urut]'); if (!b || b.dataset.urut === f.urut) return; f.urut = b.dataset.urut; $$('[data-urut]', alat).forEach((x) => x.setAttribute('aria-pressed', x === b)); gambarBaru(); });
  alat.addEventListener('change', (e) => { const id = e.target.id.slice(3); f[id] = e.target.value; if (id === 'jenjang') isiMapel(); gambarBaru(); });
  isiMapel(); gambarBaru();

  /* guru paling produktif: dikelompokkan per akun kreator, atau nama dan sekolah untuk karya lama */
  const grupGuru = {};
  t.forEach((k) => { const id = k.kreator || (k.guru.nama + '|' + k.guru.sekolah).toLowerCase(); (grupGuru[id] = grupGuru[id] || []).push(k); });
  const guru = Object.values(grupGuru).map((l) => ({ l: l.sort((a, b) => b.tglTerbit - a.tglTerbit), n: l.length, pakai: l.reduce((s, k) => s + (k.dilihat || 0), 0) }))
    .sort((a, b) => b.n - a.n || b.pakai - a.pakai || a.l[0].guru.nama.localeCompare(b.l[0].guru.nama)).slice(0, 8);
  if (guru.length >= 3) {
    $('#bagian-guru').hidden = false;
    isi('guru-produktif', guru.map((g, i) => { const k = g.l[0], isiKartu = `<span class="gp-urut">${i + 1}</span>${U.foto(k)}<span class="gp-isi"><strong>${esc(k.guru.nama)}</strong><span>${esc(k.guru.sekolah)}, ${esc(k.guru.kecamatan)}</span></span><span class="gp-angka"><b>${g.n}</b> karya</span>`;
      return `<li>${k.kreator ? `<a href="${ke('halaman/kreator.html', { id: k.kreator })}">${isiKartu}</a>` : `<div>${isiKartu}</div>`}</li>`; }).join(''));
  }

  const n = t.reduce((o, k) => { o[k.mapel] = (o[k.mapel] || 0) + 1; return o; }, {});
  isi('mapel', Object.entries(n).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([m, x]) => `<a href="${ke('halaman/jelajah.html', { mapel: m })}" style="${Grafis.warnaMapel(m)}">${Grafis.motifMapel(m)}<strong>${esc(m)}</strong><span>${x} karya</span></a>`).join(''));
  /* galeri: foto karya dipakai di ruang kelas, dikirim siapa saja dan disetujui admin */
  const gl = S.galeri().slice(0, 8);
  $('#galeri-kisi').innerHTML = gl.length ? Galeri.kisi(gl) : `<div class="kosong kecil"><p>Belum ada foto. Jadilah yang pertama membagikan suasana kelas saat karya Taneyan dipakai.</p></div>`;
  Galeri.pasang($('#galeri-kisi'), gl);

  $('#bagian-mapel').hidden = !t.length; $('#bagian-baru').hidden = !t.length;
});
