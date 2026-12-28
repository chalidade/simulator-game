import test from 'node:test';
import assert from 'node:assert/strict';
import { ATUR, CAT_JALAN, SOPIR_JALAN, mobilJalan, parkiran } from '../src/data.js';
import { Hari } from '../src/state.js';
import { jarakBadan } from '../src/cegat.js';

test('mobil rampasan tersimpan sebagai satu nomor', () => {
  for (const j of [0, 1]) CAT_JALAN.forEach((c, k) => SOPIR_JALAN.forEach((s, n) => { const p = parkiran(mobilJalan(j, k, n)); assert.deepEqual(p.rupa, [j ? 'mobil-keluarga' : 'mobil-hatchback', c]); assert.equal(p.besok, s.besok); assert.ok(p.bensin > 20 && p.harga > 0); }));
});
test('merampas mobil: langsung dikejar, nama jatuh, polisi menyusul mencari', () => {
  const g = new Hari(), nama = g.s.nama; let baru = false; g.addEventListener('curian', (e) => { baru ||= e.baru; }); g.rampasMobil(mobilJalan(1, 2, 0), { x: 1, z: 2, h: 0 });
  assert.ok(baru && g.mobilCurian() && g.s.curian.dicari && g.s.maling.dikenali); assert.ok(g.s.nama < nama); assert.equal(g.s.buronPada, g.s.menit + ATUR.rampas.lapor);
  g.tertangkap(false); assert.ok(g.s.tanda.sel, 'perampas mobil langsung ditahan'); assert.equal(g.s.curian, null);
});
test('jarak dihitung dari badan mobil, bukan dari tengahnya', () => { const c = { x: 0, z: 0, h: Math.PI / 2, l: 4, w: 1.8 }; assert.ok(Math.abs(jarakBadan(c, 3, 0) - 1) < 1e-9); assert.ok(Math.abs(jarakBadan(c, 0, 1.9) - 1) < 1e-9); assert.equal(jarakBadan(c, 0, 0), 0); });
