(function () {
  'use strict';
  const { $, $$, esc, param } = U;
  /* hanya halaman dashboard sendiri yang boleh jadi tujuan setelah masuk */
  const tujuan = () => { const m = (param.get('ke') || '').match(/^([a-z]+\.html)(\?[\w=&.%+-]*)?$/); return '../dasbor/' + (m && Kerangka.halamanDasbor.includes(m[1]) ? m[0] : 'index.html'); };
  if (S.akun()) { location.replace(tujuan()); return; }
  const f = $('#f-masuk'), g = $('.galat', f);
  function coba(u, s) {
    const r = S.masuk(u, s);
    if (r.galat) { g.textContent = r.galat; g.hidden = false; f.elements.sandi.focus(); return; }
    S.catat(r.akun.nama, 'Masuk dashboard'); S.simpan(); location.href = tujuan();
  }
  f.onsubmit = (e) => { e.preventDefault(); coba(f.elements.user.value, f.elements.sandi.value); };
  $('#akun-demo').innerHTML = D.AKUN.filter((a) => S.db.akun.some((x) => x.user === a.user && x.aktif)).map((a) => `<button type="button" data-u="${a.user}"><strong>${esc(a.nama)}</strong><span>${a.user === 'kurator.sd' ? 'Hanya memeriksa karya jenjang SD' : D.PERAN[a.peran].ket}</span></button>`).join('');
  $$('[data-u]').forEach((b) => { b.onclick = () => coba(b.dataset.u, S.db.akun.find((a) => a.user === b.dataset.u).sandi); });
})();
