import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { kurang } from '../tools/periksa-glb.mjs';

const baca = (f) => readFileSync(new URL(`../${f}`, import.meta.url)), orang = baca('karakter/ibu-kos.glb'), motor = baca('vendor/kendaraan/motor-matic.glb');
const ganti = (b, a, c) => { const d = Buffer.from(b); let i = d.indexOf(a); assert.ok(i > 0); while (i > 0) { d.write(c, i); i = d.indexOf(a, i + 1); } return d; };
test('berkas yang utuh diterima, yang cacat ditolak dengan alasannya', () => {
  assert.equal(kurang(orang, orang, 3e6), null); assert.equal(kurang(motor, motor, 4e6), null);
  assert.match(kurang(orang, orang, 1e5), /terlalu besar/); assert.throws(() => kurang(orang, orang.subarray(0, 5000), 3e6), /utuh/);
  assert.match(kurang(orang, ganti(orang, '"Hips"', '"Hipz"'), 3e6), /tulang hilang: Hips/); assert.match(kurang(motor, ganti(motor, '"Steer"', '"Stear"'), 4e6), /bagian hilang: Steer/);
});
