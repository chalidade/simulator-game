import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { DIALOG, ORANG } from '../src/data.js';
import { KENDARAAN, MILIK, PENJUAL_KENDARAAN, beli, hargaJual, jual, lunasi, masihCicil, mulaiNarik, takBisaNarik, tokoKendaraan } from '../src/milik.js';
import { MODEL, jariTajam, mundurKamera } from '../src/motor.js';
import { MEJA } from '../src/isi-gedung.js';
import { MOTOR_BARU } from '../src/props.js';
import { jalanDi, rute } from '../src/peta.js';
import { Hari } from '../src/state.js';

const kaya = (uang = 30000) => { const g = new Hari(); g.acak = () => .99; g.s.tanda.kenalIda = true; g.s.sewa.status = 'lunas'; g.s.uang = uang; g.s.menit = 600; return g; };
const pilih = (n, t) => n.pilihan.find((p) => p && p.t.startsWith(t));
const malam = (g) => { g.s.makan = 3; g.tutupHari?.(); g.s.tamat = true; assert.ok(g.besok()); };

test('semua yang dijual punya model, harga naik, dan berkasnya ada', () => {
  for (const [jenis, l] of Object.entries(KENDARAAN)) {
    assert.ok(ORANG[PENJUAL_KENDARAAN[jenis].siapa]); l.reduce((a, k) => { assert.ok(k.harga > a); return k.harga; }, 0);
    for (const k of l) { assert.equal(MODEL[k.model]?.jenis, jenis, k.model); assert.ok(MOTOR_BARU.includes(k.model) || ['motor-trail', 'mobil-keluarga'].includes(k.model) || ['dijual', 'mobil'].some((f) => existsSync(new URL(`../${f}/${k.model}.glb`, import.meta.url))), k.model); }
  }
});
test('tokonya di tepi jalan, dan penjualnya dekat pintunya', () => {
  for (const [jenis, P] of Object.entries(PENJUAL_KENDARAAN)) { assert.ok(jalanDi(...P.di, 2.6), P.nama); assert.ok(rute([0, 4.4], P.di).panjang < 400); if (MEJA[jenis]) assert.ok(Math.hypot(MEJA[jenis][0] - P.di[0], MEJA[jenis][1] - P.di[1]) < 14); }
});
test('membeli lewat percakapan: uang berkurang, dan yang tidak cukup tidak bisa', () => {
  const g = kaya(400); const n = pilih(tokoKendaraan(g, 'sepeda'), 'Sepeda jengki').aksi(); assert.ok(!pilih(n, 'Beli').kunci); pilih(n, 'Beli').aksi(); assert.equal(g.s.uang, 50); assert.equal(g.s.milik.sepeda.model, 'sepeda-jengki');
  assert.ok(pilih(pilih(tokoKendaraan(g, 'motor'), 'Motor bebek').aksi(), 'Beli').kunci);
  const k = kaya(); pilih(pilih(pilih(DIALOG.rental(k), 'Beli mobil bekas').aksi(), 'Mobil mungil').aksi(), 'Beli').aksi(); assert.equal(k.s.milik.mobil.model, 'mobil-listrik-mini');
});
test('kendaraan tetap ada sesudah ganti hari dan sesudah disimpan lalu dimuat', () => {
  const g = kaya(); for (const j in KENDARAAN) beli(g, j, KENDARAAN[j][1]); Object.assign(g.s.milik.motor, { x: 12, z: -30, bensin: 41 }); g.s.pakaiMilik = 'motor'; g.s.narikSendiri = 'motor';
  const lama = structuredClone(g.s.milik); for (let i = 0; i < 9; i++) malam(g); assert.deepEqual(g.s.milik, lama); assert.equal(g.s.pakaiMilik, null); assert.equal(g.s.narikSendiri, null);
  const b = new Hari(JSON.parse(JSON.stringify(g.s))); assert.deepEqual(b.s.milik, lama); const { milik, ...tanpa } = JSON.parse(JSON.stringify(g.s)); assert.deepEqual(new Hari(tanpa).s.milik, { sepeda: null, motor: null, mobil: null });
});
test('kendaraan yang ditinggal di tengah jalan ada di tepinya besok pagi', () => {
  const g = kaya(); beli(g, 'motor', KENDARAAN.motor[0]); beli(g, 'mobil', KENDARAAN.mobil[0]); Object.assign(g.s.milik.motor, { x: 89, z: 6 }); Object.assign(g.s.milik.mobil, { x: 40, z: 9 }); malam(g);
  for (const [m, x, z] of [[g.s.milik.motor, 89, 6], [g.s.milik.mobil, 40, 9]]) { assert.ok(!jalanDi(m.x, m.z)); assert.ok(Math.hypot(m.x - x, m.z - z) < 8); }
});
test('jual dan tukar tambah: kendaraannya harus dibawa', () => {
  const g = kaya(5000); beli(g, 'motor', KENDARAAN.motor[0]); assert.equal(g.s.uang, 3500); assert.ok(!pilih(tokoKendaraan(g, 'motor'), 'Jual').kunci);
  g.s.milik.motor.x = -100; assert.ok(pilih(tokoKendaraan(g, 'motor'), 'Jual').kunci); g.s.milik.motor.x = 86; const n = hargaJual(g, 'motor'); assert.equal(n, 900);
  beli(g, 'motor', KENDARAAN.motor[1]); assert.equal(g.s.uang, 3500 - 2500 + 900); jual(g, 'motor'); assert.equal(g.s.milik.motor, null); assert.equal(g.s.uang, 1900 + 1500);
});
test('bensin: motor dan mobil memakai tangkinya sendiri, sepeda memakai tenaga', () => {
  const g = kaya(); for (const j in KENDARAAN) beli(g, j, KENDARAAN[j][0]); const m = g.s.milik, awal = g.s.bensin;
  g.s.pakaiMilik = 'motor'; g.jalanMotor(200); assert.ok(m.motor.bensin < 60 && m.mobil.bensin === 60 && g.s.bensin === awal); g.isiBensin(); assert.ok(m.motor.bensin > 90);
  g.s.pakaiMilik = 'mobil'; g.jalanMotor(200); assert.ok(m.mobil.bensin < 60); const t = g.s.tenaga; g.s.pakaiMilik = 'sepeda'; g.jalanMotor(500); assert.ok(g.s.tenaga < t && g.s.tenaga > t - 5); assert.equal(m.sepeda.bensin, 100);
  g.s.pakaiMilik = null; g.milikDekat = 'mobil'; assert.equal(g.tangkiKu(), m.mobil); g.milikDekat = null; assert.equal(g.tangkiKu(), m.motor);
});
test('narik dengan motor dan mobil sendiri: tanpa sewa, dan berhenti sendiri kalau pesanan habis', () => {
  for (const [jenis, kerja] of [['motor', 'ojek'], ['mobil', 'taksi']]) {
    const g = kaya(); beli(g, jenis, KENDARAAN[jenis][0]); g.s.milik[jenis].bensin = 100; assert.equal(g.kerja(), null); assert.ok(!takBisaNarik(g, jenis)); mulaiNarik(g, jenis); assert.equal(g.kerja(), kerja); const u = g.s.uang;
    for (let i = 0; i < 12 && g.s.narikSendiri; i++) { g.lewat(9); if (g.s.ojek?.tahap === 'tawar') { g.terimaOjek(); g.jemput(); g.selesaiOjek(); } } assert.equal(g.s.narikSendiri, null); assert.ok(g.s.uang > u + 60); assert.ok(takBisaNarik(g, jenis));
  }
  const g = kaya(); beli(g, 'motor', KENDARAAN.motor[0]); mulaiNarik(g, 'motor'); g.pinjamMotor(); assert.equal(g.s.narikSendiri, null); assert.ok(takBisaNarik(g, 'motor')); assert.equal(g.tangkiKu(), g.s);
});
test('motor cicilan ojol jadi milik pemain, juga di simpanan lama', () => {
  const g = new Hari({ cerita: { kerja: 'ojol' }, hari: 5 }); assert.ok(g.s.milik.motor.cicil && masihCicil(g.s)); assert.ok(pilih(tokoKendaraan({ ...g, s: g.s, jam: () => 10 }, 'motor'), 'Jual').kunci);
  const p = new Hari({ cerita: { kerja: 'ojol' }, hari: 5, bensin: 33, motor: { ada: true, x: 9, z: 9, h: 0 } }); assert.equal(p.s.motor.ada, false); assert.deepEqual([p.s.milik.motor.x, p.s.milik.motor.bensin, p.kerja()], [9, 33, 'ojek']);
  g.s.uang = 5000; g.s.menit = 600; lunasi(g); assert.equal(g.s.uang, 5000 - MILIK.lunas); assert.ok(!masihCicil(g.s) && !g.s.milik.motor.cicil); g.s.hari = 6; g.s.sewa.status = 'lunas'; malam(g); assert.equal(g.s.hari, 7); assert.ok(!g.s.utang.some(([k]) => k === 'Cicilan motor'));
  const a = kaya(); beli(a, 'motor', KENDARAAN.motor[0]); const t = new Hari({ ...a.s, hari: 3 }); t.s.cerita.kerja = 'ojol'; t.s.cerita.tanpaCicilan = true; assert.ok(!masihCicil(t.s));
});

test('kamera punya jarak untuk setiap kendaraan yang bisa dinaiki', () => {
  for (const [nama, m] of Object.entries(MODEL)) { assert.ok(mundurKamera(m) > 0, nama); assert.ok(jariTajam(m) > 0, nama); }
});
