import assert from 'node:assert/strict';
import test from 'node:test';
import { JUMLAH_SLOT, buatSimpanan } from '../src/simpanan.js';
import { Hari, VERSI, awal } from '../src/state.js';

function alat(batas = Infinity) { const k = new Map(); return { k, getItem: (n) => k.get(n) ?? null, removeItem: (n) => k.delete(n), setItem(n, v) { if ([...k.values()].join('').length + v.length > batas) throw new Error('penuh'); k.set(n, v); } }; }
const keadaan = (hari, isi) => ({ s: { ...awal(), hari, ...isi }, x: 1, z: 2, h: 0 });

test('slot diisi, ditimpa, dibaca lagi, dan dikosongkan', () => {
  const a = buatSimpanan(alat(), VERSI, () => 5); assert.equal(a.ada(), false); assert.equal(a.slot().length, JUMLAH_SLOT);
  a.simpan(2, keadaan(3)); a.simpan(2, keadaan(4, { uang: 90 })); assert.equal(a.slot()[1].s.uang, 90); assert.equal(a.slot()[1].pada, 5); assert.equal(a.slot()[0], null); assert.equal(a.ada(), true);
  a.hapus(2); assert.equal(a.ada(), false);
});
test('simpanan tidak ikut berubah waktu permainannya berlanjut, dan bisa dimainkan lagi', () => {
  const a = buatSimpanan(alat(), VERSI), g = new Hari(); g.s.hari = 3; a.catatAwal({ s: g.s, x: 0, z: 0, h: 0 }); g.s.uang = 1; g.s.cerita.q = { contoh: 'ya' };
  const d = a.awal()[0]; assert.equal(d.s.uang, awal().uang); assert.equal(d.s.cerita.q, undefined); const h = new Hari(d.s); h.tamat(); assert.equal(h.besok(), true); assert.equal(h.s.hari, 4);
});
test('pagi tiap hari urut, dan hari yang diulang menimpa yang lama', () => {
  const a = buatSimpanan(alat(), VERSI); for (const h of [10, 2, 31]) a.catatAwal(keadaan(h)); a.catatAwal(keadaan(2, { uang: 7 })); assert.deepEqual(a.awal().map((d) => d.s.hari), [2, 10, 31]); assert.equal(a.awal()[0].s.uang, 7);
});
test('simpanan rusak atau dari versi lain dianggap kosong, dan penyimpanan penuh dilaporkan', () => {
  const g = alat(); g.k.set('gang-sempit-slot-1', '{rusak'); g.k.set('gang-sempit-slot-2', JSON.stringify(keadaan(2, { versi: VERSI - 1 }))); assert.equal(buatSimpanan(g, VERSI).ada(), false); assert.equal(buatSimpanan(alat(10), VERSI).simpan(1, keadaan(1)), false);
});
test('ending yang ditemukan dicatat sekali', () => { const a = buatSimpanan(alat(), VERSI); a.temukan('pas'); a.temukan('pas'); a.temukan('naik'); assert.deepEqual(a.endingku(), ['pas', 'naik']); });
