import assert from 'node:assert/strict';
import test from 'node:test';
import { LAMAN, alamatTerbit, bisaJemput, simpananSah } from '../src/laman.js';

test('alamat terbit dikenali, dan penyamarnya tidak', () => {
  assert.equal(alamatTerbit('https://disuruhsabar.covatom.com/?a=1'), 'https://disuruhsabar.covatom.com/'); assert.equal(alamatTerbit('https://disuruhsabar.covatom.com.jahat.id/'), null); assert.equal(alamatTerbit('http://localhost:5173/'), null);
  assert.equal(LAMAN, 'chalidade.github.io/simulator-game');
});
test('simpanan hanya dijemput dari alamat baru', () => { assert.equal(bisaJemput('https://disuruhsabar.covatom.com/'), true); assert.equal(bisaJemput('https://chalidade.github.io/simulator-game/'), false); assert.equal(bisaJemput('http://localhost/'), false); });
test('hanya simpanan game ini yang diterima', () => {
  const hari = JSON.stringify({ s: { hari: 4 } }); assert.deepEqual(simpananSah({ 'gang-sempit-hari-1': hari, lain: 'x', 'gang-sempit-mutu': 'auto', 'gang-sempit-kasar': 1 }), [['gang-sempit-hari-1', hari], ['gang-sempit-mutu', 'auto']]);
  for (const x of [null, {}, { 'gang-sempit-hari-1': 'rusak' }, { 'gang-sempit-hari-1': '{}' }]) assert.equal(simpananSah(x), null);
});
