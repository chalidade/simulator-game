import { DATAR, TEGAK } from './peta.js';

// Gerak lalu lintas, terpisah dari gambarnya supaya bisa diuji tanpa layar.
// Aturannya satu: tidak ada kendaraan yang boleh menempati tempat kendaraan, orang, atau pemain.
// Tiap kendaraan mengerem untuk yang ada di jalurnya, menunggu giliran di persimpangan,
// dan kalau langkah berikutnya tetap mengenai sesuatu, ia tidak melangkah.

const LEBAR = { motor: .75, becak: 1.2, angkot: 1.7, pickup: 1.75, hatchback: 1.7, keluarga: 1.75, bus: 2.4 };
const RAYA = 2, JARI_SIMPANG = 9, SABAR = 12, TAHAN = 8, JAUH = 55, REM = 4;

/** Jalur melingkar di lajur kiri. sudut: [indeks TEGAK, indeks DATAR]..., geser: jarak dari garis tengah di jalan raya dan jalan lain. */
export function lingkar(sudut, [raya, lain]) {
  const n = sudut.length, P = sudut.map(([a, b]) => [TEGAK[a].p, DATAR[b].p]), arah = P.map((p, i) => { const q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; });
  const geser = arah.map((d, i) => (d[1] === 0 && sudut[i][1] === RAYA ? raya : lain));
  const C = P.map((p, i) => { const a = arah[(i + n - 1) % n], b = arah[i], ga = geser[(i + n - 1) % n], gb = geser[i]; return [p[0] + a[1] * ga + b[1] * gb, p[1] - a[0] * ga - b[0] * gb]; }), titik = [];
  C.forEach((c, i) => { const a = arah[(i + n - 1) % n], b = arah[i], q = C[(i + 1) % n], r = 5; for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; titik.push([c[0] - a[0] * r * u * u + b[0] * r * t * t, c[1] - a[1] * r * u * u + b[1] * r * t * t]); } const L = Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) - 2 * r; for (let s = 2; s < L; s += 2) titik.push([c[0] + b[0] * (r + s), c[1] + b[1] * (r + s)]); });
  const jauh = [0]; titik.forEach((p, i) => { const q = titik[(i + 1) % titik.length]; jauh.push(jauh[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); });
  const j = { titik, jauh, panjang: jauh.at(-1), simpang: [] }; cariSimpang(j); return j;
}
/** Titik dan arah pada jarak s. */
export function diJalur(j, s) {
  s = (s % j.panjang + j.panjang) % j.panjang; let a = 0, b = j.titik.length; while (b - a > 1) { const m = a + b >> 1; if (j.jauh[m] <= s) a = m; else b = m; }
  const p = j.titik[a], q = j.titik[(a + 1) % j.titik.length], t = (s - j.jauh[a]) / (j.jauh[a + 1] - j.jauh[a]); return { x: p[0] + (q[0] - p[0]) * t, z: p[1] + (q[1] - p[1]) * t, h: Math.atan2(q[0] - p[0], q[1] - p[1]) };
}
/** Semua persimpangan yang dilewati: jarak masuk dan keluarnya, dan arah datang serta perginya. */
function cariSimpang(j) {
  for (const [a, t] of TEGAK.entries()) for (const [b, d] of DATAR.entries()) {
    let masuk = null, dalam = (s) => { const p = diJalur(j, s); return Math.max(Math.abs(p.x - t.p), Math.abs(p.z - d.p)) < JARI_SIMPANG; }, mulai = 0; while (dalam(mulai)) mulai += .5;
    for (let s = mulai; s <= mulai + j.panjang + .5; s += .5) { const ya = dalam(s); if (ya && masuk === null) masuk = s; if (!ya && masuk !== null) { const mata = (x) => Math.round(diJalur(j, x).h / (Math.PI / 2)) & 3; j.simpang.push({ id: a * 4 + b, masuk: masuk % j.panjang, lama: s - masuk, dari: mata(masuk), ke: mata(s) }); masuk = null; } }
  }
}
/** Dua kotak yang diputar { x, z, h, l, w } bertumpukan? lebih: tambahan jarak di semua sisi. */
export function bertumpuk(a, b, lebih = 0) {
  const dx = b.x - a.x, dz = b.z - a.z, jauh = (a.l + a.w + b.l + b.w) / 2 + lebih; if (dx * dx + dz * dz > jauh * jauh) return false;
  const as = Math.sin(a.h), ac = Math.cos(a.h), bs = Math.sin(b.h), bc = Math.cos(b.h), c = Math.abs(as * bs + ac * bc), s = Math.abs(as * bc - ac * bs), al = a.l / 2 + lebih, aw = a.w / 2 + lebih, bl = b.l / 2, bw = b.w / 2;
  return Math.abs(dx * as + dz * ac) < al + bl * c + bw * s && Math.abs(dx * ac - dz * as) < aw + bl * s + bw * c && Math.abs(dx * bs + dz * bc) < bl + al * c + aw * s && Math.abs(dx * bc - dz * bs) < bw + al * s + aw * c;
}
const kotak = (o) => ({ x: o.x, z: o.z, h: o.h ?? 0, l: o.l ?? .5, w: o.w ?? .5, v: o.v ?? 0 });

