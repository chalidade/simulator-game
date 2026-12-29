import test from 'node:test';
import assert from 'node:assert/strict';
import { Hari } from '../src/state.js';
import { ORANG } from '../src/data.js';
import { PESAN, nasib } from '../src/ponsel-data.js';
import { JUMLAH_MOMEN, MOMEN, TINGKAT } from '../src/momen.js';

const pagi = (s = {}) => { const g = new Hari(); g.s.sewa.status = 'jalan'; Object.assign(g.s, s); return g; };
const sampai = (g, jam) => g.lewat(jam * 60 - g.s.menit);

test('pesan datang sesuai hari dan jam, sekali saja', () => {
  const g = pagi(); sampai(g, 6.9); assert.equal(g.s.pesan.length, 0);
  sampai(g, 7.1); sampai(g, 12); assert.deepEqual(g.s.pesan.map((m) => m.id), ['rt_1']); assert.equal(g.belumDibaca(), 1);
  sampai(g, 20.1); assert.deepEqual(g.s.pesan.map((m) => m.id), ['rt_1', 'suara_1', 'ibu_1']);
});
test('membalas dan mendiamkan sama-sama ada akibatnya', () => {
  const g = pagi(); sampai(g, 20.1); const a = g.s.dekat.ibu ?? 0; g.balasPesan('ibu_1', 0); g.balasPesan('ibu_1', 1); assert.equal(g.s.dekat.ibu, a + 1);
  const h = pagi(); h.s.dekat.ibu = 3; sampai(h, 20.1); h.tamat(); assert.equal(h.s.dekat.ibu, 2);
});
test('penipu mengambil uang, sekali', () => {
  const g = pagi({ hari: 3, uang: 250 }); sampai(g, 12.1); g.balasPesan('penipu_3', 0); assert.equal(g.s.uang, 50); assert.ok(g.s.tanda.tertipu);
});
test('semua pesan punya pengirim dan balasan', () => { for (const p of PESAN) { assert.ok(ORANG[p.dari], p.id); if (!p.suara) assert.ok(p.balas.length >= 2 && p.balas.length <= 4, p.id); } });
test('momen lengkap, dan akibatnya tercatat', () => {
  assert.equal(MOMEN.length, 16); assert.equal(JUMLAH_MOMEN, 16); assert.equal(new Set(MOMEN.map((m) => m.id)).size, MOMEN.length);
  for (const m of MOMEN) { assert.ok(m.pilih.length >= 2 && typeof m.bangun === 'function', m.id); assert.ok(TINGKAT[m.langka] && m.foto.length === 7 && m.takarir.length < 60 && (ORANG[m.siapa] || m.siapa === 'layar'), m.id); m.pilih.forEach((p, i) => { const g = pagi({ uang: 100 }); g.kejadianAcak(m, i); assert.equal(g.s.momen.temu[m.id], i); assert.ok(!(m.id in g.s.acak.hasil)); }); }
});
test('kalimat hari selalu jadi', () => { const g = pagi(); assert.match(nasib(g), /^Hari 1: .+\.$/); g.tamat(); assert.match(nasib(g), /utang Rp/); });
