import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { Character } from '../vendor/character-3d/character.js';
import { helm } from './people.js';
import { bisaDicat } from './props.js';
import { PENUNGGANG } from './karakter-baru.js';
import { tinggi } from './peta.js';

// Panggung kecil di sekitar satu kendaraan: salinan orangnya, dan kendaraan utuh yang pintunya bisa dibuka.
// Di kota kendaraannya digambar beramai-ramai dan tidak bisa dibongkar, jadi selama adegan ia digantikan yang utuh.
const { sin, cos, min, max } = Math;

/** Salinan orang yang bisa digerakkan sendiri. Bentuk dan gambarnya dipakai bersama aslinya. */
export function salinOrang(asal) {
  const akar = asal.object.children.find((c) => c.getObjectByName('Hips')), tubuh = SkeletonUtils.clone(akar), lama = [], baru = []; akar.traverse((o) => lama.push(o)); tubuh.traverse((o) => baru.push(o)); baru.forEach((o, i) => { o.visible = lama[i].visible && !o.name.startsWith('Prop_'); }); tubuh.visible = true;      // baju di lemari tetap tersembunyi
  const p = new Character({ scene: tubuh, animations: asal.clips }); p.hips = asal.hips; p.look = asal.look; p.object.scale.copy(asal.object.scale); p.salinan = true; return p;
}

/** Potong segi banyak [titik...] oleh garis a ke b di bidang samping (z, y). Mengembalikan [sebelah dalam, sebelah luar]. Titik: { z, y, campur: [[nomor, bobot]...] } */
function belah(titik, a, b) {
  const nilai = (p) => (b[0] - a[0]) * (p.y - a[1]) - (b[1] - a[1]) * (p.z - a[0]), dalam = [], luar = [];
  titik.forEach((p, i) => {
    const q = titik[(i + 1) % titik.length], m = nilai(p), n = nilai(q); if (m >= 0) dalam.push(p); if (m <= 0) luar.push(p); if (m * n >= 0) return;
    const t = m / (m - n), r = { z: p.z + (q.z - p.z) * t, y: p.y + (q.y - p.y) * t, campur: [...p.campur.map(([k, w]) => [k, w * (1 - t)]), ...q.campur.map(([k, w]) => [k, w * t])] }; dalam.push(r); luar.push(r);
  });
  return [dalam, luar];
}
/**
 * Pisahkan daun pintu dari badan kendaraan.
 * @param bagian { geometry, material }[] dalam ruang kendaraannya
 * @param sisi -1 kanan, 1 kiri; tepi: segitiga yang tengahnya lebih luar dari ini dianggap kulit sampingnya
 * @param pola titik sudut pintunya di bidang samping [z, y], berlawanan arah jarum jam dan cembung
 * @returns { badan, daun } daftar yang sama bentuknya
 */
export function potongPintu(bagian, sisi, tepi, pola) {
  const badan = [], daun = [], z0 = min(...pola.map((p) => p[0])), z1 = max(...pola.map((p) => p[0])), y0 = min(...pola.map((p) => p[1])), y1 = max(...pola.map((p) => p[1]));
  for (const { geometry: g, material } of bagian) {
    const p = g.attributes.position, n = g.index?.count ?? p.count, ke = (i) => (g.index ? g.index.getX(i) : i), sisa = [], pintu = [], tambahan = [], T = [0, 0, 0];      // tambahan: titik baru di garis potongnya, campuran titik lama
    const taruh = (daftar, titik) => { if (titik.length < 3) return; const nomor = titik.map((q) => { if (q.campur.length === 1) return q.campur[0][0]; tambahan.push(q.campur); return p.count + tambahan.length - 1; }); for (let k = 1; k + 1 < nomor.length; k++) daftar.push(nomor[0], nomor[k], nomor[k + 1]); };
    for (let i = 0; i < n; i += 3) {
      for (let k = 0; k < 3; k++) T[k] = ke(i + k); const Z = T.map((k) => p.getZ(k)), Y = T.map((k) => p.getY(k));
      if (T.reduce((n, k) => n + p.getX(k), 0) * sisi < tepi * 3 || max(...Z) <= z0 || min(...Z) >= z1 || max(...Y) <= y0 || min(...Y) >= y1) { sisa.push(...T); continue; }
      let titik = T.map((k, m) => ({ z: Z[m], y: Y[m], campur: [[k, 1]] })); pola.forEach((a, k) => { if (titik.length < 3) return; const [dalam, luar] = belah(titik, a, pola[(k + 1) % pola.length]); if (luar.length > 2 && dalam.length < 3) { taruh(sisa, titik); titik = []; } else { if (luar.length > 2) taruh(sisa, luar); titik = dalam; } }); taruh(pintu, titik);
    }
    if (!pintu.length) { badan.push({ geometry: g, material }); continue; }
    const baru = new THREE.BufferGeometry(); for (const [nama, a] of Object.entries(g.attributes)) { const s = a.itemSize, isi = new Float32Array((p.count + tambahan.length) * s); for (let i = 0; i < p.count; i++) for (let c = 0; c < s; c++) isi[i * s + c] = a.getComponent(i, c); tambahan.forEach((campur, i) => { for (let c = 0; c < s; c++) isi[(p.count + i) * s + c] = campur.reduce((j, [k, w]) => j + a.getComponent(k, c) * w, 0); }); baru.setAttribute(nama, new THREE.BufferAttribute(isi, s)); }
    const daunnya = new THREE.BufferGeometry(); for (const nama in baru.attributes) daunnya.setAttribute(nama, baru.attributes[nama]); baru.setIndex(sisa); daunnya.setIndex(pintu); badan.push({ geometry: baru, material }); daun.push({ geometry: daunnya, material });
  }
  return { badan, daun };
}

