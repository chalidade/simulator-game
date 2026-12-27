import test from 'node:test';
import assert from 'node:assert/strict';
import { Hari } from '../src/state.js';
import { KAS, STIKER, UPAH_TEMPEL, depanStiker, jumlahStiker, sobek } from '../src/stiker.js';
import { GEDUNG, kotakGedung } from '../src/gedung-data.js';
import { jalanDi } from '../src/peta.js';

const sampai = (g, n) => { let r; while (jumlahStiker(g) < n) r = sobek(g, jumlahStiker(g)); return r; };
test('tiga puluh stiker, letak dan tulisannya berbeda, dan orangnya tidak berdiri di dalam bangunan atau di jalan', () => {
  assert.equal(STIKER.length, 30); assert.equal(new Set(STIKER.map((s) => s[4])).size, 30); const kotak = GEDUNG.flatMap(kotakGedung);
  STIKER.forEach((s, i) => { const [x, z] = depanStiker(i); assert.ok(!kotak.some((b) => b.h > .3 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1), `${i} di ${x}, ${z}`); assert.equal(jalanDi(x, z), undefined, `${i}`); });
});
test('satu stiker hanya bisa disobek sekali, dan tersimpan', () => { const g = new Hari(); assert.ok(sobek(g, 3)); assert.equal(sobek(g, 3), null); assert.equal(jumlahStiker(new Hari(structuredClone(g.s))), 1); });
test('sepuluh stiker mengundang tawaran: menempel dibayar tapi nama turun, melawan mengundang preman', () => {
  const buat = () => { const g = new Hari(), r = sampai(g, 10); return [g, r, g.s.uang, g.s.nama]; };
  { const [g, r, u, n] = buat(); r.pilihan[0].aksi(); assert.equal(g.s.uang, u + UPAH_TEMPEL); assert.ok(g.s.nama < n); }
  { const [g, r, , n] = buat(); r.pilihan[1].aksi(); assert.ok(g.s.nama > n); assert.ok(g.s.preman.dendam > g.s.menit); }
});
test('semuanya disobek: dapat uang kas', () => { const g = new Hari(); sampai(g, 29); const u = g.s.uang; sampai(g, 30); assert.equal(g.s.uang, u + KAS); });
