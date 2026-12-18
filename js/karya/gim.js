/* Taneyan, https://taneyan.com. Dibuat oleh Jamaluddin (https://yukmain.id/cv/), 2026. */
/* Gim dan video contoh. Masing-masing berjalan di dalam iframe terisolasi (srcdoc). */
(function () {
  'use strict';

  const CSS = `*{box-sizing:border-box;margin:0}html,body{height:100%}body{font:600 18px/1.4 system-ui,"Segoe UI",sans-serif;background:#F4F7F6;color:#0D2E3A;display:flex;flex-direction:column}
#atas{display:flex;justify-content:space-between;gap:12px;padding:12px 18px;background:#0D2E3A;color:#fff;font-size:15px}
#isi{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:18px;text-align:center;overflow:auto}
h1{font-size:clamp(20px,4.2vw,30px);line-height:1.2;text-wrap:balance;max-width:24em}
button{font:inherit;color:inherit;border:0;cursor:pointer;min-height:52px;padding:10px 22px;border-radius:12px;background:#fff;box-shadow:inset 0 0 0 2px #C9D6D6}
button:hover:not(:disabled){box-shadow:inset 0 0 0 2px #1F6FA8}button:focus-visible{outline:3px solid #E0A93F;outline-offset:2px}
button.benar{background:#1D6B4F;color:#fff;box-shadow:none}button.salah{background:#B8352F;color:#fff;box-shadow:none;animation:g .3s}
button.pilih{background:#0D2E3A;color:#fff;box-shadow:none}button.utama{background:#E0A93F;box-shadow:none}
.baris{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:center}.besar button{font-size:30px;min-width:84px;min-height:76px}
.benda{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:260px;padding:14px;background:#DCE8E6;border-radius:14px}.benda svg{width:40px;height:40px}
.kolom{display:grid;grid-template-columns:1fr 1fr;gap:12px 28px;width:min(560px,100%)}.kolom div{display:grid;gap:10px;align-content:start}
ol{list-style:none;padding:0;display:grid;gap:8px;width:min(420px,100%)}ol li{padding:12px 16px;border-radius:12px;text-align:left;background:#E1EAE9;color:#51656D;min-height:48px}ol li.isi{background:#1D6B4F;color:#fff}
.pie{width:96px;height:96px;display:block;margin:0 auto 6px}.tumpuk{display:grid;gap:10px;width:min(520px,100%)}
#pesan{min-height:1.4em;font-size:17px}.bintang{font-size:56px;color:#E0A93F;letter-spacing:6px}
@keyframes g{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}`;

  /* Fungsi-fungsi di bawah dikirim sebagai teks ke dalam iframe. */
  function dasar() {
    window.el = (id) => document.getElementById(id);
    window.kocok = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    window.aman = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    window.langkah = (n, total, skor) => { el('kiri').textContent = 'Soal ' + n + ' dari ' + total; el('kanan').textContent = 'Skor ' + skor; };
    window.selesai = (skor, total) => {
      const b = skor >= total ? 3 : skor >= total * 0.6 ? 2 : 1;
      el('kiri').textContent = 'Selesai'; el('kanan').textContent = 'Skor ' + skor;
      el('isi').innerHTML = '<div class="bintang" role="img" aria-label="' + b + ' dari 3 bintang">' + '★'.repeat(b) + '☆'.repeat(3 - b) + '</div><h1>' +
        (b === 3 ? 'Hebat, semua benar!' : 'Bagus, ayo coba lagi supaya lebih baik.') + '</h1><p>' + skor + ' dari ' + total + ' benar</p><button class="utama" id="lagi">Main lagi</button>';
      el('lagi').onclick = () => mulai(DATA); el('lagi').focus();
    };
    /* pilihan ganda umum: buat(i) -> {atas, pilihan:[{html,benar}], kelas} */
    window.rondePilih = (total, buat) => {
      let i = 0, skor = 0;
      (function ronde() {
        if (i >= total) return selesai(skor, total);
        langkah(i + 1, total, skor);
        const s = buat(i); let kunci = false;
        el('isi').innerHTML = s.atas + '<div class="' + (s.kelas || 'baris') + '">' + s.pilihan.map((p, n) => '<button data-n="' + n + '">' + p.html + '</button>').join('') + '</div><p id="pesan" role="status"></p>';
        el('isi').querySelectorAll('button').forEach((b) => { b.onclick = () => {
          if (kunci) return; kunci = true;
          const ok = s.pilihan[+b.dataset.n].benar;
          b.className = ok ? 'benar' : 'salah'; if (ok) skor++;
          else el('isi').querySelectorAll('button').forEach((x) => { if (s.pilihan[+x.dataset.n].benar) x.className = 'benar'; });
          el('pesan').textContent = ok ? 'Benar!' : 'Belum tepat. Jawaban yang benar berwarna hijau.';
          i++; setTimeout(ronde, ok ? 800 : 1700);
        }; });
      })();
    };
  }

  const M = {
    hitung(d) {
      const gambar = { karung: '<svg viewBox="0 0 40 40"><path d="M13 9h14l-2-5H15z" fill="#B98A3A"/><path d="M12 10h16c8 10 8 26 2 28H10C4 36 4 20 12 10z" fill="#fff" stroke="#8A97B5" stroke-width="2"/><path d="M11 12h18" stroke="#B8352F" stroke-width="3"/></svg>',
        perahu: '<svg viewBox="0 0 40 40"><path d="M3 25h34l-6 10H9z" fill="#B8352F"/><path d="M19 4v19H7z" fill="#fff" stroke="#8A97B5"/><path d="M22 8v15h10z" fill="#E0A93F"/><path d="M1 37q5-4 9.500 0t9.500 0 9.500 0 9.500 0" fill="none" stroke="#1F6FA8" stroke-width="2"/></svg>' };
      const r = (n) => 1 + Math.floor(Math.random() * n), kel = (n) => '<div class="benda" role="img" aria-label="' + n + ' ' + d.benda + '">' + gambar[d.benda].repeat(n) + '</div>';
      const dua = d.benda === 'karung';
      rondePilih(5, () => {
        const a = r(dua ? d.maks : 10), b = dua ? r(d.maks) : 0, t = a + b, op = [t];
        while (op.length < 3) { const x = Math.max(1, t + r(6) - 3); if (!op.includes(x)) op.push(x); }
        return { atas: '<h1>' + aman(d.tanya) + '</h1><div class="baris">' + kel(a) + (dua ? '<span style="font-size:34px">+</span>' + kel(b) : '') + '</div>',
          kelas: 'baris besar', pilihan: kocok(op).map((x) => ({ html: x, benar: x === t })) };
      });
    },
    pecahan() {
      const S = [[1, 2, 2, 4], [1, 3, 2, 6], [3, 4, 6, 8], [2, 5, 4, 10], [1, 4, 2, 8], [2, 3, 4, 6]];
      const pie = (a, b) => { let p = ''; for (let i = 0; i < b; i++) { const t = (x) => [50 + 46 * Math.sin(x * 2 * Math.PI / b), 50 - 46 * Math.cos(x * 2 * Math.PI / b)]; const [x1, y1] = t(i), [x2, y2] = t(i + 1); p += '<path d="M50 50L' + x1 + ' ' + y1 + 'A46 46 0 ' + (b === 1 ? 1 : 0) + ' 1 ' + x2 + ' ' + y2 + 'Z" fill="' + (i < a ? '#E0A93F' : '#fff') + '" stroke="#0D2E3A" stroke-width="2"/>'; } return '<svg class="pie" viewBox="0 0 100 100" aria-hidden="true">' + p + '</svg>'; };
      const ur = kocok(S).slice(0, 5);
      rondePilih(5, (i) => {
        const [a, b, c, e] = ur[i], op = [[c, e, true]];
        for (const [x, y] of kocok([[1, 6], [3, 8], [5, 6], [1, 8], [3, 10], [5, 8]])) { if (op.length < 3 && x * b !== a * y) op.push([x, y, false]); }
        return { atas: '<h1>Pembeli minta ' + a + '/' + b + ' kue. Mana yang senilai?</h1>' + pie(a, b), pilihan: kocok(op).map((o) => ({ html: pie(o[0], o[1]) + o[0] + '/' + o[1], benar: o[2] })) };
      });
    },
    kuis(d) {
      const s = kocok(d.soal);
      rondePilih(s.length, (i) => ({ atas: '<h1>' + aman(s[i][0]) + '</h1>', kelas: 'tumpuk', pilihan: kocok(s[i][1].map((t, n) => ({ html: aman(t), benar: n === s[i][2] }))) }));
    },
    urut(d) {
      let n = 0, salah = 0; const t = d.butir.length;
      el('kiri').textContent = 'Susun urutannya'; el('kanan').textContent = 'Salah 0';
      el('isi').innerHTML = '<h1>' + aman(d.tanya) + '</h1><ol>' + d.butir.map((_, i) => '<li>' + (i + 1) + '.</li>').join('') + '</ol><div class="baris">' + kocok(d.butir.map((x, i) => '<button data-i="' + i + '">' + aman(x) + '</button>')).join('') + '</div><p id="pesan" role="status"></p>';
      el('isi').querySelectorAll('button').forEach((b) => { b.onclick = () => {
        if (+b.dataset.i === n) { const li = el('isi').querySelectorAll('li')[n]; li.textContent = (n + 1) + '. ' + d.butir[n]; li.className = 'isi'; b.remove(); n++; el('pesan').textContent = 'Benar!'; if (n === t) setTimeout(() => selesai(Math.max(1, t - salah), t), 700); }
        else { salah++; el('kanan').textContent = 'Salah ' + salah; el('pesan').textContent = 'Belum tepat, coba yang lain.'; b.className = ''; void b.offsetWidth; b.className = 'salah'; setTimeout(() => { b.className = ''; }, 500); }
      }; });
    },
    jodoh(d) {
      let aktif = null, jadi = 0, salah = 0; const t = d.pasang.length;
      el('kiri').textContent = 'Pasangkan semua kartu'; el('kanan').textContent = 'Salah 0';
      const kol = (s, j) => '<div>' + kocok(d.pasang.map((p, i) => '<button data-s="' + s + '" data-i="' + i + '">' + aman(p[j]) + '</button>')).join('') + '</div>';
      el('isi').innerHTML = '<h1>' + aman(d.tanya) + '</h1><div class="kolom">' + kol('a', 0) + kol('b', 1) + '</div><p id="pesan" role="status">Pilih satu kartu kiri, lalu pasangannya di kanan.</p>';
      el('isi').querySelectorAll('button').forEach((b) => { b.onclick = () => {
        if (aktif && aktif.dataset.s !== b.dataset.s) {
          const a = aktif; aktif = null; a.className = '';
          if (a.dataset.i === b.dataset.i) { [a, b].forEach((x) => { x.className = 'benar'; x.disabled = true; }); jadi++; el('pesan').textContent = 'Cocok!'; if (jadi === t) setTimeout(() => selesai(Math.max(1, t - salah), t), 700); }
          else { salah++; el('kanan').textContent = 'Salah ' + salah; el('pesan').textContent = 'Belum cocok, coba lagi.'; [a, b].forEach((x) => { x.className = 'salah'; setTimeout(() => { if (!x.disabled && x !== aktif) x.className = ''; }, 500); }); }
        } else { if (aktif) aktif.className = ''; aktif = b; b.className = 'pilih'; }
      }; });
    }
  };

  function pemutar(A) {
    const E = {
      matahari: '<circle cx="660" cy="90" r="46" fill="#E0A93F"><animate attributeName="r" values="46;52;46" dur="3s" repeatCount="indefinite"/></circle>',
      laut: '<rect y="330" width="800" height="120" fill="#1F6FA8"/><path d="M0 330q50-18 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0v16H0z" fill="#4A93C4"/>',
      uap: [180, 320, 460, 580].map((x, i) => '<path d="M' + x + ' 310q-16-24 0-48t0-48" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="0 30;0 -50" dur="' + (2 + i * .3) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="' + (2 + i * .3) + 's" repeatCount="indefinite"/></path>').join(''),
      awan: '<g fill="#fff"><ellipse cx="300" cy="120" rx="110" ry="46"/><ellipse cx="250" cy="90" rx="60" ry="44"/><ellipse cx="350" cy="84" rx="72" ry="52"/></g>',
      hujan: [220, 270, 320, 370].map((x, i) => '<path d="M' + x + ' 180l-10 34" stroke="#1F6FA8" stroke-width="7" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="0 0;-40 130" dur="' + (.9 + i * .15) + 's" repeatCount="indefinite"/></path>').join(''),
      gunung: '<path d="M60 450L300 190l110 110 90-70 260 220z" fill="#1D6B4F"/>',
      tambak: '<path d="M0 320h800v130H0z" fill="#8FA0B8"/>' + [0, 1, 2, 3].map((i) => '<path d="M' + (30 + i * 190) + ' 345h170l14 86H' + (14 + i * 190) + 'z" fill="#BFD7F0"/>').join(''),
      kristal: [120, 300, 480, 660].map((x) => '<path d="M' + (x - 60) + ' 420l60-110 60 110z" fill="#fff" stroke="#BFD0E4" stroke-width="3"/>').join(''),
      tanaman: '<rect y="390" width="800" height="60" fill="#8A5F2B"/><path d="M400 390V200" stroke="#1D6B4F" stroke-width="12"/><path d="M400 300q-120-10-130-90 110 0 130 90zM400 260q110-20 120-110-110 10-120 110z" fill="#2E9468"/>',
      segitiga: '<path d="M250 360V120l320 240z" fill="#E0A93F" stroke="#0D2E3A" stroke-width="5"/><path d="M250 330h30v30" fill="none" stroke="#0D2E3A" stroke-width="4"/><g font-size="38" font-weight="700" fill="#0D2E3A"><text x="212" y="250">a</text><text x="400" y="404">b</text><text x="430" y="225">c</text></g>',
      planet: '<rect width="800" height="450" fill="#0A222C"/><circle cx="80" cy="225" r="70" fill="#E0A93F"/>' + [[190, 8, '#B9C3D6'], [240, 13, '#E7B36A'], [295, 14, '#4A93C4'], [345, 10, '#B8352F'], [425, 38, '#D8A878'], [530, 32, '#E9CF9A'], [630, 22, '#8FD0D8'], [710, 21, '#3E66D0']].map((p) => '<circle cx="' + p[0] + '" cy="225" r="' + p[1] + '" fill="' + p[2] + '"/>').join(''),
      batik: '<rect width="800" height="450" fill="#8C2724"/>' + [0, 1, 2, 3, 4].map((i) => [0, 1, 2].map((j) => '<g transform="translate(' + (80 + i * 160) + ' ' + (75 + j * 150) + ')"><circle r="14" fill="#F2D27A"/>' + [0, 60, 120, 180, 240, 300].map((r) => '<path transform="rotate(' + r + ')" d="M0-18q18-22 0-46-18 24 0 46z" fill="#E0A93F"/><circle transform="rotate(' + (r + 30) + ')" cy="-46" r="4" fill="#fff"/>').join('') + '</g>').join('')).join('')
    };
    const DUR = 5000; let t = 0, main = false, akhir = 0, kini = -1; const total = A.length * DUR, $ = (id) => document.getElementById(id);
    const aman = (x) => String(x).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    const jam = (ms) => '0:' + String(Math.floor(ms / 1000)).padStart(2, '0');
    function gambar() {
      const i = Math.min(A.length - 1, Math.floor(t / DUR)), s = A[i];
      if (i !== kini) { kini = i;
        $('layar').innerHTML = s.p ? '<rect width="800" height="450" fill="#0D2E3A"/><text x="400" y="225" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-weight="700" font-size="' + Math.min(96, 1250 / s.p.length) + '">' + aman(s.p) + '</text>'
          : '<rect width="800" height="450" fill="#D8E9F7"/>' + s.e.map((x) => E[x]).join('');
        $('cap').textContent = s.t; }
      $('bar').value = t; $('wkt').textContent = jam(t) + ' / ' + jam(total);
    }
    function setel(m) { main = m; akhir = performance.now(); $('main').textContent = m ? 'Jeda' : t >= total ? 'Ulangi' : 'Putar'; $('besar').hidden = m; if (m) requestAnimationFrame(putar); }
    function putar(n) { if (!main) return; t = Math.min(total, t + n - akhir); akhir = n; gambar(); if (t >= total) return setel(false); requestAnimationFrame(putar); }
    const alih = () => { if (!main && t >= total) t = 0; setel(!main); };
    $('main').onclick = $('besar').onclick = alih; $('bar').max = total; $('bar').oninput = (e) => { t = +e.target.value; gambar(); if (!main) $('main').textContent = t >= total ? 'Ulangi' : 'Putar'; };
    gambar(); setel(false);
  }

  const kunci = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
  const bungkus = (css, isi, js) => `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style><body>${isi}<script>${js}<\/script></body></html>`;

  window.Gim = {
    gim: (isi) => bungkus(CSS, '<div id="atas"><span id="kiri"></span><span id="kanan"></span></div><main id="isi"></main>',
      `(${dasar})();const DATA=${kunci(isi.data)};const G={${M[isi.mesin]}};window.mulai=G[${kunci(isi.mesin)}];mulai(DATA);`),
    video: (isi) => bungkus(`*{box-sizing:border-box;margin:0}[hidden]{display:none!important}html,body{height:100%}body{background:#0A222C;color:#fff;font:600 16px system-ui,"Segoe UI",sans-serif;display:flex;flex-direction:column}
      #wadah{position:relative;flex:1;min-height:0}svg{width:100%;height:100%;display:block}#cap{position:absolute;left:0;right:0;bottom:12px;margin:0 auto;width:fit-content;max-width:90%;padding:8px 14px;background:#0A222CE0;border-radius:8px;text-align:center;font-size:clamp(14px,2.6vw,20px)}
      #besar{position:absolute;inset:0;margin:auto;width:84px;height:84px;border-radius:50%;border:0;background:#fff;color:#0D2E3A;cursor:pointer;display:grid;place-items:center}#besar svg{width:34px;height:34px}
      #kendali{display:flex;align-items:center;gap:14px;padding:10px 14px}#main{font:inherit;min-width:80px;min-height:40px;border:0;border-radius:8px;background:#fff;color:#0D2E3A;cursor:pointer}#bar{flex:1;accent-color:#E0A93F;min-width:40px}#wkt{font-size:14px;font-variant-numeric:tabular-nums}:focus-visible{outline:3px solid #E0A93F;outline-offset:2px}`,
    '<div id="wadah"><svg id="layar" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg><p id="cap" role="status"></p><button id="besar" aria-label="Putar video"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l14 8-14 8z"/></svg></button></div><div id="kendali"><button id="main">Putar</button><input id="bar" type="range" min="0" value="0" aria-label="Posisi video"><span id="wkt"></span></div>',
    `(${pemutar})(${kunci(isi.adegan)});`)
  };
})();
