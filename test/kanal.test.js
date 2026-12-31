import assert from 'node:assert/strict';
import test from 'node:test';
import { susunKanal } from '../src/kanal.js';

test('potongan kanal bersambung tanpa celah di kedua tepi kali', () => {
  const { potongan, tiang } = susunKanal(), LEBAR = { lurus: 8, outlet: 8, dok: 6, tangga: 5.55, 'pintu-air': 4.2 };
  for (const h of [0, Math.PI]) { const l = potongan.filter((p) => p.h === h); assert.ok(l.length > 30); for (let i = 1; i < l.length; i++) assert.ok(Math.abs(l[i].tengah - l[i - 1].tengah - (LEBAR[l[i].nama] + LEBAR[l[i - 1].nama]) / 2) < 1e-6, `${l[i - 1].nama} ke ${l[i].nama}`); }
  assert.ok(tiang.length > 0);
});
