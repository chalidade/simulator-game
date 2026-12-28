import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { bisaDigabung, gabungLetak, pembuatBayangan } from '../src/bayangan.js';
import { kulit } from '../src/kulit.js';

function lengan() {
  const g = new THREE.CylinderGeometry(.1, .1, 1, 6, 4), n = g.attributes.position.count, s = [], w = []; for (let i = 0; i < n; i++) { const y = g.attributes.position.getY(i) + .5; s.push(0, 1, 0, 0); w.push(1 - y, y, 0, 0); }
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(s, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(w, 4)); g.morphTargetsRelative = true; g.morphAttributes.position = [new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => Math.sin(i) * .1), 3)];
  const a = new THREE.Bone(), b = new THREE.Bone(); b.position.y = .5; a.add(b); const m = new THREE.SkinnedMesh(g, new THREE.MeshBasicMaterial()); m.add(a); m.position.set(3, 1, -2); m.scale.setScalar(.9); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton([a, b])); m.morphTargetInfluences = [.4];
  b.rotation.z = 1.1; a.rotation.x = .3; m.updateMatrixWorld(true); return m;
}
test('letak titik tokoh sama dengan hitungan three.js', () => {
  const m = lengan(), K = kulit(m), v = new THREE.Vector3(); K.pose(); const n = m.geometry.attributes.position.count, semua = Array.from({ length: n }, (_, i) => i), out = new Float32Array(n * 3); K.tulis(semua, semua, out);
  for (const i of semua) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); assert.ok(v.distanceTo(K.titik(i)) < 1e-6); assert.ok(v.distanceTo(new THREE.Vector3().fromArray(out, i * 3)) < 1e-6); assert.ok(Math.abs(K.arah(i).length() - 1) < 1e-6); }
});
test('bayangan gabungan: satu per sisi bahan, letaknya di tempat aslinya', () => {
  const kotak = new THREE.BoxGeometry(), M = new THREE.Matrix4().makeTranslation(5, 0, 0), polos = new THREE.MeshBasicMaterial(), dua = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const l = pembuatBayangan([{ geometry: kotak, material: polos }, { geometry: kotak, material: polos, matrix: M }, { geometry: kotak.toNonIndexed(), material: dua }]); assert.equal(l.length, 2); assert.equal(l[0].geometry.index.count, 72); l[0].geometry.computeBoundingBox(); assert.equal(l[0].geometry.boundingBox.max.x, 5.5);
  assert.ok(l.every((m) => m.castShadow && m.layers.mask === 2)); assert.equal(bisaDigabung(new THREE.MeshBasicMaterial({ alphaTest: .5 })), false);
  assert.deepEqual([...gabungLetak([{ geometry: kotak, matrix: new THREE.Matrix4().makeScale(-1, 1, 1) }]).index.array.slice(0, 3)], [kotak.index.getX(1), kotak.index.getX(0), kotak.index.getX(2)]);
});
