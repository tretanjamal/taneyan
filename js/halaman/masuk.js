(function () {
  'use strict';
  const { $, $$, esc, param } = U;
  /* hanya halaman dashboard sendiri yang boleh jadi tujuan setelah masuk */
  const tujuan = () => { const m = (param.get('ke') || '').match(/^([a-z]+\.html)(\?[\w=&.%+-]*)?$/); return '../dasbor/' + (m && Kerangka.halamanDasbor.includes(m[1]) ? m[0] : 'index.html'); };
  if (S.akun()) { location.replace(tujuan()); return; }
  const f = $('#f-masuk'), g = $('.galat', f);
  async function coba(u, s, b) {
    g.hidden = true; b.disabled = true; const lama = b.innerHTML; b.textContent = 'Memeriksa…';
    try { const a = await S.masuk(u, s); location.href = a.wajibGanti ? '../dasbor/sandi.html' : tujuan(); } catch (e) {
      b.disabled = false; b.innerHTML = lama; g.textContent = e.galat ? e.message : 'Belum bisa masuk. Muat ulang halaman, lalu coba lagi.'; g.hidden = false; f.elements.sandi.focus();
    }
  }
  f.onsubmit = (e) => { e.preventDefault(); coba(f.elements.user.value, f.elements.sandi.value, $('button', f)); };
  if (!S.contoh) return;
  $('#coba').hidden = false;
  $('#akun-demo').innerHTML = D.AKUN.map((a) => `<button type="button" data-u="${a.user}"><strong>${esc(a.nama)}</strong><span>${a.user === 'kurator.sd' ? 'Hanya memeriksa karya jenjang SD' : D.PERAN[a.peran].ket}</span></button>`).join('');
  $$('[data-u]').forEach((b) => { b.onclick = () => coba(b.dataset.u, D.AKUN.find((a) => a.user === b.dataset.u).sandi, b); });
})();
