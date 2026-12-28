import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { NAMA_DERET, pilihDeret } from '../src/deret-data.js';
import { jalanDi, petak } from '../src/peta.js';

const muka = (r) => ({ u0: r.x0, u1: r.x1, w: r.hadap > 0 ? r.z1 : r.z0, s: r.hadap, d: r.z1 - r.z0, toko: r.toko });

test('berkas deretan ada dan bentuk jauhnya kecil', () => {
  for (const n of NAMA_DERET) { assert.ok(statSync(new URL(`../deret/${n}.glb`, import.meta.url)).size < 700e3, n); assert.ok(statSync(new URL(`../deret/${n}_jauh.glb`, import.meta.url)).size < 40e3, n); }
});
test('hampir semua rumah di kota dapat bentuk baru, tidak gepeng, dan tetap di kaplingnya', () => {
  const semua = petak().rumah; let ganti = 0;
  for (const r of semua) { const l = pilihDeret(muka(r)); if (l.length) ganti++; for (const b of l) { assert.ok(NAMA_DERET.includes(b.nama)); assert.ok(b.x > r.x0 && b.x < r.x1 && b.z >= r.z0 - .01 && b.z <= r.z1 + .01); assert.equal(jalanDi(b.x, b.z), undefined); const [x, , z] = b.skala; assert.ok(x > .7 && x < 1.36 && z > .7 && z < 1.4, `${b.nama} ${b.skala}`); } }
  assert.ok(ganti / semua.length > .9, `${ganti} dari ${semua.length}`);
});
test('pilihannya sama tiap kali, dan papan nama menempel di muka ruko', () => {
  const o = { u0: 10, u1: 15, w: 14, s: -1, d: 9, toko: true }; assert.deepEqual(pilihDeret(o), pilihDeret(o));
  for (const s of [1, -1]) for (const tukar of [false, true]) for (let u = 0; u < 60; u += 5) for (const b of pilihDeret({ ...o, u0: u, u1: u + 5, s }, tukar)) if (b.papan) { const maju = (tukar ? b.papan.x : b.papan.z) - 14, u2 = tukar ? b.papan.z : b.papan.x; assert.ok(maju * s > .05 && maju * s < .2); assert.ok(u2 > u && u2 < u + 5); }
});
