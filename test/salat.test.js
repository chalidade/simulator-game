import test from 'node:test';
import assert from 'node:assert/strict';
import { Hari } from '../src/state.js';
import { SALAT, WAKTU, cocokSalat, doaSalat } from '../src/salat-data.js';

const mulai = (jam) => { const g = new Hari({ simpan: null, kabar() {} }); g.s.hari = 4; g.s.menit = jam * 60; g.s.uang = 50; g.s.sewa.status = 'lunas'; return g; };
test('waktu salat berurutan dan jamaahnya ada di awal waktu', () => { WAKTU.forEach(([, a, b], i) => { assert.equal(SALAT[i][0], a); assert.ok(SALAT[i][1] <= b); if (i) assert.ok(WAKTU[i - 1][2] <= a); }); });
test('tiap waktu bisa salat sekali, berjamaah di awal waktu lalu sendirian', () => {
  const g = mulai(12.1); assert.deepEqual(cocokSalat(g), { id: 1, nama: 'zuhur', jamaah: true }); g.salat(cocokSalat(g)); assert.equal(cocokSalat(g), null); g.s.menit = 16.5 * 60; assert.equal(cocokSalat(g).jamaah, false); g.s.menit = 9 * 60; assert.equal(cocokSalat(g), null); g.s.hari++; g.s.menit = 12.1 * 60; assert.ok(cocokSalat(g));
});
test('salat ketiga membuka cerita penghuni kamar 3, dan kotak amal cuma menaikkan nama sekali sehari', () => {
  const g = mulai(12.1); g.s.salat = { hari: 3, sudah: [], total: 2 }; const n = g.salat(cocokSalat(g)); assert.ok(n.baris.some(([, t]) => /kamar nomor 3/.test(t))); const nama = g.s.nama; n.pilihan[1].aksi(); n.pilihan[1].aksi(); assert.equal(g.s.nama, nama + 1); assert.equal(g.s.uang, 30);
});
test('doanya mengikuti perbuatan pemain', () => { const g = mulai(12); const biasa = doaSalat(g); g.s.maling.dirampas = 1; assert.notEqual(doaSalat(g), biasa); assert.match(doaSalat(g), /rampas/); });
