import * as THREE from 'three';
import { pose } from './people.js';
import { MOBIL_PARKIR, PARKIRAN } from './data.js';
import { bisaDicat } from './props.js';
import { BERDIAM, PEJALAN } from './keseharian.js';
import { buatDekat } from './dekat.js';
import { BIS, DATAR, TEGAK, acak, tinggi } from './peta.js';

// Orang lewat dan lalu lintas. Orangnya dicetak dari model warga menjadi bentuk ringan
// (sekitar sepersepuluh segitiganya), lalu digambar beramai-ramai sekaligus.

const CAT = new THREE.Color(), TUKAR = new THREE.Matrix4(), V = new THREE.Vector3();

/** Baca warna gambar di titik uv. */
function pembaca(map) {
  const im = map?.image; if (!im?.width || im.data) return null;
  const n = 256, c = Object.assign(document.createElement('canvas'), { width: n, height: n }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n, n);
  const d = g.getImageData(0, 0, n, n).data, warna = new THREE.Color();
  return (u, v) => { u = u * map.repeat.x + map.offset.x; v = v * map.repeat.y + map.offset.y; u -= Math.floor(u); v -= Math.floor(v); if (map.flipY) v = 1 - v; const i = (Math.min(n - 1, Math.floor(v * n)) * n + Math.min(n - 1, Math.floor(u * n))) * 4; return warna.setRGB(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, THREE.SRGBColorSpace); };
}

