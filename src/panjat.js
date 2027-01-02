// Naik ke atas benda. Tinggi permukaannya diukur dari bentuk yang terlihat, dan baru saat pemain melompat ke sana.
import { kursiGedung, teras } from './gedung-data.js';
import { KURSI_GANG } from './deret-data.js';
import { tinggi } from './peta.js';

const jepit = (v, a, b) => Math.min(b, Math.max(a, v)), TUMPU = .12;
/** Setinggi apa yang bisa dinaiki dari tempat berdiri, dalam meter. */
export const JANGKAU = [.22, 1.65];
/** Tepi yang masih terpegang dengan melompat, dan jarak telapak kaki dari tepi yang dipegang dengan tangan lurus. */
export const GAPAI = 2.75, GANTUNG = 2.02;
const di = (b, x, z, d = 0) => x > b.x0 - d && x < b.x1 + d && z > b.z0 - d && z < b.z1 + d;

/** Tinggi permukaan kotak b di z; atap seng miring punya dua ujung. */
const permukaan = (b, z) => (b.atap2 === undefined || b.atap2 === b.atap ? b.atap : b.atap + (b.atap2 - b.atap) * jepit((z - b.z0) / (b.z1 - b.z0), 0, 1));
/** Permukaan tertinggi di bawah kaki: tanah, atau benda yang sudah pernah dinaiki. */
export function lantai(kotak, x, z, y) {
  let t = teras(x, z, y) || tinggi(x, z); for (const b of kotak) if (b.atDi) { const a = b.atDi(x, z, y); if (a > t && a <= y + .25) t = a; } else if (b.dasar === undefined && b.atap !== undefined && di(b, x, z, TUMPU)) { const a = permukaan(b, z); if (a > t && a <= y + .25) t = a; } return t;
}

/** Kotak yang menghalangi badan pada ketinggian ini; yang sedang dipijak tidak menghalangi. */
export const menghalangi = (b, y) => (b.semu ? false : b.mobil ? y < .45 : b.apung ? y < Math.min(b.atap, b.atap2) - .15 && y > Math.min(b.atap, b.atap2) - 1.3 : b.dasar !== undefined && y > b.dasar - .3 ? false : !(b.atap <= y + .1));

/**
 * Benda di depan yang bisa dinaiki.
 * @param ukur (x, z, y) => [tinggi permukaan, ruang kosong di atasnya] atau null
 * @param tertinggi kotak yang lebih tinggi dari ini dilewati, karena sudah tercatat di peta kota (medan.js)
 * @returns { kotak, x, z, y } titik mendarat, atau null
 */
