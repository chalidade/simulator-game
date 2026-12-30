import test from 'node:test';
import assert from 'node:assert/strict';
import { SIARAN, STASIUN, bolehSiar, pilihSiaran } from '../src/radio-data.js';
import { Hari } from '../src/state.js';

const cari = (id) => SIARAN.find((r) => r.id === id);

test('tiap stasiun selalu punya siaran, dimulai dengan pembuka, iklan tiap yang ketiga', () => {
  for (const st of STASIUN.slice(1)) for (const jam of [6, 12, 20, 23.5]) { const g = new Hari(); g.s.menit = jam * 60; const sudah = new Set(); for (let i = 0; i < 30; i++) { const r = pilihSiaran(st.id, g, sudah, i); assert.ok(r, `${st.id} ${jam}`); sudah.add(r.id); if (i === 0) assert.equal(r.jenis, 'pembuka'); if (i % 3 === 2 && i > 8) assert.equal(r.jenis, 'iklan'); assert.ok([st.id, 'semua'].includes(r.stasiun)); } }
});

test('berita menyebut perbuatan pemain sekali, dan hanya kalau memang terjadi', () => {
  const g = new Hari(); assert.equal(bolehSiar(cari('kb-preman'), g), false); g.s.preman.menang = 1; assert.equal(bolehSiar(cari('kb-preman'), g), true);
  const sudah = new Set(); assert.equal(pilihSiaran('kabar', g, sudah, 1).id, 'kb-preman'); sudah.add('kb-preman'); assert.notEqual(pilihSiaran('kabar', g, sudah, 2).id, 'kb-preman');
  assert.equal(bolehSiar(cari('kb-banjir'), g), false); assert.equal(bolehSiar(cari('kb-buron'), g), false); g.s.buron = { curiga: 0 }; assert.equal(bolehSiar(cari('kb-buron'), g), true);
});

test('kabar cuaca dan tanggal hanya disiarkan pada waktunya, dan siaran tidak cepat berulang', () => {
  const g = new Hari(); g.s.menit = 16 * 60; assert.equal(bolehSiar(cari('sg-hujan'), g), true); assert.equal(pilihSiaran('senggol', g, new Set(), 1).id, 'sg-hujan'); g.s.menit = 9 * 60; assert.equal(bolehSiar(cari('sg-hujan'), g), false);
  g.s.hari = 12; g.s.menit = 18 * 60; assert.equal(bolehSiar(cari('kb-banjir'), g), true); g.s.hari = 14; assert.equal(bolehSiar(cari('kb-banjir'), g), false); assert.equal(bolehSiar(cari('kb-usai-banjir'), g), true); g.s.hari = 25; assert.equal(bolehSiar(cari('kb-3'), g), true);
  const h = new Hari(); h.s.menit = 11 * 60; for (const st of STASIUN.slice(1)) { const sudah = new Set(); let n = 0; for (let i = 0; i < 12; i++) { const r = pilihSiaran(st.id, h, sudah, i); if (sudah.has(r.id)) n++; sudah.delete(r.id); sudah.add(r.id); } assert.ok(n <= 1, `${st.id}: ${n} siaran terulang dari dua belas`); }
});
