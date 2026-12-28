import test from 'node:test';
import assert from 'node:assert/strict';
import { ORANG } from '../src/data.js';
import { KEJADIAN_WNI } from '../src/kejadian-wni.js';
import { BERDIAM, OBROLAN, SAPAAN, kafe, nasiGoreng, warteg } from '../src/keseharian.js';
import { ORANG_GEDUNG } from '../src/isi-gedung.js';
import { BAKUL } from '../src/jajanan.js';
import { Hari } from '../src/state.js';

const mulai = (jam = 12) => { const g = new Hari(); g.s.menit = jam * 60; g.acak = () => .1; return g; };
const kata = (n) => n.baris.every(([o, t]) => ORANG[o] && t);

test('kafe dan nasi goreng: semua pilihan jalan, duduk kedua kali dikenai biaya', () => {
  for (const buat of [kafe, nasiGoreng, warteg]) for (const [i] of buat(mulai()).pilihan.entries()) { const n = buat(mulai()), r = n.pilihan[i].aksi?.(); assert.ok(kata(n)); if (r) assert.ok(kata(r)); }
  const g = mulai(), duduk = () => kafe(g).pilihan[1].aksi(), u = g.s.uang; duduk(); assert.equal(g.s.uang, u); duduk(); assert.equal(g.s.uang, u - 10);
  kafe(g).pilihan[2].aksi(); assert.equal(g.s.uang, u + 35); assert.ok(kafe(g).pilihan[2].kunci);
  assert.equal(kafe(mulai(3)).pilihan, undefined);
});

test('dua puluh dua kejadian warga: cicilan beras jadi utang, dan yang harus dipilih tidak bisa dilewati', () => {
  assert.equal(KEJADIAN_WNI.length, 22); const g = mulai(), k = KEJADIAN_WNI.find((x) => x.id === 'paylater_beras'), u = g.s.uang; g.kejadianAcak(k, 0); assert.deepEqual(g.s.utang.at(-1), ['Beras paylater', 95]); assert.equal(g.s.uang, u);
});

test('obrolan warga menyesuaikan tempat, jam, dan kabar pemain', () => {
  const g = mulai(), ada = (teks, t, j) => OBROLAN.some(([s, a]) => a.includes(teks) && (!s || s(g, t, j)));
  assert.ok(ada('Cabai', 'pasar', 8)); assert.ok(!ada('Cabai', 'halte', 8)); assert.ok(!ada('dorong motor', null, 12)); g.s.acak.hasil.mogok = 0; assert.ok(ada('dorong motor', null, 12));
  for (const [s] of SAPAAN) assert.equal(typeof s(g, null, 12), 'boolean');
});
test('tidak ada dua orang yang berdiri atau duduk di tempat yang sama pada jam yang sama', () => {
  const orang = [...[...BERDIAM, ...BAKUL].flatMap((k) => k.di.map(([x, z]) => ({ x, z, jam: k.jam }))), ...ORANG_GEDUNG], bareng = (a, b) => a.jam.some(([m, n]) => b.jam.some(([p, q]) => m < q && p < n));
  orang.forEach((a, i) => { for (const b of orang.slice(0, i)) if (Math.hypot(a.x - b.x, a.z - b.z) < .5) assert.ok(!bareng(a, b), `bertumpuk di ${a.x.toFixed(1)}, ${a.z.toFixed(1)}`); });
});
