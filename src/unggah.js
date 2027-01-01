import * as THREE from 'three';
import { sela } from './sela.js';

// Gambar masuk ke kartu grafis. Kalau langsung dikirim, browser membuka gambarnya (webp, jpg) di tempat, dan satu gambar besar menahan permainan
// puluhan milidetik. Di sini gambarnya dibuka di belakang layar, lalu dikirim sepotong-sepotong lewat antrean sela.js.

const POTONG = 524288;      // titik gambar sekali kirim: seperempat dari gambar 2048 x 1024
const sudah = new WeakSet();
/** Gambar yang dipakai satu bahan. */
export const gambarBahan = (m) => ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap', 'bumpMap'].map((k) => m[k]).filter(Boolean);
export const gambarBenda = (akar) => { const s = new Set(); for (const a of [akar].flat()) a.traverse((o) => { if (o.material) for (const m of [o.material].flat()) for (const t of gambarBahan(m)) s.add(t); }); return [...s]; };

/** @param gambar Texture[]. Yang berasal dari berkas .glb membawa isi aslinya di source.berkas, lihat loader.js */
export async function unggah(renderer, gambar, giliran = sela) {
  for (const t of gambar) {
    const P = renderer.properties?.get(t); if (P?.__webglTexture && P.__version === t.version || !t.image) continue;      // sudah di sana
    const { source: s } = t; if (!s.berkas || t.flipY || sudah.has(s) || typeof createImageBitmap !== 'function') { await giliran(); renderer.initTexture(t); continue; }
    sudah.add(s); let b = null; try { b = await createImageBitmap(s.berkas, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { await giliran(); renderer.initTexture(t); continue; }
    const asal = new THREE.Texture(b), { width: w, height: h } = b, baris = Math.max(16, Math.floor(POTONG / w)), kecil = t.generateMipmaps;
    try {
      await giliran(); s.dataReady = false; try { renderer.initTexture(t); } finally { s.dataReady = true; }      // tempatnya dulu, isinya menyusul
      for (let y = 0; y < h; y += baris) {
        const n = Math.min(baris, h - y); await giliran(); t.generateMipmaps = kecil && y + n >= h;
        try { renderer.copyTextureToTexture(asal, t, new THREE.Box2(new THREE.Vector2(0, y), new THREE.Vector2(w, y + n)), new THREE.Vector2(0, y)); } finally { t.generateMipmaps = kecil; }
      }
    } finally { b.close(); }
  }
}
/** Semua gambar yang dipakai benda-benda ini. */
export const unggahBenda = (renderer, akar) => unggah(renderer, gambarBenda(akar));
