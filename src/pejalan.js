// Cara orang berjalan tanpa menembus siapa pun: berjalan di sisi kiri trotoar, menyingkir untuk yang di depan,
// berhenti kalau tidak ada celah, dan berbalik kalau terlalu lama terhalang. Terpisah dari gambarnya supaya bisa diuji.

const BADAN = .46, SELA = .56, KIRI = .3, UBIN = 2, DEKAT = 45;

/** Orang-orang di sekitar pemain, dibagi per ubin supaya mencari tetangga tidak perlu memeriksa semuanya. */
export class Kerumunan {
  #ubin = new Map();
  isi(daftar) { this.#ubin.clear(); for (const o of daftar) this.taruh(o); }
  taruh(o) { const k = this.#kunci(o.x + (o.sx ?? 0), o.z + (o.sz ?? 0)), l = this.#ubin.get(k); if (l) l.push(o); else this.#ubin.set(k, [o]); }
  #kunci(x, z) { return Math.floor(x / UBIN) * 4096 + Math.floor(z / UBIN); }
  /** Orang terdekat dalam jarak r dari titik ini yang lolos saringan, atau null. */
  cari(x, z, r, saring) {
    const a = Math.floor(x / UBIN), b = Math.floor(z / UBIN); let kena = null, d = r * r;
    for (let i = a - 1; i <= a + 1; i++) for (let k = b - 1; k <= b + 1; k++) for (const o of this.#ubin.get(i * 4096 + k) ?? []) { const dx = o.x + (o.sx ?? 0) - x, dz = o.z + (o.sz ?? 0) - z, e = dx * dx + dz * dz; if (e < d && saring(o)) { d = e; kena = o; } }
    return kena;
  }
  /** Titik ini bebas orang untuk o? */
  lapang(x, z, o, r = SELA) { return !this.cari(x, z, r, (q) => q !== o); }
}

/** Letak dan arah di ruas trotoar t: s memanjang, o dari tengah jalan. */
export const titik = (t, s, o) => (t.datar ? [s, t.p + o] : [t.p + o, s]);
/**
 * Satu langkah orang yang mondar-mandir di ruas trotoar o.t. o.s: letak memanjang; o.o: jarak dari tengah jalan.
 * @param tembok(x, z) ada benda di titik itu; pusat: letak pemain
 */
export function melangkah(o, dt, kerumunan, tembok, pusat) {
  const t = o.t, tepi = Math.sign(t.o), kiri = (t.datar ? -1 : 1) * o.arah * KIRI, lurus = t.o + kiri, dekat = Math.abs(o.x - pusat.x) < DEKAT && Math.abs(o.z - pusat.z) < DEKAT;
  const searah = (q) => q.t === t && q.arah === o.arah && !q.terhalang && q.v >= o.v - .15;
  const bersih = (lat) => { for (const m of dekat ? [.7, 1.4] : [1.2]) { const [x, z] = titik(t, o.s + o.arah * m, lat); if (tembok(x, z) || dekat && kerumunan.cari(x, z, SELA, (q) => q !== o && !searah(q))) return false; } return true; };
  let mau = [lurus, t.o - kiri * .6, t.o + tepi * .55, t.o - tepi * .55, t.o - tepi * 1.15].find(bersih); const buntu = mau === undefined; mau ??= o.o;
  const samping = Math.max(-dt, Math.min(dt, mau - o.o)), maju = buntu && dekat ? 0 : o.arah * o.v * dt; let geser = false;
  for (const [a, b] of [[maju, samping], [maju, 0], [0, samping]]) {
    if (!a && !b) continue; const [x, z] = titik(t, o.s + a, o.o + b);
    if (dekat && kerumunan.cari(x, z, BADAN, (q) => q !== o && Math.hypot(q.x + (q.sx ?? 0) - x, q.z + (q.sz ?? 0) - z) < Math.hypot(q.x + (q.sx ?? 0) - o.x, q.z + (q.sz ?? 0) - o.z))) continue;
    o.s += a; o.o += b; o.x = x; o.z = z; geser = a !== 0; break;
  }
  o.terhalang = !geser; o.sabar = geser ? Math.max(0, (o.sabar ?? 0) - dt) : (o.sabar ?? 0) + dt; if (o.sabar > 1.6) { o.arah = -o.arah; o.sabar = 0; }
  if (o.s > t.b) { o.s = t.b; o.arah = -1; } if (o.s < t.a) { o.s = t.a; o.arah = 1; }
  if (geser) o.fase = (o.fase + o.v / 1.413 / 1.1 * 8 * dt) % 8;
  const h = t.datar ? o.arah * Math.PI / 2 : o.arah > 0 ? 0 : Math.PI, b = Math.atan2(Math.sin(h - o.h), Math.cos(h - o.h)); o.h += b * Math.min(1, dt * 7);
}
