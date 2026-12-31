import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeCanvas, texture } from './bahan.js';

// Boneka berbulu untuk hadiah lapak: beruang dan kelinci. Bulunya beberapa lapis kulit tipis dengan helai yang makin jarang ke luar, semuanya satu kali gambar.
const { sin, cos, PI, max } = Math;
let bulu, BAHAN;
function helai() {
  const N = 256, [c, x] = makeCanvas(N), d = x.createImageData(N, N); let n = 11; const a = () => (n = n * 16807 % 2147483647) / 2147483647; const S = 2;      // tiap helai 3 titik, tingginya acak
  for (let j = 0; j < N; j += S) for (let i = 0; i < N; i += S) { const h = .45 + a() * .55, t = 236 + a() * 19; for (let q = 0; q < S; q++) for (let p = 0; p < S; p++) { if (i + p >= N || j + q >= N) continue; const k = ((j + q) * N + i + p) * 4, r = p && q ? 1 : p || q ? .92 : .78; d.data[k] = d.data[k + 1] = d.data[k + 2] = t; d.data[k + 3] = 255 * h * r; } }
  x.putImageData(d, 0, 0); const t = texture(c, true); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
}
const bahan = () => (BAHAN ??= new THREE.MeshStandardMaterial({ map: bulu ??= helai(), vertexColors: true, alphaTest: .5, roughness: 1, emissive: '#ffb873', emissiveIntensity: .025 }));
/** Satu bagian berbulu: bola yang ditarik jadi lonjong. p letaknya, s jari-jarinya, r putarannya. */
function bagian(l, warna, p, s, r = [0, 0, 0], panjang = .011, lapis = 6, halus = 1) {
  const dasar = new THREE.SphereGeometry(1, Math.round(16 * halus), Math.round(11 * halus)).toNonIndexed(), P = dasar.attributes.position, m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1)), c = new THREE.Color(warna), v = new THREE.Vector3(), n = new THREE.Vector3(), t = new THREE.Vector3();
  for (let k = 0; k <= lapis; k++) {
    const u = k / max(1, lapis), J = P.count, pos = new Float32Array(J * 3), nor = new Float32Array(J * 3), uv = new Float32Array(J * 2), w = new Float32Array(J * 4), terang = .8 + .28 * u;
    for (let i = 0; i < J; i += 3) { t.set(0, 0, 0); for (let e = 0; e < 3; e++) t.add(v.fromBufferAttribute(P, i + e)); const A = [Math.abs(t.x), Math.abs(t.y), Math.abs(t.z)], b = A.indexOf(max(...A));
      for (let e = 0; e < 3; e++) { const q = i + e; v.fromBufferAttribute(P, q); n.set(v.x / s[0], v.y / s[1], v.z / s[2]).normalize(); v.set(v.x * s[0], v.y * s[1], v.z * s[2]).addScaledVector(n, panjang * u); const a = [v.x, v.y, v.z]; a.splice(b, 1); uv[q * 2] = a[0] * 5.2; uv[q * 2 + 1] = a[1] * 5.2; v.y -= panjang * u * u * .35; v.applyMatrix4(m); n.transformDirection(m); v.toArray(pos, q * 3); n.toArray(nor, q * 3); w[q * 4] = c.r * terang; w[q * 4 + 1] = c.g * terang; w[q * 4 + 2] = c.b * terang; w[q * 4 + 3] = k ? .5 / (.22 + .74 * u) : 40; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(w, 4)); l.push(g);
  }
}
const SIMPAN = new Map();
/** Boneka duduk setinggi kira-kira 42 cm, menghadap ke -z, titik nolnya di alas duduknya. jenis: 'beruang' atau 'kelinci'. */
export function boneka(jenis = 'beruang', warna = '#a8713f', pita = '#c8232c', lapis = 6) {
  const kunci = [jenis, warna, pita, lapis].join(); if (!SIMPAN.has(kunci)) {
    const l = [], krem = '#f0dfc2', B = (w, p, s, r, pj, h) => bagian(l, w, p, s, r, pj, lapis, h), licin = (w, p, s, r, h = .8) => bagian(l, w, p, s, r, 0, 0, h);
    B(warna, [0, .115, 0], [.098, .115, .086]); B(krem, [0, .108, -.034], [.066, .08, .062], undefined, .011); B(warna, [0, .285, -.008], [.098, .087, .083], undefined, undefined, 1.25);
    B(krem, [0, .262, -.084], [.043, .033, .034], undefined, .007); licin('#2a1c18', [0, .279, -.121], [.0145, .0095, .008]); for (const y of [0, 1]) licin('#2a1c18', [y ? 0 : 0, .262 - y * .004, -.1235 + y * .001], [.0022, .011, .003]);
    for (const e of [-1, 1]) {
      licin('#120d0c', [e * .038, .303, -.084], [.0115, .0125, .008], undefined, 1); licin('#ffffff', [e * .038 + .004, .3075, -.0915], [.003, .003, .002]);
      if (jenis === 'kelinci') { B(warna, [e * .047, .425, .004], [.028, .083, .017], [.1, 0, -e * .2], .011); B('#f2b9bd', [e * .047, .425, -.009], [.016, .062, .009], [.1, 0, -e * .2], .004); } else { B(warna, [e * .076, .357, .004], [.036, .036, .02], [0, 0, -e * .5], .012); B(krem, [e * .074, .353, -.012], [.021, .021, .011], [0, 0, -e * .5], .005); }
      B(warna, [e * .112, .142, -.03], [.034, .072, .034], [-.55, 0, e * .62]); B(warna, [e * .076, .036, -.092], [.041, .04, .078], [0, -e * .3, 0]); B(krem, [e * .1, .038, -.163], [.027, .029, .01], [0, -e * .3, 0], .005);
      licin(pita, [e * .034, .205, -.088], [.032, .02, .011], [0, 0, e * .25]); licin(pita, [e * .017, .172, -.095], [.009, .026, .005], [.1, 0, e * .35]);
    } licin(pita, [0, .205, -.093], [.012, .013, .011]); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; licin(pita, [sin(a) * .073, .208, cos(a) * .066 - .008], [.02, .011, .012], [0, a, 0], .45); }
    SIMPAN.set(kunci, mergeGeometries(l));
  }
  const o = new THREE.Mesh(SIMPAN.get(kunci), bahan()); o.castShadow = o.receiveShadow = true; o.userData.pinjam = true; return o;
}