/** Pintu tiap model: sisi, tepi kulit sampingnya, garis pinggirnya, dan engselnya [x, z]. geser: pintunya digeser ke belakang, bukan diayun. */
const PINTU = {
  hatchback: { sisi: -1, tepi: .56, pola: [[-.24, .3], [.82, .3], [.82, .95], [.3, 1.5], [-.24, 1.5]], engsel: [-.83, .82] },
  keluarga: { sisi: -1, tepi: .56, pola: [[-.15, .32], [.88, .32], [.88, 1.0], [.42, 1.62], [-.15, 1.62]], engsel: [-.86, .88] },
  'angkot-biru': { sisi: -1, tepi: .62, pola: [[.58, .72], [1.62, .72], [1.6, 1.22], [1.2, 1.86], [.61, 1.86]], engsel: [-.84, 1.62] },
  'angkot-merah': { sisi: -1, tepi: .6, pola: [[.66, .7], [1.73, .7], [1.67, 1.22], [1.28, 1.8], [.69, 1.8]], engsel: [-.8, 1.73] },
  pikap: { sisi: -1, tepi: .62, pola: [[.69, .72], [1.73, .72], [1.7, 1.26], [1.34, 1.87], [.73, 1.87]], engsel: [-.84, 1.73] },
  'bus-putih': { sisi: -1, tepi: .95, pola: [[3.17, .83], [3.93, .83], [3.93, 2.78], [3.17, 2.78]], engsel: [-1.17, 3.93] },
  merah: { sisi: 1, tepi: .6, pola: [[-.2, .3], [.47, .3], [.47, 1.8], [-.2, 1.8]], geser: .7 },
};
/** Taruh p yang sedang memutar klip duduk di kursi [x, y, z] kendaraan c. putar: arah duduknya terhadap kendaraan; y: tinggi jalannya. */
export function letakDuduk(p, klip, kursi, putar, c, y) {
  const I = p.info[klip].seat, a = Array.isArray(I) ? I : [0, I, p.info[klip].back ?? 0], s = p.look?.height ?? 1, k = kursi ?? a, sp = sin(putar), cp = cos(putar), kiri = k[0] - (a[0] * cp + a[2] * sp) * s, maju = k[2] - (-a[0] * sp + a[2] * cp) * s;
  p.position.set(c.x + cos(c.h) * kiri + sin(c.h) * maju, y + k[1] - a[1] * s, c.z - sin(c.h) * kiri + cos(c.h) * maju); p.object.rotation.set(0, c.h + putar, 0);
}
const jadi = new Map();      // potongan tiap model, dibuat sekali

/**
 * @param alat { scene, hero, warga, orangLain, hangatkan(objek[]) }
 */
