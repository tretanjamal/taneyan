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

  /* HP: kotak cari di kepala halaman baru muncul setelah kotak cari besar lewat */
  const cariBesar = $('.cari-besar');
  if (cariBesar && 'IntersectionObserver' in window) new IntersectionObserver(([x]) => { const a = $('.cari-kepala'); if (a) a.classList.toggle('tampil', !x.isIntersecting); }, { rootMargin: '-62px 0px 0px' }).observe(cariBesar);

  Object.keys(D.JENIS).forEach((j) => { isi('n-' + j, `<b>${U.angka(t.filter((k) => k.jenis === j).length)}</b> karya`); });

  /* pilihan kurator diacak setiap halaman dibuka, supaya semua karya bergantian menonjol; yang terakhir tampil besar tidak langsung berulang */
  const pilihan = t.filter((k) => k.pilihan);
  for (let i = pilihan.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pilihan[i], pilihan[j]] = [pilihan[j], pilihan[i]]; }
  try { if (pilihan.length > 1 && pilihan[0].id === sessionStorage.getItem('taneyan.sorotan')) pilihan.push(pilihan.shift()); if (pilihan[0]) sessionStorage.setItem('taneyan.sorotan', pilihan[0].id); } catch (x) { /* penyimpanan ditutup */ }
  const u = pilihan[0];
  const sorot = (k, kelas) => U.bungkus(k, `<a class="sorot${kelas}" style="${Grafis.warnaMapel(k.mapel)}" href="${ke('halaman/karya.html', { id: k.id })}">${Grafis.sampul(k)}<span class="sorot-isi"><span class="sorot-mapel">${esc([k.mapel, k.kelas].filter(Boolean).join(', '))}</span><h3>${esc(k.judul)}</h3><span class="sorot-guru">${U.foto(k)}<span><b>${esc(U.namaRapi(k.guru.nama))}</b><span class="sorot-sekolah">${esc(k.guru.sekolah)}</span></span></span></span></a>`);
  if (u) isi('pilihan', sorot(u, ' besar') + (pilihan.length > 1 ? `<div class="sorot-lain">${pilihan.slice(1, 5).map((k) => sorot(k, '')).join('')}</div>` : ''));
  else $('#bagian-pilihan').hidden = true;

  U.$$('.sorot .sampul img').forEach(U.latarSampul);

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
    const barisGuru = guru.map((g, i) => { const k = g.l[0], isiKartu = `<span class="gp-foto">${U.foto(k)}<span class="gp-urut"><span class="sr">Peringkat </span>${i + 1}</span></span><span class="gp-isi"><strong>${esc(U.namaRapi(k.guru.nama))}</strong><span>${esc(k.guru.sekolah)}, ${esc(k.guru.kecamatan)}</span></span><span class="gp-angka"><b>${g.n}</b><span>karya</span></span>`;
      return `<li>${k.kreator ? `<a href="${ke('halaman/kreator.html', { id: k.kreator })}">${isiKartu}</a>` : `<div>${isiKartu}</div>`}</li>`; });
    isi('guru-produktif', `<ol class="gp-podium">${barisGuru.slice(0, 3).join('')}</ol>${barisGuru.length > 3 ? `<ol class="gp-lain" start="4">${barisGuru.slice(3).join('')}</ol>` : ''}`);
  }

  const n = t.reduce((o, k) => { o[k.mapel] = (o[k.mapel] || 0) + 1; return o; }, {});
  isi('mapel', Object.entries(n).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([m, x]) => `<a href="${ke('halaman/jelajah.html', { mapel: m })}" style="${Grafis.warnaMapel(m)}">${Grafis.motifMapel(m)}<strong>${esc(m)}</strong><span>${x} karya</span></a>`).join(''));
  /* galeri: foto karya dipakai di ruang kelas, dikirim siapa saja dan disetujui admin */
  const gl = S.galeri().slice(0, 8);
  if (gl.length) { $('#galeri-kisi').innerHTML = Galeri.kisi(gl); Galeri.pasang($('#galeri-kisi'), gl); }
  /* belum ada foto: cukup satu baris ajakan */
  else isi('bagian-galeri', `<div class="ajak-foto"><span>${ikon('gambar')}</span><h2>Karya Taneyan dipakai di kelas?<small>Bagikan fotonya, jadilah yang pertama.</small></h2><a class="tbl utama" href="halaman/galeri.html#unggah">Unggah foto</a></div>`);

  /* testimoni dari admin (dashboard > Testimoni), digeser dengan panah, jari, tarikan mouse, atau papan ketik */
  const wt = $('#testimoni'), panah = $('#testi-panah');
  const aturPanah = () => { const sisa = wt.scrollWidth - wt.clientWidth, [ki, ka] = $$('button', panah); panah.hidden = sisa < 4; ki.disabled = wt.scrollLeft < 4; ka.disabled = wt.scrollLeft > sisa - 4; };
  const gambarTestimoni = () => {
    const l = S.testimoni(); $('#bagian-testimoni').hidden = !l.length; if (!l.length) return;
    wt.className = 'testi-beranda' + (l.length === 1 ? ' satu-saja' : l.length === 2 ? ' dua-saja' : ''); wt.innerHTML = l.map((x) => U.testimoni(x)).join(''); aturPanah();
  };
  panah.onclick = (e) => { const t = e.target.closest('button'), k = wt.firstElementChild; if (t && k) wt.scrollBy({ left: t.dataset.arah * (k.offsetWidth + 18), behavior: halus() }); };
  wt.addEventListener('scroll', aturPanah, { passive: true }); addEventListener('resize', aturPanah);
  /* tarik dengan mouse; jari sudah digeser peramban sendiri. Saat dilepas, berhenti pas di kartu searah tarikan */
  const halus = () => (matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth');
  let tarik = null, pulih = 0;
  wt.addEventListener('dragstart', (e) => e.preventDefault());
  wt.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0 && !panah.hidden) tarik = { x: e.clientX, awal: wt.scrollLeft, jalan: false }; });
  wt.addEventListener('pointermove', (e) => {
    if (!tarik) return; const d = e.clientX - tarik.x;
    if (!tarik.jalan) { if (Math.abs(d) < 6) return; tarik.jalan = true; clearTimeout(pulih); wt.setPointerCapture(e.pointerId); wt.classList.add('ditarik'); getSelection().removeAllRanges(); }
    wt.scrollLeft = tarik.awal - d;
  });
  const lepas = (e) => {
    const s = tarik; tarik = null; if (!s || !s.jalan) return;
    const l = wt.firstElementChild.offsetWidth + 18, d = e.clientX - s.x, mulai = Math.round(s.awal / l), tuju = Math.abs(d) < 50 ? mulai : d < 0 ? Math.max(mulai + 1, Math.round(wt.scrollLeft / l)) : Math.min(mulai - 1, Math.round(wt.scrollLeft / l));
    wt.scrollTo({ left: Math.max(0, tuju * l), behavior: halus() }); pulih = setTimeout(() => wt.classList.remove('ditarik'), 500);
  };
  wt.addEventListener('pointerup', lepas); wt.addEventListener('pointercancel', lepas);
  gambarTestimoni(); addEventListener('taneyan:segar', () => gambarTestimoni(), { once: true });

  $('#bagian-mapel').hidden = !t.length; $('#bagian-baru').hidden = !t.length;
});
