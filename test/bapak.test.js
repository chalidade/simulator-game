import assert from 'node:assert/strict';
import test from 'node:test';
import { isiKoper } from '../src/babak.js';
import { JEJAK, JUMLAH_JEJAK, SIMPANG, TEORI, jejakku, pagiJejak, tanyaTeori, teoriku, titikJejak } from '../src/bapak.js';
import { pagi, titikCerita } from '../src/cerita.js';
import { ORANG } from '../src/data.js';
import { daftarQuest } from '../src/quest.js';
import { Hari } from '../src/state.js';

const hari = (h, j = 12) => { const g = new Hari(); g.s.hari = h; g.s.menit = j * 60; g.s.sewa.status = 'lunas'; g.s.tanda.kenalIda = true; return g; };
const periksa = (baris) => { for (const [siapa, teks] of baris) assert.ok((ORANG[siapa] || siapa === 'layar') && teks.length, siapa); };

test('tiap persimpangan memberi satu jejak dan menutup yang satunya', () => {
  for (const k of SIMPANG) for (const n of [0, 1]) {
    const g = hari(k.hari[0], k.jam[0]), t = titikCerita(g).find((q) => q.id === 'jejak'); assert.equal(t.nama, k.nama); assert.ok(daftarQuest(g).some((q) => q.nama === k.nama));
    const node = t.node(g); periksa(node.baris); assert.equal(node.pilihan.length, 3); periksa(node.pilihan[n].aksi().baris); assert.deepEqual(jejakku(g), [[k.a, k.b][n][1]]); assert.equal(titikJejak(g).length, 0);
  }
  for (const k of SIMPANG) for (let h = 1; h <= 31; h++) assert.equal(titikJejak(hari(h, k.jam[0])).filter((t) => t.nama === k.nama).length, +(h >= k.hari[0] && h <= k.hari[1]));
});
test('tidak ada yang bisa memegang semua jejak, dan jejak pagi datang satu per satu', () => {
  const g = hari(31, 6); Object.assign(g.s.cerita, { q: { atap: 'pinjol', setoran: 'telusuri', bos: 'tolak' } }); g.s.misi.markas = 'salin';
  for (const k of SIMPANG) g.s.cerita.jejak = { ...g.s.cerita.jejak, [k.a[1]]: 5 };
  let n = jejakku(g).length; for (let i = 0; i < 12; i++) { periksa(pagiJejak(g)); assert.ok(jejakku(g).length - n <= 1); n = jejakku(g).length; } assert.equal(n, JUMLAH_JEJAK - SIMPANG.length);
  for (const id of jejakku(g)) assert.ok(JEJAK[id].judul && JEJAK[id].isi);
});
test('hari ke-31 pemain memilih teori, sekali, dan teorinya ikut ke koper', () => {
  for (const id of Object.keys(TEORI)) {
    const g = hari(31, 6), n = pagi(g), p = n.pilihan.find((q) => q.t === TEORI[id].t); assert.ok(n.baris.some(([, t]) => /menurutmu/.test(t))); periksa(p.aksi().baris); assert.match(teoriku(g), new RegExp(TEORI[id].pendek)); assert.equal(tanyaTeori(g), null);
    g.s.ending = 'pas'; const k = isiKoper(g); assert.equal(k.teori, id); assert.ok(Array.isArray(k.jejakBapak));
  }
  assert.ok(!pagi(hari(30, 6)).pilihan);
});
