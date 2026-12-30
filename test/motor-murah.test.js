import test from 'node:test';
import assert from 'node:assert/strict';
import { MOTOR_MURAH } from '../src/motor-murah.js';
import { MODEL } from '../src/motor.js';
import { QUEST_JALAN } from '../src/jalan.js';
import { DATAR } from '../src/peta.js';

test('empat motor tanpa pelat berjajar di trotoar Tepi kali, dekat tempat bertemunya', () => {
  const { di, r, orang } = QUEST_JALAN.find((q) => q.id === 'motor').titik, kali = DATAR.find((d) => d.nama === 'Jalan Inspeksi Kali'), tepi = kali.p - kali.l / 2; assert.equal(MOTOR_MURAH.length, 4);
  for (const [nama, , x, z] of MOTOR_MURAH) { assert.ok(MODEL[nama]); assert.ok(z + 1 < tepi && z - 1 > -117, 'di trotoar, tidak menembus pagar'); assert.ok(Math.hypot(x - di[0], z - di[1]) < r); }
  for (let i = 1; i < 4; i++) assert.ok(MOTOR_MURAH[i][2] - MOTOR_MURAH[i - 1][2] >= .9);
  for (const [, dx, dz] of orang) assert.ok(di[1] + dz < tepi, 'penjualnya tidak berdiri di jalan'); assert.ok(di[1] < tepi);
});
