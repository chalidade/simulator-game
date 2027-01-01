// Naik ke atas benda. Tinggi permukaannya diukur dari bentuk yang terlihat, dan baru saat pemain melompat ke sana.
import { kursiGedung, teras } from './gedung-data.js';
import { KURSI_GANG } from './deret-data.js';
import { tinggi } from './peta.js';

const jepit = (v, a, b) => Math.min(b, Math.max(a, v)), TUMPU = .12;
/** Setinggi apa yang bisa dinaiki dari tempat berdiri, dalam meter. */
export const JANGKAU = [.22, 1.65];
const di = (b, x, z, d = 0) => x > b.x0 - d && x < b.x1 + d && z > b.z0 - d && z < b.z1 + d;

/** Tinggi permukaan kotak b di z; atap seng miring punya dua ujung. */
const permukaan = (b, z) => (b.atap2 === undefined || b.atap2 === b.atap ? b.atap : b.atap + (b.atap2 - b.atap) * jepit((z - b.z0) / (b.z1 - b.z0), 0, 1));
/** Permukaan tertinggi di bawah kaki: tanah, atau benda yang sudah pernah dinaiki. */
export function lantai(kotak, x, z, y) {
  let t = teras(x, z, y) || tinggi(x, z); for (const b of kotak) if (b.dasar === undefined && b.atap !== undefined && di(b, x, z, TUMPU)) { const a = permukaan(b, z); if (a > t && a <= y + .25) t = a; } return t;
}

/** Kotak yang menghalangi badan pada ketinggian ini; yang sedang dipijak tidak menghalangi. */
export const menghalangi = (b, y) => (b.apung ? y < Math.min(b.atap, b.atap2) - .15 && y > Math.min(b.atap, b.atap2) - 1.3 : b.dasar !== undefined && y > b.dasar - .3 ? false : !(b.atap <= y + .1));

/**
 * Benda di depan yang bisa dinaiki.
 * @param ukur (x, z, y) => [tinggi permukaan, ruang kosong di atasnya] atau null
 * @returns { kotak, x, z, y } titik mendarat, atau null
 */
export function cariPijakan(kotak, p, arah, ukur) {
  const sx = Math.sin(arah), sz = Math.cos(arah), calon = [];
  for (const b of kotak) {
    if (b.lapak || b.tinggi || di(b, p.x, p.z) && b.atap <= p.y + .1) continue;
    const x = jepit(p.x + sx * .5, b.x0, b.x1), z = jepit(p.z + sz * .5, b.z0, b.z1), dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
    if (d < .8 && dx * sx + dz * sz > d * .6) calon.push({ b, d });
  }
  calon.sort((a, c) => a.d - c.d);
  for (const { b } of calon) {
    const tepi = (v, lo, hi) => (hi - lo < .5 ? (lo + hi) / 2 : jepit(v, lo + .22, hi - .22)), x = tepi(p.x + sx * .65, b.x0, b.x1), z = tepi(p.z + sz * .65, b.z0, b.z1), u = ukur(x, z, p.y + JANGKAU[1] + .3);
    if (u && u[0] - p.y >= JANGKAU[0] && u[0] - p.y <= JANGKAU[1] && u[1] > 1.75) return { kotak: b, x, z, y: u[0] };
  }
  return null;
}

/** Gerak naik dan jatuh pemain. `update` mengembalikan true selama pemain sedang memanjat. */
export class Panjat {
  constructor() { this.naik = null; this.vy = 0; this.puncak = null; this.jatuh = 0; }      // jatuh: tinggi jatuh yang baru saja mendarat, dibaca lalu dinolkan main.js
  mulai(p, ke) { this.naik = { ...ke, dari: p.clone(), t: 0, lama: .5 + (ke.y - p.y) * .22 }; if (!ke.kotak.apung && ke.kotak.dasar === undefined) ke.kotak.atap = ke.y; this.vy = 0; this.puncak = null; }
  batal() { this.naik = null; this.vy = 0; this.puncak = null; }
  update(p, dt, kotak) {
    const n = this.naik;
    if (n) {
      if (Math.hypot(p.x - n.dari.x, p.z - n.dari.z) > 2.5) { this.batal(); return false; }      // dipindahkan oleh cerita
      n.t += dt; const t = Math.min(1, n.t / n.lama), a = jepit((t - .15) / .55, 0, 1), m = jepit((t - .45) / .55, 0, 1), h = (v) => v * v * (3 - 2 * v);
      p.set(n.dari.x + (n.x - n.dari.x) * h(m), n.dari.y + (n.y - n.dari.y) * h(a), n.dari.z + (n.z - n.dari.z) * h(m)); if (t >= 1) this.naik = null; return true;
    }
    // lantai bangunan itu padat: kalau badannya terlanjur di bawahnya (dipindahkan cerita, atau masuk dari samping teras), dia diangkat ke atasnya
    const t = Math.max(lantai(kotak, p.x, p.z, p.y), (p.y > -.3 && teras(p.x, p.z, p.y + .4)) || -Infinity);      // tanpa teras: tanahnya sendiri, yang di jalan lebih rendah daripada trotoar
    if (p.y - t > .2) { this.puncak ??= p.y; this.vy += 9.8 * dt; p.y = Math.max(t, p.y - this.vy * dt); if (p.y === t) { this.vy = 0; this.jatuh = this.puncak - t; this.puncak = null; } } else { this.puncak = null; this.vy = 0; p.y += (t - p.y) * Math.min(1, dt * 14); }
    return false;
  }
}

/** Kursi dan bangku di luar gang yang bisa diduduki: [x, z, arah hadap]. */
export const KURSI = [
  ...['warung-bu-tini', 'halte-bis', 'kedai-kopi', 'warteg', 'minimarket', 'puskesmas', 'sekolah-sd', 'kantor-lurah', 'rental-mobil'].flatMap(kursiGedung), ...KURSI_GANG,
  [6.75, 1.0, .3], [7.6, 1.2, 1], [7.4, 2.2, 2], [-3.35, .72, .35], [11, -16.55, Math.PI], [1.35, -23, -1.7],      // kursi dan bangku plastik di gang
  [69, -36, -Math.PI / 2], [69, -35.2, -Math.PI / 2], [69, -28.5, -Math.PI / 2],      // puskesmas
  [105.9, 78.1, 0], [106.6, 78.1, 0], [107.2, 78.1, 0],      // terminal
];

/** Tempat yang membuat orang tersinggung kalau dinaiki. */
export function teguran(kotak, x, z) {
  if (x > 94 && x < 134 && z > -106 && z < -78) return { id: 'naikMakam', selalu: true, teks: 'Kamu berdiri di makam orang. Penjaganya melihat, dan tidak perlu bilang apa-apa.' };
  if (kotak.x1 - kotak.x0 > 1.5 && Math.abs(kotak.z1 - kotak.z0 - 4.2) < .1 || Math.abs(kotak.x1 - kotak.x0 - 4.2) < .1 && kotak.z1 - kotak.z0 > 1.5) return { id: 'naikMobil', teks: 'Itu mobil orang, Bang! Cicilannya belum lunas!' };
  if (x > -55 && x < -21 && z > 18 && z < 43) return { id: 'naikLapak', teks: 'Turun, Bang! Itu buat naruh dagangan, bukan sandal.' };
  return null;
}
