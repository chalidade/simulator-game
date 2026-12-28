import * as THREE from 'three';

// Bayangan tidak peduli warna dan gambar bahannya. Jadi satu rumah yang tersusun dari belasan bahan cukup
// membuat bayangan sekali, lewat satu bentuk gabungan yang hanya terlihat oleh lampu matahari.

/** Lapisan khusus bentuk pembuat bayangan. Kamera pemain tidak melihatnya; kamera bayangan matahari melihatnya (world.js). */
export const LAPIS_BAYANGAN = 1;
const BAHAN = [THREE.FrontSide, THREE.BackSide, THREE.DoubleSide].map((side) => new THREE.MeshBasicMaterial({ side })), V = new THREE.Vector3();
/** Bahan tembus pandang dan yang berlubang (daun) tetap harus membuat bayangannya sendiri. */
export const bisaDigabung = (m) => !Array.isArray(m) && !m.transparent && !m.alphaMap && !(m.alphaTest > 0);

/** Satu bentuk dari banyak bagian { geometry, matrix? }: letak titiknya saja. */
export function gabungLetak(bagian) {
  const titik = bagian.reduce((n, b) => n + b.geometry.attributes.position.count, 0), pos = new Float32Array(titik * 3), idx = new (titik > 65535 ? Uint32Array : Uint16Array)(bagian.reduce((n, b) => n + (b.geometry.index ?? b.geometry.attributes.position).count, 0)); let n = 0, k = 0;
  for (const { geometry: g, matrix } of bagian) {
    const p = g.attributes.position, balik = matrix?.determinant() < 0, awal = k;
    if (g.index) for (let i = 0; i < g.index.count; i++) idx[k++] = g.index.getX(i) + n; else for (let i = 0; i < p.count; i++) idx[k++] = i + n;
    if (balik) for (let i = awal; i < k; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
    for (let i = 0; i < p.count; i++, n++) { V.fromBufferAttribute(p, i); if (matrix) V.applyMatrix4(matrix); V.toArray(pos, n * 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}

/**
 * Benda pembuat bayangan untuk sekelompok bagian { geometry, material, matrix? }, satu untuk tiap sisi bahan yang dipakai.
 * @param banyak isi untuk benda yang digambar beramai-ramai (InstancedMesh)
 */
export function pembuatBayangan(bagian, banyak = 0) {
  const per = new Map(); for (const b of bagian) { const s = b.material.shadowSide ?? b.material.side; if (!per.has(s)) per.set(s, []); per.get(s).push(b); }
  return [...per].map(([sisi, l]) => {
    const g = gabungLetak(l), m = banyak ? new THREE.InstancedMesh(g, BAHAN[sisi], banyak) : new THREE.Mesh(g, BAHAN[sisi]);
    m.name = 'bayangan'; m.castShadow = true; m.layers.set(LAPIS_BAYANGAN); return m;
  });
}
