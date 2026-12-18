(function () {
  'use strict';
  const { $, $$, esc, param } = U;
  /* hanya halaman dashboard sendiri yang boleh jadi tujuan setelah masuk */
  const tujuan = () => { const m = (param.get('ke') || '').match(/^([a-z]+\.html)(\?[\w=&.%+-]*)?$/); return '../dasbor/' + (m && Kerangka.halamanDasbor.includes(m[1]) ? m[0] : 'index.html'); };
  if (S.akun()) { location.replace(tujuan()); return; }
  /* masuk di tab lain: tab ini langsung ikut masuk */
  addEventListener('storage', () => { if (S.akun()) location.replace(tujuan()); });
  const f = $('#f-masuk'), g = $('.galat', f);
  async function coba(u, s, b) {
    g.hidden = true; b.disabled = true; const lama = b.innerHTML; b.textContent = 'Memeriksa…';
    try { const a = await S.masuk(u, s); location.href = a.wajibGanti ? '../dasbor/sandi.html' : tujuan(); } catch (e) {
      b.disabled = false; b.innerHTML = lama; g.textContent = e.galat ? e.message : 'Belum bisa masuk. Muat ulang halaman, lalu coba lagi.'; g.hidden = false; f.elements.sandi.focus();
    }
  }
  f.onsubmit = (e) => { e.preventDefault(); coba(f.elements.user.value, f.elements.sandi.value, $('button', f)); };
  /* masuk dengan Google bila admin sudah mengisi Client ID dan email Google petugas */
  S.muatPublik().then(() => U.tombolGoogle($('#google'), 'signin_with', async (kred) => {
    const gg = $('#g-google'); gg.hidden = true;
    try { const a = await S.masukGoogleDasbor(kred); location.href = a.wajibGanti ? '../dasbor/sandi.html' : tujuan(); } catch (e) { gg.textContent = e.galat ? e.message : 'Masuk dengan Google gagal. Coba lagi.'; gg.hidden = false; }
  })).then((ada) => { if (ada) $('#atau').hidden = false; }).catch(() => { /* tombol Google tidak wajib */ });
  if (!S.contoh) return;
  $('#coba').hidden = false;
  $('#akun-demo').innerHTML = D.AKUN.map((a) => `<button type="button" data-u="${a.user}"><strong>${esc(a.nama)}</strong><span>${a.user === 'kurator.sd' ? 'Hanya memeriksa karya jenjang SD' : D.PERAN[a.peran].ket}</span></button>`).join('');
  $$('[data-u]').forEach((b) => { b.onclick = () => coba(b.dataset.u, D.AKUN.find((a) => a.user === b.dataset.u).sandi, b); });
})();
