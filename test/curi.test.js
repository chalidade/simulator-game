import test from 'node:test';
import assert from 'node:assert/strict';
import { ATUR, DIALOG, PARKIRAN, penutup } from '../src/data.js';
import { Hari } from '../src/state.js';

let peluang = .99;      // .99: tidak ada nasib buruk; 0: selalu kena
const di = { x: 5, z: 6, h: 0 }, mulai = (p = .99) => { peluang = p; const g = new Hari(); g.acak = () => peluang; g.s.tanda.kenalIda = true; g.tagihanBaru(); g.lewat(90); return g; };
const opsi = (n, t) => n.pilihan.filter(Boolean).find((p) => p.t.startsWith(t));

test('tanpa saksi: dilaporkan setelah beberapa lama, dan sebelum itu bisa dikembalikan tanpa akibat', () => {
  const g = mulai(), nama = g.s.nama; g.curi(0, di, 0); assert.equal(g.s.curian.dicari, false); assert.deepEqual(g.s.hilang, [0]);
  assert.equal(g.pulangkanCurian(), false); assert.equal(g.s.nama, nama); assert.deepEqual(g.s.hilang, []);
  g.curi(0, di, 0); g.lewat(ATUR.lapor + 1); assert.ok(g.s.curian.dicari); assert.equal(g.pulangkanCurian(), true); assert.equal(g.s.nama, nama - 1);
});

test('dijual tanpa ketahuan: jutaan, nama turun, korbannya diingat', () => {
  const g = mulai(), uang = g.s.uang; g.curi(1, di, 0); g.jualCurian(); assert.equal(g.s.uang, uang + PARKIRAN[1].harga); assert.ok(PARKIRAN[1].harga > 10 * ATUR.sewa); assert.deepEqual(g.s.maling.korban, [1]); assert.deepEqual(g.s.hilang, [1]);
  g.lewat(15 * 60); assert.equal(g.s.buron, null); assert.equal(penutup(g)[0], 'Uang siapa ini');
});

test('dikenali: harganya turun, lalu jadi buronan; tidur di kamar berakhir ditangkap dan uangnya disita', () => {
  const g = mulai(); let buron = 0; g.addEventListener('buron', () => buron++); g.curi(1, di, 2); assert.ok(g.hargaCurian() < PARKIRAN[1].harga); peluang = .6; g.jualCurian(); g.lewat(ATUR.jedaBuron[0] + 1);
  assert.equal(buron, 1); assert.ok(g.s.buron); assert.match(g.tujuan(), /buronan/); assert.ok(opsi(DIALOG.yanto(g), 'Pinjam motor').kunci);
  DIALOG.telepon(g).selesai(); assert.ok(g.s.tamat); assert.equal(g.s.uang, 0 + ATUR.uang); assert.equal(penutup(g)[0], 'Kamar gratis');
});

test('nasib buruk: alarm berbunyi, bengkelnya jebakan, dan penadah menyebut nama', () => {
  const g = mulai(); peluang = 0; g.curi(1, di, 0); assert.ok(g.s.curian.dicari); let dikejar = 0; g.addEventListener('dikejar', () => dikejar++);
  opsi(DIALOG.penadah(g), 'Jual').aksi().selesai(); assert.equal(dikejar, 1); assert.ok(g.s.buron); assert.ok(g.s.curian);
  const h = mulai(); h.curi(1, di, 0); peluang = 0; h.jualCurian(); assert.equal(h.s.buron, null); h.lewat(ATUR.jedaBuron[1] + 1); assert.ok(h.s.buron);
});

test('buronan bisa kabur membawa uang atau menyerahkan diri', () => {
  const siap = () => { const g = mulai(); g.curi(1, di, 1); peluang = 0; g.jualCurian(); g.lewat(ATUR.jedaBuron[0] + 1); return g; };
  const a = siap(); opsi(DIALOG.kabur(a), 'Beli tiket').aksi().selesai(); assert.ok(a.s.uang > 900); assert.equal(a.s.nama, 0); assert.equal(penutup(a)[0], 'Kaya, dan tidak bisa pulang');
  const b = siap(); opsi(DIALOG.serah(b), 'Menyerahkan').aksi().selesai(); assert.equal(b.s.uang, ATUR.uang); assert.equal(penutup(b)[0], 'Tidur nyenyak');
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
  const g = mulai(); g.s.uang = 200; g.curi(4, di, 0); g.jualCurian(); assert.equal(g.s.jejakKotor, 2);
  g.curi(2, di, 0); g.pulangkanCurian(); g.curi(3, di, 1); g.tertangkap(false); assert.equal(g.s.jejakKotor, 2); g.curi(3, di, 0); g.tertangkap(true); assert.equal(g.s.jejakKotor, 3);
  assert.deepEqual(g.s.maling.motor.map((m) => [m.i, m.akhir, m.ganti]), [[4, 'dijual', false], [2, 'kembali', false], [3, 'tertangkap', true], [3, 'tertangkap', true]]);
  const h = mulai(); h.curi(1, di, 0); h.tamat(); assert.equal(h.s.maling.motor[0].akhir, 'ditinggal');
});
