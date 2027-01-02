import * as THREE from 'three';
import { pose } from './people.js';
import { rinci } from './mutu.js';
import { HP, jangkau } from './perangkat.js';
import { kulit as kulitnya } from './kulit.js';
import { bisaDigabung, pembuatBayangan } from './bayangan.js';
import { CAT_JALAN, CAT_MOTOR as CAT_MOTOR_JALAN, MOBIL_PARKIR, PARKIRAN } from './data.js';
import { PELAT, bisaDicat, isian, satukanPolos, titipLampu } from './props.js';
import { MODEL } from './motor.js';
import { Bidang } from './kap.js';
import { REM } from './props.js';
import { sela } from './sela.js';
import { teras } from './gedung-data.js';
import { BERDIAM, PEJALAN } from './keseharian.js';
import { BAKUL } from './jajanan.js';
import { ORANG_GEDUNG } from './isi-gedung.js';
import { buatDekat } from './dekat.js';
import { LaluLintas, lingkar } from './lalu-lintas.js';
import { WARNA_BAJU, warnaPerSalinan } from './orang-nyata.js';
import { Kerumunan, melangkah, titik } from './pejalan.js';
import { BIS, DATAR, TEGAK, acak, dalamDi, tinggi } from './peta.js';
import { buatPandangan } from './pandangan.js';

// Orang lewat dan lalu lintas. Orangnya dicetak dari model warga menjadi bentuk ringan
// (sekitar sepersepuluh segitiganya), lalu digambar beramai-ramai sekaligus.

const RINCI = HP ? 11 : 18;      // meter; kendaraan yang lebih dekat dari ini memakai bentuk rincinya
const HALUS = 16;      // meter; pengendara yang lebih dekat dari ini digambar utuh
const CAT = new THREE.Color(), NYALA = new THREE.Color(), TUKAR = new THREE.Matrix4(), V = new THREE.Vector3();

/** Baca warna gambar di titik uv. */
function pembaca(map) {
  const im = map?.image; if (!im?.width || im.data) return null;
  const n = 256, c = Object.assign(document.createElement('canvas'), { width: n, height: n }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n, n);
  const d = g.getImageData(0, 0, n, n).data, warna = new THREE.Color();
  return (u, v) => { u = u * map.repeat.x + map.offset.x; v = v * map.repeat.y + map.offset.y; u -= Math.floor(u); v -= Math.floor(v); if (map.flipY) v = 1 - v; const i = (Math.min(n - 1, Math.floor(v * n)) * n + Math.min(n - 1, Math.floor(u * n))) * 4; return warna.setRGB(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, THREE.SRGBColorSpace); };
}

/** Satu angka untuk satu kotak kecil di ruang, jauh lebih cepat daripada kunci berupa teks. s: sisi kotaknya, n: banyak kotak per sumbu. */
const kunciTitik = (x, y, z, s, n) => ((Math.round(x / s) + n / 2) * n + Math.round(y / s) + n / 2) * n + Math.round(z / s) + n / 2;

/** Nomor lapisan tiap titik: baju, kulit, dan rambut yang tidak menyambung tidak boleh ikut melebur jadi satu. */
function lapisan(g) {
  const p = g.attributes.position, induk = Int32Array.from({ length: p.count }, (_, i) => i), sama = new Map();
  const akar = (i) => { while (induk[i] !== i) i = induk[i] = induk[induk[i]]; return i; };
  for (let i = 0; i < p.count; i++) { const k = kunciTitik(p.getX(i), p.getY(i), p.getZ(i), 1e-4, 131072); if (sama.has(k)) induk[akar(i)] = akar(sama.get(k)); else sama.set(k, i); }
  for (let t = 0; t < g.index.count; t += 3) { const a = akar(g.index.getX(t)); for (const q of [1, 2]) induk[akar(g.index.getX(t + q))] = a; }
  return akar;
}
/** Segitiga yang terbalik sesudah titiknya dilebur dibalik lagi, supaya tidak jadi bercak gelap. */
function searahkan(indeks, p, n) {
  for (let t = 0; t < indeks.length; t += 3) {
    const [a, b, c] = [indeks[t] * 3, indeks[t + 1] * 3, indeks[t + 2] * 3], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    if ((uy * vz - uz * vy) * (n[a] + n[b] + n[c]) + (uz * vx - ux * vz) * (n[a + 1] + n[b + 1] + n[c + 1]) + (ux * vy - uy * vx) * (n[a + 2] + n[b + 2] + n[c + 2]) < 0) [indeks[t + 1], indeks[t + 2]] = [indeks[t + 2], indeks[t + 1]];
  }
}
function* mencetak(orang, gaya, halus) {
  const o = orang.object, tinggiBadan = orang.look?.height ?? 1, bagian = new Map(); let jumlah = 0;      // bagian: kulit -> [nomor titiknya, tempatnya di cetakan]
  const pulang = o.position.clone(), arah = o.rotation.y; o.position.set(0, 0, 0); o.rotation.y = 0; gaya[0](); o.updateMatrixWorld(true);
  const warna = [], atasan = [], indeks = [];
  o.traverse((m) => {
    if (!m.isMesh || m.material.isMeshBasicMaterial || !m.geometry.index || /Lashes|Eyes/.test(m.name)) return;
    const K = kulitnya(m), nomor = [], tempat = []; bagian.set(K, [nomor, tempat]); K.pose();
    const g = m.geometry, p = g.attributes.position, uv = g.attributes.uv, mats = [m.material].flat(), kelompok = g.groups.length ? g.groups : [{ start: 0, count: g.index.count, materialIndex: 0 }];
    const lapis = m.material.name?.startsWith('Light') ? lapisan(g) : () => 0, kepala = halus ?? (lapis.length ? .014 : .019);      // karakter ringan: semuanya satu benda, dan mukanya dicetak lebih halus
    for (const k of kelompok) {
      const mat = mats[k.materialIndex]; if (!mat || (mat.transparent && mat.opacity < .5)) continue;
      const baca = pembaca(mat.map), wakil = new Map(), ke = new Int32Array(p.count).fill(-1);
      const cari = (i) => { if (ke[i] >= 0) return ke[i]; V.copy(K.titik(i)); const s = V.y > 1.36 * tinggiBadan ? kepala : .05, kunci = lapis(i) * 2 ** 33 + kunciTitik(V.x, V.y, V.z, s, 2048); if (!wakil.has(kunci)) { nomor.push(i); tempat.push(jumlah); wakil.set(kunci, jumlah++); const c = CAT.copy(mat.color); if (baca && uv) c.multiply(baca(uv.getX(i), uv.getY(i))); atasan.push(g.attributes.bagian?.getZ(i) ?? 0); warna.push(Math.min(c.r, 1), Math.min(c.g, 1), Math.min(c.b, 1)); } const n = wakil.get(kunci); return ke[i] = n; };
      const pernah = new Set();
      for (let t = k.start; t < Math.min(k.start + k.count, g.index.count); t += 3) { const a = cari(g.index.getX(t)), b = cari(g.index.getX(t + 1)), c = cari(g.index.getX(t + 2)); if (a === b || b === c || a === c) continue; const p = Math.min(a, b, c), r = Math.max(a, b, c), id = (p * 131072 + (a + b + c - p - r)) * 131072 + r; if (!pernah.has(id)) { pernah.add(id); indeks.push(a, b, c); } }
    }
  });
  const bentuk = []; for (const [n, siap] of gaya.entries()) { yield;
    if (n) { siap(); o.updateMatrixWorld(true); for (const K of bagian.keys()) K.pose(); }
    const pos = new Float32Array(jumlah * 3), nor = new Float32Array(jumlah * 3); for (const [K, [nomor, tempat]] of bagian) { K.tulis(nomor, tempat, pos); nomor.forEach((i, k) => K.arah(i).toArray(nor, tempat[k] * 3)); }
    if (!n) searahkan(indeks, pos, nor);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(warna, 3)); g.setAttribute('atasan', new THREE.Float32BufferAttribute(atasan, 1)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(indeks); bentuk.push(g);      // arah permukaannya dari tubuh aslinya: dihitung dari segitiga kasarnya, mukanya tampak remuk
  }
  o.position.copy(pulang); o.rotation.y = arah;
  return bentuk;
}

