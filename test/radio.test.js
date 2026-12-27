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