/** Nomor lapisan tiap titik: baju, kulit, dan rambut yang tidak menyambung tidak boleh ikut melebur jadi satu. */
function lapisan(g) {
  const p = g.attributes.position, induk = Int32Array.from({ length: p.count }, (_, i) => i), sama = new Map();
  const akar = (i) => { while (induk[i] !== i) i = induk[i] = induk[induk[i]]; return i; };
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; if (sama.has(k)) induk[akar(i)] = akar(sama.get(k)); else sama.set(k, i); }
  for (let t = 0; t < g.index.count; t += 3) { const a = akar(g.index.getX(t)); for (const q of [1, 2]) induk[akar(g.index.getX(t + q))] = a; }
  return akar;
}
/** Cetak satu orang menjadi bentuk diam, satu per gaya. gaya: fungsi yang menyiapkan posenya. */
export function cetak(orang, gaya) {
  const o = orang.object, tinggiBadan = orang.look?.height ?? 1, bagian = []; let jumlah = 0;
  const pulang = o.position.clone(), arah = o.rotation.y; o.position.set(0, 0, 0); o.rotation.y = 0; gaya[0](); o.updateMatrixWorld(true);
  const warna = [], indeks = [];
  o.traverse((m) => {
    if (!m.isMesh || m.material.isMeshBasicMaterial || !m.geometry.index || /Lashes|Eyes/.test(m.name)) return;
    m.skeleton?.update();
    const g = m.geometry, p = g.attributes.position, uv = g.attributes.uv, mats = [m.material].flat(), kelompok = g.groups.length ? g.groups : [{ start: 0, count: g.index.count, materialIndex: 0 }];
    const lapis = m.material.name?.startsWith('Light') ? lapisan(g) : () => 0, kepala = lapis.length ? .014 : .019;      // karakter ringan: semuanya satu benda, dan mukanya dicetak lebih halus
    for (const k of kelompok) {
      const mat = mats[k.materialIndex]; if (!mat || (mat.transparent && mat.opacity < .5)) continue;
      const baca = pembaca(mat.map), wakil = new Map(), ke = new Map();
      const cari = (i) => { if (ke.has(i)) return ke.get(i); m.getVertexPosition(i, V).applyMatrix4(m.matrixWorld); const s = V.y > 1.36 * tinggiBadan ? kepala : .05, kunci = `${lapis(i)},${Math.round(V.x / s)},${Math.round(V.y / s)},${Math.round(V.z / s)}`; if (!wakil.has(kunci)) { wakil.set(kunci, jumlah++); bagian.push([m, i]); const c = mat.color.clone(); if (baca && uv) c.multiply(baca(uv.getX(i), uv.getY(i))); warna.push(Math.min(c.r, 1), Math.min(c.g, 1), Math.min(c.b, 1)); } const n = wakil.get(kunci); ke.set(i, n); return n; };
      const pernah = new Set();
      for (let t = k.start; t < Math.min(k.start + k.count, g.index.count); t += 3) { const [a, b, c] = [0, 1, 2].map((q) => cari(g.index.getX(t + q))); if (a === b || b === c || a === c) continue; const id = [a, b, c].sort((x, y) => x - y).join(); if (!pernah.has(id)) { pernah.add(id); indeks.push(a, b, c); } }
    }
  });
  const bentuk = gaya.map((siap, n) => {
    if (n) { siap(); o.updateMatrixWorld(true); o.traverse((m) => m.skeleton?.update()); }
    const pos = new Float32Array(jumlah * 3); bagian.forEach(([m, i], k) => { m.getVertexPosition(i, V).applyMatrix4(m.matrixWorld).toArray(pos, k * 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(warna, 3)); g.setIndex(indeks); g.computeVertexNormals(); return g;
  });
  o.position.copy(pulang); o.rotation.y = arah;
  return bentuk;
}

/** Banyak salinan satu benda, diisi ulang tiap gambar dengan yang kelihatan saja. */
class Kawanan {
  constructor(scene, bagian, maks) { this.m = bagian.map(({ geometry, material }) => { const m = new THREE.InstancedMesh(geometry, material, maks); m.frustumCulled = false; m.castShadow = !material.transparent; m.receiveShadow = true; m.visible = false; scene.add(m); m.onBeforeShadow = () => { m.count = this.bayang; }; m.onAfterShadow = () => { m.count = this.banyak; }; return m; }); this.n = this.d = 0; this.maks = maks; }
  /** Yang dekat ditaruh di depan antrean, karena hanya itu yang membuat bayangan. */
  isi(matriks, dekat, warna) { if (this.n >= this.maks) return; for (const m of this.m) { const cat = warna && bisaDicat(m.material); if (dekat && this.d < this.n) { m.getMatrixAt(this.d, TUKAR); m.setMatrixAt(this.n, TUKAR); if (cat) { m.getColorAt(this.d, CAT); m.setColorAt(this.n, CAT); } } m.setMatrixAt(dekat ? this.d : this.n, matriks); if (cat) m.setColorAt(dekat ? this.d : this.n, warna); } this.n++; if (dekat) this.d++; }
  tutup() { this.banyak = this.n; this.bayang = this.d; for (const m of this.m) { m.count = this.n; m.visible = this.n > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } this.n = this.d = 0; }
}

/** Jalur melingkar di lajur kiri. sudut: [indeks TEGAK, indeks DATAR]..., geser: jarak dari garis tengah di jalan raya dan jalan lain. */
function lingkar(sudut, [raya, lain]) {
  const n = sudut.length, P = sudut.map(([a, b]) => [TEGAK[a].p, DATAR[b].p]), arah = P.map((p, i) => { const q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; });
  const geser = arah.map((d, i) => (d[1] === 0 && sudut[i][1] === 2 ? raya : lain));
  const C = P.map((p, i) => { const a = arah[(i + n - 1) % n], b = arah[i], ga = geser[(i + n - 1) % n], gb = geser[i]; return [p[0] + a[1] * ga + b[1] * gb, p[1] - a[0] * ga - b[0] * gb]; }), titik = [];
  C.forEach((c, i) => { const a = arah[(i + n - 1) % n], b = arah[i], q = C[(i + 1) % n], r = 5; for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; titik.push([c[0] - a[0] * r * u * u + b[0] * r * t * t, c[1] - a[1] * r * u * u + b[1] * r * t * t]); } const L = Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) - 2 * r; for (let s = 2; s < L; s += 2) titik.push([c[0] + b[0] * (r + s), c[1] + b[1] * (r + s)]); });
  const jauh = [0]; titik.forEach((p, i) => { const q = titik[(i + 1) % titik.length]; jauh.push(jauh[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); });
  return { titik, jauh, panjang: jauh.at(-1) };
}
function diJalur(j, s, k = 0) { // titik dan arah pada jarak s; k adalah tebakan indeks terakhir
  while (j.jauh[k + 1] <= s) k++; while (j.jauh[k] > s) k--;
  const p = j.titik[k], q = j.titik[(k + 1) % j.titik.length], t = (s - j.jauh[k]) / (j.jauh[k + 1] - j.jauh[k]); return { x: p[0] + (q[0] - p[0]) * t, z: p[1] + (q[1] - p[1]) * t, h: Math.atan2(q[0] - p[0], q[1] - p[1]), k };
}

/**
 * @param cetakan { jalan: [[bentuk...]...] (8 langkah lalu 1 berdiri), ojol, warga: [di matic, di trail], sopir: [mengayuh becak, menyetir mobil] }
 */
export function buatRamai(scene, props, cetakan, { dekat, parkir }) {
  const rnd = acak(5), kulit = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide });
  const satu = (g) => [{ geometry: g, material: kulit }], K = (b, n) => new Kawanan(scene, b, n);
  // ---- kendaraan
  const JENIS = {
    motor: { panjang: 1.9 },
    angkot: { panjang: 4, dekat: K(props.angkot, 4), jauh: K(props.angkot_jauh, 10) }, pickup: { panjang: 4.2, dekat: K(props.pickup_truck, 8) }, bus: { panjang: 12, dekat: K(props.city_bus, 8) }, becak: { panjang: 2.5, dekat: K(props.becak, 2), jauh: K(props.becak_jauh, 4), sopir: K(satu(cetakan.sopir[0]), 4) },
    hatchback: { panjang: 3.9, dekat: K(props['mobil-hatchback'], 4), jauh: K(props['mobil-hatchback_jauh'], 12) }, keluarga: { panjang: 4.4, sopir: K(satu(cetakan.sopir[1]), 6), dekat: K(props['mobil-keluarga'], 4), jauh: K(props['mobil-keluarga_jauh'], 12) },
  };
  // dekat, parkir (standarnya turun), dan jauh untuk tiap model motor
  const MOTOR = Object.fromEntries(['motor-matic', 'motor-trail'].map((n, i) => [n, { ojol: K(satu(cetakan.ojol[i]), 20), warga: K(satu(cetakan.warga[i]), 30), dekat: K(props[n], 5), parkir: K(props[`${n}_parkir`], 4), jauh: K(props[`${n}_jauh`], 50) }]));
  const warnai = (l) => l.map((c) => new THREE.Color(c)), CAT_MOTOR = warnai(['#23262d', '#b3161c', '#e9e7e0', '#3c5878', '#4a4f57', '#2f7d5b', '#c9772b']), CAT_MOBIL = warnai(['#e8e8e6', '#b9bcc0', '#1d1f23', '#7a1016', '#e0a514', '#5b6670', '#2c4a73', '#8a7a62']);
  const rupaDari = (l) => l.map(({ rupa: [model, warna] }) => ({ model, warna: new THREE.Color(warna) })), rupaParkir = rupaDari(PARKIRAN), rupaMobil = rupaDari(MOBIL_PARKIR);
  const mobil = [2.9, 1.5], roda2 = [1.1, 1.0], putar = [[[0, 2], [0, 0], [3, 0], [3, 2]], [[3, 3], [0, 3], [0, 2], [3, 2]], [[1, 3], [1, 2], [2, 2], [2, 3]], [[2, 2], [2, 0], [1, 0], [1, 2]], [[0, 3], [0, 0], [3, 0], [3, 3]], [[3, 2], [3, 0], [0, 0], [0, 2]], [[0, 2], [3, 2], [3, 3], [0, 3]]];
  const jalurMobil = putar.map((p) => lingkar(p, mobil)), jalurMotor = putar.map((p) => lingkar(p, roda2)), kendaraan = [];
  const tambah = (jenis, i, v, ojol) => { const j = (jenis === 'motor' ? jalurMotor : jalurMobil)[i % putar.length]; kendaraan.push({ id: kendaraan.length, jenis, j, s: rnd(j.panjang), v0: v, v, k: 0, ojol, rupa: jenis === 'motor' ? { model: kendaraan.length % 4 === 3 ? 'motor-trail' : 'motor-matic', warna: CAT_MOTOR[kendaraan.length % 7] } : { warna: CAT_MOBIL[kendaraan.length * 3 % 8] }, macet: 0, tembus: 0, x: 0, z: 0, h: 0, l: JENIS[jenis].panjang }); };
  for (let i = 0; i < 7; i++) tambah('angkot', i, rnd(5.5, 7)); for (let i = 0; i < 3; i++) tambah('pickup', i * 2 + 1, rnd(6, 7.5)); for (let i = 0; i < 9; i++) tambah(i % 2 ? 'hatchback' : 'keluarga', i + 3, rnd(6, 7.8)); for (const r of BIS) for (let i = 0; i < 4; i++) { tambah('bus', r.jalur, 7); const c = kendaraan.at(-1); c.s = c.j.panjang * (i + .4) / 4; c.rute = r; c.henti = 0; c.usai = null; c.halte = r.halte.map(([id, [x, z]]) => ({ id, s: c.j.jauh[c.j.titik.reduce((b, p, k, l) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(l[b][0] - x, l[b][1] - z) ? k : b), 0)] })); } tambah('becak', 2, 2.6); tambah('becak', 3, 2.4);
  for (let i = 0; i < 24; i++) tambah('motor', i, rnd(6.5, 9), i % 3 === 0);
  // ---- orang di trotoar
  const langkah = cetakan.jalan.map((b, i) => b.map((g) => K(satu(g), i < cetakan.umum ? 14 : i === cetakan.ucup ? 7 : 2))), orang = [], umum = cetakan.umum;      // sesudah `umum`: warga berjadwal, masing-masing punya rupa sendiri
  const tepi = []; for (const d of DATAR) for (let i = 0; i < 3; i++) for (const e of [-1, 1]) tepi.push({ datar: true, p: d.p, o: e * (d.l / 2 + .95), a: TEGAK[i].p + 5, b: TEGAK[i + 1].p - 5 }); for (const t of TEGAK) for (let i = 0; i < 3; i++) for (const e of [-1, 1]) tepi.push({ datar: false, p: t.p, o: e * (t.l / 2 + .95), a: DATAR[i].p + 7, b: DATAR[i + 1].p - 7 });
  for (let i = 0; i < 84; i++) { const t = tepi[(i * 7) % tepi.length]; orang.push({ t, s: rnd(t.a, t.b), arah: rnd() < .5 ? -1 : 1, v: rnd(.95, 1.35), rupa: i % umum, fase: rnd(8), o: t.o, x: 0, z: 0, h: 0, skala: rnd(.93, 1.05) }); }
  for (const [x, z, h] of [[-40, 18, 0], [-46.5, 23.6, 3], [-34, 23.4, 3], [-28.5, 24, 2], [-41, 30.6, 0], [-30, 31, 1], [-52, 24, 3], [-36, 37.5, 3], [33, 1.4, 0], [38.6, 1.2, 0], [102, 72, 1], [108, 75, 4], [116, 60, 0], [121, 77, 2], [-91, 17.5, 0], [-90, 18.7, 0], [-89.2, 19.9, 0], [68.8, -34, -1.6], [68.8, -30, -1.6], [-21, 79, 3], [-79, 1.4, 2], [-10, -84, 1], [-4.5, -78, 3], [-1, -90, 5], [-24, -60, 0], [50, -6.1, 0], [-55.8, 23.9, -1.2]]) orang.push({ diam: true, x, z, h, rupa: orang.length % umum, skala: rnd(.93, 1.04), fase: 0 });
  for (const k of PEJALAN) { const l = tepi.filter(k.t); for (let i = 0; i < k.jumlah; i++) { const t = l[i % l.length]; orang.push({ t, s: rnd(t.a, t.b), arah: rnd() < .5 ? -1 : 1, v: rnd(1.1, 1.5), rupa: (i * 3 + 1) % umum, fase: rnd(8), o: t.o, x: 0, z: 0, h: 0, skala: rnd(.93, 1.05), jam: k.jam, bawa: k.bawa[i % k.bawa.length] }); } }
  for (const k of BERDIAM) k.di.forEach(([x, z, h, gaya], i) => orang.push({ diam: true, tetap: true, x, z, h, gaya, rupa: orang.length % umum, skala: 1, fase: 0, jam: k.jam, bawa: gaya === 10 ? null : k.bawa }));
  /** Barang bawaan: [bentuk, geser ke kiri, naik, maju] dari kaki orangnya. */
  const warnaBawa = (g, w) => { const c = new THREE.Color(w), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) c.toArray(a, i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return satu(g); };
  const BAWA = { kresek: [K(warnaBawa(new THREE.SphereGeometry(.15, 10, 7).scale(1, 1.25, .75), '#e9e4da'), 14), -.27, .52, .04], karung: [K(warnaBawa(new THREE.SphereGeometry(.17, 10, 7).scale(1, 1.3, .8), '#c9302c'), 10), -.28, .5, .04], ransel: [K(warnaBawa(new THREE.BoxGeometry(.3, .42, .16), '#23304a'), 24), 0, 1.2, -.2], map: [K(warnaBawa(new THREE.BoxGeometry(.05, .26, .34), '#7a5230'), 14), -.27, .62, .02] };
  /** Warga yang mengejar pencuri motor: { x, z, h }. Diisi dari main.js. */
  const terminal = { di: [] }, pemburu = [], dekatnya = buatDekat(scene);
  /** Banyaknya orang dan kendaraan dalam jarak r yang bisa jadi saksi. */
  const saksi = (x, z, r) => orang.filter((o) => !o.jauh && Math.hypot(o.x - x, o.z - z) < r).length + kendaraan.filter((c) => Math.hypot(c.x - x, c.z - z) < r * .6).length;
  let pusat = { x: 0, z: 0 };
  const jamSibuk = (j) => (j > 7 && j < 9) || (j > 17 && j < 19), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), muka = new THREE.Vector3();
  const pasang = (k, o, y = 0, s = 1, warna) => k.isi(M.compose(V.set(o.x, y, o.z), Q.setFromEuler(E.set(0, o.h, 0)), S.setScalar(s)), (o.x - pusat.x) ** 2 + (o.z - pusat.z) ** 2 < 260, warna);
  /** Pengemudi duduk di kursi kendaraannya. geser: [ke kiri, naik, maju] dari kursi yang dipakai klipnya. */
  const pengemudi = (k, c, [a, y, b]) => pasang(k, { x: c.x + Math.cos(c.h) * a + Math.sin(c.h) * b, z: c.z - Math.sin(c.h) * a + Math.cos(c.h) * b, h: c.h }, y - .12);
  const KURSI = { becak: [0, 0, 0], hatchback: [0, 0, 0], keluarga: [-.023, .089, -.04] };

  /** pemain: yang harus direm oleh lalu lintas (kosong selama dia di dalam bis); titik: letak pemain. */
  function update(dt, jam, pemain, titik, camera, kosong = null) {      // kosong: { x, z, r } tempat yang tidak boleh ada kendaraan atau orang lewat di fotonya
    const halangi = (o) => kosong && !o.tetap && Math.hypot(o.x - kosong.x, o.z - kosong.z) < kosong.r;
    pusat = titik; const sibuk = jamSibuk(jam), malam = jam > 22 || jam < 5; camera.getWorldDirection(muka); const lihat = (o, r) => { const dx = o.x - camera.position.x, dz = o.z - camera.position.z, d = Math.hypot(dx, dz); return d < r && (d < 12 || dx * muka.x + dz * muka.z > -4) ? d : 0; };
    for (const c of kendaraan) {
      const raya = Math.abs(c.z - DATAR[2].p) < 5; let mau = c.v0 * (sibuk && raya ? (c.jenis === 'motor' ? .55 : .24) : 1), sx = Math.sin(c.h), sz = Math.cos(c.h), halang = false;
      const depan = diJalur(c.j, (c.s + 5) % c.j.panjang); if (Math.abs(Math.sin(depan.h - c.h)) > .3) mau = Math.min(mau, 4);
      c.tembus -= dt;
      const cek = (o, l, orangnya) => { const dx = o.x - c.x, dz = o.z - c.z; if (dx * dx + dz * dz > 400) return; const f = dx * sx + dz * sz, s = Math.abs(dx * sz - dz * sx), jarak = f - (c.l + l) / 2; if (f <= 0 || s > (c.jenis === 'motor' ? .75 : 1.35) || jarak > 1.2 + c.v * .9) return; if (!orangnya) { if (c.tembus > 0) return; const searah = Math.cos(o.h - c.h); if (searah < .5 && o.id > c.id) return; } mau = Math.min(mau, jarak < 1 ? 0 : (jarak - 1) * 1.1); if (mau < .3) halang = !orangnya; };
      for (const o of kendaraan) if (o !== c) cek(o, o.l); for (const p of pemain) cek(p, p.l ?? .5, true);
      if (c.halte) { // bis berhenti di tiap perhentian selama setengah menit lebih sedikit di jam game
        const sisa = (h) => (h.s - c.s + c.j.panjang) % c.j.panjang, h = c.halte.reduce((a, b) => (sisa(b) < sisa(a) ? b : a)); c.berikut = c.halte[(c.halte.indexOf(c.usai) + 1) % c.halte.length];
        if (c.henti > 0) { c.henti -= dt; mau = 0; if (c.henti <= 0) c.di = null; } else if (h !== c.usai && sisa(h) < 26) { mau = Math.min(mau, Math.max(.5, sisa(h) * .55)); if (sisa(h) < .6) { c.henti = 11; c.usai = c.di = h; c.berikut = c.halte[(c.halte.indexOf(h) + 1) % c.halte.length]; mau = 0; } }
      }
      c.macet = halang && c.v < .3 ? c.macet + dt : 0; if (c.macet > 3.5) { c.tembus = 2.5; c.macet = 0; }
      c.v += Math.max(-9 * dt, Math.min(2.4 * dt, mau - c.v)); if (c.v < .02) c.v = 0; c.s = (c.s + c.v * dt) % c.j.panjang;
      const p = diJalur(c.j, c.s, Math.min(c.k, c.j.titik.length - 1)); c.x = p.x; c.z = p.z; c.k = p.k; const b = Math.atan2(Math.sin(p.h - c.h), Math.cos(p.h - c.h)); c.h += b * Math.min(1, dt * 7); if (Math.abs(b) > 2) c.h = p.h;
      if (malam && (c.halte ? !c.isi : c.id % 3)) continue;
      const d = lihat(c, c.jenis === 'motor' ? 130 : 190); if (!d || halangi(c) || Math.hypot(c.x - camera.position.x, c.z - camera.position.z) < c.l * .5 + .5) continue; const J = c.jenis === 'motor' ? MOTOR[c.rupa.model] : JENIS[c.jenis];      // jangan menggambar kendaraan yang sedang menembus kamera
      const dekatnyaMobil = d < (J.batas ?? 11); pasang(dekatnyaMobil || !J.jauh ? J.dekat : J.jauh, c, -.12, 1, c.rupa.warna); if (J.isi && dekatnyaMobil) pasang(J.isi, c, -.12); if (c.jenis === 'motor') pasang(c.ojol ? J.ojol : J.warga, c, -.12); else if (KURSI[c.jenis] && (d < 11 || c.jenis === 'becak')) pengemudi(JENIS[c.jenis === 'becak' ? 'becak' : 'keluarga'].sopir, c, KURSI[c.jenis]);
    }
    for (const p of pemburu) if (lihat(p, 130)) { pasang(MOTOR['motor-matic'].dekat, p, -.12, 1, CAT_MOTOR[0]); pasang(MOTOR['motor-matic'].warga, p, -.12); }
    for (const m of parkir) { if (m.hilang) continue; const d = lihat(m, 90); if (!d) continue; if (m.i >= 100) { const r = rupaMobil[m.i - 100], J = JENIS[r.model.slice(6)]; pasang(d < 14 ? J.dekat : J.jauh, m, tinggi(m.x, m.z), 1, r.warna); continue; } const r = rupaParkir[m.i % rupaParkir.length], J = MOTOR[r.model]; pasang(d < 11 ? J.parkir : J.jauh, m, 0, 1, r.warna); }
    for (const b of terminal.di) { const d = lihat(b, 190); if (d) pasang(d < 24 ? terminal.dekat : terminal.jauh, b); } terminal.dekat?.tutup(); terminal.jauh?.tutup();
    for (const J of [...Object.values(JENIS), ...Object.values(MOTOR)]) for (const k of ['dekat', 'parkir', 'jauh', 'ojol', 'warga', 'sopir', 'isi']) J[k]?.tutup();
    const kasar = (o, y) => pasang(langkah[o.rupa][o.diam ? o.gaya ?? 8 : o.jalan ? Math.floor(o.fase) % 8 : 8], o, y, o.skala);
    orang.forEach((o, i) => {
      if (o.nama) { const d = o.hadir && !o.ambil && lihat(o, 75); o.jauh = !d; if (d && !o.utuh) { if (o.v) o.fase = (o.fase + o.v / 1.413 / 1.1 * 8 * dt / o.skala) % 8; pasang(langkah[o.rupa][o.v ? Math.floor(o.fase) % 8 : 8], o, tinggi(o.x, o.z), 1); } return; }
      if (o.ambil) { o.jauh = true; return; }      // sedang digantikan tokoh utuh, lihat laga.js
      if (o.jam && !o.jam.some(([a, b]) => jam >= a && jam < b)) { o.jauh = true; return; }
      if (!o.tetap && ((jam > 21 && i % 4) || (jam > 23 && i % 9))) { o.jauh = true; return; }
      if (o.henti > 0) o.henti -= dt; const berhenti = o.henti > 0; if (berhenti) o.h = o.hadap;
      if (!o.diam && !berhenti) {
        const t = o.t, taruh = (s, geser) => (t.datar ? [s, t.p + geser] : [t.p + geser, s]); if (Math.hypot(o.x - pusat.x, o.z - pusat.z) > .75) { o.s += o.arah * o.v * dt; o.fase = (o.fase + o.v / 1.413 / 1.1 * 8 * dt) % 8; }
        if (o.s > t.b) { o.s = t.b; o.arah = -1; } if (o.s < t.a) { o.s = t.a; o.arah = 1; }
        const [ax, az] = taruh(o.s + o.arah * 1.2, t.o), penuh = dekat(ax, az).some((b) => ax > b.x0 - .3 && ax < b.x1 + .3 && az > b.z0 - .3 && az < b.z1 + .3); o.o += ((penuh ? t.o - Math.sign(t.o) * 1.15 : t.o) - o.o) * Math.min(1, dt * 2.2);
        const [x, z] = taruh(o.s, o.o); o.h = t.datar ? o.arah * Math.PI / 2 : o.arah > 0 ? 0 : Math.PI; o.x = x; o.z = z;
      }
      const d = lihat(o, 75); o.jauh = !d; if (!d || halangi(o)) return; const y = tinggi(o.x, o.z); o.jalan = !o.diam && !berhenti || o.diam && o.v > 0; if (!dekatnya.antre(o, d, y)) kasar(o, y);
      if (o.bawa) { const [k, a, naik, b] = BAWA[o.bawa]; pasang(k, { x: o.x + Math.cos(o.h) * a + Math.sin(o.h) * b, z: o.z - Math.sin(o.h) * a + Math.cos(o.h) * b, h: o.h }, y + naik * o.skala, o.skala); }
    });
    dekatnya.selesai(dt, kasar); for (const r of langkah) for (const k of r) k.tutup(); for (const [k] of Object.values(BAWA)) k.tutup();
  }
  /** Dorong lingkaran keluar dari kendaraan dan orang. Mengembalikan yang tersenggol. */
  function senggol(p, r) {
    let kena = null;
    const dorong = (x, z, j) => { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d < j && d > 1e-4) { p.x += dx / d * (j - d); p.z += dz / d * (j - d); return true; } };
    for (const c of kendaraan) { if (Math.abs(c.x - p.x) > 9 || Math.abs(c.z - p.z) > 9) continue; const lebar = c.jenis === 'motor' ? .4 : c.jenis === 'bus' ? 1.4 : .9, n = Math.max(1, Math.round(c.l / lebar / 1.6)); for (let i = 0; i < n; i++) { const f = n === 1 ? 0 : (i / (n - 1) - .5) * (c.l - lebar * 2); if (dorong(c.x + Math.sin(c.h) * f, c.z + Math.cos(c.h) * f, lebar + r)) kena = c; } }
    for (const o of orang) if (!o.jauh && Math.abs(o.x - p.x) < 1.5 && dorong(o.x, o.z, .24 + r)) kena ??= o;
    return kena;
  }
  /** Rupa baru untuk orang lewat (nomor rupa) atau pengendara motor ('ojol' atau 'warga', 0 matic dan 1 trail). */
  const ganti = (k, bentuk) => { for (const m of k.m) { m.geometry.dispose(); m.geometry = bentuk; } };
  const gantiRupa = (rupa, bentuk) => bentuk.forEach((b, i) => langkah[rupa][i] && ganti(langkah[rupa][i], b)), gantiPengendara = (apa, i, bentuk) => ganti(Object.values(MOTOR)[i][apa], bentuk);
  /** Bis kota dan bis yang menunggu di terminal, dari muatBis. isi: bentuk sopir dan penumpangnya; di: [x, y, z, arah][] */
  function gantiBis(kota, isi, antar, di) {
    const J = JENIS.bus; for (const m of J.dekat.m) m.removeFromParent();
    Object.assign(J, { dekat: K(kota.dekat, 8), jauh: K(kota.jauh, 8), isi: K(satu(isi), 8), batas: 24, panjang: 9 }); for (const c of kendaraan) if (c.jenis === 'bus') c.l = J.panjang;
    Object.assign(terminal, { dekat: K(antar.dekat, 4), jauh: K(antar.jauh, 4), di: di.map(([x, , z, h]) => ({ x, z, h })) });
  }
  /** Tambah satu rupa untuk orang lewat, lalu bagi ulang supaya semua rupa sama seringnya terlihat. */
  const anak = [cetakan.ucup], rupaUmum = Array.from({ length: umum }, (_, i) => i), lewat = orang.filter((o) => !o.nama);
  function tambahRupa(bentuk) { rupaUmum.push(langkah.push(bentuk.map((g) => K(satu(g), 14))) - 1); lewat.forEach((o, i) => { if (o.tubuh) return; o.rupa = rupaUmum[(i * 7 + (i / rupaUmum.length | 0)) % rupaUmum.length]; }); return rupaUmum.at(-1); }
  /** Rupa untuk anak-anak yang main bola; Ucup tetap satu di antara mereka. */
  function tambahAnak(bentuk) { const n = langkah.push(bentuk.map((g) => K(satu(g), 4))) - 1; anak.push(n); orang.filter((o) => o.bola).forEach((o, i) => { if (!o.tubuh) o.rupa = anak[i % anak.length]; }); return n; }
  return { update, dekat: dekatnya, tambahAnak, gantiBis, tambahRupa, gantiRupa, gantiPengendara, senggol, saksi, pemburu, kendaraan, orang, ucup: cetakan.ucup };
}
