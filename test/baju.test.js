import test from 'node:test';
import assert from 'node:assert/strict';
import { BAJU, TULISAN, gantiBaju, lapakBaju } from '../src/baju.js';
import { ATUR, BARANG, DIALOG, ORANG } from '../src/data.js';
import { cariKejadian } from '../src/kejadian.js';
import { toko } from '../src/shift.js';
import { Hari } from '../src/state.js';

const mulai = () => { const g = new Hari(); g.acak = () => 0; g.s.uang = 500; g.s.tanda.kenalIda = true; g.s.sewa.status = 'lunas'; return g; };
const opsi = (n, t) => n.pilihan.find((p) => p && p.t.includes(t));

test('beli, ganti, dan yang lama masuk koper; semua baju bisa dibeli', () => {
  const g = mulai(), n = g.s.koper.length; opsi(lapakBaju(g), 'Batik').aksi(); assert.equal(g.s.uang, 440); assert.equal(g.s.koper.length, n + 1); assert.ok(!opsi(lapakBaju(g), 'Batik'));
  opsi(gantiBaju(g), 'Batik').aksi(); assert.equal(g.s.baju.pakai, 'batik'); assert.ok(g.punya('hitam') && !g.punya('batik')); assert.ok(opsi(DIALOG.kasur(g), 'Ganti baju').aksi().pilihan.length > 2);
  for (const id of Object.keys(BAJU)) assert.ok(BARANG[id], id); for (const p of lapakBaju(mulai()).pilihan) { const r = p.aksi?.(); if (r) for (const [o, t] of r.baris) assert.ok(ORANG[o] && t); }
  for (const id of ['kausbekas', 'jaketojek', 'jas', 'bola']) { const h = mulai(); h.beliBaju(id); h.gantiBaju(id); assert.equal(h.s.baju.pakai, id); assert.ok(TULISAN[h.s.baju.teks]); }
});

test('tiga hari dipakai jadi kotor, dicuci bersih lagi, jas kembali malam itu', () => {
  const g = mulai(); for (let i = 0; i < 3; i++) { g.s.sewa.status = 'lunas'; g.tamat(); g.besok(); } assert.ok(g.bajuKotor()); assert.match(opsi(toko(g), 'empat jam').kunci, /kotor/); assert.ok(opsi(DIALOG.warga(g, 'sum', 'mencuci'), 'cuci')); opsi(DIALOG.kasur(g), 'Cuci').aksi(); assert.ok(!g.bajuKotor());
  g.beliBaju('jas'); g.gantiBaju('jas'); const n = g.s.koper.length; g.tamat(); g.besok(); assert.ok(BAJU[g.s.baju.pakai] && g.s.baju.pakai !== 'jas' && !g.punya('jas')); assert.equal(g.s.koper.length, n - 1);
  g.buang('jashujan'); g.kejadianAcak(cariKejadian('hujan'), 1); assert.ok(g.bajuKotor());
});

test('batik menyelamatkan amplop kosong, jaket ojek mempercepat pesanan, baju kotor memotong bintang', () => {
  const k = cariKejadian('hajatan'), a = mulai(), n = a.s.nama; a.kejadianAcak(k, 1); assert.equal(a.s.nama, n - 1); const b = mulai(); b.beliBaju('batik'); b.gantiBaju('batik'); b.kejadianAcak(k, 1); assert.equal(b.s.nama, n);
  assert.equal(a.jedaOjek(), ATUR.jedaOjek); b.beliBaju('jaketojek'); b.gantiBaju('jaketojek'); assert.equal(b.jedaOjek(), ATUR.jedaOjek / 2);
});
