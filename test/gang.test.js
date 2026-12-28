import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { BERKAS_GANG, RUMAH_GANG } from '../src/deret-data.js';
import { TEMPAT_HEWAN, arahLari } from '../src/hewan.js';
import { HEWAN } from '../src/karakter-baru.js';
import { jalanDi } from '../src/peta.js';

const ada = (f) => existsSync(new URL(`../${f}`, import.meta.url));

test('rumah gang: berkasnya kecil, nomornya lengkap dan tidak kembar', () => {
  for (const n of BERKAS_GANG) assert.ok(statSync(new URL(`../deret/rumah-gang-${n}.glb`, import.meta.url)).size < 400e3, n);
  assert.deepEqual(RUMAH_GANG.map((r) => r.no).filter(Boolean).sort(), ['1', '12', '12A', '12B', '2', '3', '5', '6', '7', '8']);
});
test('rumah gang berdiri rapat, tidak bertumpuk, dan pintunya di muka rumahnya sendiri', () => {
  const L = { bata: 1.75, kayu: 1.75, warung: 1.85 };
  for (const x of [-1.7, 1.7]) {
    const l = RUMAH_GANG.filter((r) => r.x === x).map((r) => ({ ...r, w: L[r.bentuk] * Math.abs(r.skala[0]) })).sort((a, b) => a.z - b.z);
    for (const [i, r] of l.entries()) { if (i) assert.ok(r.z - r.w >= l[i - 1].z + l[i - 1].w - .01); assert.ok(Math.abs(r.pintu[1] - r.z) < r.w && Math.abs(r.pelat[2] - r.z) < r.w); assert.ok(Math.abs(r.skala[0]) > .7 && Math.abs(r.skala[0]) < 1.35); }
  }
});
test('hewan: berkasnya ada, bisa makan dan berjalan, dan tidak bertempat di jalan raya', () => {
  for (const h of TEMPAT_HEWAN) {
    assert.ok(HEWAN.includes(h.nama) && ada(`karakter/${h.nama}.glb`), h.nama); assert.ok(!jalanDi(...h.di), h.nama);
    const b = readFileSync(new URL(`../karakter/${h.nama}.glb`, import.meta.url)), gerak = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12))).animations.map((a) => a.name); for (const k of ['Idle', 'Walk', 'Run', 'Eat', ...(h.gerak ? [h.gerak] : [])]) assert.ok(gerak.includes(k), `${h.nama} ${k}`);
    if (h.ikut !== undefined) assert.ok(TEMPAT_HEWAN[h.ikut]);
  }
});
test('hewan menjauh dari pemain, tapi pulang kalau sudah kejauhan', () => {
  assert.equal(arahLari({ x: 1, z: 0 }, { x: 0, z: 0 }, [0, 0], 2), Math.PI / 2);
  assert.equal(arahLari({ x: 9, z: 0 }, { x: 8, z: 0 }, [0, 0], 2), -Math.PI / 2);
});
