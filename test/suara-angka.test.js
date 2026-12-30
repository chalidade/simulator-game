import assert from 'node:assert/strict';
import test from 'node:test';
globalThis.document ??= { querySelector: () => null, baseURI: 'http://localhost/' };
const { tanpaAngka } = await import('../src/suara.js'), { rp } = await import('../src/data.js'), { PENGHUNI, huni, ketukRumah, masukToko, rupaToko } = await import('../src/tetangga-data.js'), { alasan } = await import('../src/toko-sendiri.js'), { Hari } = await import('../src/state.js');

test('kalimat berjumlah uang memakai satu rekaman untuk semua jumlah', () => {
  for (const n of [0, 5, 35, 250, 1000, 1500, 12500]) assert.equal(tanpaAngka(`Kurang ${rp(n)}. Saya catat jadi utang, ya.`), 'Kurang Rp#. Saya catat jadi utang, ya.');
  assert.equal(tanpaAngka(`Tebusnya ${rp(55)}, paling lambat hari ke-12.`), 'Tebusnya Rp#, paling lambat hari ke-#.'); assert.equal(tanpaAngka('Bintangmu 4,5. Saya saja belum pernah segitu.'), 'Bintangmu #. Saya saja belum pernah segitu.');
});
test('tiap penghuni dan penjaga toko memakai suaranya sendiri, juga di jawaban berikutnya', () => {
  const siang = () => { const g = new Hari(); g.s.menit = 17 * 60; g.s.uang = 5000; g.s.tenaga = 100; return g; }, suara = (n, s) => n.baris.filter((b) => b[0] === s).map((b) => b[2]);
  for (let i = 0; i < 12; i++) { const n = ketukRumah(siang(), i), mau = `rumah-${PENGHUNI.indexOf(huni(i))}`; for (const v of [...suara(n, 'pintu'), ...suara(n.pilihan.filter(Boolean)[0].aksi(), 'pintu')]) assert.equal(v, mau); }
  for (const n of [1, 3]) for (const v of suara(masukToko(siang(), 1, n, 'Toko'), 'penjagatoko')) assert.equal(v, `toko-${rupaToko(n)}`);
  assert.ok(!/Bapak|Istri/.test([1, 4].map((i) => alasan(i, 0)).join())); assert.match(alasan(4, 3), /Istri/);
});
