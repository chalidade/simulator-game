// Permukaan atas mobil: kap, kaca, dan atapnya diukur dari bentuk modelnya sekali saja, lalu dipakai semua mobil yang sama.
// Semuanya hitungan biasa tanpa menembak sinar ke kota, jadi mobil yang sedang jalan pun bisa diinjak dengan murah.
const KISI = .14, { sin, cos, abs, min, max, floor, ceil } = Math;

/** Peta tinggi satu model. bagian: { p: atribut posisi, i: indeks atau null, m: 16 angka matriks atau null }[], hidungnya ke +z. */
export class Bidang {
  constructor(bagian) {
    const titik = bagian.map(({ p, m }) => { const a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); a[i * 3] = m ? m[0] * x + m[4] * y + m[8] * z + m[12] : x; a[i * 3 + 1] = m ? m[1] * x + m[5] * y + m[9] * z + m[13] : y; a[i * 3 + 2] = m ? m[2] * x + m[6] * y + m[10] * z + m[14] : z; } return a; });
    let x0 = 9, x1 = -9, z0 = 9, z1 = -9; for (const a of titik) for (let i = 0; i < a.length; i += 3) { x0 = min(x0, a[i]); x1 = max(x1, a[i]); z0 = min(z0, a[i + 2]); z1 = max(z1, a[i + 2]); }
    Object.assign(this, { x0, x1, z0, z1, n: ceil((x1 - x0) / KISI), m: ceil((z1 - z0) / KISI), puncak: 0 }); this.y = new Float32Array(this.n * this.m).fill(-1);
    bagian.forEach(({ i: idx }, k) => { const a = titik[k], n = idx ? idx.count : a.length / 3, v = (t) => (idx ? idx.getX(t) : t) * 3; for (let t = 0; t + 2 < n; t += 3) this.#segitiga(a, v(t), v(t + 1), v(t + 2)); });
    for (const v of this.y) this.puncak = max(this.puncak, v);
  }
  #segitiga(a, p, q, r) {
    const ax = a[p], ay = a[p + 1], az = a[p + 2], bx = a[q], by = a[q + 1], bz = a[q + 2], cx = a[r], cy = a[r + 1], cz = a[r + 2], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (abs(d) < 1e-9) return;
    const i1 = min(this.n - 1, floor((max(ax, bx, cx) - this.x0) / KISI)), j1 = min(this.m - 1, floor((max(az, bz, cz) - this.z0) / KISI));
    for (let j = max(0, floor((min(az, bz, cz) - this.z0) / KISI)); j <= j1; j++) for (let i = max(0, floor((min(ax, bx, cx) - this.x0) / KISI)); i <= i1; i++) {
      const x = this.x0 + (i + .5) * KISI, z = this.z0 + (j + .5) * KISI, u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v; if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
      const k = j * this.n + i, y = u * ay + v * by + w * cy; if (y > this.y[k]) this.y[k] = y;
    }
  }
  /** Tinggi di titik model (a ke kiri, b ke depan), atau undefined di luar badannya. */
  di(a, b) {
    const i = floor((a - this.x0) / KISI), j = floor((b - this.z0) / KISI); if (i < 0 || j < 0 || i >= this.n || j >= this.m) return undefined; const u = (a - this.x0) / KISI - .5, v = (b - this.z0) / KISI - .5, fu = floor(u), fv = floor(v); let t = 0, n = 0, atas = 0;
    for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const c = fu + p, d = fv + q, y = c < 0 || d < 0 || c >= this.n || d >= this.m ? -1 : this.y[d * this.n + c], w = (p ? u - fu : 1 - u + fu) * (q ? v - fv : 1 - v + fv); if (y > .2) { t += y * w; n += w; atas = max(atas, y); } }
    return n > .25 ? max(t / n, atas - .03) : undefined;      // di lengkung atap kaki berdiri di petak yang lebih tinggi, tidak tenggelam
  }
}

/**
 * Mobil di sekitar pemain sebagai benda yang bisa dipijak, untuk panjat.js.
 * @param sekitar (x, z, r) => { kunci, x, z, h, y, v, l, bidang: () => Bidang | null }[]. kunci: benda mobilnya sendiri, tetap sama dari gambar ke gambar
 */
export function buatKap(sekitar) {
  const kotak = new WeakMap(); let dekat = [], naik = null;      // naik: mobil di bawah kaki pemain, dengan letaknya di gambar lalu
  function bungkus(c) {
    let b = kotak.get(c.kunci); if (!b) kotak.set(c.kunci, (b = { mobil: c.kunci, semu: true })); const B = c.bidang(); if (!B) return null; const s = sin(c.h), k = cos(c.h), rx = max(-B.x0, B.x1), rz = max(-B.z0, B.z1), ex = abs(s) * rz + abs(k) * rx, ez = abs(k) * rz + abs(s) * rx;
    Object.assign(b, { x0: c.x - ex, x1: c.x + ex, z0: c.z - ez, z1: c.z + ez, h: c.y + B.puncak, x: c.x, z: c.z, putar: c.h, laju: abs(c.v ?? 0), atDi: (x, z) => { const dx = x - c.x, dz = z - c.z, y = B.di(dx * k - dz * s, dx * s + dz * k); return y === undefined ? undefined : y + c.y; } }); return b;
  }
  return {
    get dekat() { return dekat; },
    /** Mobil yang sedang diinjak pemain, atau null. */
    get diinjak() { return naik?.kunci ?? null; },
    /** Dipanggil sesudah lalu lintas bergerak: hitung ulang yang dekat, dan bawa pemain kalau mobil di bawah kakinya bergerak. p: letak pemain, diubah di tempat. Mengembalikan putarannya. */
    segar(p, panjat, boleh = true) {
      if (!boleh) { dekat = []; naik = null; return 0; }
      const l = sekitar(p.x, p.z, 7); let putar = 0;
      if (naik) {
        const c = l.find((q) => q.kunci === naik.kunci); if (!c || Math.hypot(c.x - naik.x, c.z - naik.z) > 2.5) naik = null;
        else if (c.x !== naik.x || c.z !== naik.z || c.h !== naik.h) { const a = c.h - naik.h, s = sin(a), k = cos(a), bawa = (q) => { const dx = q.x - naik.x, dz = q.z - naik.z; q.x = c.x + dx * k + dz * s; q.z = c.z + dz * k - dx * s; }; bawa(p); panjat.bawa(bawa, a); putar = Math.atan2(s, k); }
      }
      dekat = l.map(bungkus).filter(Boolean);
      const tuju = panjat.pegangan?.mobil, pijak = tuju ? null : p.y > .35 && dekat.find((b) => { const y = b.atDi(p.x, p.z); return y !== undefined && abs(y - p.y) < .3; }), kunci = tuju ?? pijak?.mobil ?? null, c = kunci && l.find((q) => q.kunci === kunci); naik = c ? { kunci, x: c.x, z: c.z, h: c.h } : null; return putar;
    },
  };
}
