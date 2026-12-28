import test from 'node:test';
import assert from 'node:assert/strict';
import { KATA_AKHIR, adeganAkhir } from '../src/adegan-akhir.js';
import { ENDING } from '../src/babak.js';

test('tiap ending punya adegan penutup, dan hari biasa tidak', () => {
  for (const id of Object.keys(ENDING)) { assert.equal(adeganAkhir({ ending: id, tanda: {} }), id); assert.ok(KATA_AKHIR[id]?.length >= 3, id); }
  assert.equal(adeganAkhir({ ending: 'buronan', tanda: { kabur: true } }), 'kabur'); assert.equal(adeganAkhir({ tanda: { sel: true } }), 'sel'); assert.equal(adeganAkhir({ tanda: { serah: true } }), 'sel'); assert.equal(adeganAkhir({ tanda: {} }), null);
});
test('kalimat penutup pendek dan satu maksud per kalimat', () => { for (const [id, l] of Object.entries(KATA_AKHIR)) for (const k of l) assert.ok(k.length < 80 && /[.]$/.test(k), `${id}: ${k}`); });
