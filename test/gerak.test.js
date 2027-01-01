import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { buatGerakPemain, gerakkan, jarakGerak, pusatGerak, tumpuan } from '../src/gerak.js';
import { Panjat, lantai } from '../src/panjat.js';

const orang = (x) => ({ position: new THREE.Vector3(x, 0, 0), state: 'free', actions: { Walk: {}, Run: {} }, info: {}, clips: [], object: new THREE.Group(), n: 0, polos: 0, update() { this.n++; if (this.motion?.paused ?? true) this.polos++; } });

test('hanya orang di dekat pemain yang bergerak alami, yang duduk dan yang jauh memakai klip polos', () => {
  pusatGerak(new THREE.Vector3()); const a = orang(2), b = orang(jarakGerak() + 3), c = orang(1); c.state = 'sitting';
  for (const p of [a, b, c]) gerakkan(p, .03); assert.deepEqual([a, b, c].map((p) => [p.n, p.polos, !!p.motion]), [[1, 0, true], [1, 1, false], [1, 1, false]]);
  assert.equal(a.motion.paused, true); a.position.x = 50; gerakkan(a, .03); assert.equal(a.polos, 1);      // di luar panggilan ini klipnya selalu polos, supaya adegan bisa mengatur pose sendiri
});
test('pemain: lapisannya hanya menyala di loop utama, dan terjang tidak jalan selama adegan', () => {
  const hero = orang(0), k = buatGerakPemain({ hero, pijakan: () => [], panjat: new Panjat(), pandang: (a, d, m) => m });
  assert.equal(k.motion.paused, true); k.update(.03, true); assert.equal(hero.polos, 0); assert.equal(k.motion.paused, true); assert.equal(k.motion.enabled, true); k.update(.03, false); assert.equal(k.terjang({ x: 1, z: 0 }, 'pukul', .2), false);
});
test('lompat kedua sampai ke lapisan geraknya walau tombolnya ditekan di luar loop utama, tapi tidak selagi naik ke atas benda', () => {
  const hero = orang(0), panjat = new Panjat(), k = buatGerakPemain({ hero, pijakan: () => [], panjat, pandang: (a, d, m) => m }); let jeda; hero.jump = () => { jeda = k.motion.paused; return true; };
  assert.equal(k.lompat(), true); assert.equal(jeda, false); assert.equal(k.motion.paused, true); panjat.naik = {}; assert.equal(k.lompat(), false);
});
test('telapak bertumpu di tepi benda yang dinaiki, selebar bahu', () => {
  const t = tumpuan({ kotak: { x0: -1, x1: 1, z0: 1, z1: 2 }, dari: { x: 0, y: 0, z: .6 }, x: 0, z: 1.3, y: .9 }); assert.equal(t.Left[1], .9); assert.ok(t.Left[0] > .15 && t.Right[0] < -.15); for (const s of ['Left', 'Right']) assert.ok(t[s][2] > 1 && t[s][2] < 1.12);
});
test('kaki pemain sampai ke aspal: jalan lebih rendah daripada trotoar', () => {
  assert.equal(lantai([], 0, 1.5, 0), 0); assert.ok(Math.abs(lantai([], 0, 5, 0) + .12) < 1e-9); const p = new THREE.Vector3(0, 0, 5), q = new Panjat(); for (let i = 0; i < 60; i++) q.update(p, 1 / 60, []); assert.ok(Math.abs(p.y + .12) < .001); assert.equal(q.jatuh, 0);
});
test('sinkron ikut mengambil motion.js', () => { assert.match(readFileSync(new URL('../tools/ambil-karakter.mjs', import.meta.url), 'utf8'), /'src\/motion\.js'/); });
test('berkas yang ditahan dari sinkron memang berkas yang disamakan', () => { const isi = readFileSync(new URL('../tools/ambil-karakter.mjs', import.meta.url), 'utf8'), tahan = JSON.parse(readFileSync(new URL('../vendor/character-3d/tahan.json', import.meta.url))); for (const f of tahan) assert.ok(isi.includes(`'${f}']`), f); });
