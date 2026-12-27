import { JADWAL, KELUAR } from './jadwal-data.js';
import { diPintu, teras } from './gedung-data.js';
import { DATAR, TEGAK, TEMPAT, diGang, keJalan, lokasi, rute, tinggi } from './peta.js';

const jarak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const ukur = (j) => (j.tegak ? TEGAK : DATAR)[j.i];
/** Di sisi mana titik p dari jalan j: 1 ke timur atau selatan, -1 ke barat atau utara. */
const sisi = (p, j) => Math.sign(p[j.tegak ? 0 : 1] - ukur(j).p) || 1;

/** Jalan kaki dari a ke b lewat trotoar. Menyeberang hanya di simpang atau tepat di depan tujuan. */
export function jalanKaki(a, b) {
  const mulut = TEMPAT.gang.di, da = diGang(a), db = diGang(b);
  if (da && db) return [a, [0, a[1]], [0, b[1]], b];
  if (da) return [a, [0, a[1]], ...jalanKaki(mulut, b)]; if (db) return [...jalanKaki(a, mulut), [0, b[1]], b];
  const A = keJalan(a), B = keJalan(b), t = rute(a, b).titik.slice(1, -1), ruas = [];      // ruas: garis tengah yang searah digabung
  for (let i = 1; i < t.length; i++) { const p = t[i - 1], q = t[i]; if (jarak(p, q) < .01) continue; const tegak = Math.abs(q[1] - p[1]) > Math.abs(q[0] - p[0]), akhir = ruas.at(-1); if (akhir?.tegak === tegak) akhir.q = q; else ruas.push({ tegak, p, q }); }
  if (!ruas.length || ruas[0].tegak !== A.tegak) ruas.unshift({ tegak: A.tegak, p: A.p, q: A.p }); if (ruas.at(-1).tegak !== B.tegak) ruas.push({ tegak: B.tegak, p: B.p, q: B.p });
  const n = ruas.length, garis = ruas.map((r, k) => {
    const j = keJalan([(r.p[0] + r.q[0]) / 2, (r.p[1] + r.q[1]) / 2]), pakai = k === 0 ? A : k === n - 1 ? B : j.tegak === r.tegak ? j : { tegak: r.tegak, i: (r.tegak ? TEGAK : DATAR).findIndex((x) => Math.abs(x.p - r.p[r.tegak ? 0 : 1]) < .1) };
    const e = k === 0 ? sisi(a, A) : k === n - 1 ? sisi(b, B) : Math.sign((ruas[k + 1].tegak ? ruas[k + 1].q[1] - ruas[k + 1].p[1] : ruas[k + 1].q[0] - ruas[k + 1].p[0])) || 1, u = ukur(pakai); return { tegak: r.tegak, di: u.p + e * (u.l / 2 + .95) };
  });
  const di = (g, p) => (g.tegak ? [g.di, p[1]] : [p[0], g.di]), titik = [a, di(garis[0], a)];
  for (let k = 1; k < n; k++) { const x = garis[k - 1].tegak ? garis[k - 1].di : garis[k].di, z = garis[k - 1].tegak ? garis[k].di : garis[k - 1].di; titik.push([x, z]); }
  titik.push(di(garis[n - 1], b), b); return titik.filter((p, i) => !i || jarak(p, titik[i - 1]) > .01);
}

/** Yang sedang berlaku di jam ini; sebelum jam pertama, masih yang terakhir semalam. */
export const kini = (daftar, jam) => daftar.findLast((e) => e.jam <= jam) ?? daftar.at(-1);

/**
 * Warga yang punya kesibukan sendiri. Tiap orang: { id, x, z, h, hadir, jalan }.
 * @param bebas(x, z) tidak ada tembok atau benda di titik itu; lapang(x, z, o): tidak ada orang lain atau kendaraan; kosong(x, z): bukan tempat orang yang selalu berdiri di situ
 */
