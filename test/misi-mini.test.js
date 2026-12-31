import test from 'node:test';
import assert from 'node:assert/strict';
import { MINI, lapakBuka, titikMini } from '../src/misi-mini.js';
import { KEJADIAN_ACAK as KEJADIAN } from '../src/kejadian.js';
import { TANTANGAN } from '../src/tantangan-data.js';
import { titikCerita } from '../src/cerita.js';
import { ORANG } from '../src/data.js';
import { Hari } from '../src/state.js';

const hari = (h, jam) => { const g = new Hari(); g.s.hari = h; g.s.menit = jam * 60; g.s.uang = 100; return g; }, titik = (g, id) => titikMini(g).find((t) => t.id === `mini-${id}`);
const main = (g, id, menang) => { const n = titik(g, id).node(g), o = n.pilihan.find((p) => p.main); assert.ok(TANTANGAN[o.main]); g.coba = { menang }; const h = o.aksi(); g.coba = null; return h; };

test('misi mini terbuka di hari dan jamnya, dan ikut di daftar titik cerita', () => {
  assert.ok(titik(hari(5, 10), 'jambret')); assert.ok(!titik(hari(5, 18), 'jambret')); assert.ok(!titik(hari(10, 10), 'jambret')); assert.ok(titik(hari(9, 20), 'begal')); assert.ok(!titik(hari(3, 20), 'begal')); assert.ok(titik(hari(5, 18), 'kaleng')); assert.ok(titikCerita(hari(9, 20)).some((t) => t.id === 'mini-begal'));
  for (const t of [titik(hari(5, 10), 'jambret'), titik(hari(9, 20), 'begal'), titik(hari(5, 18), 'kaleng')]) { assert.equal(t.wajib, false); assert.ok(ORANG[t.siapa]); }
});

test('kalah tidak menutup misinya: orangnya datang lagi besok', () => {
  for (const [id, h, j] of [['jambret', 5, 10], ['begal', 9, 20]]) { const g = hari(h, j), n = main(g, id, false); assert.ok(n.baris.length && !n.pilihan); assert.ok(!titik(g, id)); g.s.hari++; g.s.menit = j * 60; assert.ok(titik(g, id), id); }
});

test('setiap akhir misi mini jalan, dicatat sekali, dan pembicaranya dikenal', () => {
  for (const [id, h, j] of [['jambret', 5, 10], ['begal', 9, 20]]) for (let i = 0; i < 3; i++) { const g = hari(h, j), n = main(g, id, true); assert.equal(n.pilihan.length, 3); const a = n.pilihan[i].aksi(); for (const [s] of [...n.baris, ...a.baris]) assert.ok(s === 'layar' || ORANG[s], s); assert.ok(g.s.misi.mini[id]); assert.ok(!titik(g, id)); assert.ok(g.s.uang >= 100); }
});

test('lapak tembak kaleng: paling banyak tiga kali sehari, dan lapaknya tetap berdiri', () => {
  const g = hari(5, 18); for (let i = 0; i < MINI.kaleng.maks; i++) { const n = main(g, 'kaleng', i === 0); if (i === 0) n.pilihan[0].aksi(); } assert.ok(!titik(g, 'kaleng')); assert.ok(lapakBuka(g)); assert.equal(g.s.uang, 100 - 3 * MINI.kaleng.taruhan + MINI.kaleng.hadiah); g.s.hari++; g.s.menit = 1080; assert.ok(titik(g, 'kaleng'));
});

test('kejadian jalan yang dimainkan: kalau kalah, akibat gagalnya yang dipakai', () => {
  const k = KEJADIAN.find((q) => q.id === 'sales'), i = k.pilih.findIndex((p) => p.main), g = hari(5, 10); g.coba = { menang: false }; g.kejadianAcak(k, i); assert.equal(g.s.uang, 65); assert.ok(g.s.acak.gagal.sales); const m = hari(5, 10); m.coba = { menang: true }; m.kejadianAcak(k, i); assert.equal(m.s.uang, 100); assert.ok(!m.s.acak.gagal?.sales);
  for (const q of KEJADIAN) for (const p of q.pilih) if (p.gagal) { assert.ok(p.main, q.id); assert.ok(p.gagal.jawab && p.gagal.akibat, q.id); }
});
