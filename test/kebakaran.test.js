import test from 'node:test';
import assert from 'node:assert/strict';
import { ADEGAN, API, TOLONG, bantuWati, bekasKebakaran, catatKebakaran, daftarTolong, ingatKebakaran, kebakaranNanti, kebakaranTerbuka, lewatkanKebakaran, poskoTerbuka, ringkasKebakaran, siapMenolong, terbangun, tolongSiapa } from '../src/kebakaran-data.js';
import { ORANG } from '../src/data.js';
import { HARI_MAIN } from '../src/hari-main.js';
import { misiTerbuka } from '../src/misi-data.js';
import { daftarQuest } from '../src/quest.js';
import { Hari } from '../src/state.js';

const hari = (n = 19, jam = 19) => { const g = new Hari(); g.s.hari = n; g.s.menit = jam * 60; g.s.sewa.status = 'lunas'; g.s.uang = 500; g.s.nama = 5; return g; };
const denganUsaha = (g, tingkat = 2) => { Object.assign(g.s.usaha, { jenis: 'kopi', tempat: 'gang', tingkat, langganan: 40 }); return g; };
test('terbuka malam tanggal 19, di hari yang dimainkan, dan tampil di peta', () => {
  assert.ok(HARI_MAIN.includes(API.hari)); assert.ok(API.posko.hari.every((n) => HARI_MAIN.includes(n))); const g = hari(); assert.ok(kebakaranTerbuka(g) && siapMenolong(g)); assert.equal(misiTerbuka(g), 'kebakaran'); assert.ok(daftarQuest(g).some((q) => q.nama === API.nama));
  assert.ok(!kebakaranTerbuka(hari(19, 18))); assert.ok(kebakaranNanti(hari(19, 18))); assert.ok(!kebakaranTerbuka(hari(18))); assert.ok(!kebakaranTerbuka(hari(19, 21))); catatKebakaran(g); assert.ok(!kebakaranTerbuka(g) && misiTerbuka(g) !== 'kebakaran');
});
test('yang ditolong duluan pilihan pemain, dan miliknya ikut terancam', () => {
  const kos = daftarTolong(hari()), usaha = daftarTolong(denganUsaha(hari())); assert.ok(kos.includes('koper') && !kos.includes('usaha')); assert.ok(usaha.includes('usaha') && !usaha.includes('koper')); assert.equal(usaha.length, 4);
  for (const g of [hari(), denganUsaha(hari())]) { const dapat = []; for (const p of tolongSiapa(g, (id) => dapat.push(id)).pilihan) { const n = p.aksi(); for (const [s, t] of n.baris) { assert.ok(ORANG[s]); assert.ok(t); } n.selesai(); } assert.deepEqual([...dapat].sort(), [...daftarTolong(g), null].sort()); }
  for (const T of Object.values(TOLONG)) assert.ok(T.batas < API.lama);
});
test('akibatnya berbeda menurut siapa yang selamat, dan hanya dicatat sekali', () => {
  const a = denganUsaha(hari()), b = denganUsaha(hari()); catatKebakaran(a, { selamat: ['kakek', 'tini', 'sum'], pertama: 'kakek' }); catatKebakaran(b, { selamat: ['usaha'], pertama: 'usaha' });
  assert.ok(a.s.uang < b.s.uang && a.s.nama > b.s.nama && a.s.usaha.langganan < b.s.usaha.langganan); const uang = a.s.uang; catatKebakaran(a, {}); assert.equal(a.s.uang, uang); assert.deepEqual(a.s.misi.kebakaran.hilang, ['usaha']);
  const kos = hari(); kos.s.uang = 1000; lewatkanKebakaran(kos); assert.equal(kos.s.misi.kebakaran.rugi, API.curi[1]); const miskin = hari(); miskin.s.uang = 0; lewatkanKebakaran(miskin); assert.equal(miskin.s.uang, 0);
  for (const g of [a, b, kos]) { assert.ok(ringkasKebakaran(g.s.misi.kebakaran)); assert.ok(ingatKebakaran(g).length); } for (const id of Object.keys(TOLONG)) assert.ok(ADEGAN.selamat[id] && ADEGAN.hilang[id]);
});
test('yang tidur tetap bisa memilih, dan tidak pernah buntu', () => {
  const g = hari(); let malam = 0; const n = terbangun(g, () => { malam++; return { baris: [] }; }); assert.ok(!n.pilihan[0].aksi().pilihan); assert.ok(kebakaranTerbuka(g)); n.pilihan[1].aksi().pilihan[0].aksi(); assert.equal(malam, 1); assert.ok(g.s.misi.kebakaran && !g.s.misi.kebakaran.hadir); assert.ok(g.jam() >= API.jam[1]);
});
test('bekasnya terlihat di hari-hari berikutnya, dan berubah sesudah dibantu', () => {
  const g = hari(); assert.equal(bekasKebakaran(g), null); catatKebakaran(g, { selamat: ['sum'], pertama: 'sum' }); assert.equal(bekasKebakaran(g).rumah, 1); assert.ok(!poskoTerbuka(g)); g.s.hari = 21; g.s.menit = 600; const b = bekasKebakaran(g); assert.ok(b.puing && b.terpal && b.posko && b.warung && b.cucian === 'buka' && !b.papan); assert.ok(poskoTerbuka(g));
  const cara = (i) => { const h = hari(21, 10); h.s.misi.kebakaran = { ...g.s.misi.kebakaran }; h.s.tenaga = 90; const uang = h.s.uang, n = bantuWati(h, () => {}).pilihan[i].aksi(); n.selesai(); assert.ok(!poskoTerbuka(h)); assert.ok(!bekasKebakaran(h).kayu); h.s.hari = 24; assert.ok(bekasKebakaran(h).kayu && !bekasKebakaran(h).puing); return [bekasKebakaran(h).papan.join(' '), h.s.uang - uang, h.s.nama, n.sesudah]; };
  const [uang, kerja, pinjol] = [0, 1, 2].map(cara); assert.equal(uang[1], -API.sumbang); assert.equal(kerja[1], 0); assert.equal(kerja[3], 'misi-perbaiki'); assert.ok(pinjol[1] > 0 && pinjol[2] < uang[2]); assert.ok(pinjol[0] !== uang[0]);
});
