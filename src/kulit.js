import * as THREE from 'three';

// Letak titik sebuah tokoh sesudah digerakkan tulangnya, dihitung sekaligus. Hasilnya sama dengan getVertexPosition
// di three.js, tetapi matriks tulangnya cukup dihitung sekali per pose, bukan sekali per titik.

const M = new THREE.Matrix4(), O = new THREE.Vector3();
const angka = (a, n, C = Float32Array) => { const d = new C(a.count * n); for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) d[i * n + k] = a.getComponent(i, k); return d; };
/** v = e * (x, y, z, w), ditulis ke O */
const kali = (e, x, y, z, w) => O.set(e[0] * x + e[4] * y + e[8] * z + e[12] * w, e[1] * x + e[5] * y + e[9] * z + e[13] * w, e[2] * x + e[6] * y + e[10] * z + e[14] * w);

/** Buat sekali per benda, panggil pose() tiap posenya berubah, lalu titik(i) dan arah(i). Keduanya mengembalikan vektor yang sama berulang-ulang. */
export function kulit(m) {
  const g = m.geometry, a = g.attributes, asli = angka(a.position, 3), tulang = m.isSkinnedMesh && m.skeleton, S = tulang && angka(a.skinIndex, 4, Uint16Array), W = tulang && angka(a.skinWeight, 4), morf = g.morphAttributes.position, akhir = new THREE.Matrix4(); let p = asli, normal = null, palet = null;
  const campur = (i, x, y, z, w) => {
    let u = 0, v = 0, q = 0;
    for (let k = i * 4, e = k + 4; k < e; k++) { const b = W[k]; if (!b) continue; const j = S[k] * 12; u += b * (palet[j] * x + palet[j + 3] * y + palet[j + 6] * z + palet[j + 9] * w); v += b * (palet[j + 1] * x + palet[j + 4] * y + palet[j + 7] * z + palet[j + 10] * w); q += b * (palet[j + 2] * x + palet[j + 5] * y + palet[j + 8] * z + palet[j + 11] * w); }
    return kali(akhir.elements, u, v, q, w);
  };
  return {
    pose() {
      akhir.copy(m.matrixWorld);
      if (tulang) {
        akhir.multiply(m.bindMatrixInverse); palet ??= new Float64Array(tulang.bones.length * 12);
        tulang.bones.forEach((b, i) => { const e = M.multiplyMatrices(b.matrixWorld, tulang.boneInverses[i]).multiply(m.bindMatrix).elements; for (let k = 0; k < 4; k++) for (let l = 0; l < 3; l++) palet[i * 12 + k * 3 + l] = e[k * 4 + l]; });
      }
      const pakai = morf ? (m.morphTargetInfluences ?? []).map((k, i) => [k, morf[i]]).filter(([k]) => k) : []; p = asli;
      if (pakai.length) { p = Float32Array.from(asli); for (const [k, t] of pakai) for (let i = 0; i < t.count; i++) for (let l = 0; l < 3; l++) p[i * 3 + l] += k * (t.getComponent(i, l) - (g.morphTargetsRelative ? 0 : asli[i * 3 + l])); }
    },
    /** Tulis letak titik nomor[k] ke tujuan[ke[k] * 3 ...], tanpa lewat vektor. */
    tulis(nomor, ke, tujuan) {
      const e = akhir.elements;
      for (let n = 0; n < nomor.length; n++) {
        const i = nomor[n], x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], t = ke[n] * 3; let u = x, v = y, q = z;
        if (tulang) { u = v = q = 0; for (let k = i * 4, a = k + 4; k < a; k++) { const b = W[k]; if (!b) continue; const j = S[k] * 12; u += b * (palet[j] * x + palet[j + 3] * y + palet[j + 6] * z + palet[j + 9]); v += b * (palet[j + 1] * x + palet[j + 4] * y + palet[j + 7] * z + palet[j + 10]); q += b * (palet[j + 2] * x + palet[j + 5] * y + palet[j + 8] * z + palet[j + 11]); } }
        tujuan[t] = e[0] * u + e[4] * v + e[8] * q + e[12]; tujuan[t + 1] = e[1] * u + e[5] * v + e[9] * q + e[13]; tujuan[t + 2] = e[2] * u + e[6] * v + e[10] * q + e[14];
      }
    },
    titik: (i) => (tulang ? campur(i, p[i * 3], p[i * 3 + 1], p[i * 3 + 2], 1) : kali(akhir.elements, p[i * 3], p[i * 3 + 1], p[i * 3 + 2], 1)),
    arah(i) { normal ??= angka(a.normal, 3); return (tulang ? campur(i, normal[i * 3], normal[i * 3 + 1], normal[i * 3 + 2], 0) : kali(akhir.elements, normal[i * 3], normal[i * 3 + 1], normal[i * 3 + 2], 0)).normalize(); },
  };
}
