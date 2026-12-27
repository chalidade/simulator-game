import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { GEDUNG, LEPAS, MUAT, kotakGedung, perluDetail, teras } from '../src/gedung-data.js';
import { TEMPAT, jalanDi, petak } from '../src/peta.js';

test('tiap bangunan punya berkas jauh, dan yang bisa didekati punya berkas detail yang ringan', () => {
  for (const { nama } of GEDUNG) { assert.ok(statSync(new URL(`../gedung/${nama}_jauh.glb`, import.meta.url)).size < 250e3, nama); const u = new URL(`../gedung/${nama}.glb`, import.meta.url); if (nama !== 'menara-kaca') assert.ok(existsSync(u) && statSync(u).size < 1.5e6, nama); }
});
test('tidak ada bangunan yang berdiri di badan jalan', () => {
  for (const g of GEDUNG) for (const b of kotakGedung(g)) for (const x of [b.x0, b.x1]) for (const z of [b.z0, b.z1]) assert.equal(jalanDi(x, z), undefined, `${g.nama} di ${x.toFixed(1)}, ${z.toFixed(1)}`);
});
test('bangunan tidak menembus rumah kotak yang tidak digantikan', () => {
  const kapling = GEDUNG.map((g) => g.ganti).filter(Boolean), rumah = petak().rumah.filter((r) => !kapling.some(([a, b, c, d]) => r.x0 > a && r.x1 < b && r.z0 > c && r.z1 < d));
  for (const g of GEDUNG) for (const b of kotakGedung(g)) for (const r of rumah) assert.ok(b.x1 < r.x0 + .3 || b.x0 > r.x1 - .3 || b.z1 < r.z0 + .3 || b.z0 > r.z1 - .3, `${g.nama} menembus rumah di ${r.x0.toFixed(1)}, ${r.z0.toFixed(1)}`);
});
test('yang dekat dimuat, yang ditinggal dilepas, dan tidak bolak-balik di batasnya', () => {
  const kosong = new Set(), g = GEDUNG.find((o) => o.nama === 'ruko-hook');
  assert.ok(perluDetail(g.x, g.z, kosong).includes('ruko-hook')); assert.equal(perluDetail(...TEMPAT.gang.di, kosong)[0], 'warung-bu-tini');
  const tengah = [g.x + (MUAT + LEPAS) / 2, g.z]; assert.ok(!perluDetail(...tengah, kosong).includes('ruko-hook')); assert.ok(perluDetail(...tengah, new Set(['ruko-hook'])).includes('ruko-hook'));
  assert.ok(!perluDetail(g.x + LEPAS + 1, g.z, new Set(['ruko-hook'])).includes('ruko-hook'));
});
test('undakan toko naik selangkah demi selangkah', () => {
  const g = GEDUNG.find((o) => o.nama === 'toko-lama'); assert.equal(teras(g.x, g.z - 5, 0), 0); const a = teras(g.x, g.z - 1.7, 0), b = teras(g.x, g.z - .5, a); assert.ok(a > .2 && a < .26); assert.ok(b > a && b < .5); assert.equal(teras(g.x, g.z - .5, 0), a);
});
