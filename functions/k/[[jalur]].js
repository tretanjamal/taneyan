/* Cloudflare Pages Function untuk /k/...
   Karya yang terbit setelah situs terakhir disusun belum punya halaman bagikan. Di sini halamannya dan gambar sampulnya
   dibuat langsung dari data server, jadi gambar karya sudah muncul di WhatsApp begitu karya disetujui.
   Karya lama tetap diantar dari salinan statis seperti biasa. */
import { halamanKarya } from '../../alat/halaman-karya.mjs';
import { API_URL } from '../../alat/alamat-api.mjs';

async function panggil(aksi, isi) {
  const r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ aksi }, isi)), redirect: 'follow', signal: AbortSignal.timeout(20000) });
  const j = await r.json(); return j.ok ? j.data : null;
}

async function susun(id, gambar, situs) {
  if (gambar) {
    const m = /^data:image\/(webp|jpeg|png);base64,(.+)$/.exec((await panggil('sampul', { ids: [id] }) || {})[id] || '');
    return m && new Response(Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0)), { headers: { 'Content-Type': 'image/' + m[1], 'Cache-Control': 'public, max-age=3600' } });
  }
  const k = await panggil('karya', { id });
  return k && k.id === id && new Response(halamanKarya(k, situs, k.sampul ? 'sampul.webp' : ''), { headers: { 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
}

export async function onRequest({ request, next, waitUntil }) {
  const ada = await next(), u = new URL(request.url), p = /^\/k\/([0-9A-Z]{4,12})(?:\/(?:index\.html|(sampul\.webp))?)?$/.exec(u.pathname);
  if (ada.status !== 404 || !p || !['GET', 'HEAD'].includes(request.method)) return ada;
  const situs = u.origin + '/', simpan = caches.default, ambil = async (gambar) => {
    const kunci = new Request(`${situs}k/${p[1]}/${gambar ? 'sampul.webp' : ''}?langsung`), lama = await simpan.match(kunci); if (lama) return lama;
    /* yang tidak ada ikut dicatat sebentar supaya alamat asal tidak membebani server */
    const r = await susun(p[1], gambar, situs) || new Response('', { status: 404, headers: { 'Cache-Control': 'public, max-age=60' } });
    waitUntil(simpan.put(kunci, r.clone())); return r;
  };
  try {
    const r = await ambil(!!p[2]); if (r.status !== 200) return ada;
    if (!p[2]) waitUntil(ambil(true).catch(() => {}));   /* gambarnya disiapkan sekalian */
    return request.method === 'HEAD' ? new Response(null, r) : r;
  } catch (e) { return ada; }
}
