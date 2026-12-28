import assert from 'node:assert/strict';
import test from 'node:test';
import { ASAL_BIASA, BAWAAN, EFEK, JUMLAH_BAWAAN, ONGKOS, UTANG_KAMPUNG, berangkat, periksaAsal } from '../src/asal.js';
import { ATUR, BARANG, ORANG } from '../src/data.js';
import { ADEGAN, JEDA } from '../src/pembuka-data.js';
import { cariKejadian } from '../src/kejadian.js';
import { Hari } from '../src/state.js';
import { isiKoper } from '../src/babak.js';

const pergi = (asal) => { const g = new Hari(); g.acak = () => .5; berangkat(g, asal); return g; };
const tidur = (g, n = 1) => { while (n--) { g.s.sewa.status = 'lunas'; g.tamat(); g.besok(); } return g; };

test('ongkos mengubah uang, utang, dan sehat; barang yang tidak dipilih tinggal di kampung', () => {
  const a = pergi({ ongkos: 'tetangga', bawa: ['bekal', 'legalisir', 'ricecooker'] }).s, b = pergi({ ongkos: 'kerja', bawa: ['foto', 'kipas', 'bekal'] }).s;
  assert.ok(a.uang > ATUR.uang && a.utang[0][1] > a.uang - ATUR.uang && !a.koper.includes('kipas') && a.koper.includes('legalisir') && a.koper.includes('ktp'));
  assert.ok(b.uang < ATUR.uang && b.sehat === ATUR.sehat - 1 && !b.utang.length); assert.ok(a.koper.length <= 12);
  assert.ok(Object.keys(BAWAAN).every((id) => BARANG[id])); assert.ok(Object.values(BAWAAN).every((b) => ORANG[b.siapa]));
});
test('Bang Jek dibayar pakai uang atau pakai tenaga', () => {
  const n = pergi(ASAL_BIASA).s, b = pergi({ ...ASAL_BIASA, jek: 'bayar' }).s, t = pergi({ ...ASAL_BIASA, jek: 'tolak' }).s;
  assert.equal(n.uang - b.uang, EFEK.jek.bayar); assert.equal(b.tenaga, n.tenaga); assert.equal(n.tenaga - t.tenaga, EFEK.jek.capek); assert.equal(t.uang, n.uang);
});
test('pilihan rusak di simpanan diganti yang biasa', () => {
  assert.deepEqual(periksaAsal(null), ASAL_BIASA); assert.deepEqual(periksaAsal({ ongkos: 'x', bawa: ['kipas', 'kipas', 'y'], jek: 'z' }), ASAL_BIASA);
});
test('barang bawaan terasa di hari berikutnya', () => {
  const tanpa = tidur(pergi({ ongkos: 'kerja', bawa: ['legalisir', 'bekal', 'jashujan'] })), nasi = tidur(pergi({ ongkos: 'kerja', bawa: ['ricecooker', 'kipas', 'foto'] }));
  assert.equal(nasi.s.tenaga - tanpa.s.tenaga, EFEK.ricecooker + EFEK.kipas);
  const x = tidur(pergi({ ongkos: 'kerja', bawa: ['ricecooker', 'kipas', 'foto'] }), 6), y = tidur(pergi({ ongkos: 'kerja', bawa: ['ricecooker', 'kipas', 'bekal'] }), 6), a = x.s.sehat, b = y.s.sehat; tidur(x); tidur(y); assert.equal(x.s.hari, 8); assert.equal((x.s.sehat - a) - (y.s.sehat - b), 1);
  const k = cariKejadian('hujan'), i = k.pilih.findIndex((p) => p.akibat.basah), h = tanpa.s.sehat; tanpa.kejadianAcak(k, i); assert.equal(tanpa.s.sehat, h); const q = nasi.s.sehat; nasi.kejadianAcak(k, i); assert.equal(nasi.s.sehat, q - 1);
});
test('kabar dari kampung datang, dan berhenti kalau utangnya lunas; pilihannya ikut ke Season 2', () => {
  const g = tidur(pergi({ ongkos: 'tetangga', bawa: ASAL_BIASA.bawa }), 5), isi = () => g.s.kantor.surat.filter((m) => /Tetangga|Kalender/.test(m.teks)).length; assert.equal(isi(), 1);
  g.s.uang = 900; g.lunasi(g.s.utang.findIndex(([n]) => n === UTANG_KAMPUNG)); tidur(g, 7); assert.equal(isi(), 1);
  g.s.ending = 'pas'; assert.equal(isiKoper(g).asal.ongkos, 'tetangga');
});
test('naskah video: urut, semua tokohnya dikenal, dan dua jeda untuk memilih', () => {
  assert.deepEqual(ADEGAN.filter((a) => a.jeda).map((a) => a.jeda), ['ongkos', 'bawa']); assert.ok(JEDA.ongkos && JEDA.bawa);
  for (const a of ADEGAN) { assert.ok(a.id && a.lama > 0); let t = -1; for (const [d, siapa, teks] of a.teks ?? []) { assert.ok(d > t && d < a.lama && ORANG[siapa] && teks, a.id); t = d; } }
  const lama = ADEGAN.filter((a) => !a.cabang).reduce((n, a) => n + a.lama, 0); assert.ok(lama > 85 && lama < 145, `${lama} detik`);
  for (const id of Object.keys(ONGKOS)) assert.ok(ADEGAN.some((a) => a.cabang === id)); assert.equal(JUMLAH_BAWAAN, 3);
});
