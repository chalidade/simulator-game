import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import test from 'node:test';
import { urutan } from '../src/layar-muat.js';

const di = (p) => new URL(`../${p}`, import.meta.url);
test('semua lukisan di halaman ada berkasnya, dan ringan', () => {
  const isi = readFileSync(di('index.html'), 'utf8').match(/data-isi="([^"]+)"/)[1].split(',').map((t) => t.split(' '));
  assert.deepEqual(readdirSync(di('muat/')).filter((f) => f.endsWith('.webp')).sort(), isi.map(([n]) => `${n}.webp`).sort());
  for (const [n, x] of isi) { assert.ok(statSync(di(`muat/${n}.webp`)).size < 150e3, n); assert.ok(x >= 0 && x <= 100, n); }
});
test('dimulai dari yang sudah tampil, sisanya acak tanpa ada yang terlewat', () => {
  for (let k = 0; k < 6; k++) { const u = urutan(k, 6); assert.equal(u[0], k); assert.deepEqual([...u].sort(), [0, 1, 2, 3, 4, 5]); }
  assert.notDeepEqual(urutan(0, 6, () => 0), urutan(0, 6, () => .99));
});
