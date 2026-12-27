import test from 'node:test';
import assert from 'node:assert/strict';
import { MAHIR, PENGARUH, majuMahir, tingkatMahir } from '../src/mahir.js';
import { ATUR, DIALOG, hargaTini } from '../src/data.js';
import { Hari } from '../src/state.js';

test('tingkat naik sekali di tiap batas, dan pengaruhnya tidak pernah berbalik', () => {
  for (const id of Object.keys(MAHIR)) { const g = new Hari(), naik = []; g.addEventListener('mahir', (e) => naik.push(e.tingkat)); const n = MAHIR[id].naik[4] / 200; for (let i = 0; i < 210; i++) { g.latih(id, n); const m = majuMahir(g.s, id); assert.ok(m >= 0 && m <= 1); } assert.deepEqual(naik, [1, 2, 3, 4, 5]); assert.equal(tingkatMahir(g.s, id), 5); assert.equal(MAHIR[id].jadi.length, 5); }
  const s = new Hari().s; for (const f of Object.values(PENGARUH)) assert.equal(f(s), 1); s.mahir = { setir: 1e6, napas: 1e6, jaga: 1e6 }; assert.ok(PENGARUH.belok(s) > 1); for (const k of ['bensin', 'lari', 'luka']) assert.ok(PENGARUH[k](s) > .4 && PENGARUH[k](s) < 1);
});
test('lari dan bensin lebih hemat, naik motor melatih berkendara', () => {
  const a = new Hari(), b = new Hari(); b.s.mahir.napas = 1e6; for (const g of [a, b]) { g.s.sewa.status = 'lunas'; g.jalan(10, true); } assert.ok(b.s.tenaga > a.s.tenaga);
  for (const g of [a, b]) { g.s.motor.ada = true; g.s.bensin = 50; } b.s.mahir.setir = 1e6; a.jalanMotor(100); b.jalanMotor(100); assert.ok(Math.abs(a.s.bensin - (50 - 100 * ATUR.bensinPerMeter)) < 1e-9); assert.ok(b.s.bensin > a.s.bensin); assert.equal(a.s.mahir.setir, 100);
});
test('Bu Tini memberi harga langganan kepada yang akrab', () => {
  const g = new Hari(); g.s.uang = 100; assert.equal(hargaTini(g, 15), 15); g.s.dekat.tini = 3; assert.equal(hargaTini(g, 15), 13); g.s.dekat.tini = 5; assert.equal(hargaTini(g, 15), 12);
  const p = DIALOG.tini(g).pilihan.find((q) => q?.t.startsWith('Makan di sini')); assert.equal(p.harga, 12); p.aksi(); assert.equal(g.s.uang, 88);
});
test('kemampuan ikut ke hari berikutnya, dan simpanan lama tetap bisa dibuka', () => {
  const g = new Hari(); g.latih('napas', 500); g.s.tamat = true; g.besok(); assert.equal(g.s.mahir.napas, 500); const s = structuredClone(g.s); delete s.mahir; assert.equal(new Hari(s).s.mahir.setir, 0);
});
