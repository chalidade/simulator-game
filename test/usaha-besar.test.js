import test from 'node:test';
import assert from 'node:assert/strict';
import { ATUR, DIALOG, ORANG } from '../src/data.js';
import { Hari } from '../src/state.js';
import { sisaBersih } from '../src/babak.js';
import { JUALAN_LAPAK, lapakPasar } from '../src/usaha-besar.js';

const mulai = (a = .5, hari = 9) => { const g = new Hari(); g.acak = () => a; Object.assign(g.s, { hari, uang: 2000, menit: 7 * 60 }); Object.assign(g.s.tanda, { kenalIda: true, kenalYanto: true }); g.s.sewa.status = 'lunas'; g.s.cerita.kerja = 'pasar'; return g; };
const opsi = (n, t) => n.pilihan.find((p) => p && p.t.includes(t));
const kata = (n) => n.baris.every(([o, t]) => (o === 'layar' || ORANG[o]) && t && !/undefined|NaN/.test(t));

test('oper lapak: surat domisili membuatnya lebih murah, dijual lagi separuh harga', () => {
  for (const id of Object.keys(JUALAN_LAPAK)) for (const surat of [false, true]) { const g = mulai(); if (surat) g.ambil('domisili'); const u = g.s.uang, n = lapakPasar(g); assert.ok(kata(n)); const p = opsi(n, JUALAN_LAPAK[id].nama.toLowerCase()); p.aksi(); assert.equal(u - g.s.uang, surat ? 900 : 950); assert.equal(g.s.lapak.jenis, id); assert.equal(sisaBersih(g), g.s.uang + 450); opsi(opsi(lapakPasar(g), 'Oper').aksi(), 'terima').aksi(); assert.equal(g.s.lapak.jenis, null); }
});

test('sehari di pasar: semua cabang selesai, hasilnya sekitar 140 sampai 300, dan badan cuma satu', () => {
  let r = 11; const acak = () => (r = (r * 16807) % 2147483647) / 2147483647, hasil = [];
  for (let i = 0; i < 600; i++) {
    const g = mulai(); g.acak = acak; g.beliLapak(Object.keys(JUALAN_LAPAK)[i % 3], 900); g.beliGerobak('kopi'); g.s.nama = i % 6; let n = opsi(lapakPasar(g), 'Jaga sendiri').aksi(), m = 0; while (n.pilihan) { assert.ok(kata(n)); n = n.pilihan[Math.floor(acak() * n.pilihan.length)].aksi(); assert.ok(++m < 8); }
    assert.ok(kata(n)); hasil.push(g.s.usaha.buku[9]); assert.equal(g.jam(), 12); assert.ok(opsi(lapakPasar(g), 'Jaga sendiri').kunci);
  }
  hasil.sort((a, b) => a - b); const q = (p) => hasil[Math.floor(hasil.length * p)]; assert.ok(q(.05) >= 110 && q(.5) >= 180 && q(.5) <= 250 && q(.95) <= 320, `${q(.05)} ${q(.5)} ${q(.95)}`);
});

test('titip ke Mbok Yem: setoran masuk, atau hari sial tanpa uang jadi utang', () => {
  const g = mulai(); g.beliLapak('sayur', 900); const u = g.s.uang; opsi(opsi(lapakPasar(g), 'Mbok Yem').aksi(), 'makan siang').aksi(); g.tamat(); assert.equal(g.s.usaha.buku[9], 176 - 95); assert.ok(g.s.uang > u); g.besok(); assert.equal(g.s.lapak.buka, false); assert.match(lapakPasar(g).baris[0][1], /setor/);
  const s = mulai(.1); s.beliLapak('sayur', 900); s.s.uang = 0; s.titipLapak(0); const nama = s.s.nama; s.tamat(); assert.equal(s.s.usaha.buku[9], -100); assert.ok(s.s.utang.some(([k]) => k === 'Rugi lapak pasar')); assert.ok(s.s.nama < nama);
});

const yanto = (g, t) => { g.s.menit = 600; return opsi(DIALOG.yanto(g), t); };
test('motor kredit: setoran tiap malam, rusak menumpuk jadi utang sampai ditarik', () => {
  assert.ok(!yanto(mulai(.5, 3), 'motor kredit')); const g = mulai(); opsi(yanto(g, 'motor kredit').aksi(), 'Ambil').aksi(); assert.equal(g.s.uang, 1500);
  const malam = () => { g.s.sewa.status = 'lunas'; g.tamat(); const n = g.s.uang; assert.ok(g.besok()); return n; }; malam(); assert.ok(!g.s.usaha.buku[9]); malam(); assert.equal(g.s.usaha.buku[10], 40);
  g.acak = () => .01; malam(); assert.ok(g.s.kredit.rusak); assert.ok(g.s.kantor.surat.some((q) => q.dari === 'jaka')); g.acak = () => .5;
  const h = new Hari(JSON.parse(JSON.stringify(g.s))); h.acak = () => .5; opsi(yanto(h, 'rusak').aksi(), 'Bayar').aksi(); assert.equal(h.s.kredit.rusak, null);
  const j = new Hari(JSON.parse(JSON.stringify(g.s))); j.acak = () => .5; opsi(yanto(j, 'rusak').aksi(), 'Jaka').aksi(); assert.ok(j.s.kredit.diam);
  for (let i = 0; i < 3; i++) malam(); assert.equal(g.s.kredit.ada, null); assert.equal(g.s.utang.filter(([k]) => /motor sewaan/.test(k)).reduce((a, [, n]) => a + n, 0) >= 100, true);
});
test('penagih membawa lapak kalau gerobaknya tidak ada', () => { const g = mulai(.5, 9); g.beliLapak('sembako', 900); g.s.utang.push(['SenyumCash', 600, 9 - 13]); g.tamat(); g.besok(); assert.equal(g.s.lapak.jenis, null); assert.equal(ATUR.lapak.modal, 900); });
