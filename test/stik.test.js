import test from 'node:test';
import assert from 'node:assert/strict';
import { langkah, olahStik } from '../src/stik.js';
import { putar } from '../src/layar.js';

test('stik: geser sedikit jalan, mentok lari', () => {
  assert.deepEqual(olahStik(.05, .05), { x: 0, y: 0, lari: false });
  const pelan = olahStik(.3, 0), biasa = olahStik(.7, 0), mentok = olahStik(0, -1.4);
  assert.ok(pelan.x > 0 && !pelan.lari && !biasa.lari); assert.ok(mentok.lari); assert.equal(mentok.y, -1);
  const laju = (s) => Math.hypot(s.x, s.y) * langkah(s.x, s.y); assert.ok(laju(pelan) > .4 && laju(pelan) < .65); assert.ok(laju(biasa) > .9 && laju(biasa) <= 1); assert.equal(langkah(0, 0), 0);
});
test('stik: lari tidak putus-putus di dekat tepi', () => { assert.ok(!olahStik(.85, 0).lari); assert.ok(olahStik(.85, 0, true).lari); assert.ok(!olahStik(.7, 0, true).lari); });
test('HP tegak: pojok kaca menjadi pojok layar game', () => {
  const W = 412, H = 915; assert.deepEqual(putar(W, 0, W), [0, 0]); assert.deepEqual(putar(W, H, W), [H, 0]); assert.deepEqual(putar(0, 0, W), [0, W]); assert.deepEqual(putar(0, H, W), [H, W]);
});
