import test from 'node:test';
import assert from 'node:assert/strict';
import { ORANG } from '../src/data.js';
import { Hari } from '../src/state.js';
import { HARTA } from '../src/atap.js';
import { TENDANGAN, ajakBola, bisaBola, catatanBola, tebakan, tendang } from '../src/bola-data.js';
import { TANGKAPAN, ajakMancing, gigit, sebutkan } from '../src/mancing-data.js';
import { rantaiTerbuka } from '../src/rantai.js';
import { letakJarum } from '../src/tangkas.js';

const mulai = (jam = 16) => { const g = new Hari(); g.s.menit = jam * 60; g.s.uang = 100; g.acak = () => .5; return g; }, kata = (n) => n.baris.every(([o, t]) => (o === 'layar' || ORANG[o]) && t);
const cari = (n, t) => n.pilihan.filter(Boolean).find((p) => p.t.includes(t));

test('tendangan: melebar, terlalu kuat, ditangkap, dan gol', () => {
  assert.equal(tendang(-.95, .6, 1).hasil, 'lebar'); assert.equal(tendang(.5, .98, -1).hasil, 'atas'); assert.equal(tendang(.6, .5, 1).hasil, 'tepis'); assert.equal(tendang(.6, .5, -1).hasil, 'gol'); assert.equal(tendang(0, .1, 0).hasil, 'tepis'); assert.equal(tendang(0, .6, 1).hasil, 'gol');
  let ke = 0; for (let i = 0; i < 100; i++) { let n = 0; ke += tebakan([1, 1, 1], () => [i / 100, (i * 37 % 100) / 100][n++]) === 1; } assert.ok(ke > 60, 'kiper hafal kebiasaan');      // selalu ke sisi yang sama makin mudah ditebak
  let gol = 0, n = 0; for (let a = -.75; a <= .75; a += .1) for (let k = .45; k < .8; k += .05) for (const s of [-1, 0, 1]) { n++; gol += tendang(a, k, s).hasil === 'gol'; } assert.ok(gol / n > .5 && gol / n < .8, `peluang ${gol / n}`);
});
test('jarum bolak-balik', () => { assert.equal(letakJarum(0, 1), 0); assert.equal(letakJarum(.5, 1), 1); assert.ok(Math.abs(letakJarum(.75, 1) - .5) < 1e-9); });
test('main bola: menang, kalah dengan taruhan, dan cerita Kakek', async () => {
  const g = mulai(); assert.ok(bisaBola(g)); assert.ok(!bisaBola(mulai(10)));
  let n = cari(ajakBola(g, async () => ({ gol: 4 })), 'yang kalah').aksi(); await n.adegan(); assert.ok(kata(n)); assert.equal(g.s.uang, 100); assert.equal(g.s.bola.menang, 1);
  n = cari(ajakBola(g, async () => ({ gol: 1 })), 'yang kalah').aksi(); await n.adegan(); assert.equal(g.s.uang, 88); assert.ok(n.baris.some(([o]) => o === 'kakek')); assert.equal(TENDANGAN, 5);
});
test('bola yang pernah dijual dari atap ditagih anak-anak', () => {
  const g = mulai(), b = HARTA.find((h) => h.id === 'bola').node(g, () => {}); cari(b, 'jual').aksi(); const n = ajakBola(g, null); assert.ok(!cari(n, 'Ikut')); cari(n, 'Mengaku').aksi(); assert.equal(catatanBola(g).asal, 'ganti'); assert.ok(cari(ajakBola(g, null), 'Ikut'));
});
test('memancing: tangkapan menurut lemparan, dan setiap nasib ikan jalan', async () => {
  const s = new Set(); for (let i = 0; i < 200; i++) s.add(gigit(.9, () => i / 200)); assert.equal(s.size, Object.keys(TANGKAPAN).length); for (let i = 0; i < 200; i++) assert.notEqual(gigit(.4, () => i / 200), 'gabus');
  assert.equal(sebutkan(['lele', 'lele', 'botol']), '2 ikan lele dan 1 botol plastik');
  for (const l of [[], ['sandal'], ['sapu'], ['lele', 'sapu', 'gabus']]) { const g = mulai(), n = ajakMancing(g, async () => l).pilihan[0].aksi(); assert.equal(g.s.uang, 95); await n.adegan(); assert.ok(kata(n)); for (const p of (n.pilihan ?? []).filter(Boolean)) assert.ok(kata(p.aksi())); }
});
test('ikan sapu-sapu yang dijual membuat warga sakit besoknya', async () => {
  const g = mulai(), n = ajakMancing(g, async () => ['sapu']).pilihan[0].aksi(); await n.adegan(); cari(n, 'siomay').aksi(); assert.ok(!rantaiTerbuka(g).some((k) => k.id === 'siomay_sakit')); g.s.hari++; assert.ok(rantaiTerbuka(g).some((k) => k.id === 'siomay_sakit'));
});
