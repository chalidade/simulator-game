import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { ENDING } from '../src/babak.js';
import { penutup } from '../src/data.js';
import { Hari } from '../src/state.js';
import { POSTER, angkaPoster, idPoster, namaPoster } from '../src/poster.js';

test('tiap ending punya poster, dan judul di poster sama dengan judul di layar', () => {
  for (const [id, e] of Object.entries(ENDING)) assert.equal(namaPoster(id).toLowerCase(), e.judul.toLowerCase(), id);
  const g = new Hari(); g.s.uang = 1746; g.kabur(); assert.equal(g.s.ending, 'buronan'); assert.equal(idPoster(g.s), 'kabur'); assert.equal(namaPoster('kabur'), penutup(g)[0]);
});
test('poster berutang mendahulukan utangnya', () => { assert.deepEqual(angkaPoster('berutang', 'a', 'b', 'c')[0], ['Utang', 'b']); assert.deepEqual(angkaPoster('tangan', 'a', 'b', 'c')[0], ['Uang', 'a']); });
test('nama gambar di folder poster cocok dengan salah satu ending', () => {
  for (const f of readdirSync(new URL('../poster/', import.meta.url)).filter((n) => !n.endsWith('.md'))) assert.ok(POSTER[f.replace(/\.(jpg|png|webp)$/, '')], f);
});
