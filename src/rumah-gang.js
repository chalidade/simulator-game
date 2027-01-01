import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ambilGlb } from './loader.js';
import { pembuatBayangan } from './bayangan.js';
import { CUACA_GANG } from './bahan.js';
import { padatkanCuaca } from './padat.js';
import { sela } from './sela.js';
import { unggah } from './unggah.js';
import { BERKAS_GANG, RUMAH_GANG } from './deret-data.js';

// Rumah di dalam gang dari aset character-3d (salinannya dibuat tools/ambil-gang.mjs). Semua rumah digabung
// menurut bahannya, jadi satu gang cukup digambar belasan kali. Sampai asetnya datang, rumah kotak yang tampil.

/** Bentuk satu bagian rumah di tempatnya, angkanya diseragamkan supaya bisa digabung. */
export function letakkan(o, M, cat) {
  const { position: p, normal: n, color: c, uv } = o.geometry.attributes, N = p.count, T = new THREE.Matrix4().multiplyMatrices(M, o.matrixWorld), R = new THREE.Matrix3().getNormalMatrix(T), v = new THREE.Vector3();
  const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), war = new Float32Array(N * 3), g = new THREE.BufferGeometry(), idx = Uint32Array.from(o.geometry.index.array);
  for (let i = 0; i < N; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(T).toArray(pos, i * 3); v.fromBufferAttribute(n, i).applyMatrix3(R).normalize().toArray(nor, i * 3);
    war[i * 3] = c.getX(i) * cat.r; war[i * 3 + 1] = c.getY(i) * cat.g; war[i * 3 + 2] = c.getZ(i) * cat.b;
  }
  if (T.determinant() < 0) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];      // rumah yang dibalik: arah segitiganya ikut dibalik
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(war, 3));
  if (uv) g.setAttribute('uv', new THREE.BufferAttribute(Float32Array.from({ length: N * 2 }, (_, i) => uv.getComponent(i >> 1, i & 1)), 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}

/**
 * @param lama rumah kotak yang disembunyikan sesudah penggantinya ada
 * @returns { malam(n) } terang jendelanya
 */
export async function muatRumahGang(scene, renderer, lama, hangatkan = async () => {}) {
  if (!location.protocol.startsWith('http')) return null;
  const putih = new THREE.Color('#ffffff'), bahan = new Map(), per = new Map(), milik = new Map(), grup = new THREE.Group(); grup.name = 'rumah-gang';
  for (const n of BERKAS_GANG) {
    const { scene: isi } = await ambilGlb(`deret/rumah-gang-${n}.glb`), l = []; isi.updateMatrixWorld(true); isi.traverse((o) => { if (o.isMesh) l.push(o); });
    for (const r of RUMAH_GANG) if (r.bentuk === n) {
      const M = new THREE.Matrix4().compose(new THREE.Vector3(r.x, 0, r.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r.putar), new THREE.Vector3(...r.skala)), cat = new THREE.Color(r.cat);
      for (const o of l) { const nama = o.material.name; if (!bahan.has(nama)) { bahan.set(nama, o.material); per.set(nama, []); milik.set(nama, []); } per.get(nama).push(letakkan(o, M, nama === 'Cat' ? cat : putih)); milik.get(nama).push(r); }
      await sela();
    }
  }
  const potongan = [];      // bagian tiap rumah di bentuk gabungannya: { r, nama, o, dari, banyak }
  const gabungan = [...per].map(([nama, l]) => ({ nama, l, geometry: mergeGeometries(l), material: bahan.get(nama) })), jadi = await padatkanCuaca(renderer, gabungan, CUACA_GANG, 256);
  for (const { geometry, material: m, isi } of jadi) {
    m.envMapIntensity = .9; if (m.map) { m.map.anisotropy = 4; await unggah(renderer, [m.map]); } await sela(); if (m.name === 'Kaca') { m.emissive.set('#ffc98a'); m.emissiveIntensity = 0; }
    const o = new THREE.Mesh(geometry, m); o.receiveShadow = true; o.matrixAutoUpdate = false; grup.add(o);
    for (const { bagian: { nama, l }, dari: awal } of isi) { let dari = awal; l.forEach((g, i) => { const banyak = g.attributes.position.count; potongan.push({ r: milik.get(nama)[i], nama, o, dari, banyak }); dari += banyak; }); }
  }
  grup.add(...pembuatBayangan(gabungan.filter((o) => /^(Cat|Zinc|Tiles|Papan kayu|Wood)$/.test(o.nama))).map((m) => { m.matrixAutoUpdate = false; return m; }));
  await hangatkan([grup]); scene.add(grup); lama.visible = false; const kaca = bahan.get('Kaca');
  const asli = new Map();      // warna dan letak titik rumah yang pernah gosong, sebelum terbakar
  /** Hanguskan rumah di z sisi tertentu. k: 0 utuh, 1 habis terbakar. Yang berubah hanya warna titiknya dan atap yang melengkung, jadi tidak ada gambar tambahan. */
  function hangus(cari, k) {
    for (const [i, { r, nama, o, dari, banyak }] of potongan.entries()) {
      if (!cari(r)) continue; const { color: c, position: p } = o.geometry.attributes; if (!asli.has(i)) { if (!k) continue; asli.set(i, { c: c.array.slice(dari * 3, (dari + banyak) * 3), p: p.array.slice(dari * 3, (dari + banyak) * 3), k: 0 }); } const a = asli.get(i); if (a.k === k) continue; a.k = k;
      for (let n = 0; n < banyak; n++) { const j = n * 3, x = a.p[j], y = a.p[j + 1], z = a.p[j + 2], g = gosong(x, y, z, r, k), e = (dari + n) * 3; for (let q = 0; q < 3; q++) c.array[e + q] = a.c[j + q] * (1 - g * [.955, .97, .975][q]); if (/^(Zinc|Tiles)$/.test(nama)) p.array[e + 1] = y - lengkung(x, z, r, k); }
      for (const b of [c, p]) { b.addUpdateRange(dari * 3, banyak * 3); b.needsUpdate = true; }
    }
  }
  return { malam(n) { if (kaca) kaca.emissiveIntensity = n * .5; }, hangus };
}
/** Seberapa hitam satu titik rumah, 0 sampai 1: paling hitam di dekat atap dan lubang pintunya, dan bergaris-garis seperti bekas asap. */
export function gosong(x, y, z, r, k) {
  if (k <= 0) return 0; const garis = .5 + .5 * Math.sin(z * 5.3 + x * 3.1) * Math.sin(z * 2.1 - x * 1.7 + y * .8), atas = Math.min(1, Math.max(0, (y - .15) / 2.3)), pintu = Math.max(0, 1 - Math.hypot(x - r.pintu[0], z - r.pintu[1]) / 1.5);
  return Math.min(1, Math.max(0, k * (.5 + .75 * atas + .5 * pintu + .35 * garis) - (1 - k) * .1));
}
/** Atap seng yang melengkung ke bawah karena rangkanya habis. */
export const lengkung = (x, z, r, k) => (k < .7 ? 0 : (k - .7) / .3 * Math.max(0, .55 * Math.cos(Math.min(1.57, Math.abs(z - r.z) * .95)) + .13 * Math.sin(z * 4.1 + x * 2.3) + .1 * Math.sin(x * 3.7)));