export class LaluLintas {
  constructor(acak) { this.acak = acak; this.semua = []; this.simpang = Array.from({ length: 16 }, () => new Set()); }
  tambah(c) { Object.assign(c, { w: LEBAR[c.jenis], macet: 0, antre: null, x: 0, z: 0, h: 0 }); for (let n = 0; n < 60; n++) { this.#letakkan(c, c.s); if (!this.semua.some((o) => bertumpuk(c, o, 1))) break; c.s = this.acak(c.j.panjang); } this.semua.push(c); return c; }
  /** Badan mengikuti dua rodanya, jadi buntut bis memotong sudut seperti bis sungguhan. */
  #pose(c, s) { const r = c.l * .3, a = diJalur(c.j, s + r), b = diJalur(c.j, s - r); return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, h: Math.atan2(a.x - b.x, a.z - b.z), l: c.l, w: c.w }; }
  #letakkan(c, s) { c.s = (s % c.j.panjang + c.j.panjang) % c.j.panjang; const p = this.#pose(c, c.s); c.x = p.x; c.z = p.z; c.h = p.h; }
  #sisa(c, s) { return (s - c.s + c.j.panjang) % c.j.panjang; }
  /** Boleh masuk persimpangan q? Lurus searah atau berpapasan aman; yang berbelok hanya boleh diikuti yang selajur, supaya motor dan mobil tidak berebut tikungan. */
  #giliran(c, q) {
    const lurus = q.dari === q.ke, damai = (o, r) => lurus && r.dari === r.ke && (q.dari + r.dari) % 2 === 0 || r.dari === q.dari && (o.jenis === 'motor') === (c.jenis === 'motor');
    c.antre = null; for (const { c: o, q: r } of this.simpang[q.id]) if (o !== c && !damai(o, r)) { c.antre = q; c.penghalang = o; return false; }
    const lama = this.semua.find((o) => o !== c && o.antre?.id === q.id && o.macet > 8 && o.macet > c.macet && !damai(o, o.antre)); if (lama) { c.antre = q; c.penghalang = lama; return false; }      // yang sudah lama menunggu didahulukan
    const sesudah = { ...this.#pose(c, q.masuk + q.lama + c.l / 2 + .5) }; const isi = this.semua.find((o) => o !== c && o.v < 1 && bertumpuk(sesudah, o, .3)); if (isi) c.penghalang = isi; return !isi;      // jangan berhenti di tengah persimpangan
  }
  /**
   * @param rintangan { x, z, h, l, w }[] pemain, kendaraannya, dan orang yang sedang menyeberang
   * @param mata { x, z, lihat(o) } letak pemain, dan apakah titik itu tampak di layar
   * @param batas(c, mau) aturan tambahan untuk kecepatannya, misalnya halte
   */
  update(dt, rintangan, mata, batas = (c, mau) => mau) {
    if (!dt) return; const orang = rintangan.map(kotak);
    for (const c of this.semua) {
      const sini = diJalur(c.j, c.s), tikung = Math.abs(Math.sin(diJalur(c.j, c.s + c.l / 2 + 4).h - sini.h)) > .3; let mau = batas(c, tikung ? Math.min(c.v0, c.l > 6 ? 3 : 4) : c.v0), halang = false, depan = Infinity;
      const pandang = 2 + c.v * c.v / (2 * REM) + c.v * .4, sekitar = [], jangkau = pandang + c.l;
      for (const o of this.semua) if (o !== c && Math.abs(o.x - c.x) < jangkau + o.l / 2 && Math.abs(o.z - c.z) < jangkau + o.l / 2) sekitar.push(o); for (const o of orang) if (Math.abs(o.x - c.x) < jangkau + o.l && Math.abs(o.z - c.z) < jangkau + o.l) sekitar.push(o);
      // raba jalur di depan, sedikit demi sedikit, sampai ketemu yang menghalangi
      if (sekitar.length) for (let f = .4; f <= pandang; f += .7) { const p = this.#pose(c, c.s + f), o = sekitar.find((o) => bertumpuk(p, o, .18) && !bertumpuk(c, o, .1)); if (!o) continue; const searah = o.v ? Math.max(0, o.v * Math.cos(o.h - p.h)) : 0; mau = Math.min(mau, Math.sqrt(2 * REM * Math.max(0, f - 1)) + (f > 1 ? searah : Math.min(searah, .8) * .5)); halang = true; depan = f; c.penghalang = o; break; }
      // persimpangan: ambil giliran sebelum masuk, kembalikan setelah buntutnya keluar
      for (const q of c.j.simpang) {
        const antrean = this.simpang[q.id], punya = [...antrean].find((e) => e.c === c && e.q === q), kuluar = this.#sisa(c, q.masuk + q.lama + c.l / 2), ke = this.#sisa(c, q.masuk - c.l / 2), dalam = kuluar < q.lama + c.l;
        if (punya && !dalam && ke > 14) antrean.delete(punya); else if (!punya) { if (dalam) antrean.add({ c, q }); else if (ke < pandang + 1) { if (depan <= ke) c.antre = null; if (depan > ke && this.#giliran(c, q)) antrean.add({ c, q }); else { mau = Math.min(mau, Math.sqrt(2 * REM * Math.max(0, ke - .4))); halang ||= ke < 2; } } }
      }
      c.v += Math.max(-9 * dt, Math.min(2.4 * dt, mau - c.v)); if (c.v < .02) c.v = 0;
      if (c.v) { const p = this.#pose(c, c.s + c.v * dt), kena = sekitar.find((o) => bertumpuk(p, o) && !bertumpuk(c, o, -.04)); if (kena) { c.v = 0; halang = true; c.penghalang = kena; } else this.#letakkan(c, c.s + c.v * dt); }
      c.macet = c.v < .1 && halang ? c.macet + dt : 0;
      if (c.macet > SABAR && Math.hypot(c.x - mata.x, c.z - mata.z) > JAUH && !mata.lihat(c)) this.pindah(c, mata);
      // pemain sedang menumpang: kendaraan yang menahannya terlalu lama dipindahkan, supaya perjalanannya tidak berhenti selamanya
      if (!c.macet) c.tahan = TAHAN; else if (c.tumpang && c.macet > c.tahan && c.penghalang?.j && !c.penghalang.tumpang) { this.pindah(c.penghalang, mata); c.penghalang = null; c.tahan = c.macet + 2; }
    }
  }
  /** Keluarkan c dari jalan. Untuk memasukkannya lagi: `pindah`, lalu taruh kembali di `semua`. */
  keluar(c) { const i = this.semua.indexOf(c); if (i >= 0) this.semua.splice(i, 1); for (const a of this.simpang) for (const e of a) if (e.c === c) a.delete(e); c.antre = c.penghalang = null; c.v = 0; }
  /** Pindahkan c ke jalur j di jarak s, mundur sedikit kalau tempatnya sedang dipakai. Mengembalikan false kalau tidak ada tempat; c lalu tetap di jalurnya. */
  alihkan(c, j, s) {
    const lama = [c.j, c.s]; c.j = j; for (let n = 0; n < 8; n++) { this.#letakkan(c, s - n * 2.5); if (this.semua.some((o) => o !== c && bertumpuk(c, o, .2))) continue; for (const a of this.simpang) for (const e of a) if (e.c === c) a.delete(e); c.antre = null; c.macet = 0; return true; }
    c.j = lama[0]; this.#letakkan(c, lama[1]); return false;
  }
  /** Yang macet lama di luar pandangan muncul lagi di ruas yang kosong, juga di luar pandangan. */
  pindah(c, mata) {
    for (const a of this.simpang) for (const e of a) if (e.c === c) a.delete(e); c.antre = null;
    const s = c.s; for (let n = 0; n < 12; n++) { this.#letakkan(c, this.acak(c.j.panjang)); if (Math.hypot(c.x - mata.x, c.z - mata.z) > JAUH && !mata.lihat(c) && !this.semua.some((o) => o !== c && bertumpuk(c, o, 3)) && !c.j.simpang.some((q) => this.#sisa(c, q.masuk + q.lama + c.l) < q.lama + 2 * c.l)) { c.v = 0; c.macet = 0; return true; } }
    this.#letakkan(c, s); c.macet = SABAR / 2; return false;
  }
}