/** Cetak satu orang menjadi bentuk diam, satu per gaya. gaya: fungsi yang menyiapkan posenya. */
export function cetak(...isi) { const g = mencetak(...isi); for (;;) { const { done, value } = g.next(); if (done) return value; } }
/** Sama, tapi satu gaya setiap giliran, untuk orang yang datang selagi pemain sudah bermain. Orangnya belum boleh dipakai di tempat lain. */
export async function cetakSela(...isi) { const g = mencetak(...isi); for (;;) { await sela(); const { done, value } = g.next(); if (done) return value; } }

/** Salinan diam dari orang utuh dalam pose saat ini: bentuk dan gambar aslinya, tanpa tulang. Untuk pengendara yang dekat. */
export function bekukan(orang) {
  const o = orang.object, pulang = o.position.clone(), arah = o.rotation.y, bagian = []; o.rotation.y = 0; o.updateMatrixWorld(true);
  o.traverse((m) => {
    if (!m.isMesh || m.material.isMeshBasicMaterial || Array.isArray(m.material)) return; const K = kulitnya(m); K.pose();
    const a = m.geometry.attributes, g = new THREE.BufferGeometry(), pos = new Float32Array(a.position.count * 3), nor = new Float32Array(pos.length);
    for (let i = 0; i < a.position.count; i++) { K.titik(i).toArray(pos, i * 3); K.arah(i).toArray(nor, i * 3); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); if (a.uv) g.setAttribute('uv', a.uv); if (a.color) g.setAttribute('color', a.color); if (a.bagian) g.setAttribute('bagian', a.bagian); g.setIndex(m.geometry.index); bagian.push({ geometry: g, material: m.material });
  });
  o.position.copy(pulang); o.rotation.y = arah; return bagian;
}

/** Banyak salinan satu benda, diisi ulang tiap gambar dengan yang kelihatan saja. */
class Kawanan {
  constructor(scene, asli, maks) { const bagian = satukanPolos(asli); this.m = bagian.map(({ geometry, material }) => { const m = new THREE.InstancedMesh(geometry, material, maks); m.frustumCulled = false; m.castShadow = !material.transparent; m.receiveShadow = true; m.visible = false; scene.add(m); m.isian = material.userData.atasan || geometry.attributes.bagian ? 'cat' : isian(material); if (m.isian) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(maks * 3).fill(1), 3); m.onBeforeShadow = () => { m.count = this.bayang; }; m.onAfterShadow = () => { m.count = this.banyak; }; return m; }); this.gabungkan(scene, asli, maks); this.n = this.d = 0; this.maks = maks; }
  /** Benda dari banyak bahan membuat bayangan lewat satu bentuk gabungan, yang letaknya sama dengan bagian pertamanya. */
  gabungkan(scene, bagian, maks) {
    const l = bagian.filter((b) => bisaDigabung(b.material)); this.b = []; if (l.length < 2) return; for (const m of this.m) if (bisaDigabung(m.material)) m.castShadow = false;
    this.b = pembuatBayangan(l, maks); for (const m of this.b) { m.instanceMatrix = this.m[0].instanceMatrix; m.frustumCulled = false; m.visible = false; scene.add(m); }
  }
  /** Yang dekat ditaruh di depan antrean, karena hanya itu yang membuat bayangan. */
  /** warna: catnya; rem: nyala lampunya; pelat: nomor pelatnya. */
  isi(matriks, dekat, warna, rem = 1, pelat = 0) { if (this.n >= this.maks) return; for (const m of this.m) { const cat = m.isian === 'badan' ? titipLampu(NYALA, warna ?? WARNA_BAJU[0], rem) : m.isian === 'cat' ? warna ?? WARNA_BAJU[0] : m.isian === 'lampu' ? NYALA.setRGB(rem, 0, 0) : m.isian === 'pelat' ? NYALA.setRGB(pelat / PELAT, 0, 0) : null; if (dekat && this.d < this.n) { m.getMatrixAt(this.d, TUKAR); m.setMatrixAt(this.n, TUKAR); if (cat) { m.getColorAt(this.d, CAT); m.setColorAt(this.n, CAT); } } m.setMatrixAt(dekat ? this.d : this.n, matriks); if (cat) m.setColorAt(dekat ? this.d : this.n, cat); } this.n++; if (dekat) this.d++; }
  tutup() { this.banyak = this.n; this.bayang = this.d; for (const m of this.b) { m.count = this.d; m.visible = this.d > 0; } for (const m of this.m) { m.count = this.n; m.visible = this.n > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } this.n = this.d = 0; }
}

/** Kantong kresek yang berisi: dua gagang pipih bertemu di tangan, mulutnya berlipat, badannya melebar ke bawah dan menggantung. Titik 0 di tangan yang memegangnya. */
function kantongKresek(s = 1, acak = 0) {
  const { sin, cos, PI } = Math, N = 22, p = [], idx = [];
  // [tinggi, setengah tebal, setengah lebar, dalam lipatannya]
  [[-.125, .02, .088, .3], [-.15, .034, .092, .34], [-.19, .056, .104, .22], [-.24, .072, .118, .12], [-.3, .08, .126, .07], [-.35, .074, .12, .06], [-.385, .05, .092, .08], [-.395, .004, .01, 0]].forEach(([y, a, b, lipat], i) => { for (let k = 0; k < N; k++) { const u = k / N * PI * 2, r = 1 + lipat * (.62 * sin(k * 2.86 + acak) + .38 * sin(k * 4.6 + acak * 2 + i * .5)); p.push(cos(u) * a * r, y + (i < 2 ? .012 * sin(k * 1.9 + acak) : .006 * sin(k * 3.3 + i * 2 + acak)), sin(u) * b * r); if (i) { const m = (i - 1) * N + k, n = (i - 1) * N + (k + 1) % N; idx.push(m, n, m + N, n, n + N, m + N); } } });
  // gagang: pita dari tangan ke dua ujung mulutnya
  for (const e of [-1, 1]) { const n0 = p.length / 3, L = 6; for (let i = 0; i <= L; i++) { const t = i / L, l = .011 + .02 * t * t; for (const q of [-1, 1]) p.push(q * l * .8, .008 - t * .15, e * (.006 + .07 * Math.pow(t, .8)) + q * e * l * .45); if (i) { const m = n0 + i * 2; idx.push(m - 2, m - 1, m, m - 1, m + 1, m); } } }
  const badan = new THREE.BufferGeometry(); badan.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); badan.setIndex(idx); badan.computeVertexNormals(); const g = badan.toNonIndexed(); badan.dispose(); g.scale(s, s, s); return g;
}

