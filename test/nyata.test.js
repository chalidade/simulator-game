import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { HALUS, IKUT_LEWAT, ORANG_LEWAT, RUPA_BARU } from '../src/karakter-baru.js';
import { bentukMenara } from '../src/menara.js';
import { TINGKAT } from '../src/mutu.js';
import { bagianTubuh } from '../src/orang-nyata.js';
import { AMBLES, DATAR, LUBANG, TEGAK, dalamDi, dalamLubang, tepiLubang, tinggi } from '../src/peta.js';

test('lubang: cekung di tengah, rata lagi di luar tepinya, dan mangkuknya muat di jalannya', () => {
  LUBANG.forEach(([x, z, r], k) => {
    assert.ok(dalamDi(x, z) > .1 && dalamDi(x, z) < .17, `${x},${z}`); assert.ok(tinggi(x, z) < -.22); let lama = Infinity; for (let t = 0; t <= AMBLES; t += .05) { const d = dalamLubang(k, t); assert.ok(d <= lama + 1e-9); lama = d; }
    for (let a = 0; a < 6.28; a += .2) { const l = tepiLubang(k, a) * AMBLES, px = x + Math.cos(a) * l, pz = z + Math.sin(a) * l; assert.equal(dalamDi(x + Math.cos(a) * l * 1.02, z + Math.sin(a) * l * 1.02), 0); assert.ok(l < 1.5, `${x},${z} selebar ${l}`);
      assert.ok(DATAR.some((d) => Math.abs(pz - d.p) < d.l / 2) || TEGAK.some((d) => Math.abs(px - d.p) < d.l / 2), `tepi lubang ${x},${z} keluar dari jalan`); }
    assert.ok(r > .3);
  });
});

test('menara rinci: angkanya utuh dan tidak terlalu berat', () => {
  let segitiga = 0; for (let i = 0; i < 8; i++) for (const g of bentukMenara(i, 24, 60)) { segitiga += (g.index?.count ?? g.attributes.position.count) / 3; for (const v of g.attributes.position.array) assert.ok(Number.isFinite(v)); assert.equal(g.attributes.rona_.count, g.attributes.position.count); }
  assert.ok(segitiga / 8 * 21 < 60000, `${segitiga}`);
});

test('salinan halus: ada untuk tiap rupa, hanya diminta di Ultra, dan dari orang yang sama', () => {
  assert.deepEqual(Object.entries(TINGKAT).filter(([, t]) => t.nyata).map(([n]) => n), ['ultra']); const asal = JSON.parse(readFileSync(new URL('../karakter-halus/asal.json', import.meta.url)));
  assert.deepEqual(readdirSync(new URL('../karakter-halus/', import.meta.url)).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4)).sort(), [...HALUS].sort()); assert.deepEqual(Object.keys(asal).sort(), [...HALUS].sort());
  for (const n of HALUS) { assert.ok(existsSync(new URL(`../karakter/${n}.glb`, import.meta.url)), n); assert.ok(readFileSync(new URL(`../karakter-halus/${n}.glb`, import.meta.url)).length < 2.6e6, n); }
  for (const { nama } of ORANG_LEWAT) assert.ok(HALUS.includes(nama), nama); for (const id of IKUT_LEWAT) assert.ok(HALUS.includes(RUPA_BARU[id]), id);
});

test('bagian tubuh: petak kulit dikenali di gambar utuh, gambar HP, dan salinan halus', () => {
  const g = new THREE.BufferGeometry(), n = 300, uv = [], J = [], W = [], idx = []; for (let i = 0; i < n; i++) { const kulit = i < 100; uv.push(kulit ? .2 : .6, kulit ? .3 : .1); J.push(kulit ? 0 : 1, 0, 0, 0); W.push(1, 0, 0, 0); idx.push(i); }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(J, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4)); g.setIndex(idx);
  for (const [ukuran, petak] of [[[2048, 1024]], [[1024, 512]], [[2048, 2048], [[0, 0, .5, .5, 1], [.5, 0, 1, .5, 0]]]]) { const b = bagianTubuh(g, ['Head', 'Spine'], ukuran, petak); assert.equal(b.getX(0), 1, `${ukuran}`); assert.equal(b.getX(200), 0, `${ukuran}`); assert.equal(b.getZ(200), 1, `${ukuran}`); }
});

test('lampu rem: bis, angkot, dan pikap punya lampu merah yang menyala', () => {
  for (const f of readdirSync(new URL('../bis/', import.meta.url)).filter((q) => q.endsWith('.glb'))) {
    const b = readFileSync(new URL(`../bis/${f}`, import.meta.url)), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), isi = b.subarray(28 + n); let merah = 0;
    for (const p of j.meshes.flatMap((m) => m.primitives)) { if (j.materials[p.material].name !== 'licin') continue; const a = j.accessors[p.attributes.COLOR_0], v = j.bufferViews[a.bufferView], o = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), s = v.byteStride ?? 8; for (let i = 0; i < a.count; i++) { const c = [0, 1, 2, 3].map((k) => isi.readUInt16LE(o + i * s + k * 2)); if (c[3] < 64000 && c[0] > 5 * Math.max(c[1], c[2])) merah++; } }
    assert.ok(merah > 10, f);
  }
});
