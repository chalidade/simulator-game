import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { PemilahDiam } from '../src/bayangan-diam.js';

const benda = () => { const o = new THREE.Mesh(new THREE.BoxGeometry()); o.castShadow = true; return o; };
const siapkan = () => { const s = new THREE.Scene(), rumah = benda(), orang = benda(), P = new PemilahDiam(); s.add(rumah, orang); const periksa = (n = 1, jalan = true) => { for (let i = 0; i < n; i++) { if (jalan) orang.position.x += .1; s.updateMatrixWorld(true); P.periksa(s, new THREE.Layers()); } }; return { s, rumah, orang, P, periksa }; };
test('bayangan diam: rumah dipanggang, orang yang berjalan digambar ulang', () => {
  const { rumah, orang, P, periksa } = siapkan(); periksa(30); P.simpan(); assert.deepEqual(P.diam, [rumah]); periksa(); assert.deepEqual(P.gerak, [orang]); assert.equal(P.rusak, false);
});
test('bayangan diam: petanya dibuat lagi kalau yang sudah dipanggang bergerak, disembunyikan, atau dibuang', () => {
  for (const ubah of [(o) => { o.position.y = 1; }, (o) => { o.visible = false; }, (o) => o.removeFromParent()]) { const { rumah, P, periksa } = siapkan(); periksa(30); P.simpan(); ubah(rumah); periksa(); assert.equal(P.rusak, true); }
});
test('bayangan diam: yang sesekali bergerak menunggu lebih lama sebelum dipanggang lagi, dan badan bertulang tidak pernah', () => {
  const { s, rumah, P, periksa } = siapkan(), badan = new THREE.SkinnedMesh(new THREE.BoxGeometry()); badan.castShadow = true; s.add(badan); periksa(30); P.simpan(); rumah.position.y = 1; periksa(); P.simpan(); periksa(40); assert.ok(!P.diam.includes(rumah)); periksa(160); assert.ok(P.diam.includes(rumah)); assert.ok(!P.diam.includes(badan));
});
