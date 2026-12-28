// Penjaga simpanan berkas: aset yang sudah pernah diunduh dibaca dari perangkat, dan game tetap terbuka tanpa internet.
// Semua berkas yang disimpan alamatnya memakai ?v=<sidik isinya>, jadi berkas yang berubah selalu punya alamat baru dan yang lama tidak pernah terpakai.
const ISI = 'disuruh-sabar', AKAR = new URL('./', self.location).href;

const sidik = async (b) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', b)), (x) => x.toString(16).padStart(2, '0')).join('');
/** Simpan hanya kalau isinya cocok dengan sidiknya: tepat sesudah terbitan baru, alamat lama bisa saja sudah berisi berkas baru. */
async function simpan(alamat, r) {
  const b = await r.arrayBuffer(); if (!(await sidik(b)).startsWith(new URL(alamat).searchParams.get('v'))) return;
  await (await caches.open(ISI)).put(alamat, new Response(b, { headers: { 'content-type': r.headers.get('content-type') ?? 'application/octet-stream' } }));
}
async function aset(e) {
  const alamat = e.request.url, ada = await (await caches.open(ISI)).match(alamat); if (ada) return ada;
  const r = await fetch(e.request); if (r.status === 200) e.waitUntil(simpan(alamat, r.clone()).catch(() => { /* tempatnya penuh: tetap jalan dari internet */ }));
  return r;
}
/** Halamannya selalu ditanyakan dulu ke internet, supaya yang terpasang ikut versi terbaru. Simpanan dipakai kalau tidak ada jawaban. */
async function halaman(e) {
  const jawaban = fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.status >= 500) throw new Error(String(r.status)); return r; }), ada = await (await caches.open(ISI)).match(AKAR);
  if (!ada) return jawaban;
  return Promise.race([jawaban, new Promise((r) => { setTimeout(r, 6000, ada); })]).catch(() => ada);
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const { method, mode, url } = e.request, u = new URL(url); if (method !== 'GET' || !url.startsWith(AKAR)) return;
  if (mode === 'navigate') { if (u.origin + u.pathname === AKAR) e.respondWith(halaman(e)); } else if (u.searchParams.has('v')) e.respondWith(aset(e));
});