export function buatJadwal({ bebas, lapang = () => true, kosong = () => true }) {
  const LAJU = 1.3, JAUH = 60, orang = [];
  /** Tempat berdiri: di pinggir trotoar depan tempatnya, tidak berebut dengan yang lain. */
  function berdiri(o, tempat) {
    if (tempat === 'gang') return o.gang ?? TEMPAT.gang.di; const [x, z] = lokasi(tempat ?? 'halte').di, j = keJalan([x, z]), u = ukur(j), e = sisi([x, z], j);
    for (const luar of [1.75, .95]) for (let k = 0; k < 24; k++) { const s = (k % 2 ? -1 : 1) * (1.3 + (Math.floor(k / 2) + o.urut % 4) * 1.15), p = j.tegak ? [u.p + e * (u.l / 2 + luar), z + s] : [x + s, u.p + e * (u.l / 2 + luar)]; if (bebas(...p) && kosong(...p) && !diPintu(...p) && !orang.some((q) => q !== o && q.tuju && jarak(q.tuju, p) < .9)) return p; }
    return [x + (o.urut % 5 - 2) * .9, z + (Math.floor(o.urut / 5) - 1) * .9];
  }
  const hadap = (o) => { if (o.gang && diGang([o.x, o.z])) return o.x > 0 ? -Math.PI / 2 : Math.PI / 2; const j = keJalan([o.x, o.z]), e = sisi([o.x, o.z], j); return j.tegak ? -e * Math.PI / 2 : e > 0 ? Math.PI : 0; };
  function berangkat(o, e) { o.kini = e; const p = berdiri(o, e.tempat); o.tuju = p; if (!o.hadir) { const q = o.pulang ?? berdiri(o, null); o.x = q[0]; o.z = q[1]; o.hadir = true; } o.jalur = jalanKaki([o.x, o.z], p); o.n = 1; o.jalan = true; }
  function sampai(o) { o.jalan = false; o.jalur = null; if (o.kini.dalam || o.kini.tempat === null) { o.hadir = false; o.tuju = null; o.pulang = [o.x, o.z]; } else o.h = hadap(o); }
  function taruh(o, e) { o.kini = e; o.jalan = false; o.jalur = null; o.geser = 0; o.tuju = berdiri(o, e.tempat); [o.x, o.z] = o.tuju; o.hadir = true; sampai(o); }
  Object.entries(JADWAL).forEach(([id, d], urut) => orang.push({ id, urut, gang: d.gang, daftar: d.jadwal, x: 0, z: 0, h: 0, geser: 0, hadir: false, jalan: false }));
  const tokoh = Object.entries(KELUAR).map(([id, daftar], i) => ({ id, urut: orang.length + i, daftar, cerita: true, x: 0, z: 0, h: 0, geser: 0, hadir: false, jalan: false }));

  function maju(o, m, hero) {
    while (m > 0 && o.jalur) {
      const q = o.jalur[o.n], d = jarak([o.x, o.z], q); if (d <= m) { [o.x, o.z] = q; m -= d; if (++o.n >= o.jalur.length) sampai(o); continue; }
      const dx = (q[0] - o.x) / d, dz = (q[1] - o.z) / d, dekat = jarak([o.x, o.z], hero) < 45, sx = o.sx ?? 0, sz = o.sz ?? 0;
      // berjalan di sisi kiri, dan bergeser untuk tiang, motor parkir, atau orang di depan
      const lega = (g, j) => { const x = o.x + dx * j + dz * g, z = o.z + dz * j - dx * g; return bebas(x, z) && lapang(x, z, o); }, celah = dekat ? [.3, 0, -.4, 1.1, -1.1].find((g) => lega(g, 1.1)) : 0;
      o.terhalang = dekat && !lapang(o.x + sx + dx * .5, o.z + sz + dz * .5, o); o.geser += Math.max(-m * .7, Math.min(m * .7, (celah ?? o.geser) - o.geser));
      if (o.terhalang && (o.sabar = (o.sabar ?? 0) + m) < 8) { o.sx = dz * o.geser; o.sz = -dx * o.geser; return; } if (!o.terhalang) o.sabar = 0;
      o.x += dx * m; o.z += dz * m; const h = Math.atan2(dx, dz); o.h += Math.atan2(Math.sin(h - o.h), Math.cos(h - o.h)) * Math.min(1, m * 5); m = 0; o.sx = dz * o.geser; o.sz = -dx * o.geser;
    }
    if (!o.jalan) { o.geser = 0; o.sx = o.sz = 0; o.terhalang = false; }
  }
  /**
   * @param detik lamanya di jam game, dalam detik sungguhan; besar kalau waktunya melompat
   * @param hero [x, z]; diam(id): sedang diajak bicara atau terhalang; boleh(id): tokoh cerita boleh keluar
   */
  function update(detik, jam, hero, { diam = () => false, boleh = () => true } = {}) {
    for (const o of [...orang, ...tokoh]) {
      if (o.tahan) continue; const izin = !o.cerita || boleh(o.id), e = izin ? kini(o.daftar, jam) : o.daftar.find((x) => x.dalam), jauh = !o.hadir || jarak([o.x, o.z], hero) > 25;
      if (o.kini !== e) {
        if (!o.kini || jauh && (detik > 20 || !izin)) taruh(o, e);
        else if (o.cerita && !o.hadir) { if (e.dalam) o.kini = e; else if (jarak(TEMPAT.gang.di, hero) > 14) { o.pulang = TEMPAT.gang.di; berangkat(o, e); } }      // tokoh cerita muncul di mulut gang, waktu pemain tidak di sana
        else berangkat(o, e);
      }
      const jalan = o.jalan && !diam(o.id); if (jalan) maju(o, detik * LAJU * (jauh && jarak([o.x, o.z], hero) > JAUH ? 5 : 1), hero);
      o.v = jalan && !o.terhalang ? LAJU : 0; o.y = Math.max(tinggi(o.x, o.z), teras(o.x, o.z, .3));
    }
  }
  return { orang, tokoh, update, reset() { for (const o of [...orang, ...tokoh]) { o.kini = null; o.hadir = false; o.tahan = false; o.tuju = null; } }, cari: (id) => orang.find((o) => o.id === id) ?? tokoh.find((o) => o.id === id) };
}
