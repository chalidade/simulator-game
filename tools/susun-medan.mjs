// Gambar tinggi mentah jadi dua lapis yang disimpan game. Terpisah dari petakan-medan.mjs supaya bisa diuji dan diulang tanpa menggambar kotanya lagi.
import { gzipSync } from 'node:zlib';
import { DALAM, LEBAR, PENUH, PETAK, SATUAN, X0, Z0 } from '../src/medan.js';

/** Yang lebih sempit dari tiga petak hilang: kabel, pelepah, antena. */
function buka(h) {
  const olah = (a, f) => { const t = new Float32Array(a.length), o = new Float32Array(a.length); for (let j = 0; j < DALAM; j++) for (let i = 0; i < LEBAR; i++) { const k = j * LEBAR + i; t[k] = f(a[k], i ? a[k - 1] : a[k], i < LEBAR - 1 ? a[k + 1] : a[k]); } for (let k = 0; k < t.length; k++) o[k] = f(t[k], t[k - LEBAR] ?? t[k], t[k + LEBAR] ?? t[k]); return o; };
  return olah(olah(h, Math.min), Math.max);
}
/** @param lapis { atas, polos (tanpa tanaman dan tiang), rendah (di bawah 2,3 m), langit (yang pertama di atas 2,3 m) } @param pohon [x, z, jari-jari][] @param kotak tabrakan kota: [x0, x1, z0, z1, tinggi][] */
export function susun({ atas, polos, rendah, langit }, pohon, kotak) {
  const a = Float32Array.from(atas, (v) => Math.max(0, v)); for (const [x, z, r] of pohon) for (let j = Math.floor((z - r - Z0) / PETAK); j <= (z + r - Z0) / PETAK; j++) for (let i = Math.floor((x - r - X0) / PETAK); i <= (x + r - X0) / PETAK; i++) if (i >= 0 && j >= 0 && i < LEBAR && j < DALAM && Math.hypot(X0 + (i + .5) * PETAK - x, Z0 + (j + .5) * PETAK - z) < r) a[j * LEBAR + i] = Math.max(0, polos[j * LEBAR + i]);
  const o = buka(a), isi = new Uint8Array(a.length * 2), n = a.length;
  // tembok tipis yang berdiri sendiri bukan kabel: di situ ada tabrakannya, setinggi temboknya
  const padat = new Uint8Array(n); for (const [x0, x1, z0, z1, h] of kotak) if (h > 2.2) for (let j = Math.max(0, Math.floor((z0 - Z0) / PETAK)); j < DALAM && j <= (z1 - Z0) / PETAK; j++) for (let i = Math.max(0, Math.floor((x0 - X0) / PETAK)); i < LEBAR && i <= (x1 - X0) / PETAK; i++) if (Math.abs(a[j * LEBAR + i] - h) < .35) padat[j * LEBAR + i] = 1;
  for (let k = 0; k < n; k++) {
    const t = !padat[k] && (a[k] - o[k] > 1.5 || o[k] < 1 && a[k] > 2.3) ? o[k] : a[k]; isi[k] = t < .3 ? 0 : t > 12.6 ? PENUH : Math.round(t / SATUAN.atas);      // tembok rendah di tepi atap tetap ada, kabel di atasnya tidak
    const r = rendah[k], lega = langit[k] < 0 ? 9 : langit[k] - r; isi[n + k] = r < .3 || r > 2.27 || lega < 1.75 ? 0 : Math.round(r / SATUAN.rendah);
  }
  const beda = isi.slice(); for (let k = 0; k < isi.length; k++) if (k % LEBAR) beda[k] = isi[k] - isi[k - 1] & 255; return gzipSync(beda, { level: 9 });
}
