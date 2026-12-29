import test from 'node:test';
import assert from 'node:assert/strict';
import { pisahLembar } from '../tools/glb-ringan.mjs';

test('lembar yang digambar dua sisi dipisah, supaya tidak saling menghapus waktu bentuknya disederhanakan', () => {
  const pos = new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), depan = [0, 1, 2, 0, 2, 3], belakang = [2, 1, 0, 3, 2, 0];
  assert.deepEqual(pisahLembar({ idx: new Uint32Array([...depan, ...belakang]), pos }), { biasa: [], lembar: depan });
  assert.deepEqual(pisahLembar({ idx: new Uint32Array(depan), pos }), { biasa: depan, lembar: [] });
});
