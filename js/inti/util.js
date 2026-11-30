/* Alat bantu umum untuk semua halaman. */
(function () {
  'use strict';
  const akar = document.body.dataset.akar || '';
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const angka = (n) => Number(n || 0).toLocaleString('id-ID');
  const tgl = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const tglPendek = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const jam = (t) => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const lalu = (t) => { const h = Math.floor((Date.now() - t) / D.HARI); return h <= 0 ? 'hari ini' : h === 1 ? 'kemarin' : h < 30 ? h + ' hari lalu' : Math.floor(h / 30) + ' bulan lalu'; };
  const opsi = (daftar, pilih, kosong) => (kosong != null ? `<option value="">${esc(kosong)}</option>` : '') +
    daftar.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${v === pilih ? ' selected' : ''}>${esc(t)}</option>`; }).join('');
  const urlAman = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x : null; } catch (e) { return null; } };
  const ukuran = (b) => b > 1048576 ? (b / 1048576).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  const status = (s) => `<span class="status s-${s}">${ikon(D.STATUS[s].ikon)}${D.STATUS[s].nama}</span>`;
  const ke = (hal, q) => { const p = new URLSearchParams(Object.entries(q || {}).filter(([, v]) => v !== '' && v != null)).toString(); return akar + hal + (p ? '?' + p : ''); };
  const param = new URLSearchParams(location.search);
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const isi = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; return el; };
  const alamat = (q) => { try { const p = new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString(); history.replaceState(null, '', location.pathname + (p ? '?' + p : '')); } catch (e) { /* file:// tertentu menolak, abaikan */ } };

  let hitung;
  function pesan(t, galat) {
    let el = document.getElementById('pesan');
    if (!el) { el = document.createElement('div'); el.id = 'pesan'; el.setAttribute('role', 'status'); document.body.append(el); }
    el.textContent = t; el.className = 'tampil' + (galat ? ' galat' : '');
    clearTimeout(hitung); hitung = setTimeout(() => { el.className = ''; }, 4200);
  }
  /* pesan yang muncul setelah pindah halaman */
  const titip = (t) => { try { sessionStorage.setItem('titip-pesan', t); } catch (e) { /* abaikan */ } };
  try { const t = sessionStorage.getItem('titip-pesan'); if (t) { sessionStorage.removeItem('titip-pesan'); setTimeout(() => pesan(t), 250); } } catch (e) { /* abaikan */ }
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

  function unduh(nama, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  async function salin(teks, ok) {
    try { await navigator.clipboard.writeText(teks); pesan(ok); } catch (e) {
      const t = document.createElement('textarea'); t.value = teks; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();
      const jadi = document.execCommand('copy'); t.remove(); pesan(jadi ? ok : 'Tidak bisa menyalin otomatis. Salin teksnya secara manual.', !jadi);
    }
  }
  function tanya({ judul, isi: teks, ya, bahaya }) {
    return new Promise((ok) => {
      const d = document.createElement('dialog');
      d.innerHTML = `<h2>${esc(judul)}</h2><p>${esc(teks)}</p><div class="aksi"><button class="tbl" value="tidak">Batal</button><button class="tbl ${bahaya ? 'bahaya' : 'utama'}" value="ya">${esc(ya)}</button></div>`;
      d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) d.close(b.value); });
      d.addEventListener('close', () => { ok(d.returnValue === 'ya'); d.remove(); });
      document.body.append(d); d.showModal();
    });
  }
  const jenis = (j) => `<span class="jenis j-${j}">${ikon(j)}${D.JENIS[j].pendek}</span>`;
  /* tautan lengkap; di mode contoh penerima ikut membuka mode contoh */
  const tautanKarya = (k) => new URL(ke('halaman/karya.html', Object.assign({ id: k.id }, S.contoh && Api.sambung ? { contoh: 1 } : {})), location.href).href;
  const wa = (k) => 'https://wa.me/?text=' + encodeURIComponent(`*${k.judul}*\n${D.JENIS[k.jenis].pendek}, ${k.mapel} ${k.kelas}\nKarya ${k.guru.nama}, ${k.guru.sekolah}\n\n${tautanKarya(k)}`);
  /* foto pengirim, atau inisial bila tidak ada */
  const inisial = (n) => String(n || '').replace(/[^\p{L}\s]/gu, '').split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('');
  const foto = (k) => `<span class="foto" aria-hidden="true">${esc(inisial(k.guru.nama))}${/^s\d+$/.test(k.foto || '') ? `<img data-sampul="${k.id}#foto" data-versi="${k.foto}" alt="" hidden>` : ''}</span>`;
  const tombolWa = (k) => `<a class="wa-kecil" href="${esc(wa(k))}" target="_blank" rel="noopener noreferrer" aria-label="Bagikan ${esc(k.judul)} ke WhatsApp" title="Bagikan ke WhatsApp">${ikon('wa')}</a>`;
  const bungkus = (k, isi) => `<div class="bungkus">${isi}${tombolWa(k)}</div>`;
  const kartu = (k) => bungkus(k, `<a class="kartu" href="${ke('halaman/karya.html', { id: k.id })}">${Grafis.sampul(k)}<span class="kartu-isi">${jenis(k.jenis)}<strong>${esc(k.judul)}</strong><span>${esc(k.mapel)}, ${esc(k.kelas)}</span><span class="kartu-guru">${k.foto ? foto(k) : ''}<span>${esc(k.guru.nama)}<br>${esc(k.guru.sekolah)}</span></span></span></a>`);
  /* garis pemuat di atas halaman */
  let sibuk = 0;
  const pemuat = (n) => { sibuk = Math.max(0, sibuk + n); let el = document.getElementById('pemuat'); if (!el) { el = document.createElement('div'); el.id = 'pemuat'; el.setAttribute('aria-hidden', 'true'); document.body.append(el); } el.className = sibuk ? 'jalan' : ''; };
  /* menjalankan pekerjaan yang menunggu server, dengan pesan galat yang bisa dicoba lagi */
  async function jalankan(kerja, wadah) {
    pemuat(1);
    try { await kerja(); } catch (e) {
      console.error(e);
      if (wadah) { wadah.innerHTML = kosong('Data belum bisa dimuat', e.galat ? e.message : 'Muat ulang halaman, lalu coba lagi.', '#', 'Coba lagi'); wadah.querySelector('.tbl').onclick = (x) => { x.preventDefault(); location.reload(); }; } else pesan(e.galat ? e.message : 'Terjadi kesalahan. Muat ulang halaman.', true);
    } finally { pemuat(-1); }
  }
  /* tombol yang menunggu server tidak bisa ditekan dua kali */
  async function tekan(tombol, teks, kerja) {
    const lama = tombol.innerHTML; tombol.disabled = true; tombol.textContent = teks; pemuat(1);
    try { await kerja(); return true; } catch (e) { console.error(e); if (tombol.isConnected) { tombol.disabled = false; tombol.innerHTML = lama; } pesan(e.galat ? e.message : 'Terjadi kesalahan. Coba lagi.', true); return false; } finally { pemuat(-1); }
  }
  const skrip = (p) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = akar + p + '?v=' + KONFIG.VERSI; s.onload = ok; s.onerror = no; document.head.append(s); });
  const kosong = (judul, teks, href, tombol) => `<div class="kosong"><img src="${akar}aset/ilustrasi/kosong.svg" alt="" width="200" height="160"><h2>${esc(judul)}</h2><p>${esc(teks)}</p>${href ? `<a class="tbl utama" href="${href}">${esc(tombol)}</a>` : ''}</div>`;

  window.U = { akar, esc, angka, tgl, tglPendek, jam, lalu, opsi, urlAman, ukuran, status, ke, param, $, $$, isi, alamat, pesan, titip, unduh, salin, tanya, jenis, kartu, kosong, jalankan, tekan, skrip, wa, tautanKarya, bungkus, foto, inisial };
})();
