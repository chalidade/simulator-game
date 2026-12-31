import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';

const akar = new URL('../', import.meta.url), berkas = readdirSync(new URL('perabot/', akar)).filter((n) => n.startsWith('adegan-'));
const isi = Object.fromEntries(berkas.map((n) => { const b = readFileSync(new URL(`perabot/${n}`, akar)); return [n.slice(7, -4), new Set(JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12))).materials.map((m) => m.name))]; }));
test('berkas perabot adegan tetap ringan', () => { assert.equal(berkas.length, 6); for (const n of berkas) assert.ok(statSync(new URL(`perabot/${n}`, akar)).size < 1.8e6, n); });
test('perabot yang dipanggil adegan memang ada di berkasnya', () => {
  let n = 0; for (const f of readdirSync(new URL('src/', akar)).filter((f) => f.endsWith('.js'))) for (const [, b, p] of readFileSync(new URL(`src/${f}`, akar), 'utf8').matchAll(/aset\([^'`]{1,40}'(\w+)\.([\w-]+)'/g)) { n++; assert.ok(isi[b]?.has(p), `${f}: ${b}.${p}`); }
  assert.ok(n > 30);
});
