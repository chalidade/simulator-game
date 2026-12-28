import test from 'node:test';
import assert from 'node:assert/strict';
import { ATUR, DIALOG, ORANG } from '../src/data.js';
import { Hari } from '../src/state.js';
import { DAGANGAN, KARTU, LAPAK, gerobakku } from '../src/usaha.js';

const mulai = (a = .5) => { const g = new Hari(); g.acak = () => a; g.s.uang = 1000; g.s.menit = 10 * 60; g.s.tanda.kenalIda = true; g.s.sewa.status = 'lunas'; return g; };
const opsi = (n, t) => n.pilihan.find((p) => p && p.t.includes(t));
const kata = (n) => n.baris.every(([o, t]) => (o === 'layar' || ORANG[o]) && t);
const besok = (g) => { g.s.sewa.status = 'lunas'; g.tamat(); assert.ok(g.besok()); };

test('beli dari Bang Udin, jual lagi separuh harga', () => {
  for (const id of Object.keys(DAGANGAN)) { const g = mulai(), n = opsi(DIALOG.warga(g, 'udin', 'menjahit'), 'gerobak').aksi(); assert.ok(kata(n)); opsi(n, DAGANGAN[id].nama.toLowerCase()).aksi(); assert.equal(g.s.usaha.jenis, id); assert.equal(g.s.uang, 650); }
  const g = mulai(); g.beliGerobak('es'); opsi(opsi(DIALOG.warga(g, 'udin', 'menjahit'), 'Jual gerobakku').aksi(), 'Jual').aksi(); assert.equal(g.s.uang, 825); assert.equal(g.s.usaha.jenis, null);
});

test('sehari berjualan: semua cabang selesai, hasilnya wajar, dan cuma sekali sehari', () => {
  let r = 7; const acak = () => (r = (r * 16807) % 2147483647) / 2147483647, hasil = [], terlihat = new Set();
  for (let i = 0; i < 600; i++) {
    const g = mulai(); g.acak = acak; g.beliGerobak(Object.keys(DAGANGAN)[i % 3]); g.s.usaha.tempat = Object.keys(LAPAK)[i % 3]; if (i % 4 === 0) g.s.usaha.izin = 'ada'; g.s.nama = i % 5;
    let n = opsi(gerobakku(g), 'Jualan sendiri').aksi(), m = 0; while (n?.pilihan) { assert.ok(kata(n)); const p = n.pilihan[Math.floor(acak() * n.pilihan.length)]; terlihat.add(p.t.replace(/\d+/g, '')); n = p.aksi(); assert.ok(++m < 9); }
    assert.ok(kata(n)); hasil.push(g.s.usaha.buku[1]); assert.ok(opsi(gerobakku(g), 'Jualan sendiri').kunci); assert.equal(g.jam(), 15);
  }
  hasil.sort((a, b) => a - b); const q = (p) => hasil[Math.floor(hasil.length * p)]; assert.ok(q(.05) >= 20 && q(.5) >= 80 && q(.5) <= 160 && q(.95) <= 220, `${q(.05)} ${q(.5)} ${q(.95)}`); assert.ok(terlihat.size > KARTU.length * 2);
});

test('titip: upah murah bisa kabur, hari sial jadi rugi, bon dibayar sebagian', () => {
  const g = mulai(); g.beliGerobak('kopi'); const u = g.s.uang; g.titipGerobak(1); besok(g); assert.equal(g.s.usaha.buku[1], 120 - 70); assert.ok(g.s.uang >= u); assert.equal(g.s.usaha.buka, false); assert.match(gerobakku(g).baris[0][1], /setor/);
  const h = mulai(.05); h.beliGerobak('kopi'); h.titipGerobak(0); h.tamat(); assert.equal(h.s.usaha.buku[1], 0); assert.match(h.s.usaha.kabar, /Wawan kabur/);
  const s = mulai(.05); s.beliGerobak('kopi'); s.s.uang = 0; s.buang('jashujan'); s.titipGerobak(1); s.tamat(); assert.equal(s.s.usaha.buku[1], -ATUR.usaha.rugi); assert.equal(s.s.uang, 0); assert.ok(s.s.utang.some(([k]) => k === 'Rugi gerobak'));
  const b = mulai(.9); b.beliGerobak('es'); b.s.usaha.bon = [[1, 15]]; for (let i = 0; i < 3; i++) besok(b); assert.equal(b.s.usaha.bon.length, 0);
});

test('izin: antre dua hari gratis, atau lewat orang dalam dengan jejak; gerobak pindah tempat', () => {
  const g = mulai(); assert.ok(!opsi(DIALOG.warga(g, 'rt', 'menyapu'), 'izin usaha')); g.beliGerobak('gorengan'); const urus = () => opsi(DIALOG.warga(g, 'rt', 'menyapu'), 'izin usaha'); opsi(urus().aksi(), 'Antre').aksi(); assert.equal(g.s.usaha.izin, 1); assert.ok(opsi(urus().aksi(), 'Antre').kunci);
  besok(g); g.s.menit = 600; opsi(urus().aksi(), 'Antre').aksi(); assert.equal(g.s.usaha.izin, 'ada'); assert.ok(!urus()); assert.equal(g.s.jejakKotor, 0);
  const n = opsi(opsi(gerobakku(g), 'tempat lain').aksi(), 'halte').aksi(); n.selesai(); assert.equal(g.s.usaha.tempat, 'halte'); assert.equal(new Hari(JSON.parse(JSON.stringify(g.s))).s.usaha.jenis, 'gorengan'); assert.equal(new Hari({ uang: 5 }).s.usaha.jenis, null);
});
