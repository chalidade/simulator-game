import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { MAKAM } from '../src/makam-data.js';
import { AC_DALAM, DI_TEMBOK, GEDUNG, PRINTILAN, LEPAS, MUAT, kotakGedung, kursiGedung, perluDetail, teras } from '../src/gedung-data.js';
import { KASIR } from '../src/keseharian.js';
import { TEMPAT, jalanDi, petak } from '../src/peta.js';

test('tiap bangunan punya berkas jauh, dan yang bisa didekati punya berkas detail yang ringan', () => {
  for (const { nama } of GEDUNG) { assert.ok(statSync(new URL(`../gedung/${nama}_jauh.glb`, import.meta.url)).size < 250e3, nama); const u = new URL(`../gedung/${nama}.glb`, import.meta.url); if (nama !== 'menara-kaca') assert.ok(existsSync(u) && statSync(u).size < 2.3e6, nama); }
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
  assert.ok(perluDetail(g.x, g.z, kosong).includes('ruko-hook')); assert.equal(perluDetail(2, -3, kosong)[0], 'warung-bu-tini');
  const tengah = [g.x + (MUAT + LEPAS) / 2, g.z]; assert.ok(!perluDetail(...tengah, kosong).includes('ruko-hook')); assert.ok(perluDetail(...tengah, new Set(['ruko-hook'])).includes('ruko-hook'));
  assert.ok(!perluDetail(g.x + LEPAS + 1, g.z, new Set(['ruko-hook'])).includes('ruko-hook'));
});
test('undakan toko naik selangkah demi selangkah', () => {
  const g = GEDUNG.find((o) => o.nama === 'toko-lama'); assert.equal(teras(g.x, g.z - 5, 0), 0); const a = teras(g.x, g.z - 1.7, 0), b = teras(g.x, g.z - .5, a); assert.ok(a > .2 && a < .26); assert.ok(b > a && b < .5); assert.equal(teras(g.x, g.z - .5, 0), a);
});
test('bangunan yang bisa dimasuki: ada jalan dari trotoar ke kasirnya, dan kursinya di dalam denah', () => {
  for (const [nama, dari, ke] of [['warteg', [-21, 81.4], KASIR.warteg], ['kedai-kopi', [28.1, 14.2], KASIR.kafe], ['minimarket', [-129.3, 2.4], KASIR.toko]]) {
    const kotak = GEDUNG.flatMap(kotakGedung).filter((b) => b.h > .3), bebas = (x, z) => !kotak.some((b) => x > b.x0 - .28 && x < b.x1 + .28 && z > b.z0 - .28 && z < b.z1 + .28), K = .1, antre = [[0, 0]], lihat = new Set(['0,0']); let sampai = false;
    while (antre.length && !sampai) { const [i, j] = antre.shift(), x = dari[0] + i * K, z = dari[1] + j * K; if (Math.hypot(x - ke[0], z - ke[1]) < .5) sampai = true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${i + a},${j + b}`; if (!lihat.has(k) && Math.hypot(i + a, j + b) < 200 && bebas(x + a * K, z + b * K)) { lihat.add(k); antre.push([i + a, j + b]); } } }
    assert.ok(sampai, nama); assert.ok(kursiGedung(nama).length > 3);
  }
});

test('barang kecil tidak di jalan dan tidak menembus bangunan, dan yang di tembok berada di gang', () => {
  const kotak = GEDUNG.flatMap(kotakGedung);
  for (const [n, x, z, , a, b] of PRINTILAN) { for (const [p, q] of [[x - a, z - b], [x + a, z + b]]) assert.equal(jalanDi(p, q), undefined, `${n} di jalan`); assert.ok(!kotak.some((r) => x + a > r.x0 && x - a < r.x1 && z + b > r.z0 && z - b < r.z1), `${n} ${x}, ${z} menembus bangunan`); }
  const { gang } = petak(); for (const [n, l] of Object.entries(DI_TEMBOK)) for (const [x, z, s] of l) assert.ok(gang.some(([a, b, c, d]) => x - s * .3 > a && x - s * .3 < b && z > c && z < d), `${n} ${x}, ${z}`); assert.ok(AC_DALAM.length);
});
test('jalur lari pencuri makam lewat celah gapura', () => {
  const kotak = kotakGedung(GEDUNG.find((g) => g.nama === 'gapura-makam')); for (const l of Object.values(MAKAM.lari)) for (let i = 1; i < l.length; i++) for (let t = 0; t <= 1; t += .01) { const x = l[i - 1][0] + (l[i][0] - l[i - 1][0]) * t, z = l[i - 1][1] + (l[i][1] - l[i - 1][1]) * t; assert.ok(!kotak.some((r) => x > r.x0 - .25 && x < r.x1 + .25 && z > r.z0 - .25 && z < r.z1 + .25), `${x}, ${z}`); }
});
