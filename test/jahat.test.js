import test from 'node:test';
import assert from 'node:assert/strict';
import { ATUR, DIALOG, KORBAN, penutup } from '../src/data.js';
import { Hari } from '../src/state.js';

let peluang = .99;
const mulai = (p = .99) => { peluang = p; const g = new Hari(); g.acak = () => peluang; g.s.tanda.kenalIda = true; g.tagihanBaru(); g.lewat(90); return g; };
const opsi = (n, t) => n.pilihan.filter(Boolean).find((p) => p.t.startsWith(t));

test('dilihat orang: nama turun; sepi: hanya jejak kotor yang naik', () => {
  const a = mulai(), n = a.s.nama; a.rampas(50, 2); assert.equal(a.s.nama, n - 2); assert.equal(a.s.jejakKotor, 0);
  const b = mulai(); b.rampas(50, 0); assert.equal(b.s.nama, n); assert.equal(b.s.jejakKotor, 1); assert.equal(b.s.uang, ATUR.uang + 50);
});

test('memukul orang naik bertahap: satu korban belum membuat polisi datang, korban berikutnya iya', () => {
  const g = mulai(0); g.memukul(2); assert.equal(g.tingkat(), 2); assert.equal(g.s.buronPada, null); g.memukul(2); assert.equal(g.tingkat(), 3); assert.ok(g.s.buronPada); g.lewat(ATUR.jedaBuron[0] + 1); assert.ok(g.s.buron); const h = mulai(); h.memukul(0); h.lewat(ATUR.jedaBuron[1] + 1); assert.equal(h.s.buron, null);
});

test('memalak: diberi, dilawan, atau diteriaki', () => {
  for (const [p, mau] of [[.1, 'beri'], [.55, 'lawan'], [.95, 'teriak']]) { const g = mulai(p); let hasil; opsi(DIALOG.palak(g, 'raka', 0, (h) => { hasil = h; }), 'Palak').aksi().selesai(); assert.equal(hasil, mau); assert.equal(g.s.uang > ATUR.uang, mau === 'beri'); }
  for (const k of Object.values(KORBAN)) assert.ok(k.uang[0] < k.uang[1] && k.kuat > 1);
});

test('dikeroyok: kantor polisi, uang hasil disita, denda; yang kedua ditahan', () => {
  const g = mulai(); g.palak(50, 1); const jam = g.jam(), sehat = g.s.sehat; DIALOG.dikeroyok(g).selesai(); assert.equal(g.s.sehat, sehat - 3); assert.equal(g.hasilKotor(), 0); assert.equal(g.s.uang - g.totalUtang(), ATUR.uang - ATUR.dendaPukul); assert.ok(g.jam() >= jam + 4); assert.ok(!g.s.tamat);
  assert.ok(opsi(DIALOG.yanto(g), 'Pinjam motor').kunci); DIALOG.dikeroyok(g).selesai(); assert.ok(g.s.tamat); assert.equal(penutup(g)[0], 'Tidur di sel');
});

test('memukul kenalan: hubungannya habis dan dia tidak mau melayani lagi', () => {
  const g = mulai(); g.dekat('tini', 3); assert.ok(g.pukulKenal('tini')); assert.equal(g.s.dekat.tini, 0); assert.equal(DIALOG.tini(g).pilihan.length, 2); assert.equal(g.pukulKenal('tini'), false); DIALOG.tini(g).pilihan[0].aksi(); assert.ok(!g.s.musuh.tini); assert.ok(DIALOG.tini(g).pilihan.length > 2);
});

test('korban dicatat satu per orang, dan semua penangkapan dihitung bersama', () => {
  const g = mulai(); g.memukul(0, 'raka'); g.rampas(60, 2, 'raka'); g.palak(0, 0, 'wati'); assert.deepEqual(g.s.jahat.korban, [{ siapa: 'raka', terlihat: true, uang: 60, diganti: false }, { siapa: 'wati', terlihat: false, uang: 0, diganti: false }]);
  g.curi(1, { x: 0, z: 0, h: 0 }, 1); g.tertangkap(false); assert.equal(g.s.ditangkap, 1); g.dikeroyok(); assert.equal(g.s.ditangkap, 2); assert.ok(g.s.tamat);
});
