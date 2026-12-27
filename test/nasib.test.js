import test from 'node:test';
import assert from 'node:assert/strict';
import { ATUR, DIALOG, ORANG } from '../src/data.js';
import { NASIB, denganNasib, dodiJaga, hargaCuci, hargaUdin, ingatNasib, motorYantoDitarik, nasibnya, warungTutup } from '../src/nasib-warga.js';
import { Hari } from '../src/state.js';

const mulai = (hari) => { const g = new Hari(); g.acak = () => .99; Object.assign(g.s, { hari, uang: 2000 }); g.s.sewa.status = 'lunas'; g.s.tanda.kenalIda = true; g.lewat(120); return g; };
const tidur = (g) => { g.s.makan = 3; g.tamat(); assert.ok(g.besok()); };
const tanya = (g, id) => denganNasib(g, id, { baris: [[id, 'x']], pilihan: [{ t: 'Pamit' }] }).pilihan.find((p) => /masalah/.test(p.t));

for (const [id, K] of Object.entries(NASIB).filter(([, K]) => K.pilih)) test(`nasib ${id}: dibantu dan dibiarkan berakhir berbeda`, () => {
  for (const cara of [0, 1, null]) {
    const g = mulai(K.hari - 1); assert.equal(tanya(g, id), undefined); tidur(g); g.lewat(180); assert.ok(g.s.pesan.some((p) => p.teks === K.kabar)); assert.ok(ORANG[K.dari]);
    const t = tanya(g, id); assert.ok(t); if (cara !== null) { g.s.tenaga = 90; const u = g.s.uang, m = g.s.menit, p = t.aksi().pilihan[cara]; assert.ok(!p.kunci); for (const [q] of p.aksi().baris) assert.ok(ORANG[q]); assert.ok(g.s.uang < u || g.s.menit > m, 'membantu ada harganya'); assert.equal(tanya(g, id), undefined); }
    while (g.s.hari < K.hari + 3) { g.s.uang = 2000; tidur(g); } const mau = cara === null ? 'biar' : 'baik'; assert.equal(nasibnya(g, id), mau); assert.equal(tanya(g, id), undefined); g.lewat(180); assert.ok(g.s.pesan.some((p) => p.teks === K[mau])); g.s.ending = 'pas'; assert.ok(ingatNasib(g).includes(K.akhir[mau === 'baik' ? 0 : 1]));
  }
});
test('nasib warga mengubah harga dan pilihanmu', () => {
  const g = mulai(26), n = (jadi) => { g.s.cerita.nasib = Object.fromEntries(Object.keys(NASIB).map((id) => [id, { jadi }])); }; const sewa = g.hargaSewa(), setoran = g.setoran();
  n('baik'); assert.ok(hargaCuci(g, 10) < 10 && hargaUdin(g, 60) < 60 && g.setoran() < setoran && dodiJaga(g) && !motorYantoDitarik(g)); assert.equal(g.hargaSewa(), sewa);
  n('biar'); assert.ok(hargaCuci(g, 10) > 10 && hargaUdin(g, 60) > 60 && !dodiJaga(g)); assert.equal(g.hargaSewa(), sewa + 50); g.lewat(18.5 * 60 - g.s.menit); assert.ok(warungTutup(g)); g.s.menit = 9 * 60; g.s.tanda.kenalYanto = true; assert.match(DIALOG.yanto(g).pilihan.filter(Boolean).find((p) => /Pinjam motor/.test(p.t)).kunci, /ditarik/); assert.equal(ATUR.usaha.upah.length, 3);
});
test('Dodi mengikuti pilihanmu di ceritanya', () => { for (const [q, mau] of [[{ slot: 'temani', dodi: 'ketemu' }, 'baik'], [{ slot: 'main', dodi: 'lunas' }, 'baik'], [{ slot: 'temani', dodi: 'biar' }, 'biar'], [{ slot: 'pinjam', dodi: 'ketemu' }, 'biar']]) { const g = mulai(23); g.s.cerita.q = q; tidur(g); assert.equal(nasibnya(g, 'dodi'), mau); } });
