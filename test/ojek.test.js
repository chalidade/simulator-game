import test from 'node:test';
import assert from 'node:assert/strict';
import { ATUR, DIALOG, OJEK, ORANG } from '../src/data.js';
import { ALAMAT, BLOK, INTI, LUBANG, TEMPAT, TEPI, jalanDi, lokasi, petak, rute } from '../src/peta.js';
import { Hari } from '../src/state.js';

const narik = () => { const g = new Hari(); g.s.tanda.kenalIda = true; g.tagihanBaru(); g.lewat(90); g.pinjamMotor(); g.isiBensin(); return g; };
const pesanan = (g, { telat = false, goyang = 0 } = {}) => { g.lewat(ATUR.jedaOjek + 1); assert.equal(g.s.ojek?.tahap, 'tawar'); g.terimaOjek(); g.lewat(8); g.jemput(); for (let i = 0; i < goyang; i++) g.goyang(); g.lewat(telat ? g.sisaOjek() + 5 : g.sisaOjek() * .7); return g.selesaiOjek(); };

test('peta: semua tempat dan alamat ada di tepi jalan, dan semua saling terhubung', () => {
  const semua = [...Object.keys(TEMPAT), ...Object.keys(ALAMAT)];
  for (const a of semua) { const [x, z] = lokasi(a).di; assert.ok(jalanDi(x, z, 2.6), `${a} tidak di jalan`); assert.ok(x > TEPI.x0 && x < TEPI.x1 && z > TEPI.z0 && z < TEPI.z1); for (const b of semua) if (a !== b) { const p = rute(lokasi(a).di, lokasi(b).di).panjang; assert.ok(p > 5 && p < 700, `${a} ke ${b}: ${p}`); assert.ok(Math.abs(p - rute(lokasi(b).di, lokasi(a).di).panjang) < 1); } }
  for (const [x, z] of LUBANG) assert.ok(jalanDi(x, z), `lubang ${x},${z} di luar jalan`);
});

test('peta: rumah tidak menimpa jalan, gang asli, atau lahan tempat', () => {
  const { rumah } = petak(); assert.ok(rumah.length > 300); assert.equal(BLOK.length, 9);
  for (const r of rumah) { assert.ok(!jalanDi((r.x0 + r.x1) / 2, r.z0) && !jalanDi((r.x0 + r.x1) / 2, r.z1)); for (const l of [...INTI, ...Object.values(TEMPAT).map((t) => t.lahan).filter(Boolean)]) assert.ok(r.x0 >= l[1] || r.x1 <= l[0] || r.z0 >= l[3] || r.z1 <= l[2]); }
});

test('pesanan ojol lengkap', () => {
  assert.ok(OJEK.length >= ATUR.jatahPesanan + ATUR.lewati);
  for (const p of OJEK) { assert.ok(lokasi(p.dari) && lokasi(p.ke)); assert.ok(p.jenis === 'penumpang' ? ORANG[p.siapa] && p.cerita.length : p.barang); }
});

test('satu giliran: enam pesanan, sekitar Rp150 ribu, setelah itu aplikasi berhenti', () => {
  const g = narik(), awal = g.s.uang; let kotor = 0;
  for (let i = 0; i < 6; i++) kotor += pesanan(g).uang;
  assert.ok(kotor > 135 && kotor < 180, `kotor ${kotor}`); assert.equal(g.s.uang, awal + kotor);
  g.lewat(60); assert.equal(g.s.ojek, null); assert.equal(g.sisaJatah(), 0);
  assert.equal(g.kembaliMotor(), 0); assert.equal(g.s.motor.ada, false);
  const bersih = g.s.uang - ATUR.uang; assert.ok(bersih > 60 && bersih < ATUR.sewa, `bersih ${bersih}, sewa tetap terasa`);
});

test('telat dan goyang menurunkan ongkos dan bintang', () => {
  const g = narik(), a = pesanan(g, { goyang: 2 }); assert.equal(a.tip, 0); assert.equal(a.bintang, 3);
  const b = pesanan(g, { telat: true }); assert.ok(b.telat); assert.equal(b.bintang, 4); assert.equal(g.bintang(), 3.5);
});

test('jalan kaki dan motor berbagi jatah, lewati paling banyak dua', () => {
  const g = narik(); g.s.antarKe = 3; assert.equal(g.sisaJatah(), 3);
  for (const ok of [true, true, false]) { g.lewat(ATUR.jedaOjek + 1); assert.equal(g.lewatiOjek(), ok); }
});

test('motor yang tidak kembali dijemput dengan denda, uang kurang jadi utang', () => {
  const g = narik(); g.s.uang = 12; g.lewat(16 * 60);
  assert.equal(g.s.motor.ada, false); assert.equal(g.s.uang, 0); assert.ok(g.s.utang.some(([k, n]) => k === 'Setoran, Mas Yanto' && n === ATUR.setoran + ATUR.denda - 12));
});

test('dialog Mas Yanto meminjamkan dan menerima motor kembali', () => {
  const g = new Hari(); g.lewat(80); const pilih = (n, t) => n.pilihan.filter(Boolean).find((p) => p.t.startsWith(t));
  const p = pilih(DIALOG.yanto(g), 'Pinjam motor'); assert.ok(!p.kunci); p.aksi().selesai(); assert.ok(g.s.motor.ada);
  assert.ok(pilih(DIALOG.yanto(g), 'Kembalikan').kunci); g.motorDekat = true; assert.ok(!pilih(DIALOG.yanto(g), 'Kembalikan').kunci); pilih(DIALOG.yanto(g), 'Kembalikan').aksi(); assert.ok(!g.s.motor.ada);
});

test('bensin habis setelah sekitar dua kilometer', () => {
  const g = narik(); g.jalanMotor(1500); assert.ok(g.s.bensin > 20); g.jalanMotor(900); assert.equal(g.s.bensin, 0);
});

test('rute dari dalam gang lewat mulut gang, bukan ujung buntu', () => {
  for (const r of [rute([-1.6, -25], TEMPAT.masjid.di), rute(TEMPAT.masjid.di, [-1.6, -25])]) {
    const [x, z] = TEMPAT.gang.di; assert.ok(r.titik.some((t) => t[0] === x && t[1] === z));
  }
  assert.equal(rute([-1.6, -25], [0, -5]).titik.length, 0);
});

const opsi = (n, t) => n.pilihan.filter(Boolean).find((p) => p.t.startsWith(t));

test('bensin habis di tengah pesanan: bisa dibatalkan, dan bisa isi walau uang tidak cukup', () => {
  const g = narik(); g.lewat(ATUR.jedaOjek + 1); g.terimaOjek(); g.jalanMotor(9999); assert.equal(g.s.bensin, 0); assert.match(g.tujuan(), /SPBU.*batalkan/);
  g.s.uang = 0; g.utang(ATUR.kasbon, 'Kasbon warung'); assert.ok(!opsi(DIALOG.spbu(g), 'Minta seliter').kunci); opsi(DIALOG.spbu(g), 'Minta seliter').aksi(); assert.equal(g.s.bensin, 20); assert.equal(g.totalUtang(), ATUR.kasbon + ATUR.bensinUtang);
  const jatah = g.sisaJatah(); opsi(DIALOG.batal(g), 'Batalkan').aksi(); assert.equal(g.s.ojek, null); assert.equal(g.sisaJatah(), jatah); assert.equal(g.bintang(), 2);
  g.lewat(ATUR.jedaOjek + 1); assert.equal(g.s.ojek?.tahap, 'tawar');
});
