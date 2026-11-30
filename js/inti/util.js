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
  const kartu = (k) => `<a class="kartu" href="${ke('halaman/karya.html', { id: k.id })}">${Grafis.sampul(k)}<span class="kartu-isi">${jenis(k.jenis)}<strong>${esc(k.judul)}</strong><span>${esc(k.mapel)}, ${esc(k.kelas)}</span><span class="kartu-guru">${esc(k.guru.nama)}<br>${esc(k.guru.sekolah)}</span></span></a>`;
  const kosong = (judul, teks, href, tombol) => `<div class="kosong"><img src="${akar}aset/ilustrasi/kosong.svg" alt="" width="200" height="160"><h2>${esc(judul)}</h2><p>${esc(teks)}</p>${href ? `<a class="tbl utama" href="${href}">${esc(tombol)}</a>` : ''}</div>`;

  window.U = { akar, esc, angka, tgl, tglPendek, jam, lalu, opsi, urlAman, ukuran, status, ke, param, $, $$, isi, alamat, pesan, titip, unduh, salin, tanya, jenis, kartu, kosong };
})();
