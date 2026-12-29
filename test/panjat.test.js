import test from 'node:test';
import assert from 'node:assert/strict';
import { Panjat, cariPijakan, lantai, menghalangi } from '../src/panjat.js';
import { titikGedung } from '../src/gedung-data.js';

const titik = (x, y, z) => ({ x, y, z, set(a, b, c) { this.x = a; this.y = b; this.z = c; }, clone() { return titik(this.x, this.y, this.z); } });
const meja = () => [{ x0: -1, x1: 1, z0: -21, z1: -20, h: 1 }];
test('meja di depan bisa dinaiki, dipijak, lalu turun lagi ke tanah', () => {
  const k = meja(), p = titik(0, 0, -19.7), P = new Panjat(), ke = cariPijakan(k, p, Math.PI, () => [.9, 9]); assert.ok(ke && menghalangi(k[0], 0));
  P.mulai(p, ke); for (let i = 0; i < 40; i++) P.update(p, .05, k); assert.equal(P.naik, null); assert.ok(Math.abs(p.y - .9) < .01 && p.z < -20.2); assert.ok(!menghalangi(k[0], p.y));
  p.z = -19; for (let i = 0; i < 40; i++) P.update(p, .05, k); assert.ok(Math.abs(p.y) < 1e-6); assert.ok(menghalangi(k[0], p.y));
});
test('yang terlalu tinggi, beratap rendah, atau di belakang punggung tidak bisa dinaiki', () => {
  const p = titik(0, 0, -19.7); assert.equal(cariPijakan(meja(), p, Math.PI, () => [2.2, 9]), null); assert.equal(cariPijakan(meja(), p, Math.PI, () => [.9, 1]), null); assert.equal(cariPijakan(meja(), p, 0, () => [.9, 9]), null); assert.equal(cariPijakan(meja(), p, Math.PI, () => null), null);
});
test('benda yang belum pernah dinaiki tidak dianggap lantai', () => { assert.equal(lantai(meja(), 0, -20.5, 3), 0); });

test('badan yang terlanjur di bawah lantai bangunan diangkat ke atasnya: kelurahan dan masjid', () => {
  for (const nama of ['kantor-lurah', 'masjid-kampung', 'puskesmas']) { const [x, z] = titikGedung(nama, 0, -2), p = titik(x, 0, z), q = new Panjat(); for (let i = 0; i < 30; i++) q.update(p, 1 / 30, []); assert.ok(p.y > .45, `${nama}: ${p.y}`); }
  const p = titik(0, 0, -7), q = new Panjat(); for (let i = 0; i < 30; i++) q.update(p, 1 / 30, []); assert.ok(p.y < .05);
});
