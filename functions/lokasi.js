/* Cloudflare Pages Function untuk /lokasi: perkiraan kota pengunjung dari jaringan internetnya.
   Hanya negara, provinsi, dan kota. Alamat IP tidak dikirim ke mana pun dan tidak disimpan. */
export function onRequestGet({ request }) {
  const c = request.cf || {};
  return new Response(JSON.stringify({ negara: c.country || '', wilayah: c.region || '', kota: c.city || '' }), { headers: { 'Content-Type': 'application/json;charset=utf-8', 'Cache-Control': 'no-store' } });
}
