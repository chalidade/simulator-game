import test from 'node:test';
import assert from 'node:assert/strict';
import { JENIS } from '../src/quest.js';
import { ketTanda, rupaTanda, urutTanda } from '../src/tanda.js';

test('tanda: quest utama dan sampingan beda rupa dan tulisan, tempat biasa polos', () => {
  assert.notEqual(rupaTanda('utama'), rupaTanda('sampingan')); assert.equal(rupaTanda('misi'), rupaTanda('sampingan')); assert.equal(rupaTanda(undefined), 'arah'); assert.equal(rupaTanda('makan'), 'arah');
  assert.notEqual(JENIS.utama.warna, JENIS.misi.warna); assert.notEqual(JENIS.utama.nama, JENIS.misi.nama); assert.equal(ketTanda('utama', 57), 'Quest utama, 57 m'); assert.equal(ketTanda('misi', 52), 'Quest sampingan, 52 m'); assert.equal(ketTanda(undefined, 9), '9 m');
});
test('tanda: yang utama selalu di depan', () => {
  assert.deepEqual(urutTanda([['a', 0, 0, 'sampingan'], ['b', 0, 0], ['c', 0, 0, 'utama']]).map((t) => t[0]), ['c', 'a', 'b']);
});