export function buatPentas({ scene, hero, warga, orangLain, hangatkan }) {
  const mesh = (g, l, cat) => { for (const { geometry, material } of l) { const m = new THREE.Mesh(geometry, bisaDicat(material) && cat ? cat : material); m.castShadow = !material.transparent; m.receiveShadow = true; g.add(m); } return g; };
  /** Kendaraan utuh dari bagian-bagiannya, dengan pintu yang bisa dibuka lewat `buka(0..1)`. pintu: nama di PINTU, atau null. */
  function kendaraan(kunci, bagian, warna, pintu) {
    const g = new THREE.Group(), P = PINTU[pintu], cat = bagian.find((b) => bisaDicat(b.material))?.material.clone(); if (cat && warna) cat.color.set(warna);
    if (!P) return { g: mesh(g, bagian, cat), buka() {}, buang: () => cat?.dispose() }; if (!jadi.has(kunci)) jadi.set(kunci, potongPintu(bagian, P.sisi, P.tepi, P.pola)); const { badan, daun } = jadi.get(kunci), ayun = new THREE.Group(), isi = new THREE.Group(); mesh(g, badan, cat); mesh(isi, daun, cat); ayun.add(isi); g.add(ayun);
    if (P.engsel) { ayun.position.set(P.engsel[0], 0, P.engsel[1]); isi.position.set(-P.engsel[0], 0, -P.engsel[1]); }
    return { g, buka: (k) => { if (P.engsel) ayun.rotation.y = 1.15 * k; else ayun.position.set(.06 * min(1, k * 8), 0, -P.geser * k); }, buang: () => cat?.dispose() };
  }
  /** Orang yang tampak menunggang atau menyetir: nama rupa menjadi salinannya, berhelm kalau memang berhelm. */
  function pemeran(id) {
    if (id === 'yanto' && orangLain.ojolLain) id = 'ojolLain'; const asal = [orangLain[id], warga[id], warga.slamet].find((p) => p?.clips) ?? hero, p = salinOrang(asal), h = PENUNGGANG[id]?.[1]; if (h && asal !== warga.slamet) helm(p, h, hero); return p;
  }
  /** Panggung di kendaraan c. Baru tampak, dan kendaraannya sendiri baru berhenti digambar, sesudah `siap()`: kalau lebih awal, pemain dan salinannya terlihat berdua. */
  function buka(c) {
    const grup = new THREE.Group(), y0 = tinggi(c.x, c.z), orang = [], pemilik = []; scene.add(grup); grup.visible = false;
    const S = {
      grup, orang, y0, h: c.h,
      /** Titik di sekitar kendaraan: ke kiri, ke depan, dan naik dari jalannya. */
      di: (kiri, maju, y = 0) => [c.x + cos(c.h) * kiri + sin(c.h) * maju, y0 + y, c.z - sin(c.h) * kiri + cos(c.h) * maju],
      tambah(p) { grup.add(p.object); orang.push(p); return p; }, pemain: () => S.tambah(salinOrang(hero)), pemeran: (id) => S.tambah(pemeran(id)),
      benda(b) { b.g.position.set(c.x, y0, c.z); b.g.rotation.y = c.h; grup.add(b.g); pemilik.push(b); return b; },
      letak(p, [x, y, z], h) { p.position.set(x, tinggi(x, z) + y - y0, z); p.heading = h; },
      /** Dudukkan p di kursi [x, y, z] kendaraannya dengan klip tertentu. putar: arah duduknya terhadap kendaraan. */
      duduk(p, klip, kursi, putar = 0) {
        if (p.state !== 'riding') { p.state = 'free'; p.ride(grup, klip); for (let i = 0; i < 5; i++) p.update(.05); }
        letakDuduk(p, klip, kursi, putar, c, y0);
      },
      /** Orangnya lepas dari kendaraan tanpa pindah tempat. */
      lepas(p) { if (p.state !== 'riding') return; const q = p.position.clone(), h = p.heading; p.leave(); p.position.copy(q); p.heading = h; },
      /** p tidak ikut dibuang waktu panggungnya selesai. */
      titip(p) { orang.splice(orang.indexOf(p), 1); scene.add(p.object); return p; },
      siap: () => Promise.race([hangatkan([grup]), new Promise((r) => { setTimeout(r, 900); })]).then(() => { grup.visible = true; c.sembunyi = true; hero.object.visible = false; }),
      selesai() { c.sembunyi = false; for (const b of pemilik) b.buang(); for (const p of orang) buang(p); grup.removeFromParent(); },
    };
    return S;
  }
  function buang(p) { p.object.removeFromParent(); p.object.traverse((o) => o.skeleton?.dispose()); }
  return { buka, kendaraan, buang, salin: salinOrang };
}
/** 0 sebelum a, 1 sesudah b, melunak di dua ujungnya. */
export const lunak = (t, a, b) => { const k = max(0, min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Titik di antara a dan b. */
export const antara = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** Sudut di antara a dan b lewat jalan terpendek. */
export const antaraSudut = (a, b, k) => { const d = b - a; return a + Math.atan2(sin(d), cos(d)) * k; };
