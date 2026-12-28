import test from 'node:test';
import assert from 'node:assert/strict';
import { ATUR, BARANG, ORANG } from '../src/data.js';
import { GEDUNG, kotakGedung } from '../src/gedung-data.js';
import { ECERAN, MEJA_BENSIN, MEJA_JAJAN, PENJUAL, TITIPAN, eceran, jajan, kurir, lamaTitip, takBisaTitip, tempatBensin, tempatMakan, terdekatDari } from '../src/jajanan.js';
import { cariTempat } from '../src/kurir.js';
import { ALAMAT, DATAR, TEGAK, TEMPAT, jalanDi, petak } from '../src/peta.js';
import { Hari } from '../src/state.js';
import { titikHenti } from '../src/titik-antar.js';

const pilih = (n, awal) => n.pilihan.filter(Boolean).find((p) => p.t.startsWith(awal));
const bermotor = (bensin = 0) => { const g = new Hari(); g.s.motor.ada = true; g.s.bensin = bensin; return g; };
const jam = (g, j) => { g.s.menit = j * 60; assert.ok(Math.abs(g.jam() - j) < .01); return g; };

test('meja dan penjualnya di trotoar, tidak di jalan dan tidak di dalam rumah', () => {
  const ganti = GEDUNG.map((g) => g.ganti).filter(Boolean), rumah = petak().rumah.filter((r) => !ganti.some(([a, b, c, d]) => r.x0 > a && r.x1 < b && r.z0 > c && r.z1 < d)), kotak = [...rumah, ...GEDUNG.flatMap(kotakGedung)];
  for (const [x, z, h] of [...MEJA_BENSIN, ...MEJA_JAJAN]) { const m = Math.abs(Math.sin(h)) > .5, a = m ? .27 : .62, b = m ? .62 : .27; for (const [p, q] of [[x - a, z - b], [x + a, z + b]]) assert.equal(jalanDi(p, q), undefined, `meja di jalan: ${x}, ${z}`); for (const r of kotak) assert.ok(x + a < r.x0 + .02 || x - a > r.x1 - .02 || z + b < r.z0 + .02 || z - b > r.z1 - .02, `meja ${x}, ${z} menembus bangunan`); }
  for (const p of [...PENJUAL, ...ECERAN]) { const [x, z] = p.penjual; assert.equal(jalanDi(x, z), undefined, `${p.nama} berdiri di jalan: ${x.toFixed(1)}, ${z.toFixed(1)}`); for (const r of rumah) assert.ok(x < r.x0 + .1 || x > r.x1 - .1 || z < r.z0 + .1 || z > r.z1 - .1, `${p.nama} di dalam rumah: ${x.toFixed(1)}, ${z.toFixed(1)}`); }
});
test('dari mana pun di jalan, makanan dan bensin tidak sampai seratus meter', () => {
  const g = jam(new Hari(), 12), titik = [...DATAR.flatMap((d) => Array.from({ length: 18 }, (_, i) => [-128 + i * 15, d.p])), ...TEGAK.flatMap((t) => Array.from({ length: 12 }, (_, i) => [t.p, -105 + i * 17]))];
  for (const t of titik) for (const [apa, l] of [['makan', tempatMakan(g)], ['bensin', tempatBensin()]]) assert.ok(terdekatDari(t, l).jauh < 100, `${apa} dari ${t}: ${terdekatDari(t, l).jauh.toFixed(0)} m`);
  assert.ok(tempatMakan(jam(g, 23)).length >= 3, 'malam pun ada yang buka');
});
test('jajan: dibayar, tenaganya naik, dan yang dibawa masuk tas', () => {
  for (const p of PENJUAL) { assert.ok(ORANG[p.siapa], p.siapa); for (const m of p.isi) assert.ok(m.bawa ? BARANG[m.bawa].tenaga > 0 : m.tenaga > 0, m.t); }
  const g = jam(new Hari(), 12), bakso = PENJUAL.find((p) => p.jenis === 'bakso'); g.s.tenaga = 20; const uang = g.s.uang; pilih(jajan(g, bakso), 'Bakso').aksi(); assert.equal(g.s.uang, uang - 15); assert.ok(g.s.tenaga > 50);
  pilih(jajan(g, PENJUAL.find((p) => p.jenis === 'risol')), 'Gorengan').aksi(); assert.ok(g.punya('gorengan'));
  assert.equal(jajan(jam(g, 3), bakso).pilihan, undefined);
});
test('bensin eceran: lebih mahal dari SPBU, cukup untuk sampai ke mana-mana', () => {
  assert.ok(ATUR.eceran.harga > ATUR.eceran.isi); const g = bermotor(0), uang = g.s.uang; pilih(eceran(g, true), 'Isi sebotol').aksi(); assert.equal(g.s.bensin, ATUR.eceran.isi / ATUR.bensin * 100); assert.equal(g.s.uang, uang - ATUR.eceran.harga);
  assert.ok(g.s.bensin / ATUR.bensinPerMeter > 600);
});
test('sebotol dibawa jalan kaki lalu dituang', () => { const g = bermotor(0); pilih(eceran(g, false), 'Beli sebotol').aksi(); assert.ok(g.punya('botol')); assert.equal(g.s.bensin, 0); assert.ok(pilih(eceran(g, false), 'Beli sebotol').kunci); g.tuangBotol(); assert.ok(!g.punya('botol')); assert.ok(g.s.bensin > 30); });
test('tanpa uang pun tetap ada jalan', () => { const g = bermotor(0); g.s.uang = 0; g.mampu = () => false; assert.ok(pilih(eceran(g, true), 'Minta sedikit')); pilih(eceran(g, true), 'Minta sedikit').aksi(); assert.ok(g.s.bensin > 0); const p = PENJUAL[0]; jam(g, 12); g.s.tenaga = 0; pilih(jajan(g, p), 'Minta air').aksi(); assert.ok(g.s.tenaga > 0); assert.ok(!pilih(jajan(g, p), 'Minta air')); });
test('titip: datang sesuai waktunya, dibayar waktu sampai', () => {
  const g = jam(bermotor(0), 10), n = lamaTitip([130, -80]); assert.ok(n > lamaTitip([0, 6]) && n < 25, `${n} menit`); assert.equal(takBisaTitip(g, 'bensin'), false); const uang = g.s.uang; g.titip('bensin', n); assert.ok(takBisaTitip(g, 'nasi')); g.lewat(n - 2); assert.ok(!g.s.titip.datang); g.lewat(3); assert.ok(g.s.titip.datang); assert.equal(g.s.uang, uang);
  assert.equal(kurir(g, false).pilihan, undefined); pilih(kurir(g, true), 'Terima').aksi(); assert.equal(g.s.uang, uang - TITIPAN.bensin.harga - TITIPAN.bensin.ongkir); assert.ok(g.s.bensin > 30); assert.equal(g.s.titip, null);
  g.s.tenaga = 5; g.titip('nasi', 5); g.lewat(6); pilih(kurir(g, false), 'Terima').aksi(); assert.ok(g.s.tenaga > 35);
});
test('bensin titipan tanpa kendaraan tidak membuat macet', () => { const g = jam(bermotor(0), 10); g.titip('bensin', 1); g.lewat(2); g.s.motor.ada = false; g.s.titip.di = [0, 0]; pilih(kurir(g, false), 'Maaf').aksi(); assert.equal(g.s.titip, null); });
test('kurir berdiri di luar jalan, dan tidak ada tempat berarti menunggu', () => { const t = cariTempat([0, 6], () => true); assert.equal(jalanDi(...t), undefined); assert.equal(cariTempat([0, 6], () => false), null); });
test('titik berhenti: di dalam jangkauan tombolnya untuk semua alamat', () => {
  let diJalan = 0; const semua = [...Object.values(TEMPAT), ...Object.values(ALAMAT)]; for (const { di, nama } of semua) { const t = titikHenti(di); assert.ok(Math.hypot(t[0] - di[0], t[1] - di[1]) < 4.5, nama); if (jalanDi(...t)) diJalan++; } assert.ok(diJalan > semua.length * .8, `${diJalan} dari ${semua.length}`);
});
