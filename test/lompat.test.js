import assert from 'node:assert/strict';
import test from 'node:test';
import { QUEST } from '../src/babak.js';
import { malam, pagi, titikCerita } from '../src/cerita.js';
import { ORANG } from '../src/data.js';
import { HARI_MAIN, dimainkan, hariLewat, hariMainBerikut, urutanMain } from '../src/hari-main.js';
import { RENCANA, akanMelompat, besokLewat, hariTuju, jalani, lompatiSemua, mulaiLompat, ringkasan, tutupLewat } from '../src/lompat.js';
import { Hari } from '../src/state.js';
import { GAYA, jalani as jawabAcak, musim } from '../tools/simulasi.mjs';

const siap = (h, isi = {}) => { const g = new Hari(), s = g.s; Object.assign(s, { hari: h, menit: 22 * 60, uang: 800, uangPagi: 800 }, isi); s.sewa.status = 'lunas'; s.tanda.kenalIda = true; g.acak = () => .5; return g; };
const tutup = (g) => { g.tamat(); return g; };
const kerja = { ojol: (s) => { s.cerita.kerja = 'ojol'; s.milik.motor = { model: 'motor-matic', warna: '#c8473a', x: 0, z: 0, h: 0, bensin: 3 }; }, pasar: (s) => { s.cerita.kerja = 'pasar'; }, parkir: (s) => { s.cerita.kerja = 'parkir'; }, serabutan: () => {} };

test('empat belas hari dimainkan, sisanya dilewati, dan tanggal penting tetap di tempatnya', () => {
  assert.equal(HARI_MAIN.length, 14); assert.equal(HARI_MAIN[0], 1); assert.equal(HARI_MAIN.at(-1), 31); for (const h of [24, 25, 30, 31]) assert.ok(dimainkan(h));
  const semua = new Set(HARI_MAIN); for (const h of HARI_MAIN) for (const l of hariLewat(h)) { assert.ok(!semua.has(l)); semua.add(l); } assert.equal(semua.size, 31); assert.equal(urutanMain(13), 6); assert.equal(hariMainBerikut(31), 31);
});
test('setiap pekerjaan dan setiap rencana: tanggalnya urut, uangnya cocok sampai rupiah terakhir', () => {
  for (const k in kerja) for (const r in RENCANA) for (const h of HARI_MAIN.filter((n) => hariLewat(n).length)) {
    const g = siap(h); kerja[k](g.s); tutup(g); assert.ok(akanMelompat(g)); const awal = g.s.uang, c = lompatiSemua(g, r, (n) => jawabAcak(g, n, [], () => 0)), a = ringkasan(g, c);
    assert.equal(g.s.hari, hariMainBerikut(h)); assert.equal(g.melompat, null); assert.deepEqual(c.hari.map((x) => x.hari), hariLewat(h)); assert.equal(a.uang[0], awal); assert.equal(a.uang[1], c.selesai.uang);
    assert.equal(awal + [...c.buku.values()].reduce((x, y) => x + y, 0), a.uang[1], `${k} ${r} ${h}`); for (const x of c.hari) { assert.ok(x.adegan && x.kata && x.masuk >= 0 && x.keluar >= 0); assert.ok(!/undefined|NaN/.test(x.kata)); } assert.ok(!/undefined|NaN/.test(JSON.stringify(a))); assert.equal(g.s.tamat, false);
    for (const [siapa, teks] of pagi(g).baris) { assert.ok(ORANG[siapa] || siapa === 'layar'); assert.ok(teks); }
  }
});
test('sewa di hari yang dilewati dibayar sendiri kalau uangnya cukup, dan jadi tunggakan kalau tidak', () => {
  const a = tutup(siap(13)); a.s.cerita.kerja = 'pasar'; const c = lompatiSemua(a, 'keras'); assert.ok([...c.buku.keys()].some((n) => /sewa/i.test(n)));
  const b = siap(13, { uang: 0 }); b.s.sehat = 2; tutup(b); lompatiSemua(b, 'keras'); assert.ok(b.s.sewa.status !== 'lunas' || b.totalUtang() > 0);
});
test('bekerja terus memberi uang paling banyak tapi menurunkan sehat; istirahat menaikkannya; membantu menaikkan nama', () => {
  const coba = (r) => { const g = siap(3); g.s.cerita.kerja = 'pasar'; g.s.sehat = 5; tutup(g); const n = g.s.nama; lompatiSemua(g, r); return { u: g.s.uang, s: g.s.sehat, n: g.s.nama - n }; }, a = coba('keras'), b = coba('santai'), c = coba('warga');
  assert.ok(a.u > b.u && a.s < b.s && c.n > b.n);
});
test('orang kantoran tetap absen dan digaji di hari yang dilewati, dan sakit dihitung izin', () => {
  const kantor = () => { const g = siap(7); g.s.kantor.kerja = { id: 'gudang', mulai: 3, masuk: 7, telat: 0, sp: 0, bersih: 0, izin: [], kinerja: 5, gaji: 100, tunggak: 0, kali: 0, naik: false }; return tutup(g); };
  const a = kantor(); lompatiSemua(a, 'keras'); assert.equal(a.s.kantor.kerja.sp, 0); assert.ok(a.s.kantor.kerja.kali > 0); const b = kantor(); b.s.sehat = 1; lompatiSemua(b, 'keras'); assert.ok(!b.s.kantor.kerja || b.s.kantor.kerja.sp === 0);
});
test('yang dicari polisi tidak bisa melewati hari', () => { const g = siap(7); g.s.buron = { curiga: 0 }; tutup(g); assert.equal(hariTuju(g), 8); assert.equal(akanMelompat(g), false); });
test('tidak ada pesan atau kabar di layar selama melompat, tapi pesannya tetap masuk', () => {
  const g = tutup(siap(13)); let bunyi = 0; for (const n of ['kabar', 'pesan']) g.addEventListener(n, () => bunyi++); mulaiLompat(g); do { jalani(g, 'santai'); tutupLewat(g); } while (besokLewat(g)); assert.equal(bunyi, 0); g.s.menit = 9 * 60; g.jalan(1); assert.ok(g.s.hari === 16);
});
test('simpanan lama yang berdiri di hari yang sekarang dilewati bisa diteruskan', () => {
  for (let h = 4; h < 31; h++) if (!dimainkan(h)) {
    const lama = JSON.parse(JSON.stringify(siap(h).s)); delete lama.cerita.kapan; const g = new Hari(lama); g.acak = () => .3; for (const t of titikCerita(g)) assert.ok(t.nama); for (const q of QUEST.filter((k) => k.hari < h)) assert.ok(q.id);
    let n = malam(g); jawabAcak(g, n, [], () => .3); if (!g.s.tamat) g.tamat(); if (akanMelompat(g)) lompatiSemua(g, 'santai', (x) => jawabAcak(g, x, [], () => .3)); else g.besok(); assert.ok(dimainkan(g.s.hari), `dari ${h} ke ${g.s.hari}`); assert.ok(pagi(g).baris.length);
  }
});
test('semua ending tetap bisa dicapai, dan musimnya selalu selesai', () => {
  const ada = new Set(); for (const [nama, gaya] of Object.entries(GAYA)) for (let i = 1; i <= 25; i++) { const g = musim(i, gaya); assert.ok(g.s.ending, `${nama} ${i}`); ada.add(g.s.ending); } for (const e of ['naik', 'pas', 'berutang', 'tangan', 'terusir']) assert.ok(ada.has(e), e);
});
