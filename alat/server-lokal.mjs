/* Server lokal: node alat/server-lokal.mjs lalu buka http://localhost:5179/taneyan/
   Situs dilayani di /taneyan/ seperti di yukmain.id. /api menjalankan backend/Kode.gs di atas tiruan Google.
   JEDA=1500 meniru lambatnya Apps Script dalam milidetik. */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '../js/contoh/gas-tiruan.js';

const AKAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), PORT = Number(process.env.PORT) || 5179, JEDA = Number(process.env.JEDA) || 0;
const JENIS = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.gs': 'text/plain', '.md': 'text/plain' };
const mesin = GasTiruan(fs.readFileSync(path.join(AKAR, 'backend/Kode.gs'), 'utf8'));
mesin.pasang();
console.log(mesin.log.join('\n'));
let mati = false;

http.createServer((minta, balas) => {
  const url = new URL(minta.url, 'http://localhost');
  if (url.pathname === '/mati') { mati = url.searchParams.get('ya') === '1'; return balas.end('ok'); } // untuk menguji server tidak terjangkau
  if (url.pathname === '/api' && minta.method === 'POST') {
    if (mati) { minta.resume(); return minta.on('end', () => balas.destroy()); }
    const isi = [];
    minta.on('data', (d) => isi.push(d));
    minta.on('end', () => setTimeout(() => { balas.setHeader('Content-Type', 'application/json'); balas.end(JSON.stringify(mesin.kirim(Buffer.concat(isi).toString('utf8')))); }, JEDA));
    return;
  }
  if (!url.pathname.startsWith('/taneyan/')) { balas.writeHead(302, { Location: '/taneyan/' }); return balas.end(); }
  let f = path.join(AKAR, decodeURIComponent(url.pathname.slice('/taneyan/'.length)));
  if (!f.startsWith(AKAR)) { balas.writeHead(403); return balas.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { balas.writeHead(404); return balas.end('Tidak ada'); }
  balas.setHeader('Content-Type', (JENIS[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8');
  balas.setHeader('Cache-Control', 'no-store');
  if (f.endsWith('konfigurasi.js')) return balas.end(fs.readFileSync(f, 'utf8').replace(/API_URL: '[^']*'/, "API_URL: '/api'"));
  fs.createReadStream(f).pipe(balas);
}).listen(PORT, '127.0.0.1', () => console.log('http://localhost:' + PORT + '/taneyan/'));
