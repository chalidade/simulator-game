import test from 'node:test';
import assert from 'node:assert/strict';
import { dalamGang, letakMatahari, miring, udaraGang } from '../src/cahaya-gang.js';

test('cahaya gang hanya berlaku di dalam gang', () => {
  for (const [x, z] of [[0, 4], [0, .5], [-40, 8], [60, -30], [0, -56], [20, -17]]) assert.equal(dalamGang(x, z), 0, `${x},${z}`);
  for (const [x, z] of [[0, -9], [0, -34], [8, -17], [-3, -25.4]]) assert.equal(dalamGang(x, z), 1, `${x},${z}`);
  assert.deepEqual(letakMatahari(12, 0).map((v) => v || 0), [0, 46.5, 13.5]);
});
test('matahari pagi dari mulut gang, sore dari ujungnya, dan tidak pernah melompat', () => {
  assert.ok(letakMatahari(7, 1)[2] > 20 && letakMatahari(17, 1)[2] < -20);
  for (let j = 6; j < 18.6; j += .05) for (const k of [0, 1]) { const a = letakMatahari(j, k), b = letakMatahari(j + .05, k); assert.ok(a[1] > 3); assert.ok(Math.hypot(...a.map((v, i) => v - b[i])) < 1.8, `${j}`); }
});
test('kabut tipis pagi dan sore; sinarnya hilang saat mendung dan malam', () => {
  assert.ok(udaraGang(6.8).kabut > udaraGang(12).kabut * 3); assert.equal(udaraGang(7, 1).sinar, 0); assert.equal(udaraGang(21).sinar, 0); assert.ok(miring(7) > .9 && miring(17) > .9 && miring(12) === 0);
});
