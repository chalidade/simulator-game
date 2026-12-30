import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import * as THREE from 'three';
import { pasangRinci, pasangTokoh, TOKOH_RINCI } from '../src/rinci-pemain.js';
import { salinOrang } from '../src/pentas.js';
import { isiGlb } from '../tools/periksa-glb.mjs';

const baca = (f) => readFileSync(new URL(`../${f}`, import.meta.url));
/** Badan kecil: dua tulang dan beberapa bagian. bentuk: nama bentuk wajah tiap bagian. */
function badan(bagian, bentuk = {}) {
  const pinggul = Object.assign(new THREE.Bone(), { name: 'Hips' }), kepala = Object.assign(new THREE.Bone(), { name: 'Head' }), scene = new THREE.Group(); pinggul.add(kepala); scene.add(pinggul);
  for (const n of bagian) {
    const g = new THREE.BoxGeometry(), k = g.attributes.position.count; g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(k * 4), 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(new Float32Array(k * 4).fill(.25), 4));
    const m = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial({ name: { Body: 'Skin' }[n] ?? n })); m.name = n; scene.add(m); m.bind(new THREE.Skeleton([pinggul, kepala]));
    if (bentuk[n]) { m.morphTargetDictionary = Object.fromEntries(bentuk[n].map((q, i) => [q, i])); m.morphTargetInfluences = bentuk[n].map(() => 0); }
  }
  return scene;
}
const pemain = () => { const object = new THREE.Group(); object.add(badan(['Body', 'Eyes', 'Clothes'], { Body: ['smile', 'blinkL'] })); const faces = []; object.traverse((o) => { if (o.morphTargetInfluences) faces.push(o); }); return { object, faces, face: { smile: 0, blinkL: 0 }, clips: [] }; };
const detail = () => badan(['Body', 'Eyes', 'Clothes', 'Basah', 'Kancing'], { Body: ['blinkL', 'smile', 'wink'], Eyes: ['lookLeft'], Basah: ['blinkL'] });
const cari = (h, n) => h.object.getObjectByName(n);

test('badan rinci ditukar di tempat, wajahnya ikut, dan kembali seperti semula', () => {
  const h = pemain(), B = cari(h, 'Body'), asal = [B.geometry, B.material, B.skeleton], d = detail(), r = pasangRinci(h, d); assert.equal(B.geometry, asal[0]);      // belum dipakai
  B.morphTargetInfluences[0] = .7; r.pakai(true); assert.equal(cari(h, 'Body'), B); assert.equal(B.geometry, d.getObjectByName('Body').geometry); assert.equal(B.morphTargetInfluences[B.morphTargetDictionary.smile], .7);
  assert.equal(B.skeleton.bones[1], h.object.getObjectByName('Head')); assert.ok(h.faces.includes(cari(h, 'Eyes')) && h.faces.includes(cari(h, 'Basah')) && 'lookLeft' in h.face);
  for (const m of h.faces) assert.equal(Object.keys(m.morphTargetDictionary).length, m.morphTargetInfluences.length);
  B.morphTargetInfluences[B.morphTargetDictionary.smile] = .2; r.pakai(false); assert.deepEqual([B.geometry, B.material, B.skeleton], asal); assert.equal(B.morphTargetInfluences[0], .2); assert.deepEqual(h.faces, [B]); assert.equal(cari(h, 'Kancing').visible, false);
});
test('kancing ikut bajunya, dan salinan untuk adegan memakai badan yang sedang dipakai', () => {
  const h = pemain(), d = detail(), r = pasangRinci(h, d); r.pakai(true); assert.equal(cari(h, 'Kancing').parent, cari(h, 'Clothes')); assert.equal(cari(h, 'Basah').parent, cari(h, 'Eyes'));
  const s = salinOrang(h); assert.equal(s.object.getObjectByName('Body').geometry, d.getObjectByName('Body').geometry); assert.ok(s.object.getObjectByName('Kancing').visible); r.pakai(false); assert.equal(s.object.getObjectByName('Body').geometry, d.getObjectByName('Body').geometry);
});
test('bagian yang hilang ditolak, jadi badan biasa tetap dipakai', () => { assert.throws(() => pasangRinci(pemain(), badan(['Body', 'Eyes'])), /Clothes/); });
test('berkasnya punya semua bagian dan tulang pemain, dan HP hanya mengambil salinan kecilnya di Ultra', () => {
  const a = isiGlb(baca('vendor/character-3d/character.glb')), b = isiGlb(baca('pemain/pemuda-detail.glb')); for (const t of a.tulang) assert.ok(b.tulang.has(t), t);
  for (const n of ['Body', 'Eyes', 'Teeth', 'Tongue', 'Lashes', 'Hair', 'HairCap', 'Clothes', 'Cuff0', 'Cuff1', 'Belt', 'Buckle', 'Shoes', 'Basah', 'Kancing']) assert.ok(b.bagian.has(n), n);
  assert.ok(statSync(new URL('../pemain/pemuda-detail.glb', import.meta.url)).size < 12e6); assert.match(baca('tools/build.mjs').toString(), /\['pemain', \.5\]/); assert.match(baca('src/main.js').toString(), /bolehRinci = \(\) => \(HP \? rinci\.nyata && bolehHalus\(\)/);
});
test('tokoh memakai badan rinci di tulangnya sendiri, dan hanya satu badan yang terlihat', () => {
  const p = { object: new THREE.Group(), faces: [], face: {} }; p.object.add(badan(['Body'])); const B = cari(p, 'Body'), t = pasangTokoh(p, badan(['Body', 'Eyes', 'Prop_Money0'], { Body: ['smile'] })), R = p.object.getObjectByName('Rinci');
  assert.deepEqual(R.children.map((m) => m.name), ['Body', 'Eyes']); assert.equal(R.children[0].skeleton.bones[1], cari(p, 'Head')); assert.deepEqual([R.visible, B.visible, 'smile' in p.face], [false, true, true]);
  t.pakai(true); assert.deepEqual([R.visible, B.visible], [true, false]); const s = salinOrang({ ...p, clips: [] }).object; assert.equal(s.getObjectByName('Rinci').visible, true); t.pakai(false); assert.deepEqual([R.visible, B.visible], [false, true]);
});
test('berkas tokohnya setulang dengan badan ringannya, dan HP tidak pernah mengunduhnya', () => {
  for (const [a, b] of [...Object.values(TOKOH_RINCI).map((n) => [`karakter/${n}`, `dekat/${n}`]), ['pemeran/ibu', 'dekat/ibu']]) { const x = isiGlb(baca(`${a}.glb`)), y = isiGlb(baca(`${b}.glb`)); for (const t of x.tulang) assert.ok(y.tulang.has(t), `${b}: ${t}`); for (const n of ['Body', 'Eyes', 'Teeth', 'Basah']) assert.ok(y.bagian.has(n), `${b}: ${n}`); assert.ok(statSync(new URL(`../${b}.glb`, import.meta.url)).size < 12e6); }
  assert.match(baca('src/main.js').toString(), /dekat: !HP &&/); assert.match(baca('tools/build.mjs').toString(), /\['dekat', 0\]/);
});