/**
 * @param cetakan { jalan: [[bentuk...]...] (8 langkah lalu 1 berdiri), ojol, warga: [di matic, di trail], sopir: [mengayuh becak, menyetir mobil] }
 */
export function buatRamai(scene, props, cetakan, { dekat, parkir }) {
  const rnd = acak(5), kulit = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide });
  kulit.userData.atasan = true; kulit.onBeforeCompile = (s) => { s.vertexShader = `attribute float atasan;\n${s.vertexShader}`.replace('#include <color_vertex>', warnaPerSalinan('atasan')); };      // warna per orang hanya untuk bajunya
  const satu = (g) => [{ geometry: g, material: kulit }], K = (b, n) => new Kawanan(scene, b, n);
  // ---- kendaraan
  const JENIS = {
    motor: { panjang: 1.9 },
    angkot: { panjang: 4, dekat: K(props.angkot, 4), jauh: K(props.angkot_jauh, 10) }, pickup: { panjang: 4.2, dekat: K(props.pickup_truck, 8) }, bus: { panjang: 9, dekat: K(props.city_bus, 8) }, becak: { panjang: 2.5, dekat: K(props.becak, 4), jauh: K(props.becak_jauh, 6), sopir: K(satu(cetakan.sopir[0]), 6) },
    hatchback: { panjang: 3.9, dekat: K(props['mobil-hatchback'], HP ? 6 : 10), jauh: K(props['mobil-hatchback_jauh'], 16) }, keluarga: { panjang: 4.4, sopir: K(satu(cetakan.sopir[1]), 24), dekat: K(props['mobil-keluarga'], HP ? 6 : 10), jauh: K(props['mobil-keluarga_jauh'], 16) },
  };
  // dekat, parkir (standarnya turun), dan jauh untuk tiap model motor
  const MOTOR = Object.fromEntries(['motor-matic', 'motor-trail'].map((n, i) => [n, { dekat: K(props[n], HP ? 10 : 20), parkir: K(props[`${n}_parkir`], 4), jauh: K(props[`${n}_jauh`], 50) }]));
  /** Rupa pengendara motor: { kasar: [matic, trail], halus: [matic, trail] | null }. Yang dekat memakai yang halus. */
  const penunggang = Object.fromEntries(['ojol', 'warga'].map((apa) => [apa, [{ kasar: cetakan[apa].map((b) => K(satu(b), 24)), lama: true }]]));
  /** Bentuk rinci selama tempatnya masih ada; sisanya memakai bentuk kasar, supaya tidak ada yang hilang. */
  const muatan = (halus, kasar) => (halus && halus.n < halus.maks ? halus : kasar);
  /** Tempat duduk di kendaraan yang sedang miring dan mengangguk. */
  const DUDUK = { x: 0, z: 0, h: 0, miring: 0, angguk: 0, naik: 0 }, dudukDi = (c, a, y, b) => { V.set(a, y, b).applyEuler(E.set(c.angguk ?? 0, c.h, c.miring ?? 0)); DUDUK.x = c.x + V.x; DUDUK.z = c.z + V.z; DUDUK.naik = V.y - .12 + (c.naik ?? 0); DUDUK.h = c.h; DUDUK.miring = (c.miring ?? 0) * .85; DUDUK.angguk = (c.angguk ?? 0) * 1.4; return DUDUK; };
  /** Kendaraan di jalan tidak lagi meluncur kaku: motor rebah di tikungan, mobil sedikit oleng ke luar, semuanya menunduk waktu mengerem dan mengayun mengikuti jalan dan lubangnya. */
  function hidupkan(c, dt) {
    const m = c.jenis === 'motor', putus = c.kali !== kali - 1; c.kali = kali; if (putus) { c.hLalu = c.h; c.vG = c.v; c.miring = c.angguk = c.naik = 0; } const w = Math.atan2(Math.sin(c.h - c.hLalu), Math.cos(c.h - c.hLalu)) / dt, a = (c.v - c.vG) / dt, k = 1 - Math.exp(-dt * 5), laju = Math.min(1, c.v / 7), f = (c.s ?? 0) + (c.id ?? 0) * 3.7; c.hLalu = c.h; c.vG = c.v;
    let turun = 0, tunduk = 0; if (m) { const sx = Math.sin(c.h) * .62, sz = Math.cos(c.h) * .62, dp = dalamDi(c.x + sx, c.z + sz), bl = dalamDi(c.x - sx, c.z - sz); turun = (dp + bl) / 2; tunduk = (dp - bl) / 1.24; }
    c.miring += ((m ? Math.max(-.42, Math.min(.42, -w * c.v * .085)) + laju * (Math.sin(f * .31) * .016 + Math.sin(f * .13) * .014) : Math.max(-.035, Math.min(.035, w * c.v * .008)) + laju * Math.sin(f * .7) * .0035) - c.miring) * k;
    c.angguk += (Math.max(-.045, Math.min(.06, -a * (m ? .011 : .0065))) + laju * Math.sin(f * 1.9) * (m ? .006 : .002) + tunduk - c.angguk) * (tunduk ? 1 - Math.exp(-dt * 20) : k); c.naik += (laju * (Math.sin(f * 1.3) * .5 + Math.sin(f * 3.1) * .3) * (m ? .012 : .007) - turun - c.naik) * (1 - Math.exp(-dt * 16));
  }
  const menunggang = (c, d) => { const l = penunggang[c.ojol ? 'ojol' : 'warga'], r = l[c.urut % l.length], i = +(MODEL[c.rupa.model].klip === 'RideTrail'), [y, z] = MOTOR[c.rupa.model].kursi ?? [0, 0]; pasang(d < HALUS * rinci.jarak && r.halus ? muatan(r.halus[i], r.kasar[i]) : r.kasar[i], dudukDi(c, 0, y, z), 0, 1, c.ojol ? undefined : WARNA_BAJU[c.urut * 3 % WARNA_BAJU.length]); };
  const warnai = (l) => l.map((c) => new THREE.Color(c)), CAT_MOTOR = warnai(CAT_MOTOR_JALAN), CAT_MOBIL = warnai(CAT_JALAN), URUT_CAT = [0, 2, 1, 0, 5, 0, 3, 1, 2, 7, 0, 6, 1];      // putih, perak, dan hitam paling banyak, seperti di jalan sungguhan
  const rupaDari = (l) => l.map(({ rupa: [model, warna] }) => ({ model, warna: new THREE.Color(warna) })), rupaParkir = rupaDari(PARKIRAN), rupaMobil = rupaDari(MOBIL_PARKIR);
  const mobil = [2.9, 1.5], roda2 = [1.1, 1.0], putar = [[[0, 2], [0, 0], [3, 0], [3, 2]], [[3, 3], [0, 3], [0, 2], [3, 2]], [[1, 3], [1, 2], [2, 2], [2, 3]], [[2, 2], [2, 0], [1, 0], [1, 2]], [[0, 3], [0, 0], [3, 0], [3, 3]], [[3, 2], [3, 0], [0, 0], [0, 2]], [[0, 2], [3, 2], [3, 3], [0, 3]]];
  const jalurMobil = putar.map((p) => lingkar(p, mobil)), jalurMotor = putar.map((p) => lingkar(p, roda2)), lalu = new LaluLintas(rnd), kendaraan = lalu.semua;
  const catnya = (n) => URUT_CAT[n * 5 % 13];
  const tambah = (jenis, i, v, ojol, rnd_ = rnd, urut = i) => { const j = (jenis === 'motor' ? jalurMotor : jalurMobil)[i % putar.length]; lalu.tambah({ id: kendaraan.length, urut: ojol ? Math.floor(urut / 3) : urut, jenis, j, s: rnd_(j.panjang), v0: v, v, ojol, rupa: jenis === 'motor' ? { model: kendaraan.length % 4 === 3 ? 'motor-trail' : 'motor-matic', warna: CAT_MOTOR[kendaraan.length % 7], k: kendaraan.length % 7 } : { warna: CAT_MOBIL[catnya(kendaraan.length)], k: catnya(kendaraan.length) }, l: JENIS[jenis].panjang }); };
  for (let i = 0; i < 7; i++) tambah('angkot', i, rnd(5.5, 7)); for (let i = 0; i < 3; i++) tambah('pickup', i * 2 + 1, rnd(6, 7.5)); for (let i = 0; i < 9; i++) tambah(i % 2 ? 'hatchback' : 'keluarga', i + 3, rnd(6, 7.8)); for (const r of BIS) for (let i = 0; i < 4; i++) { tambah('bus', r.jalur, 7); const c = kendaraan.at(-1); c.s = c.j.panjang * (i + .4) / 4; c.rute = r; c.henti = 0; c.usai = null; c.halte = r.halte.map(([id, [x, z]]) => ({ id, s: c.j.jauh[c.j.titik.reduce((b, p, k, l) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(l[b][0] - x, l[b][1] - z) ? k : b), 0)] })); } tambah('becak', 2, 2.6); tambah('becak', 3, 2.4); tambah('becak', 4, 2.5); tambah('becak', 5, 2.7);
  for (let i = 0; i < 24; i++) tambah('motor', i, rnd(6.5, 9), i % 3 === 0);
  let tambahan;      // nomor kendaraan pertama dari tambahan ini
  // tambahan yang lewat Jalan Raya. Pengacaknya sendiri, supaya letak orang dan kendaraan lain tidak ikut bergeser
  { tambahan = kendaraan.length; const lain = acak(4177), semula = lalu.acak, lewat = [0, 5, 1, 6, 4]; lalu.acak = lain; for (let i = 0; i < (HP ? 4 : 16); i++) tambah(i % 2 ? 'keluarga' : 'hatchback', lewat[i % 5], lain(6, 7.8), false, lain); for (let i = 0; i < (HP ? 8 : 36); i++) tambah('motor', lewat[i % 5], lain(6.5, 9), i % 4 === 0, lain, i); lalu.acak = semula; }
  // Berapa banyak yang ada di jalan ditentukan tingkat grafiknya (`rinci.ramai`). urutRamai 0 sampai 1: yang di atas batas disimpan dulu. Angkot, bis, becak, dan pikap selalu ada karena dipakai pemain
  const sebar = (i) => i * .618034 % 1, simpanan = []; for (const c of kendaraan) if (['motor', 'hatchback', 'keluarga'].includes(c.jenis)) c.urutRamai = c.id < tambahan ? sebar(c.id) * .6 : .3 + sebar(c.id) * .7;
  const semuaKendaraan = () => [...kendaraan, ...simpanan].sort((a, b) => a.id - b.id);
  /** Simpan atau keluarkan paling banyak satu kendaraan, selalu di luar pandangan. */
  function sesuaikanRamai(kelihatan) {
    const c = kendaraan.find((c) => c.urutRamai > rinci.ramai && !c.cegat && !c.tumpang && !c.sembunyi && !c.ambil && !kelihatan(c)); if (c) { lalu.keluar(c); simpanan.push(c); return; }
    const i = simpanan.findIndex((c) => c.urutRamai <= rinci.ramai); if (i >= 0 && lalu.pindah(simpanan[i], { ...pusat, lihat: kelihatan })) kendaraan.push(...simpanan.splice(i, 1));
  }
  // ---- orang di trotoar
  const perempuan = new Set([0, 1]), langkah = cetakan.jalan.map((b, i) => b.map((g) => K(satu(g), i < cetakan.umum ? 14 : i === cetakan.ucup ? 7 : 2))), orang = [], umum = cetakan.umum;      // sesudah `umum`: warga berjadwal, masing-masing punya rupa sendiri
  const tepi = []; for (const d of DATAR) for (let i = 0; i < 3; i++) for (const e of [-1, 1]) tepi.push({ datar: true, p: d.p, o: e * (d.l / 2 + .95), a: TEGAK[i].p + 5, b: TEGAK[i + 1].p - 5 }); for (const t of TEGAK) for (let i = 0; i < 3; i++) for (const e of [-1, 1]) tepi.push({ datar: false, p: t.p, o: e * (t.l / 2 + .95), a: DATAR[i].p + 7, b: DATAR[i + 1].p - 7 });
  for (let i = 0; i < 84; i++) { const t = tepi[(i * 7) % tepi.length]; orang.push({ t, s: rnd(t.a, t.b), arah: rnd() < .5 ? -1 : 1, v: rnd(.95, 1.35), rupa: i % umum, fase: rnd(8), o: t.o, x: 0, z: 0, h: 0, skala: rnd(.93, 1.05), urutRamai: sebar(i) }); }
  for (const [x, z, h] of [[-40, 18, 0], [-46.5, 23.6, 3], [-34, 23.4, 3], [-28.5, 24, 2], [-41, 30.6, 0], [-30, 31, 1], [-52, 24, 3], [-36, 37.5, 3], [33, 1.4, 0], [38.6, 1.2, 0], [102, 72, 1], [108, 75, 4], [116, 60, 0], [121, 77, 2], [-91, 17.5, 0], [-90, 18.7, 0], [-89.2, 19.9, 0], [68.8, -34, -1.6], [68.8, -30, -1.6], [-25.2, 80.6, 3], [-79, 1.4, 2], [-10, -84, 1], [-4.5, -78, 3], [-1, -90, 5], [-24, -60, 0], [51.7, -3.4, 0], [-55.8, 23.9, -1.2]]) orang.push({ diam: true, x, z, h, rupa: orang.length % umum, skala: rnd(.93, 1.04), fase: 0 });
  for (const k of PEJALAN) { const l = tepi.filter(k.t); for (let i = 0; i < k.jumlah; i++) { const t = l[i % l.length]; orang.push({ t, s: rnd(t.a, t.b), arah: rnd() < .5 ? -1 : 1, v: rnd(1.1, 1.5), rupa: (i * 3 + 1) % umum, fase: rnd(8), o: t.o, x: 0, z: 0, h: 0, skala: rnd(.93, 1.05), jam: k.jam, bawa: k.bawa[i % k.bawa.length], urutRamai: sebar(i + 3) }); } }
  for (const o of orang) if (o.t) { [o.x, o.z] = titik(o.t, o.s, o.o); o.h = o.t.datar ? o.arah * Math.PI / 2 : o.arah > 0 ? 0 : Math.PI; }      // jangan mulai bertumpuk di mulut gang
  for (const k of [...BERDIAM, ...BAKUL]) k.di.forEach(([x, z, h, gaya], i) => orang.push({ diam: true, tetap: true, x, z, h, gaya, lantai: teras(x, z, 1) || undefined, rupa: orang.length % umum, skala: 1, fase: 0, jam: k.jam, bawa: gaya === 10 ? null : k.bawa, urutRamai: k.berdua ? sebar(i >> 1) : undefined }));      // yang mengobrol berdua tampil berdua
  // orang di dalam bangunan. `untuk`: rupa yang diminta; yang rupanya masih diunduh belum tampak
  const PRIA = [2, 3], RUPA_TETAP = { sinta: 0, wati: 1, slamet: 2, raka: 3 };
  for (const [i, p] of ORANG_GEDUNG.entries()) orang.push({ ...p, diam: true, tetap: true, dalam: true, khusus: !!p.untuk, belum: !!p.untuk && p.untuk !== 'pria' && !(p.untuk in RUPA_TETAP), rupa: p.untuk === 'pria' ? PRIA[i % 2] : RUPA_TETAP[p.untuk] ?? i % umum, skala: 1, fase: 0 });
  const dudukHalus = new Map();      // rupa ke salinan utuh yang sedang duduk, untuk yang duduk dekat pemain
  /** Barang bawaan: [bentuk, geser ke kiri, naik, maju] dari kaki orangnya. */
  const warnaBawa = (g, w) => { const c = new THREE.Color(w), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) c.toArray(a, i); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return satu(g); };
  const BAWA = { kresek: [K(warnaBawa(kantongKresek(), '#e9e4da'), 14), -.285, .74, .05], karung: [K(warnaBawa(kantongKresek(1.12, 3), '#c23a34'), 10), -.29, .74, .05], ransel: [K(warnaBawa(new THREE.BoxGeometry(.3, .42, .16), '#23304a'), 24), 0, 1.2, -.2], map: [K(warnaBawa(new THREE.BoxGeometry(.05, .26, .34), '#7a5230'), 14), -.27, .62, .02] };
  /** Warga yang mengejar pencuri motor: { x, z, h }. Diisi dari main.js. */
  const terminal = { di: [] }, pemburu = [], dekatnya = buatDekat(scene);
  /** Banyaknya orang dan kendaraan dalam jarak r yang bisa jadi saksi. */
  const saksi = (x, z, r) => orang.filter((o) => !o.jauh && Math.hypot(o.x - x, o.z - z) < r).length + kendaraan.filter((c) => Math.hypot(c.x - x, c.z - z) < r * .6).length;
  let pusat = { x: 0, z: 0 };
  let kali = 0; const jamSibuk = (j) => (j > 7 && j < 9) || (j > 17 && j < 19), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), S = new THREE.Vector3(), muka = new THREE.Vector3();
  const pasang = (k, o, y = 0, s = 1, warna, rem = 1, pelat = 0) => k.isi(M.compose(V.set(o.x, y + (o.naik ?? 0), o.z), Q.setFromEuler(E.set(o.angguk ?? 0, o.h, o.miring ?? 0)), S.setScalar(s)), (o.x - pusat.x) ** 2 + (o.z - pusat.z) ** 2 < hasil.jarakBayang, warna, rem, pelat);
  /** Pengemudi duduk di kursi kendaraannya. geser: [ke kiri, naik, maju] dari kursi yang dipakai klipnya. */
  const pengemudi = (k, c, [a, y, b]) => pasang(k, dudukDi(c, a, y, b), 0, 1, c.jenis === 'becak' ? WARNA_BAJU[1] : undefined);      // baju tukang becak aslinya sewarna kulit
  const KURSI = { becak: [0, 0, 0], hatchback: [0, 0, 0], keluarga: [-.023, .089, -.04], pickup: [.02, 0, .55] };

  const kerumunan = new Kerumunan(), tembok = (x, z) => dekat(x, z).some((b) => x > b.x0 - .28 && x < b.x1 + .28 && z > b.z0 - .28 && z < b.z1 + .28);
  /** Bis berhenti di tiap perhentian selama setengah menit lebih sedikit di jam game. */
  function berhentiDiHalte(c, mau, dt) {
    const sisa = (h) => (h.s - c.s + c.j.panjang) % c.j.panjang, h = c.halte.reduce((a, b) => (sisa(b) < sisa(a) ? b : a)); c.berikut = c.halte[(c.halte.indexOf(c.usai) + 1) % c.halte.length];
    if (c.henti > 0) { c.henti -= dt; if (c.henti <= 0) c.di = null; return 0; }
    if (h !== c.usai && sisa(h) < 26) { if (sisa(h) < .6) { c.henti = 11; c.usai = c.di = h; c.berikut = c.halte[(c.halte.indexOf(h) + 1) % c.halte.length]; return 0; } return Math.min(mau, Math.max(.5, sisa(h) * .55)); }
    return mau;
  }

  /**
   * @param titik letak pemain
   * @param rintangan { x, z, h, l, w }[] yang tidak boleh ditabrak lalu lintas: pemain, kendaraannya, orang menyeberang
   * @param tokoh { x, z }[] orang utuh di luar daftar `orang`, termasuk pemain; orang lewat menyingkir untuk mereka
   * @param sepi { x, z, r, dari, ke, rupa } untuk adegan: jalan yang sedang tidak dilewati kendaraan, garis dari kamera ke wajah yang harus bebas orang, dan rupa yang sedang dipakai pemeran
   * @param kosong { x, z, r, ke } tempat yang tidak boleh ada kendaraan atau orang lewat di fotonya; dengan `ke`, sepanjang garis dari situ sampai mendekati `ke`
   */
  const pandangan = buatPandangan(dekat), tampak = pandangan.terlihat, UKURAN = { motor: [1, 2], becak: [1.5, 2.2], hatchback: [2, 1.8], keluarga: [2.2, 1.9], angkot: [2.2, 2.3], pickup: [2.2, 2.3], bus: [4.6, 3.4] };
  function update(dt, jam, titik, camera, { rintangan = [], tokoh = [], kosong = null, sepi = null } = {}) {
    const kx = kosong?.ke ? (kosong.ke.x - kosong.x) * .85 : 0, kz = kosong?.ke ? (kosong.ke.z - kosong.z) * .85 : 0, kk = kx * kx + kz * kz || 1, halangi = (o) => { if (!kosong || o.tetap || o.tumpang) return false; const x = o.x - kosong.x, z = o.z - kosong.z, k = Math.max(0, Math.min(1, (x * kx + z * kz) / kk)); return Math.hypot(x - kx * k, z - kz * k) < kosong.r; };
    if (dt) kali++; pusat = titik; const sibuk = jamSibuk(jam), malam = jam > 22 || jam < 5; camera.getWorldDirection(muka); pandangan.arahkan(camera, muka); const lihat = (o, r) => { const dx = o.x - camera.position.x, dz = o.z - camera.position.z, d = Math.hypot(dx, dz); return d < r * jangkau.kali && (d < 12 || dx * muka.x + dz * muka.z > -4) ? d : 0; };
    lalu.update(dt, pemburu.length ? [...rintangan, ...pemburu.map((p) => ({ x: p.x, z: p.z, h: p.h, l: 1.9, w: .7 }))] : rintangan, { x: titik.x, z: titik.z, lihat: (c) => lihat(c, HP ? 200 : 120) > 0 }, (c, mau) => { if (c.cegat) return 0; if (c.tumpang) return c.tumpang(mau); if (sibuk && Math.abs(c.z - DATAR[2].p) < 5) mau *= c.jenis === 'motor' ? .55 : .24; return c.halte ? berhentiDiHalte(c, mau, dt) : mau; });
    if (dt) for (let n = kali === 1 ? kendaraan.length : 1; n; n--) sesuaikanRamai((c) => kali > 1 && lihat(c, 200) > 0 && tampak(c, 5, 3));      // pertama kali belum ada yang terlihat
    for (const c of kendaraan) {
      c.gaib = malam && !c.cegat && !c.tumpang && !!(c.halte ? !c.isi : c.id % 3); if (c.gaib || c.sembunyi) continue;      // gaib: sudah pulang; sembunyi: sedang digantikan kendaraan utuh di adegan
      const d = lihat(c, c.jenis === 'motor' ? 130 : 190); if (!d || !tampak(c, ...UKURAN[c.jenis]) || halangi(c) || sepi && !c.cegat && !c.tumpang && Math.hypot(c.x - sepi.x, c.z - sepi.z) < sepi.r || Math.hypot(c.x - camera.position.x, c.z - camera.position.z) < c.l * .5 + .5) continue; const J = c.jenis === 'motor' ? MOTOR[c.rupa.model] : JENIS[c.tampil ?? c.bentuk ?? c.jenis];      // jangan menggambar kendaraan yang menutupi kamera
      const dekatnyaMobil = d < (J.batas ?? RINCI) * rinci.jarak && (!J.jauh || J.dekat.n < J.dekat.maks); if (dt) { c.rem = c.v < .3 || c.v < (c.vLalu ?? 0) - dt * .8 ? .3 : Math.max(0, (c.rem ?? 0) - dt); c.vLalu = c.v; hidupkan(c, dt); } pasang(dekatnyaMobil || !J.jauh ? J.dekat : J.jauh, c, -.12, 1, c.rupa.warna, c.rem > 0 ? REM : 1.4, c.id * 7 % PELAT); if (J.isi && (J.batasIsi ? d < J.batasIsi : dekatnyaMobil)) pasang(J.isi, c, -.12); if (c.jenis === 'motor') menunggang(c, d); else if (KURSI[c.jenis] && !c.bentuk && !c.kosong && (d < 32 || c.jenis === 'becak')) { const s = JENIS[c.jenis === 'becak' ? 'becak' : 'keluarga']; pengemudi(d < HALUS * rinci.jarak ? muatan(s.sopirHalus, s.sopir) : s.sopir, c, KURSI[c.tampil ?? c.jenis]); }
    }
    for (const [i, p] of pemburu.entries()) { const d = lihat(p, 130); if (!d) continue; const model = p.polisi && MOTOR['motor-patroli'] ? 'motor-patroli' : 'motor-matic', q = { x: p.x, z: p.z, h: p.h, urut: i, rupa: { model } }; for (const c of kendaraan) keluarkan(q, .5, c); pasang(MOTOR[model][d < 11 ? 'dekat' : 'jauh'], q, -.12, 1, CAT_MOTOR[0]); menunggang(q, d); }
    for (const m of parkir) { if (m.hilang || hasil.kamera && Math.hypot(m.x - hasil.kamera.x, m.z - hasil.kamera.z) < 2.6) continue; const d = lihat(m, 90); if (!d || !tampak(m, 2)) continue; if (m.i >= 100) { const r = rupaMobil[m.i - 100], J = JENIS[r.model.slice(6)]; pasang(d < 14 ? J.dekat : J.jauh, m, tinggi(m.x, m.z), 1, r.warna, 0, m.i * 5 % PELAT); continue; } const r = rupaParkir[m.i % rupaParkir.length], J = MOTOR[r.model] ?? MOTOR['motor-matic']; pasang(d < 11 ? J.parkir : J.jauh, m, 0, 1, r.warna, 0, m.i * 5 % PELAT); }
    for (const b of terminal.di) { const d = lihat(b, 190); if (d && tampak(b, 6, 3.6)) pasang(d < 24 ? terminal.dekat : terminal.jauh, b); } terminal.dekat?.tutup(); terminal.jauh?.tutup();
    for (const J of [...Object.values(JENIS), ...Object.values(MOTOR)]) for (const k of ['dekat', 'parkir', 'jauh', 'sopir', 'sopirHalus', 'isi']) J[k]?.tutup(); for (const l of Object.values(penunggang)) for (const r of l) for (const k of [...r.kasar, ...r.halus ?? []]) k.tutup();
    kerumunan.isi(orang.filter((o) => !o.jauh && !o.ambil && Math.abs(o.x - pusat.x) < 50 && Math.abs(o.z - pusat.z) < 50)); for (const o of tokoh) kerumunan.taruh(o);
    const kasar = (o, y) => o.diam && o.gaya === 10 && dudukHalus.has(o.rupa) && Math.hypot(o.x - camera.position.x, o.z - camera.position.z) < (HP ? 6 : 12) ? pasang(dudukHalus.get(o.rupa), o, y, o.skala, o.baju) : pasang(langkah[o.rupa][o.diam ? o.gaya ?? 8 : o.jalan ? Math.floor(o.fase) % 8 : 8], o, y, o.skala, o.baju);
    const gx = sepi ? sepi.ke.x - sepi.dari.x : 0, gz = sepi ? sepi.ke.z - sepi.dari.z : 0, gg = gx * gx + gz * gz || 1, ganggu = (o) => { if (!sepi) return false; if (sepi.rupa.includes(o.rupa)) return true; const x = o.x - sepi.dari.x, z = o.z - sepi.dari.z, k = Math.max(0, Math.min(1, (x * gx + z * gz) / gg)); return Math.hypot(x - gx * k, z - gz * k) < .55; };
    orang.forEach((o, i) => {
      if (o.belum) { o.jauh = true; return; }
      if (o.nama) { const d = o.hadir && !o.ambil && lihat(o, 75); o.jauh = !d; if (d && !o.utuh) { if (o.v) o.fase = (o.fase + o.v / 1.413 / 1.1 * 8 * dt / o.skala) % 8; if (tampak(o) && !ganggu(o)) pasang(langkah[o.rupa][o.v ? Math.floor(o.fase) % 8 : 8], o.sx || o.sz ? { x: o.x + o.sx, z: o.z + o.sz, h: o.h } : o, o.y ?? tinggi(o.x, o.z), 1); } return; }
      if (o.peran && !o.ambil) { o.jauh = !o.peran.object?.visible; return; }      // diperankan orang utuh, lihat adegan-kejadian.js
      if (o.ambil) { o.jauh = true; return; }      // sedang digantikan tokoh utuh, lihat laga.js
      if ([o.jam, o.jamRupa].some((l) => l && !l.some(([a, b]) => jam >= a && jam < b))) { o.jauh = true; return; }
      if (!o.tetap && ((jam > 21 && i % 4) || (jam > 23 && i % 9))) { o.jauh = true; return; }
      if (o.urutRamai > rinci.ramai && !o.tubuh && !(o.henti > 0)) { o.jauh = true; return; }      // kota yang lebih lengang di tingkat ringan
      if (o.henti > 0) o.henti -= dt; if (o.rekam > 0) o.rekam -= dt; const berhenti = o.henti > 0; if (berhenti) o.h = o.hadap;
      if (!o.diam && !berhenti && dt) melangkah(o, dt, kerumunan, tembok, pusat);
      const d = lihat(o, o.dalam ? 32 : 75); o.jauh = !d; if (!d || halangi(o) || ganggu(o)) return; const y = o.lantai ?? tinggi(o.x, o.z); o.jalan = !o.diam && !berhenti && !o.terhalang || o.diam && o.v > 0; if (!tampak(o) || hasil.kamera && Math.hypot(o.x - hasil.kamera.x, o.z - hasil.kamera.z) < 1.5) return; if (!dekatnya.antre(o, d, y)) kasar(o, y);
      if (o.bawa) { const [k, a, naik, b] = BAWA[o.bawa]; pasang(k, { x: o.x + Math.cos(o.h) * a + Math.sin(o.h) * b, z: o.z - Math.sin(o.h) * a + Math.cos(o.h) * b, h: o.h }, y + naik * o.skala, o.skala); }
    });
    dekatnya.selesai(dt, kasar); for (const k of dudukHalus.values()) k.tutup(); for (const r of langkah) for (const k of r) k.tutup(); for (const [k] of Object.values(BAWA)) k.tutup();
  }
  /** Dorong lingkaran p keluar dari badan kendaraan c yang kotak. */
  function keluarkan(p, r, c) {
    const dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > 49) return false; const s = Math.sin(c.h), k = Math.cos(c.h), f = dx * s + dz * k, g = dx * k - dz * s, a = Math.max(-c.l / 2, Math.min(c.l / 2, f)), b = Math.max(-c.w / 2, Math.min(c.w / 2, g)); let ef = f - a, eg = g - b; const e = Math.hypot(ef, eg);
    if (e >= r) return false; if (e > 1e-4) { ef *= (r - e) / e; eg *= (r - e) / e; } else { ef = 0; eg = 0; if (c.w / 2 - Math.abs(g) < c.l / 2 - Math.abs(f)) eg = Math.sign(g || 1) * (c.w / 2 - Math.abs(g) + r); else ef = Math.sign(f || 1) * (c.l / 2 - Math.abs(f) + r); }
    p.x += ef * s + eg * k; p.z += ef * k - eg * s; return true;
  }
  /** Dorong lingkaran keluar dari kendaraan dan orang. Mengembalikan yang tersenggol. */
  function senggol(p, r) {
    let kena = null;
    const dorong = (x, z, j) => { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d < j && d > 1e-4) { p.x += dx / d * (j - d); p.z += dz / d * (j - d); return true; } };
    for (const c of kendaraan) if (keluarkan(p, r, c)) kena = c;
    for (const o of orang) if (!o.jauh && Math.abs(o.x - p.x) < 1.5 && dorong(o.x, o.z, .24 + r)) kena ??= o;
    return kena;
  }
  const bidangnya = (J) => (J.bidang ??= new Bidang(J.dekat.m.map(({ geometry: g }) => ({ p: g.attributes.position, i: g.index }))));
  /** Mobil di sekitar titik ini yang bisa diinjak, yang jalan maupun yang parkir, lihat kap.js. */
  function mobilDekat(x, z, r) {
    const l = [], dekatnya = (c) => Math.abs(c.x - x) < r && Math.abs(c.z - z) < r, tambah = (c, J, y, v = 0) => { if (J?.dekat) l.push({ kunci: c, x: c.x, z: c.z, h: c.h, y, v, bidang: () => bidangnya(J) }); };
    for (const c of kendaraan) if (c.jenis !== 'motor' && c.jenis !== 'becak' && !c.gaib && !c.sembunyi && !c.cegat && dekatnya(c)) tambah(c, JENIS[c.tampil ?? c.bentuk ?? c.jenis], -.12 + (c.naik ?? 0), c.v);
    for (const m of parkir) if (m.i >= 100 && !m.hilang && dekatnya(m)) tambah(m, JENIS[rupaMobil[m.i - 100].model.slice(6)], tinggi(m.x, m.z)); for (const b of terminal.di) if (dekatnya(b)) tambah(b, terminal, 0); return l;
  }
  /** Kendaraan c dipindah ke ruas lain yang tidak terlihat, karena yang di sini dibawa pemain. */
  function singkirkan(c) { for (let n = 0; n < 8 && !lalu.pindah(c, { ...pusat, lihat: () => false }); n++); }
  /** Ada badan kendaraan di titik ini, dengan jarak r? */
  const adaKendaraan = (x, z, r) => kendaraan.some((c) => Math.abs(c.x - x) < 7 && Math.abs(c.z - z) < 7 && keluarkan({ x, z }, r, c));
  /** Rupa baru untuk orang lewat (nomor rupa). */
  const ganti = (k, bentuk) => { for (const m of k.m) { m.geometry.dispose(); m.geometry = bentuk; } };
  const gantiRupa = (rupa, bentuk) => bentuk.forEach((b, i) => langkah[rupa][i] && ganti(langkah[rupa][i], b));
  const buang = (k) => { for (const m of k.m) { m.removeFromParent(); m.dispose(); } for (const m of k.b) { m.removeFromParent(); m.geometry.dispose(); } };
  /** Tambah satu rupa pengendara motor ('ojol' atau 'warga'). kasar: [matic, trail]; halus: hasil bekukan() untuk keduanya. Rupa bawaan dibuang begitu ada penggantinya. */
  function tambahPenunggang(apa, kasar, halus, id) { const l = penunggang[apa]; if (l[0].lama) for (const k of l.shift().kasar) buang(k); l.push({ id, kasar: kasar.map((b) => K(satu(b), 24)), halus: halus.map((b) => K(b, 6)) }); }
  /** Nama orang yang menunggang motor c, menurut tambahPenunggang. */
  const penunggangnya = (c) => { const l = penunggang[c.ojol ? 'ojol' : 'warga']; return l[c.urut % l.length].id; };
  /** Sopir becak ('becak') atau mobil ('keluarga'). */
  function gantiSopir(jenis, kasar, halus) { ganti(JENIS[jenis].sopir, kasar); JENIS[jenis].sopirHalus = K(halus, 4); }
  /** Satu model motor lagi, sesudah muatMotor. kursi: selisih kursinya dari motor yang dipakai mencetak pengendaranya, [naik, maju]. */
  function tambahMotor(n) {
    const kursi = (m) => props.rakitan[m].getObjectByName('Vehicle').userData.seat, a = kursi(n), b = kursi(MODEL[n].klip === 'RideTrail' ? 'motor-trail' : 'motor-matic');
    MOTOR[n] = { dekat: K(props[n], 6), parkir: K(props[`${n}_parkir`], 4), jauh: K(props[`${n}_jauh`], 30), kursi: [a[1] - b[1], a[2] - b[2]] };
  }
  /** Bagi model motor yang ada ke lalu lintas. Ojol sebagian memakai motor berkotak paket. */
  function bagiMotor(baru) { const l = ['motor-matic', ...baru.filter((n) => n !== 'motor-ojek-paket'), 'motor-trail']; let k = 0; for (const c of semuaKendaraan()) if (c.jenis === 'motor') c.rupa.model = c.ojol ? (c.urut % 2 && baru.includes('motor-ojek-paket') ? 'motor-ojek-paket' : 'motor-matic') : l[k++ % l.length]; }
  /** Satu model mobil lagi, sesudah muatMobil: hanya rupanya, ukurannya di lalu lintas tetap. */
  function tambahMobil(n) { const info = props.rakitan[n].getObjectByName('Vehicle').userData, a = props.rakitan['mobil-hatchback'].getObjectByName('Vehicle').userData.seat; JENIS[n] = { dekat: K(props[n], HP ? 5 : 8), jauh: K(props[`${n}_jauh`], 12) }; KURSI[n] = info.seat.map((v, i) => v - a[i]); }
  /** Pakai model mobil baru untuk mobil tambahan. Yang lama tetap modelnya, karena hanya itu yang bisa dirampas dan dibawa pemain. */
  function bagiMobil(baru) { let k = 0; for (const c of semuaKendaraan()) if (c.id >= tambahan && c.jenis !== 'motor') { const n = baru[k++ % baru.length]; c.tampil = n; if (n === 'mobil-boks') c.rupa = { ...c.rupa, warna: CAT_MOBIL[k % 2] }; } }
  /** Bis kota dan bis yang menunggu di terminal, dari muatBis. isi: bentuk sopir dan penumpangnya; di: [x, y, z, arah][] */
  function gantiBis(kota, isi, antar, di) {
    const J = JENIS.bus; for (const m of [...J.dekat.m, ...J.dekat.b]) m.removeFromParent();
    Object.assign(J, { sumber: { dekat: kota.dekat, info: kota.info }, dekat: K(kota.dekat, 8), jauh: K(kota.jauh, 8), isi: K(satu(isi), 8), batas: 24 });
    Object.assign(terminal, { dekat: K(antar.dekat, 4), jauh: K(antar.jauh, 4), di: di.map(([x, , z, h]) => ({ x, z, h })) });
  }
  /** Angkot atau pikap dari aset, dari muatBis. isi: bentuk sopir dan penumpangnya. Dibagi bergantian ke kendaraan sejenis yang sudah berjalan. */
  function gantiMobil(jenis, daftar) {
    const lama = JENIS[jenis], { panjang } = lama; for (const k of ['dekat', 'jauh']) if (lama[k]) buang(lama[k]);
    const l = daftar.map(({ dekat, jauh, isi, info, kosong }, i) => { const nama = i ? `${jenis}${i}` : jenis; JENIS[nama] = { sumber: { dekat, info, kosong, isi: satu(isi) }, panjang, dekat: K(dekat, 4), jauh: K(jauh, 6), isi: K(satu(isi), 5), batas: 14, batasIsi: 40 }; return nama; });
    let k = 0; for (const c of semuaKendaraan()) if (c.jenis === jenis) { c.bentuk = l[k++ % l.length]; c.rupa = {}; }
  }
  /** Tambah satu rupa untuk orang lewat, lalu bagi ulang supaya semua rupa sama seringnya terlihat. */
  const anak = [cetakan.ucup], rupaUmum = Array.from({ length: umum }, (_, i) => i), lewat = orang.filter((o) => !o.nama && !o.khusus), murid = orang.filter((o) => o.untuk === 'murid');
  const syarat = new Map();      // rupa yang hanya cocok untuk pejalan di jam tertentu: { jam, aman }
  function tambahRupa(bentuk, { jam, aman } = {}) {
    rupaUmum.push(langkah.push(bentuk.map((g) => K(satu(g), 14))) - 1); if (jam || aman) syarat.set(rupaUmum.at(-1), { jam, aman });
    lewat.forEach((o, i) => {
      // yang serupa berganti baju; seragam sekolah tidak
      if (o.tubuh) return; let n = i * 7 + (i / rupaUmum.length | 0); while ((o.diam || o.jam) && syarat.has(rupaUmum[n % rupaUmum.length])) n++;
      o.rupa = rupaUmum[n % rupaUmum.length]; const s = syarat.get(o.rupa); o.jamRupa = s?.jam; o.baju = s ? WARNA_BAJU[0] : WARNA_BAJU[(i + (i / rupaUmum.length | 0) * 3) % WARNA_BAJU.length]; if (s?.aman) o.aman = o.amanRupa = true; else if (o.amanRupa) o.aman = o.amanRupa = false;
    });
    return rupaUmum.at(-1);
  }
  /** Rupa untuk anak-anak yang main bola; Ucup tetap satu di antara mereka. */
  function tambahAnak(bentuk) { const n = langkah.push(bentuk.map((g) => K(satu(g), 8))) - 1; anak.push(n); murid.forEach((o, i) => { if (!o.tubuh) { o.rupa = anak[1 + i % (anak.length - 1)]; o.belum = false; } }); orang.filter((o) => o.bola).forEach((o, i) => { if (!o.tubuh) o.rupa = anak[i % anak.length]; }); return n; }
  /** Rupa yang hanya dipakai di dalam bangunan, misalnya pegawai negeri. */
  function tambahKhusus(nama, bentuk) { const n = langkah.push(bentuk.map((g) => K(satu(g), 6))) - 1; for (const o of orang) if (o.untuk === nama) { o.rupa = n; o.belum = false; } return n; }
  /** Salinan utuh orang yang sedang duduk, dari bekukan(). */
  function tambahDuduk(rupa, bagian) { if (dudukHalus.has(rupa)) buang(dudukHalus.get(rupa)); const k = K(bagian, 8); for (const m of [...k.m, ...k.b]) m.castShadow = false; dudukHalus.set(rupa, k); }
  // kamera: letak kamera adegan yang sedang diputar; orang lewat yang persis di depannya tidak digambar
  const hasil = { kamera: null, jarakBayang: 260 }; return Object.assign(hasil, { lalu, sumber: (c) => JENIS[c.bentuk ?? c.jenis].sumber, penunggangnya, singkirkan, tambahKhusus, tambahDuduk, perempuan, update, tembok, tampak, dekat: dekatnya, tambahAnak, tambahMotor, bagiMotor, tambahMobil, bagiMobil, gantiBis, gantiMobil, tambahRupa, gantiRupa, tambahPenunggang, gantiSopir, kerumunan, adaKendaraan, mobilDekat, senggol, saksi, pemburu, kendaraan, orang, ucup: cetakan.ucup });
}
