import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { bisaDipadatkan, kelasUkuran, kelompokkan, padatkanCuaca, satukanBentuk } from '../src/padat.js';

const gambar = (w, h = w) => { const t = new THREE.Texture({ width: w, height: h }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; return t; };
const bagian = (isi, geometry = new THREE.PlaneGeometry()) => ({ geometry, material: new THREE.MeshStandardMaterial(isi), matrix: new THREE.Matrix4() });
test('padat: hanya bahan biasa yang disatukan', () => {
  assert.ok(bisaDipadatkan(new THREE.MeshStandardMaterial())); for (const isi of [{ transparent: true }, { alphaTest: .5 }, { emissive: '#fff' }, { normalMap: gambar(8) }]) assert.ok(!bisaDipadatkan(new THREE.MeshStandardMaterial(isi)));
  const m = new THREE.MeshStandardMaterial(); m.onBeforeCompile = () => {}; assert.ok(!bisaDipadatkan(m)); const n = new THREE.MeshStandardMaterial(); n.userData.malam = 1; assert.ok(!bisaDipadatkan(n));
});
test('padat: ketajaman gambar tidak berkurang', () => { assert.equal(kelasUkuran(192, 192), 256); assert.equal(kelasUkuran(512, 300), 512); assert.equal(kelasUkuran(768, 768), 1024); assert.equal(kelasUkuran(1700, 400), 2048); });
test('padat: dikelompokkan menurut ukuran, dan yang polos ikut kelompok terbesar', () => {
  const l = [bagian({ map: gambar(256) }), bagian({ map: gambar(200) }), bagian({ map: gambar(512) }), bagian({}), bagian({ transparent: true })], k = kelompokkan(l);
  assert.equal(k.length, 1); assert.deepEqual(k[0].isi, [l[0], l[1], l[3]]); assert.equal(k[0].gambar.length, 2);
});
test('padat: tiap titik membawa lapisan, sifat, warna, dan urutannya; yang dicerminkan tidak terbalik', async () => {
  const a = gambar(64), b = gambar(64), l = [bagian({ map: a, roughness: .3, metalness: .2 }), bagian({ map: b, color: '#ff0000' }), bagian({ roughness: .7 })]; l[1].matrix.makeScale(-1, 1, 1);
  const g = await satukanBentuk(l, [a, b], (q) => l.indexOf(q), async () => {}), r = g.attributes.rupa; assert.equal(g.attributes.position.count, 12); assert.equal(g.index.count, 18);
  assert.deepEqual([0, 4, 8].map((i) => r.getX(i)), [0, 1, -1]); assert.ok(Math.abs(r.getY(0) - .3) < 1e-6 && Math.abs(r.getZ(0) - .2) < 1e-6); assert.equal(r.getW(8), 2); assert.equal(g.attributes.color.getX(4), 1); assert.equal(g.attributes.color.getY(4), 0);
  const hadap = (t) => { const [p, q, s] = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(g.attributes.position, g.index.getX(t + k))); return q.sub(p).cross(s.sub(p)).z; }; assert.ok(hadap(0) > 0 && hadap(6) > 0);
});
test('padat: tanpa pembuka gambar (di luar browser) bekas cuacanya tetap dipasang satu-satu', async () => {
  const l = [bagian({}), bagian({ map: gambar(8) })], r = await padatkanCuaca(null, l, { jenis: () => 'x', pasang: (m) => { m.userData.cuaca = 1; return m; } }); assert.equal(r.length, 2); assert.ok(r.every((b, i) => b.material.userData.cuaca === 1 && b.isi[0].bagian === l[i] && b.isi[0].dari === 0));
});
