import * as THREE from 'three';
import { bahanFoto } from './bahan.js';

// Balok kayu dan celurit dari jalan gelap: bentuknya, dan cara dipegang di tangan kanan. Pistol tidak punya bentuk: di adegan selalu masih terbungkus kain.
const bahan = (color, lain) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...lain }), satu = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
/** Pusat genggamannya di titik nol, dan panjangnya ke atas (+y). */
export function bentukSenjata(id) {
  const g = new THREE.Group(); g.name = `senjata-${id}`;
  if (id === 'balok') { satu(g, new THREE.BoxGeometry(.042, .74, .05), bahanFoto('wood', '#9c7a4e'), 0, .25, 0); return g; }
  satu(g, new THREE.CylinderGeometry(.015, .018, .2, 14), bahanFoto('wood', '#5b3b22'), 0, 0, 0); satu(g, new THREE.CylinderGeometry(.019, .019, .02, 14), bahan('#8b9197', { metalness: .8, roughness: .3 }), 0, .1, 0);
  // bilahnya melengkung: tepi luar satu lingkaran, tepi dalam lingkaran yang digeser
  const r = .15, b = new THREE.Shape(); for (let i = 0; i <= 26; i++) { const a = -1.45 + i / 26 * 3.5; b[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } for (let i = 26; i >= 0; i--) { const a = -1.45 + i / 26 * 3.5, d = r - .034 * Math.sin((1 - i / 27) * Math.PI * .5 + .02); b.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
  satu(g, new THREE.ExtrudeGeometry(b, { depth: .003, bevelEnabled: false }), bahan('#c3c8cc', { metalness: .45, roughness: .55 }), -.018, .1 + r, -.0015); return g;
}
const T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), M = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3(), R = new THREE.Matrix4();
/** Letakkan di kepalan tangan: gagangnya searah kelingking ke telunjuk. Panggil sesudah semua gerak tangannya. */
export function genggamSenjata(person, benda, sisi = 'Right') {
  if (!person.bones) return; const b = person.bones, n = `${sisi}Hand`; if (benda.parent !== person.object) person.object.add(benda); person.object.updateMatrixWorld(true); const di = (o, v) => person.object.worldToLocal(o.getWorldPosition(v));
  di(b[n], T); di(b[`${n}Index1`], A); di(b[`${n}Pinky1`], B); di(b[`${n}Middle1`], M); A.sub(B).normalize(); M.sub(T); const jauh = M.length(); M.addScaledVector(A, -M.dot(A)).normalize(); X.crossVectors(A, M).normalize(); Z.crossVectors(X, A); const telapak = X.clone().multiplyScalar(sisi === 'Right' ? 1 : -1);
  benda.position.copy(T).addScaledVector(M, jauh * .95).addScaledVector(telapak, .035); benda.quaternion.setFromRotationMatrix(R.makeBasis(Z, A, X.crossVectors(Z, A)));
}
