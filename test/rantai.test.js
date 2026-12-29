import test from 'node:test';
import assert from 'node:assert/strict';
import { Hari } from '../src/state.js';
import { KEJADIAN_LORE } from '../src/kejadian-lore.js';
import { dialogKejadian } from '../src/kejadian.js';
import { PERAN } from '../src/peran-kejadian.js';
import { GERAK, gerakPilihan, pecahKalimat } from '../src/adegan-kejadian.js';
import { BATAS, RANTAI, catatanRantai, rantaiTerbuka } from '../src/rantai.js';
import { HARGA, RAHASIA, bukaRahasia, catatanRahasia, jumlahRahasia, pungutReceh, rahasiaBuka, recehAda, recehHari } from '../src/rahasia-data.js';
import { OTOMATIS, buatOtomatis, denganNanti } from '../src/otomatis.js';
import { daftarQuest } from '../src/quest.js';

const mulai = (hari = 5) => { const g = new Hari({ simpan: null, kabar() {} }); g.s.hari = hari; g.s.menit = 12 * 60; g.s.sewa.status = 'lunas'; g.s.uang = 500; return g; };
const tidur = (g) => { g.s.tamat = true; assert.ok(g.besok()); g.s.sewa.status = 'lunas'; };
const lore = (id) => KEJADIAN_LORE.find((k) => k.id === id), buka = (g) => rantaiTerbuka(g).map((k) => k.id);

