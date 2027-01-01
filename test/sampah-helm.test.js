import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { kantongSampah, tumpukanSampah } from '../src/sampah.js';
import { helm } from '../src/helm.js';

test('kantong sampah berdiri di tanah dan tidak bulat', () => {
  for (let i = 0; i < 6; i++) { const g = kantongSampah(i); g.computeBoundingBox(); const { min, max } = g.boundingBox; assert.ok([...g.attributes.position.array].every(Number.isFinite)); assert.ok(Math.abs(min.y) < .01 && max.y > .8 && max.y < .95); assert.ok(max.x - min.x < 1.3); }
});

test('tumpukan sampah: satu warna kantong satu kali gambar', () => {
  const grup = new THREE.Group(), lain = []; tumpukanSampah({ grup, cat: (c, o) => new THREE.MeshStandardMaterial({ color: c, ...o }), kotak: (...a) => lain.push(a), tabung: (...a) => lain.push(a) });
  assert.equal(grup.children.length, 4); assert.ok(grup.children.every((m) => m.castShadow));
});

test('helm pas di kepala: menutup ubun-ubun, wajahnya terbuka, dan tidak jauh lebih besar dari kepalanya', () => {
  const kepala = new THREE.Bone(); kepala.name = 'Head'; const bola = new THREE.SphereGeometry(.1, 24, 18); bola.scale(.8, 1.15, 1); const n = bola.attributes.position.count;
  bola.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(n * 4), 4)); bola.setAttribute('skinWeight', new THREE.Float32BufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => (i % 4 ? 0 : 1)), 4));
  const object = new THREE.Group(), m = new THREE.SkinnedMesh(bola, new THREE.MeshBasicMaterial()); m.add(kepala); m.bind(new THREE.Skeleton([kepala])); object.add(m);
  const lepas = helm({ object }, '#1f5f8b'), grup = kepala.children[0], batok = new THREE.Box3().setFromObject(grup.children[0]);
  assert.ok(batok.max.y > .115 && batok.max.y < .14); assert.ok(batok.max.x > .08 && batok.max.x < .11);
  const sinar = new THREE.Raycaster(new THREE.Vector3(.011, -.02, 1), new THREE.Vector3(0, 0, -1)); object.updateMatrixWorld(true); assert.ok(sinar.intersectObject(grup.children[0])[0].distance > 1, 'tidak ada batok di depan muka');
  lepas(); assert.equal(kepala.children.length, 0);
});
