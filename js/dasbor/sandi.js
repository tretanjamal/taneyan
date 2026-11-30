Kerangka.dasbor(function (a) {
  'use strict';
  const { $ } = U, { kepala, main } = Dsb;
  main.innerHTML = kepala('Ganti kata sandi', a.wajibGanti ? 'Kata sandi sementara harus diganti sebelum membuka dashboard.' : '') + `<form class="panel formulir sempit-panel" id="f" novalidate><label>Kata sandi lama<input name="lama" type="password" autocomplete="current-password"></label><label>Kata sandi baru<input name="baru" type="password" autocomplete="new-password"></label><label>Ulangi kata sandi baru<input name="ulang" type="password" autocomplete="new-password"></label><p class="bantu">Minimal 8 karakter. Pakai kalimat pendek yang mudah diingat, dan jangan sama dengan kata sandi lain.</p><p class="galat" role="alert" hidden></p><button class="tbl utama">Ganti kata sandi</button></form>`;
  const f = $('#f'), e = f.elements, g = $('.galat', f);
  f.onsubmit = async (ev) => {
    ev.preventDefault();
    const salah = !e.lama.value ? 'Isi kata sandi lama.' : e.baru.value.length < 8 ? 'Kata sandi baru minimal 8 karakter.' : e.baru.value !== e.ulang.value ? 'Kata sandi baru dan ulangannya belum sama.' : '';
    g.hidden = !salah; g.textContent = salah; if (salah) return;
    const b = $('button', f); b.disabled = true;
    try { await S.gantiSandi(e.lama.value, e.baru.value); U.titip('Kata sandi diganti'); location.href = 'index.html'; } catch (x) {
      if (x.galat === 'sesi') { U.titip(x.message); location.href = '../halaman/masuk.html'; return; }
      b.disabled = false; g.textContent = x.galat ? x.message : 'Belum berhasil. Coba lagi.'; g.hidden = false;
    }
  };
});
