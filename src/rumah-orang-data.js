import { BLOK_GEDUNG } from './gedung-blok.js';

// Rumah orang yang dimasuki diam-diam (maling.js), disusun dari ruangan buatan character-3d. Tidak tahu apa-apa soal tampilan.
// Tiap ruangan aset hanya punya dinding di sisi -x dan -z. Sisi lainnya ditutup dinding tambahan, atau dinding ruangan sebelahnya.
const Q = -Math.PI / 2;
/** Dari titik di ruangan aset ke titik di rumah. Putarnya hanya 0 atau seperempat. */
export const keRumah = ([, cx, cz, putar], x, z) => (putar ? [cx - z, cz + x] : [cx + x, cz + z]);

/**
 * ruang: [aset, x, z tengahnya, putar], yang pertama ruang tamunya. tamu: batas dinding belakang ruang tamu, disembunyikan waktu pemain di baliknya.
 * sekat: dinding tambahan memanjang di sumbu z [x0, x1, z0, z1, warna sisi barat, warna sisi timur, [pintu dari, sampai][]].
 * langit: yang terlihat di balik jendela [x0, x1, z0, z1]. zona: batas x kamera di tiap ruangan. kertas: yang ditempel di dinding [x, z].
 */
const KREM = '#f3e4c2', PUTIH = '#f7f5ef';
const denahA = (tamu, cz, kamar, bx, bz, l, d, dalamTamu, warnaTamu, warnaKamar) => ({
  l, d, tamu: 4, zona: { a: [.9, 2.5], d: [4.0, 4.6], b: [6.0, l - .75], c: [.9, dalamTamu - .8] },
  ruang: [[tamu, dalamTamu / 2, cz, 0], ['ruang-keluarga-dapur', 2.6, 2, 0], [kamar, bx, bz, Q]],
  sekat: [[dalamTamu, dalamTamu + .12, 4, d + 3.6, warnaTamu, warnaTamu, [], true], [5.2, 5.32, -.12, Math.max(4.12, bz * 2 + .12), KREM, warnaKamar, [[3, 3.9]]]],
  langit: [[-.4, -.35, -.2, d], [0, 5.2, -.4, -.35]],
  kamar: (x, z) => (x > 5.26 ? 'b' : z > 4.06 ? 'c' : x > 3.2 && z < 3.05 ? 'd' : 'a'),
  sambung: [['a', 'c', [3.41, 3.6], [3.41, 4.6]], ['a', 'b', [4.85, 3.45], [5.7, 3.45]], ['a', 'd', [4.35, 3.45], [4.35, 2.7]]],
});
export const RUMAH_ORANG = {
  5: denahA('ruang-tamu-kampung', 6.02, 'kamar-tidur-kampung', 7.12, 2, 8.92, 7.92, 4.2, KREM, KREM),
  6: {
    l: 8.92, d: 8.12, tamu: 4, dapur: 6.12, zona: { a: [5.6, 6.6], d: [6.4, 8.2], b: [.9, 4], c: [.9, 4] },
    ruang: [['ruang-tamu-minimalis', 2.4, 6.12, 0], ['ruang-keluarga-dapur', 6.92, 5.52, Q], ['kamar-tidur-modern', 2.4, 2, 0]],
    sekat: [[4.8, 4.92, -.12, 11.7, PUTIH, KREM, [[3.05, 3.9], [6.9, 7.8]]]],
    langit: [[-.4, -.35, -.2, 8.1], [.1, 4.7, 3.97, 4.01, true], [4.95, 8.9, 2.6, 2.65]],
    kamar: (x, z) => (x > 4.86 ? (z > 6.12 && x > 5.87 ? 'd' : 'a') : z > 4.06 ? 'c' : 'b'),
    sambung: [['a', 'c', [5.35, 7.35], [4.4, 7.35]], ['a', 'b', [5.35, 3.47], [4.4, 3.47]], ['a', 'd', [5.5, 7.3], [6.4, 7.3]]],
  },
  7: denahA('ruang-tamu-klasik', 6.12, 'kamar-tidur-modern', 7.32, 2.4, 9.32, 8.12, 4.4, KREM, PUTIH),
};
/** Tabrakan rumahnya: [x0, x1, z0, z1, tinggi]. */
export function tabrakOrang(id) {
  const D = RUMAH_ORANG[id], l = [];
  for (const r of D.ruang) for (const [x0, x1, z0, z1, h] of BLOK_GEDUNG[r[0]]) { const [a, b] = keRumah(r, x0, z0), [c, e] = keRumah(r, x1, z1); l.push([Math.min(a, c), Math.max(a, c), Math.min(b, e), Math.max(b, e), h]); }
  for (const [x0, x1, z0, z1, , , pintu] of D.sekat) { let z = z0; for (const [a, b] of [...pintu, [Math.min(z1, D.d), 0]]) { if (a > z) l.push([x0, x1, z, a, 2.8]); z = b; } }
  return l;
}
