import assert from 'node:assert/strict';
import test from 'node:test';
import { bacaTangga, buatTangga } from '../src/tangga-mutu.js';

const napas = () => new Promise((r) => setTimeout(r, 0));
const LANCAR = { telat: 0, kode: .3, lama: 1.5, hz: 60 }, LAMBAT = { telat: .6, kode: .5, lama: 2.5, hz: 60 };
function buat(awal = bacaTangga(null, 3), lain = {}) {
  const pindah = [], isi = [], t = buatTangga({ awal, atas: 3, boleh: () => true, pindah: async (n) => { pindah.push(n); }, simpan: (d) => isi.push(d), jam: () => 1000, ...lain });
  return { t, pindah, isi, beri: async (u, n) => { let r; for (let i = 0; i < n; i++) { r = t.nilai(u); await napas(); } return r; } };
}
test('HP kuat: naik dari Low sampai Ultra satu demi satu, dan yang terbukti kuat diingat', async () => {
  const { t, pindah, isi, beri } = buat(); assert.equal(t.tingkat, 0); await beri(LANCAR, 5); assert.deepEqual(pindah, []); await beri(LANCAR, 150);
  assert.deepEqual(pindah, [1, 2, 3]); assert.equal(isi.at(-1).tingkat, 3); assert.equal(bacaTangga(JSON.stringify(isi.at(-1)), 3).tingkat, 3);
});
test('tingkat baru tersendat: kembali, tidak dicoba lagi, dan boleh dicoba lagi sesudah beberapa hari', async () => {
  const { t, pindah, isi, beri } = buat(); await beri(LANCAR, 14); assert.equal(t.tingkat, 1); await beri(LANCAR, 1); assert.equal(await beri(LAMBAT, 1), true); assert.equal(t.tingkat, 1); await beri(LAMBAT, 1);
  assert.equal(t.tingkat, 0); await beri(LANCAR, 200); assert.deepEqual(pindah, [1, 0]); const s = JSON.stringify(isi.at(-1)); assert.equal(bacaTangga(s, 3, 2000).batas, 0); assert.equal(bacaTangga(s, 3, 9e8).batas, 3);
});
test('sesudah lama kuat lalu panas: turun satu tingkat, satu sendatan sebentar tidak dihitung', async () => {
  const { t, beri } = buat({ tingkat: 2, batas: 2, kapan: 0 }); await beri(LAMBAT, 2); await beri(LANCAR, 1); await beri(LAMBAT, 2); assert.equal(t.tingkat, 2); await beri(LAMBAT, 1); assert.equal(t.tingkat, 1);
});
test('tidak naik kalau dikunci di 30, kode sibuk, sedang tidak pantas, atau Low sudah dikurangi', async () => {
  for (const [u, lain] of [[{ ...LANCAR, hz: 30 }], [{ ...LANCAR, kode: .8 }], [LANCAR, { boleh: () => false }]]) { const { pindah, beri } = buat(undefined, lain); await beri(u, 60); assert.deepEqual(pindah, []); }
  const { t, pindah, beri } = buat(); t.berhenti(); assert.equal(await beri(LAMBAT, 3), false); await beri(LANCAR, 60); assert.deepEqual(pindah, []);
});
test('gagal menyiapkan: tetap di tingkat lama. Simpanan rusak: mulai dari Low', async () => {
  const { t, pindah, beri } = buat(undefined, { pindah: async () => false }); await beri(LANCAR, 60); assert.equal(t.tingkat, 0); assert.deepEqual(pindah, []);
  for (const s of ['x', 'null', '{"tingkat":9}', '{"tingkat":"1"}']) assert.equal(bacaTangga(s, 3).tingkat, 0);
});