test('tiap mata rantai tersambung, punya pemeran, dan kalimatnya muat di adegan', () => {
  const jawaban = new Map([...[...KEJADIAN_LORE, ...RANTAI].map((k) => [k.id, k.pilih.length]), ['sapu_siomay', 1], ['maling_rumah', 2], ['toko_beli', 1]]);
  for (const k of RANTAI) {
    assert.ok(PERAN[k.id], k.id); assert.equal(PERAN[k.id].orang.length, k.orang.length, k.id); assert.ok(k.ingat && k.tujuan && k.pesan[1], k.id); const l = pecahKalimat(k.buka); assert.ok(l.length <= 3); assert.equal(l.map((t) => t.trim()).join(' '), k.buka);
    for (const [dari, jawab] of Object.entries(k.sesudah)) if (!dari.startsWith('rahasia:')) for (const n of jawab) assert.ok(n < jawaban.get(dari), `${k.id} dari ${dari}`); else assert.ok(RAHASIA.some((r) => r.id === dari.slice(8)), dari);
    for (const p of k.pilih) { assert.ok(p.sebut && GERAK[gerakPilihan(p.t)], p.t); if (p.ingatan) assert.equal(p.ingatan.teks.length >= 3, true); }
  }
});
test('Ucup menggaris di temboknya, bersama teman yang diukur dan pemain yang membantu', () => {
  const k = RANTAI.find((q) => q.id === 'garis_ucup'), P = PERAN.garis_ucup; assert.ok(k.titik && k.bangun); assert.equal(P.orang[0][1], 'garis'); assert.equal(P.tata[0].kamu[1], 'garis'); for (const [, gerak] of [...P.orang, ...Object.values(P.tata[0])]) assert.ok(GERAK[gerak], gerak);
});
test('jawaban di rahasia yang dirujuk rantai benar-benar bisa dipilih', () => {
  const perlu = {}; for (const k of RANTAI) for (const [d, j] of Object.entries(k.sesudah)) if (d.startsWith('rahasia:')) (perlu[d.slice(8)] ??= new Set()), j.forEach((x) => perlu[d.slice(8)].add(x));
  for (const r of RAHASIA) { const ada = new Set(); const n0 = r.node(mulai(), () => {}).pilihan.length; for (let i = 0; i < n0; i++) { const g = mulai(); g.s.rahasia = { kunci: { hari: 1, pilih: 'ambil' } }; r.node(g, (p) => ada.add(p)).pilihan[i].aksi?.(); } for (const x of perlu[r.id] ?? []) assert.ok(ada.has(x), `${r.id}: ${x}`); }
});
test('menemani ibu di halte membuka suratnya dua hari kemudian, lalu anaknya pulang', () => {
  const g = mulai(), k = lore('jam_halte'); dialogKejadian(g, k, () => {}).pilihan[0].aksi(); assert.deepEqual(g.s.rantai.jam_halte, { pilih: 0, hari: 5 }); assert.deepEqual(buka(g), []);
  tidur(g); assert.deepEqual(buka(g), []); tidur(g); assert.deepEqual(buka(g), ['halte_surat']); assert.ok(g.s.kantor.surat.some((m) => /halte/.test(m.teks))); assert.ok(daftarQuest(g).some((q) => q.nama === 'Surat dari anaknya' && q.jenis === 'sampingan'));
  dialogKejadian(g, rantaiTerbuka(g)[0], () => {}).pilihan[0].aksi(); assert.deepEqual(buka(g), []); for (let i = 0; i < 3; i++) tidur(g); assert.deepEqual(buka(g), ['halte_pulang']); assert.equal(catatanRantai(g).length, 1);
});
test('jawaban lain membuka akibat yang lain, dan yang dibiarkan lama ditutup', () => {
  const g = mulai(), r = RAHASIA.find((q) => q.id === 'resep'), uang = g.s.uang; bukaRahasia(g, r).pilihan[1].aksi(); assert.equal(g.s.uang, uang + HARGA.resep); tidur(g); tidur(g); assert.deepEqual(buka(g), ['resep_rawat']); for (let i = 0; i < BATAS; i++) tidur(g); assert.deepEqual(buka(g), []); assert.equal(g.s.rantai.resep_rawat.pilih, -1); assert.equal(catatanRantai(g).length, 0);
});
test('rahasia: sekali saja, loker butuh kunci, radio cuma malam, catatannya bertambah', () => {
  const g = mulai(), ambil = (id) => RAHASIA.find((q) => q.id === id); assert.match(bukaRahasia(g, ambil('loker')).baris[0][1], /terkunci/); assert.equal(jumlahRahasia(g), 0); bukaRahasia(g, ambil('kunci')).pilihan[0].aksi(); assert.equal(rahasiaBuka(g, ambil('kunci')), false); bukaRahasia(g, ambil('loker')).pilihan[0].aksi(); assert.equal(jumlahRahasia(g), 2);
  assert.equal(rahasiaBuka(g, ambil('radio')), false); g.s.menit = 22 * 60; assert.ok(rahasiaBuka(g, ambil('radio'))); assert.equal(catatanRahasia(g).length, 3); assert.equal(catatanRahasia(mulai())[0][1], `0 dari ${RAHASIA.length}`);
  const h = mulai(); bukaRahasia(h, ambil('jam')).pilihan[2].aksi(); assert.ok(h.punya('jamemas'));
});
test('uang receh: sama sepanjang hari, hilang sesudah dipungut, ada lagi besok', () => {
  const g = mulai(), l = recehAda(g); assert.equal(l.length, 4); assert.equal(new Set(recehHari(9).map((q) => q.i)).size, 4); const uang = g.s.uang; pungutReceh(g, l[0]); assert.equal(g.s.uang, uang + l[0].n); assert.equal(recehAda(g).length, 3); tidur(g); assert.equal(recehAda(g).length, 4);
});
test('quest mulai sendiri sekali, lalu menunggu pemain pergi dan kembali', () => {
  const o = buatOtomatis(), s = { hari: 2, menit: 600 }, di = [0, 0]; assert.equal(o.boleh('a', s), false); o.update(OTOMATIS.napas + .1, true, di); assert.ok(o.boleh('a', s)); o.mulai('a', s, di); assert.equal(o.boleh('a', s), false);
  s.menit += 60; assert.equal(o.boleh('a', s), false); o.update(.1, true, [30, 0]); assert.ok(o.boleh('a', s)); assert.equal(o.boleh('a', s, true), false); assert.ok(o.boleh('a', { hari: 3, menit: 400 }, true)); o.update(.1, false, di); assert.equal(o.boleh('a', s), false);
});
test('percakapan yang mulai sendiri selalu bisa ditunda', () => {
  assert.equal(denganNanti({ baris: [], pilihan: [{ t: 'Terima' }, { t: 'Tolak' }] }).pilihan.at(-1).t, 'Nanti saja'); const n = { pilihan: [{ t: 'Ya' }, { t: 'Nanti dulu' }] }; assert.equal(denganNanti(n), n); assert.deepEqual(denganNanti({ baris: [] }), { baris: [] });
});
