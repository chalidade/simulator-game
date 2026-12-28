import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { BERDIAM, OBROLAN, SAPAAN } from '../src/keseharian.js';
import { CERITA_JALAN, SUARA_JALAN, TERIAKAN, suaraPasangan, suaraSapaan } from '../src/obrolan-data.js';
import { jalanDi } from '../src/peta.js';

test('obrolan di jalan: pembicaranya sesuai, muat di gelembung, dan tidak kosong tanpa kata kasar', () => {
  for (const c of CERITA_JALAN) { assert.ok(c.siapa.every((s) => SUARA_JALAN.includes(s))); assert.ok(c.baris.every(([i, t]) => c.siapa[i] && t.length < 120), c.baris[0][1]); }
  for (const pasang of [['l', 'l'], ['p', 'p'], ['l', 'p']]) { const l = CERITA_JALAN.filter((c) => !c.kasar && !c.bila && c.siapa.length === 2 && [c.siapa, [...c.siapa].reverse()].some((s) => s.every((x, i) => x[0] === pasang[i]))); assert.ok(l.length >= 4, `${pasang}: ${l.length}`); }
  for (const nada of ['bijak', 'capek', 'marah', 'acak']) assert.ok(CERITA_JALAN.filter((c) => c.nada === nada).length >= 9, nada);
});
test('yang berdiri mengobrol tidak di badan jalan', () => { for (const [x, z] of BERDIAM[0].di) assert.equal(jalanDi(x, z), undefined, `${x}, ${z}`); });
test('teriakan selalu ada pilihannya walau kata kasar dimatikan', () => { for (const [apa, l] of Object.entries(TERIAKAN)) for (const j of apa === 'jalan' ? ['l'] : ['l', 'p']) assert.ok(l.some(([s, , k]) => !k && s[0] === j), `${apa} ${j}`); });
test('semua obrolan di jalan ada rekamannya', () => {
  const D = JSON.parse(readFileSync(new URL('../suara/daftar.json', import.meta.url))), bisa = (t) => t.replace(/\([^)]*\)/g, '').trim(), semua = [...CERITA_JALAN.flatMap((c) => c.baris.map(([i, t]) => [c.siapa[i], t])), ...Object.values(TERIAKAN).flat(), ...OBROLAN.flatMap(([, a, b]) => { const s = suaraPasangan(a); return [[s[0], a], [s[1], b]]; }), ...SAPAAN.map(([, a]) => [suaraSapaan(a), a])].filter(([, t]) => bisa(t));
  const hilang = semua.filter(([s, t]) => !D[`${s}|${t}`]).map(([s, t]) => `${s}|${t}`); assert.deepEqual(hilang, []); for (const [s, t] of semua) assert.ok(existsSync(new URL(`../suara/${D[`${s}|${t}`].berkas}`, import.meta.url)));
});
