import test from 'node:test';
import assert from 'node:assert/strict';
import { ADEGAN, MAKAM, diajakJaga, ingatMakam, ketemuJumadi, lolosJumadi, makamTerbuka, questMakam, ruasHilang } from '../src/makam-data.js';
import { ORANG } from '../src/data.js';
import { daftarQuest } from '../src/quest.js';
import { Hari } from '../src/state.js';

const hari = (n = 6, jam = 20) => { const g = new Hari(); g.s.hari = n; g.s.menit = jam * 60; g.s.sewa.status = 'lunas'; g.s.uang = 100; g.s.nama = 5; return g; };
test('terbuka malam hari mulai hari kelima, dan tampil di peta', () => {
  assert.ok(makamTerbuka(hari())); assert.ok(!makamTerbuka(hari(4))); assert.ok(!makamTerbuka(hari(6, 15))); const g = hari(6, 15); assert.equal(questMakam(g).nanti, true); assert.ok(daftarQuest(hari()).some((q) => q.nama === MAKAM.nama)); g.s.buron = { curiga: 0 }; assert.equal(questMakam(g), null);
});
test('tiap pilihan punya akibat sendiri, dan punya adegan penutup', () => {
  const H = [0, 1, 2, 3].map((i) => { const g = hari(); let isi; const n = ketemuJumadi(g, (t) => { isi = t; }, false).pilihan[i].aksi(); for (const [s, t] of n.baris) { assert.ok(ORANG[s]); assert.ok(t); } n.selesai(); assert.ok(isi); assert.ok(ADEGAN[g.s.misi.makam]); assert.ok(ingatMakam(g)); assert.equal(questMakam(g), null); return g.s; });
  assert.deepEqual(H.map((s) => s.misi.makam), ['serah', 'lepas', 'upah', 'jual']); const [serah, lepas, upah, jual] = H; assert.ok(jual.uang > serah.uang && jual.nama < lepas.nama && jual.jejakKotor === 2); assert.ok(upah.nama > serah.nama && serah.nama > lepas.nama);
  const g = hari(); g.s.nama = 1; assert.ok(ketemuJumadi(g, () => {}).pilihan[2].kunci);
});
test('menolak atau kehilangan pencurinya tidak buntu', () => {
  const g = hari(); lolosJumadi(g); assert.ok(!makamTerbuka(g)); g.s.hari++; assert.ok(makamTerbuka(g)); let c; const n = diajakJaga(g, (x) => { c = x; }); n.pilihan[1].aksi().pilihan[1].aksi().selesai(); assert.equal(c, 'tolak'); assert.equal(ruasHilang(g), 6);
});
test('pagarnya pulih kalau besinya dikembalikan', () => { const g = hari(); assert.ok(ruasHilang(g) > 0); ketemuJumadi(g, () => {}).pilihan[1].aksi(); assert.equal(ruasHilang(g), 0); });
