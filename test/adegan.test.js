import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { BAPAK, GUN, RANI, RUMAH } from '../src/adegan-teks.js';
import { DIALOG, ORANG } from '../src/data.js';
import { ADEGAN } from '../src/pembuka-data.js';
import { BUKA, TUTUP } from '../src/misi-suasana.js';
import { Hari } from '../src/state.js';

const SUARA = JSON.parse(readFileSync('suara/daftar.json')), baca = (f) => readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8');
/** Semua [siapa, kalimat] di dalam sebuah naskah. */
const kalimat = (x) => (Array.isArray(x) && x.length === 2 && typeof x[1] === 'string' ? [x] : Object.values(x).flatMap(kalimat));

test('adegan: penuturnya dikenal, dan yang diucapkan punya rekaman', () => {
  const l = [RUMAH, RANI, BAPAK, GUN, BUKA, TUTUP].flatMap(kalimat); assert.ok(l.length > 50);
  for (const [siapa, teks] of l) { if (siapa === null) continue; assert.ok(ORANG[siapa], siapa); const s = SUARA[`${siapa}|${teks}`]; assert.ok(s && existsSync(`suara/${s.berkas}`), `belum ada suaranya: ${siapa}|${teks}`); }
  for (const a of ADEGAN) for (const [, siapa, teks] of a.teks ?? []) if (siapa !== 'layar') assert.ok(SUARA[`${siapa}|${teks}`], teks);
});

test('adegan yang dipasang di percakapan memang ada naskahnya', () => {
  const nama = ['data', 'cerita', 'babak', 'jalan'].flatMap((f) => [...baca(f).matchAll(/(?:adegan|sesudah): '([\w-]+)'/g)].map((m) => m[1])); assert.ok(nama.length >= 14);
  for (const n of nama) { if (n === 'misi-tali' || n.startsWith('kisah-')) continue;      // kisah-: diperiksa di kisah.test.js
    if (n.startsWith('gun')) { assert.ok(GUN[n], n); continue; } const [, hari, cara = 'buka'] = n.split('-'); assert.ok(RUMAH[hari]?.[cara]?.length && RUMAH[hari].kos, n); }
});

test('telepon malam pertama: adegannya mengikuti jawaban pemain', () => {
  for (const [i, cara] of [[0, 'baik'], [1, 'jujur']]) { const g = new Hari(), n = DIALOG.telepon(g); assert.equal(n.adegan, 'rumah-1'); assert.equal(n.pilihan[i].aksi().sesudah, `rumah-1-${cara}`); assert.equal(g.s.tanda.ibu, cara); }
});
