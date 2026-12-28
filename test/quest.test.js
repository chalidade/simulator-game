import test from 'node:test';
import assert from 'node:assert/strict';
import { besok, daftarQuest } from '../src/quest.js';
import { Hari } from '../src/state.js';

const hari = (n, jam = 9) => { const g = new Hari(); g.s.hari = n; g.s.menit = jam * 60; g.s.sewa.status = 'lunas'; return g; };
test('setiap hari, pagi sampai malam, selalu ada satu petunjuk cerita utama yang punya tempat', () => {
  for (let n = 1; n <= 31; n++) for (const jam of [6, 9, 14, 16, 20, 23]) { const l = daftarQuest(hari(n, jam)); assert.ok(l.some((q) => q.jenis === 'utama' && q.di), `hari ${n} jam ${jam}`); for (const q of l) { assert.ok(q.nama && q.ket, q.nama); assert.doesNotMatch(q.ket, /undefined|NaN|null/); } }
});
test('barang curian menunjukkan bengkel dan tempat asalnya', () => {
  const g = hari(2); g.s.curian = { i: 0, x: 0, z: 0, h: 0, asal: [10, 20], bensin: 50 }; const l = daftarQuest(g).map((q) => q.nama); assert.ok(l.some((n) => n.startsWith('Jual'))); assert.ok(l.some((n) => n.startsWith('Kembalikan')));
});
test('buronan hanya diberi jalan keluar, tidak ditawari kerja', () => { const g = hari(5); g.s.buron = { curiga: 0 }; const l = daftarQuest(g); assert.ok(!l.some((q) => q.jenis === 'kerja')); assert.equal(l.filter((q) => q.jenis === 'utama').length, 2); });
test('layar tutup hari menyebut cerita dan sewa berikutnya', () => { assert.match(besok(hari(26)).cerita, /hari ke-28/); assert.match(besok(hari(6)).tagihan, /sewa/); });
