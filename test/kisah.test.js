import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
globalThis.document ??= { querySelector: () => null, baseURI: 'http://localhost/' };
const { KATA_KISAH } = await import('../src/adegan-kisah.js'), { DICARI } = await import('../src/ui.js').catch(() => ({})), { DIALOG } = await import('../src/data.js'), { Hari } = await import('../src/state.js'), { pagi } = await import('../src/cerita.js');
const src = new URL('../src/', import.meta.url), baca = (f) => readFileSync(new URL(f, src), 'utf8');

test('tiap adegan cerita yang dipanggil memang ada, dan tiap yang ada dipakai', () => {
  const isi = baca('adegan-kisah.js').split('const isi = {')[1].split('};')[0], ada = (k) => new RegExp(`(^|[\\s'])${k}'?\\s*[:,]`, 'm').test(isi), dipanggil = new Set();
  for (const f of readdirSync(src).filter((f) => f.endsWith('.js') && f !== 'adegan-kisah.js')) { const t = baca(f); for (const [, n] of t.matchAll(/'kisah-([a-z-]+)'/g)) dipanggil.add(n); for (const [, n] of t.matchAll(/tampil\('([a-z-]+)'/g)) dipanggil.add(n); }
  dipanggil.delete(''); assert.ok(dipanggil.size > 20); for (const n of dipanggil) { assert.ok(ada(n), `adegannya tidak ada: ${n}`); assert.ok(KATA_KISAH[n], `kalimatnya tidak ada: ${n}`); } for (const n in KATA_KISAH) assert.ok(dipanggil.has(n), `tidak pernah diputar: ${n}`);
});
test('ditangkap, dikepung, dan diusir memanggil adegannya di tengah percakapan', () => {
  const g = new Hari(); assert.equal(DIALOG.ditangkap(g).sesudah, 'kisah-borgol'); assert.equal(DIALOG.ditangkap(g, true).baris[DIALOG.ditangkap(g, true).sesudahBaris - 1][0], 'polisi');
  g.s.curian = { i: 0, bensin: 50, dicari: true }; const t = DIALOG.tertangkap(g); assert.equal(t.sesudah, 'kisah-kepung'); assert.equal(t.pilihan[0].aksi().sesudah, 'kisah-ronda'); g.s.ditangkap = 1; assert.equal(DIALOG.tertangkap(g).pilihan[0].aksi().sesudah, undefined);
  for (const hari of [5, 13]) { const h = new Hari(); h.s.hari = hari; h.s.kemarin = {}; h.s.rumah.usir = hari; assert.equal(pagi(h).adegan, 'kisah-usir', hari); h.s.rumah.usir = 0; assert.notEqual(pagi(h).adegan, 'kisah-usir'); }
});
test('tiap tingkat dicari punya tulisannya', () => { if (DICARI) { assert.equal(DICARI.length, 6); assert.equal(new Set(DICARI).size, 6); } else assert.match(baca('ui.js'), /export const DICARI = \['', '[^']+', '[^']+', '[^']+', '[^']+', '[^']+'\]/); });
