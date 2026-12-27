import test from 'node:test';
import assert from 'node:assert/strict';
import { ATUR, DIALOG, PARKIRAN, penutup } from '../src/data.js';
import { Hari } from '../src/state.js';

const di = { x: 5, z: 6, h: 0 }, mulai = () => { const g = new Hari(); g.s.tanda.kenalIda = true; g.tagihanBaru(); g.lewat(90); return g; };
const opsi = (n, t) => n.pilihan.filter(Boolean).find((p) => p.t.startsWith(t));

test('tanpa saksi: dilaporkan setelah beberapa lama, dan sebelum itu bisa dikembalikan tanpa akibat', () => {
  const g = mulai(), nama = g.s.nama; g.curi(0, di, 0); assert.equal(g.s.curian.dicari, false); assert.deepEqual(g.s.hilang, [0]);
  assert.equal(g.pulangkanCurian(), false); assert.equal(g.s.nama, nama); assert.deepEqual(g.s.hilang, []);
  g.curi(0, di, 0); g.lewat(ATUR.lapor + 1); assert.ok(g.s.curian.dicari); assert.equal(g.pulangkanCurian(), true); assert.equal(g.s.nama, nama - 1);
});

test('dijual tanpa saksi: uang dapat, nama turun, korbannya diingat, polisi tidak datang', () => {
  const g = mulai(), uang = g.s.uang; g.curi(3, di, 0); g.jualCurian(); assert.equal(g.s.uang, uang + ATUR.jualMotor); assert.deepEqual(g.s.maling.korban, [3]); assert.deepEqual(g.s.hilang, [3]);
  g.lewat(15 * 60); assert.ok(!g.s.tanda.polisi); assert.equal(penutup(g)[0], 'Uang siapa ini');
});

test('dijual setelah dikenali: jam sembilan malam uangnya disita', () => {
  const g = mulai(); let datang = 0; g.addEventListener('polisi', () => datang++); g.curi(0, di, 2); assert.equal(g.jualCurian(), ATUR.jualDicari); g.s.uang = 20;
  g.lewat(14 * 60); assert.equal(datang, 1); const utang = g.totalUtang(); DIALOG.polisi(g).selesai(); assert.equal(g.s.uang, 0); assert.equal(g.totalUtang(), utang + ATUR.jualDicari - 20);
});

test('tertangkap: ganti rugi, Mas Yanto dan Bu Ida tahu; yang kedua mengakhiri hari', () => {
  const g = mulai(), jam = g.jam(); g.curi(0, di, 1); opsi(DIALOG.tertangkap(g), 'Mengaku').aksi().selesai();
  assert.equal(g.s.curian, null); assert.ok(g.jam() >= jam + 2); assert.equal(g.s.uang + g.totalUtang(), 0 + ATUR.gantiMotor - ATUR.uang); assert.ok(opsi(DIALOG.yanto(g), 'Pinjam motor').kunci);
  g.curi(1, di, 1); opsi(DIALOG.tertangkap(g), '“Saya').aksi().selesai(); assert.ok(g.s.tamat); assert.equal(penutup(g)[0], 'Kamar gratis'); assert.ok(g.s.sehat >= 0);
});

test('motor yang digembok tidak bisa diambil, yang lain bisa', () => {
  PARKIRAN.forEach((p, i) => { const n = DIALOG.parkir(mulai(), { i, ...di }, () => 0); assert.equal(!n.pilihan, p.kunci === 'gembok'); });
});

test('simpanan dari versi sebelum ada pencurian tetap bisa dibuka', () => {
  const lama = JSON.parse(JSON.stringify(mulai().s)); delete lama.maling; delete lama.hilang; delete lama.curian; delete lama.pakaiCuri;
  const g = new Hari(lama); g.lewat(30); assert.equal(g.s.maling.dicuri, 0); assert.equal(g.tangki(), g.s);
});

test('jejak kotor dan catatan tiap pemilik tersimpan untuk hari berikutnya', () => {
  const g = mulai(); g.s.uang = 200; g.curi(4, di, 0); g.jualCurian(); assert.equal(g.s.jejakKotor, 1);
  g.curi(2, di, 0); g.pulangkanCurian(); g.curi(3, di, 1); g.tertangkap(false); assert.equal(g.s.jejakKotor, 1); g.curi(3, di, 0); g.tertangkap(true); assert.equal(g.s.jejakKotor, 2);
  assert.deepEqual(g.s.maling.motor.map((m) => [m.i, m.akhir, m.ganti]), [[4, 'dijual', false], [2, 'kembali', false], [3, 'tertangkap', true], [3, 'tertangkap', true]]);
  const h = mulai(); h.curi(1, di, 0); h.tamat(); assert.equal(h.s.maling.motor[0].akhir, 'ditinggal');
});
