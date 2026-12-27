// Bangunan dan lapak dari aset character-3d: letaknya di kota, dan jarak kapan dimuat. Tidak tahu apa-apa soal tampilan.
import { BLOK_GEDUNG, LANTAI_GEDUNG } from './gedung-blok.js';

const U = Math.PI, T = Math.PI / 2;      // muka ke utara (U) atau timur (T); tanpa putaran mukanya ke selatan
/** nama berkas di gedung/, x dan z titik tengah mukanya, putar, s ukuran. ganti: kapling rumah kotak yang digantikan [x0, x1, z0, z1]. */
export const GEDUNG = [
  { nama: 'warung-bu-tini', x: 2.85, z: -3.4, putar: -T, s: .9 },
  { nama: 'toko-lama', x: -9.9, z: 16.1, putar: U, s: .955, ganti: [-12.6, -7.2, 14, 24.7] },
  { nama: 'ruko-4-lantai', x: 11.45, z: 16.9, putar: U, s: .94, ganti: [3.8, 17.7, 14, 34.8] },
  { nama: 'ruko-hook', x: 46.9, z: 16.6, putar: U, s: .8, ganti: [38.8, 55.6, 14, 34.8] },
  { nama: 'kantor-tiga-lantai', x: 70.5, z: 17, putar: U, s: .85, ganti: [64.4, 76.7, 14, 24.7] },
  { nama: 'toko-lama', x: -46.75, z: -.2, putar: 0, s: 1.1, ganti: [-50.1, -43.4, -6.5, 2] },
  { nama: 'toko-lama', x: 117.85, z: -.2, putar: 0, s: 1.02, ganti: [115, 120.7, -6.5, 2] },
  { nama: 'kos-kosan', x: -64.75, z: 47.4, putar: T, s: .87, ganti: [-84.9, -64.4, 37.4, 57.6] },
  { nama: 'spbu', x: -84, z: -9, putar: 0, s: 1 },
  { nama: 'stand-teh', x: -27, z: 14.7, putar: U, s: 1 },
  { nama: 'booth-risol', x: -48.6, z: 14.8, putar: U, s: 1 },
  { nama: 'gerobak-es', x: -10.5, z: -60, putar: U, s: 1 },
  { nama: 'kios-kopi', x: 97, z: 78.6, putar: 0, s: 1 },
  ...[['lapak-sayur', 0, 0], ['kios-sayur', 0, 2], ['lapak-sayur', 0, 3], ['kios-sayur', 1, 1], ['lapak-sayur', 1, 4], ['kios-sayur', 2, 2], ['lapak-sayur', 2, 3]].map(([nama, r, k]) => ({ nama, x: -52.5 + k * 5.8, z: 20 + r * 7, putar: r % 2 ? U : 0, s: 1, lapak: [r, k] })),
  { nama: 'menara-kaca', x: 46, z: -172, putar: 0, s: 1 },
];
/** Tembok samping dan belakang, supaya tidak ada celah kosong di sekitar bangunan baru: [x0, x1, z0, z1, tinggi, warna]. */
export const TEMBOK = [
  [-12.5, -7.3, 18.8, 24.6, 4.3, '#c9bda6'], [3.9, 17.6, 32, 34.4, 3, '#cdb79a'], [3.9, 5.35, 24.6, 32, 3, '#cdb79a'], [38.95, 39.1, 15.4, 32.3, 3, '#c3b8a4'], [38.95, 55.5, 32.3, 34.4, 3, '#c3b8a4'],
  [64.5, 65, 15.2, 24.6, 2.6, '#bfb7a6'], [76, 76.6, 15.2, 24.6, 2.6, '#bfb7a6'], [-50, -43.5, -6.4, -3.5, 4.8, '#b9ad97'], [115.1, 120.6, -6.4, -3.3, 4.6, '#c6b79f'],
  [-64.85, -64.7, 37.6, 40.9, 1.8, '#d8c3a5'], [-64.85, -64.7, 53.9, 57.4, 1.8, '#d8c3a5'], [-84.8, -64.7, 57.3, 57.45, 1.8, '#d8c3a5'], [-84.8, -64.7, 37.55, 37.7, 1.8, '#d8c3a5'],
];
/** Yang detail diunduh pada jarak MUAT, dan baru dihapus pada jarak LEPAS supaya tidak bolak-balik di batasnya. */
export const MUAT = 70, LEPAS = 100;

const keKota = ({ x, z, putar, s }, daftar) => {
  const c = Math.round(Math.cos(putar)), d = Math.round(Math.sin(putar));
  return daftar.map(([a, b, e, f, h]) => { const X = [a, b].flatMap((u) => [e, f].map((v) => x + (u * c + v * d) * s)), Z = [a, b].flatMap((u) => [e, f].map((v) => z + (v * c - u * d) * s)); return { x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z), h: h * s }; });
};
/** Kotak tabrakan satu bangunan di kota: { x0, x1, z0, z1, h }[]. */
export const kotakGedung = (g) => keKota(g, BLOK_GEDUNG[g.nama]);
const TERAS = GEDUNG.flatMap((g) => keKota(g, LANTAI_GEDUNG[g.nama]));
/** Tinggi teras atau undakan di titik ini yang bisa dicapai dengan melangkah dari ketinggian y, atau 0. */
export function teras(x, z, y) { let t = 0; for (const b of TERAS) if (b.h > t && b.h <= y + .26 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) t = b.h; return t; }
/** Nama yang harus ada dalam bentuk detail untuk pemain di (x, z), yang terdekat dulu. `ada`: yang sekarang termuat. */
export function perluDetail(x, z, ada) {
  const jauh = new Map(); for (const g of GEDUNG) { const d = Math.hypot(g.x - x, g.z - z), punya = jauh.get(g.nama); if (punya === undefined || d < punya) jauh.set(g.nama, d); }
  return [...jauh].filter(([nama, d]) => nama !== 'menara-kaca' && d < (ada.has(nama) ? LEPAS : MUAT)).sort((a, b) => a[1] - b[1]).map(([nama]) => nama);
}
