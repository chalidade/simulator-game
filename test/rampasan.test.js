import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { ATUR, CAT_JALAN, RAMPASAN, SOPIR_JALAN, kataKendaraan, mobilJalan, nomorMobil, parkiran } from '../src/data.js';
import { MODEL } from '../src/motor.js';
import { pisahRoda } from '../src/roda.js';

test('tiap kendaraan rampasan bisa disimpan sebagai satu angka dan dikendarai', () => {
  assert.ok(RAMPASAN.length <= 8 && SOPIR_JALAN.length <= 10);
  RAMPASAN.forEach((r, j) => { for (const s of r.sopir) for (let c = 0; c < CAT_JALAN.length; c++) { const i = mobilJalan(j, c, s); assert.ok(nomorMobil(i), r.model); assert.equal(parkiran(i).rupa[0], r.model); assert.equal(parkiran(i).besok, SOPIR_JALAN[s].besok); assert.equal(kataKendaraan(i), r.kata); } const M = MODEL[r.model]; assert.ok(M && ATUR.setir[M.setir ?? M.jenis], r.model); });
  assert.equal(kataKendaraan(3), 'motor'); assert.equal(kataKendaraan(1204), 'motor'); assert.equal(kataKendaraan(101), 'mobil');
});
test('roda dipisahkan dari badannya, dan tidak ada segitiga yang hilang', () => {
  const g = new THREE.BoxGeometry(1.6, 1, 4).translate(0, 1.4, 0), ban = [[.7, 1], [-.7, 1], [.7, -1], [-.7, -1]].map(([x, z]) => new THREE.CylinderGeometry(.3, .3, .2, 14).rotateZ(Math.PI / 2).translate(x, .3, z)), bagian = [g, ...ban].map((geometry) => ({ geometry, material: new THREE.MeshBasicMaterial() }));
  const o = pisahRoda(bagian, { wheelRadius: .3, wheelbase: 2, seat: [0, 0, 0] }), n = (q) => { let k = 0; q.traverse((m) => { if (m.isMesh) k += m.geometry.index.count; }); return k; }; assert.equal(n(o), bagian.reduce((a, b) => a + b.geometry.index.count, 0));
  for (const [nama, x, z] of [['WheelFrontL', 1, 1], ['WheelFrontR', -1, 1], ['WheelRearL', 1, -1], ['WheelRearR', -1, -1]]) { const r = o.getObjectByName(nama); assert.equal(n(r), ban[0].index.count, nama); const p = r.getWorldPosition(new THREE.Vector3()); assert.ok(p.x * x > .5 && p.z * z > .9 && Math.abs(p.y - .3) < 1e-6, nama); }
  assert.ok(o.getObjectByName('SteerL') && o.getObjectByName('Vehicle').userData.wheelbase === 2);
});