export function cariPijakan(kotak, p, arah, ukur, tertinggi = 0) {
  const sx = Math.sin(arah), sz = Math.cos(arah), calon = [];
  for (const b of kotak) {
    if (b.lapak || b.tinggi || b.mobil || b.semu || tertinggi && b.h > tertinggi || di(b, p.x, p.z) && b.atap <= p.y + .1) continue;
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

/** Yang bisa diraih di (x, z) dari ketinggian y: { y, kotak } atau null. benda: mobil dan peta kota, yang tingginya bisa ditanya di titik mana pun. */
function atasDi(benda, x, z, y, naung) {
  let r = null; for (const b of benda) { const t = b.raih ? b.raih(x, z, y, naung) : b.atDi?.(x, z, y); if (t > y + JANGKAU[0] && (!r || t > r.y)) r = { y: t, kotak: b }; } return r;
}
/** Tembok menghadap ke mana: dicoba lurus ke empat sisi benda itu, dipilih yang paling dekat dengan arah pemain. */
const luruskan = (arah, putar = 0) => putar + Math.round((arah - putar) / (Math.PI / 2)) * (Math.PI / 2);

/**
 * Tepi mobil, tembok, atau atap di depan pemain.
 * @returns { kotak, x, z, y, tepi: [x, y, z], arah } atau null. Di atas JANGKAU harus bergantung dulu.
 */
export function cariTepi(benda, p, arah, jauh = .8, gapai = GAPAI) {
  const peta = benda.find((b) => b.raih), naung = !!peta && peta.atas(p.x, p.z) > p.y + 1.7;
  const telusur = (h) => { const sx = Math.sin(h), sz = Math.cos(h); for (let s = .12; s <= jauh; s += .05) { const t = atasDi(benda, p.x + sx * s, p.z + sz * s, p.y, naung); if (t) return { ...t, s, sx, sz, h }; } return null; };
  let t = telusur(arah); if (!t) return null; const lurus = luruskan(arah, t.kotak.mobil ? t.kotak.putar : 0); if (Math.abs(Math.sin(lurus - arah)) < .75) t = telusur(lurus) ?? t; if (t.y - p.y > gapai) return null;
  // masuk sedikit dari tepinya; kalau di situ sudah naik lagi (kaca depan, tembok di belakang teras), berdiri lebih dekat ke tepi
  for (const m of t.kotak.mobil ? [.55, .34, .1] : [.34, .22, .1]) { const x = p.x + t.sx * (t.s + m), z = p.z + t.sz * (t.s + m), a = atasDi(benda, x, z, p.y, naung); if (a && a.y - t.y > -.32 && a.y - t.y < (t.kotak.mobil ? .6 : .32) && a.y - p.y <= gapai && !benda.some((b) => b.buntu?.(x, z, a.y))) return { kotak: a.kotak, x, z, y: a.y, tepi: [p.x + t.sx * t.s, Math.max(t.y, a.y - .1), p.z + t.sz * t.s], arah: t.h }; }
  return null;
}

/** Gerak naik dan jatuh pemain. `update` mengembalikan true selama pemain sedang memanjat. */
export class Panjat {
  constructor() { this.naik = null; this.gantung = null; this.vy = 0; this.puncak = null; this.jatuh = 0; }      // jatuh: tinggi jatuh yang baru saja mendarat, dibaca lalu dinolkan main.js
  /** Benda yang sedang dinaiki atau dipegang. */
  get pegangan() { return (this.gantung ?? this.naik)?.kotak ?? null; }
  /** Pose yang ditumpuk di atas klip selagi bergantung dan menarik badan: [nama di people.js, kuatnya][], atau null. */
  get sikap() {
    const h = (v) => { const a = jepit(v, 0, 1); return a * a * (3 - 2 * a); }; if (this.gantung) return [['gantung', h(this.gantung.t / .26)]]; const n = this.naik; if (!n?.tarikan) return null;
    const t = n.t / n.lama; return [['gantung', 1 - h(t / .4)], ['naikLutut', h((t - .3) / .25) * (1 - h((t - .78) / .22))]];
  }
  get sibuk() { return !!(this.naik || this.gantung); }
  /** Naik ke tempat dari cariTepi atau cariPijakan; yang terlalu tinggi dipegang dulu tepinya. */
  raih(p, ke) { if (!ke.tepi || ke.y - p.y <= JANGKAU[1]) return this.mulai(p, ke); const [x, y, z] = ke.tepi; this.naik = null; this.vy = 0; this.puncak = null; this.gantung = { ...ke, t: 0, dari: p.clone(), di: { x: x - Math.sin(ke.arah) * .27, y: Math.max(y - GANTUNG, p.y), z: z - Math.cos(ke.arah) * .27 } }; }
  /** Dari bergantung: tarik badan ke atas. */
  tarik(p) { const g = this.gantung; if (!g || g.t < .34) return false; this.gantung = null; this.naik = { kotak: g.kotak, x: g.x, y: g.y, z: g.z, tepi: g.tepi, arah: g.arah, dari: p.clone(), t: 0, lama: 1.05, tarikan: true }; return true; }
  lepas() { this.gantung = null; this.vy = 0; this.puncak = null; }
  /** Benda yang dipegang bergerak: semua titiknya ikut. */
  bawa(geser, putar) { for (const n of [this.naik, this.gantung]) if (n) { for (const q of [n, n.dari, n.di]) if (q) geser(q); if (n.tepi) { const q = { x: n.tepi[0], z: n.tepi[2] }; geser(q); n.tepi = [q.x, n.tepi[1], q.z]; n.arah += putar; } } }
  mulai(p, ke) { this.naik = { ...ke, dari: p.clone(), t: 0, lama: .5 + (ke.y - p.y) * .22 }; if (!ke.tepi && !ke.kotak.apung && ke.kotak.dasar === undefined) ke.kotak.atap = ke.y; this.vy = 0; this.puncak = null; }
  batal() { this.naik = this.gantung = null; this.vy = 0; this.puncak = null; }
  /** melayang: pemain sedang di puncak lompatannya, jadi belum jatuh walau di bawahnya kosong. */
  update(p, dt, kotak, melayang = false) {
    const g = this.gantung; if (g) {
      if (Math.hypot(p.x - g.dari.x, p.z - g.dari.z) > 2.5) { this.batal(); return false; }
      g.t += dt; const t = jepit(g.t / .3, 0, 1), h = t * t * (3 - 2 * t), q = g.di; p.set(g.dari.x + (q.x - g.dari.x) * h, g.dari.y + (q.y - g.dari.y) * (1 - (1 - t) ** 2), g.dari.z + (q.z - g.dari.z) * h); return true;
    }
    const n = this.naik;
    if (n) {
      if (Math.hypot(p.x - n.dari.x, p.z - n.dari.z) > 2.5) { this.batal(); return false; }      // dipindahkan oleh cerita
      n.t += dt; const t = Math.min(1, n.t / n.lama), a = n.tarikan ? jepit(t / .72, 0, 1) : jepit((t - .15) / .55, 0, 1), m = n.tarikan ? jepit((t - .6) / .4, 0, 1) : jepit((t - .45) / .55, 0, 1), h = (v) => v * v * (3 - 2 * v);
      p.set(n.dari.x + (n.x - n.dari.x) * h(m), n.dari.y + (n.y - n.dari.y) * h(a), n.dari.z + (n.z - n.dari.z) * h(m)); if (t >= 1) this.naik = null; return true;
    }
    // lantai bangunan itu padat: kalau badannya terlanjur di bawahnya (dipindahkan cerita, atau masuk dari samping teras), dia diangkat ke atasnya
    const t = Math.max(lantai(kotak, p.x, p.z, p.y), (p.y > -.3 && teras(p.x, p.z, p.y + .4)) || -Infinity);      // tanpa teras: tanahnya sendiri, yang di jalan lebih rendah daripada trotoar
    if (melayang && p.y - t > .2 && !this.vy) return false;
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
export function teguran(kotak, x, z, y = 0) {
  if (x > 94 && x < 134 && z > -106 && z < -78) return { id: 'naikMakam', selalu: true, teks: 'Kamu berdiri di makam orang. Penjaganya melihat, dan tidak perlu bilang apa-apa.' };
  if (kotak.mobil) return { id: 'naikMobil', teks: 'Itu mobil orang, Bang! Cicilannya belum lunas!' };
  if (x > -36 && x < 8 && z > -104 && z < -62 && y > 2.5) return { id: 'naikMasjid', teks: 'Turun, Nak. Itu masjid, bukan tempat main.' };
  if (x > -55 && x < -21 && z > 18 && z < 43) return { id: 'naikLapak', teks: 'Turun, Bang! Itu buat naruh dagangan, bukan sandal.' };
  return null;
}
