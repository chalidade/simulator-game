import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import test from 'node:test';
import { LUKISAN, urutan } from '../src/layar-muat.js';

const di = (p) => new URL(`../${p}`, import.meta.url);
test('semua lukisan ada, ringan, dan yang pertama sudah tertulis di halaman', () => {
  assert.deepEqual(readdirSync(di('muat/')).filter((f) => f.endsWith('.webp')).sort(), LUKISAN.map(([n]) => `${n}.webp`).sort());
  for (const [n] of LUKISAN) assert.ok(statSync(di(`muat/${n}.webp`)).size < 150e3, n);
  assert.ok(readFileSync(di('index.html'), 'utf8').includes(`src="./muat/${LUKISAN[0][0]}.webp"`));
});
test('mulai dari yang pertama, lalu lanjut dari yang belum terlihat, tanpa ada yang terlewat', () => {
  assert.deepEqual(urutan(NaN, 6), [0, 1, 2, 3, 4, 5]); assert.deepEqual(urutan(2, 6), [0, 3, 4, 5, 1, 2]); assert.deepEqual(urutan(5, 6), [0, 1, 2, 3, 4, 5]); assert.deepEqual(urutan(99, 6), [0, 1, 2, 3, 4, 5]);
  for (let k = 0; k < 7; k++) assert.equal(new Set(urutan(k, 6)).size, 6);
});
