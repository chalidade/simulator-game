import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { jendelaKeJalan } from '../src/api-dapur.js';
import { cariKejadian, titikKejadian } from '../src/kejadian.js';
import { TEGAK } from '../src/peta.js';

const jalan = TEGAK.find((d) => d.nama === 'Jalan Kenanga'), rumah = (nama, x, z, putar) => ({ nama, x, z, putar, skala: [1, 1, 1] });
const LETAK = [rumah('rumah-kampung-tradisional', 51, 0, 0), rumah('rumah-kampung-modern', 69, 40, Math.PI), rumah('rumah-padat-kampung', 51, 20, 0), rumah('rumah-kampung-modern', 20, 40, 0)];
test('apinya di jendela samping rumah yang menghadap Jalan Kenanga, dan pemain berdiri di trotoarnya', () => {
  const l = jendelaKeJalan(LETAK, jalan); assert.equal(l.length, 2);
  for (const t of l) { const j = Math.abs(t.x - jalan.p); assert.ok(j > jalan.l / 2 && j < jalan.l / 2 + 1.5); const kaca = t.x + Math.sin(t.h) * t.jendela.z, r = LETAK.find((q) => Math.abs(q.z - t.z) < 5); assert.ok(Math.abs(Math.abs(kaca - r.x) - 3.01) < 1e-6, 'kacanya di dinding rumahnya'); assert.ok(Math.abs(kaca - jalan.p) > j, 'rumahnya di belakang, bukan di jalan'); }
});
test('tanpa rumah yang cocok kejadiannya tidak muncul', () => {
  const k = cariKejadian('kompor'); assert.equal(titikKejadian(k, [60, 0], () => true, () => .5), null); assert.equal(titikKejadian(k, [60, 0], () => false, () => .5, LETAK), null); assert.ok(titikKejadian(k, [60, 0], () => true, () => .5, LETAK).jendela);
});
test('berkas perabot dapur tetap ringan', () => { assert.ok(statSync(new URL('../perabot/dapur.glb', import.meta.url)).size < 800e3); });
