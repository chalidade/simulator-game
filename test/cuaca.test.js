import test from 'node:test';
import assert from 'node:assert/strict';
import { cuacaPada, hujanHari, LEMBAP } from '../src/cuaca.js';

test('hujan turun di sebagian hari, tidak di pagi hari', () => {
  const l = Array.from({ length: 31 }, (_, i) => hujanHari(i + 1)), n = l.filter(Boolean).length;
  assert.ok(n >= 9 && n <= 21, `${n} hari hujan`);
  for (const h of l) if (h) assert.ok(h.mulai >= 13 && h.usai < 24 && h.usai > h.mulai + .5);
});
test('jalan tetap basah sesudah hujan, lalu mengering pelan', () => {
  const { usai } = hujanHari(1), a = cuacaPada(1, usai + .1), b = cuacaPada(1, usai + 2), c = cuacaPada(1, usai + 5);
  assert.equal(a.hujan, 0); assert.ok(a.basah > .9 && b.basah < a.basah && b.basah > c.basah); assert.ok(Math.abs(c.basah - LEMBAP) < 1e-9);
  assert.deepEqual(cuacaPada(1, 9), { hujan: 0, basah: LEMBAP, mendung: 0 });
});
