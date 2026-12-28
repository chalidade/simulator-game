import test from 'node:test';
import assert from 'node:assert/strict';
import { Hari } from '../src/state.js';
import { ATUR, DIALOG, PESANAN, penutup } from '../src/data.js';

/** Jalankan satu dialog: pilih opsi yang teksnya diawali `mau`, ikuti sampai habis. */
function bicara(g, node, ...mau) {
  while (node) {
    node.selesai?.();
    const pilihan = (node.pilihan ?? []).filter(Boolean);
    if (!pilihan.length) return;
    const cari = mau.shift();
    if (cari === undefined) return;
    const o = pilihan.find((x) => x.t.startsWith(cari));
    assert.ok(o, `pilihan "${cari}" ada di: ${pilihan.map((x) => x.t)}`);
    assert.ok(!o.kunci, `${cari} terkunci: ${o.kunci}`);
    assert.ok(!(o.harga > g.s.uang), `${cari} tidak terbayar, uang ${g.s.uang}`);
    node = o.aksi?.(g);
  }
}
const mulai = () => { const g = new Hari(); bicara(g, DIALOG.ida(g)); return g; };
const antar = (g, menit, cod) => { bicara(g, DIALOG.yanto(g), g.s.antarBuka > g.s.menit ? 'Tunggu' : 'Ambil'); g.lewat(menit); const p = g.pesanan(); bicara(g, DIALOG.pintu(g, p.rumah), ...(p.cod ? [cod] : [])); };

test('jalan kaki saja: sewa lunas, tapi cuma cukup untuk makan sekali', () => {
  const g = mulai();
  bicara(g, DIALOG.tini(g), 'Tanya kerjaan', 'Angkat');
  g.lewat(40); bicara(g, DIALOG.kakek(g), 'Angkat sampai');
  bicara(g, DIALOG.tini(g), 'Makan di sini');
  for (let i = 0; i < 5; i++) antar(g, 40, 'Talangi');
  assert.ok(g.jam() < 18, `selesai sebelum Yanto pulang, jam ${g.jamTeks()}`);
  bicara(g, DIALOG.ida(g), 'Bayar lunas');
  assert.equal(g.s.sewa.status, 'lunas');
  assert.ok(g.s.uang > 0 && g.s.uang < 60, `sisa tipis: ${g.s.uang}`);
  bicara(g, DIALOG.telepon(g), '“Baik');
  assert.ok(g.s.tamat); assert.equal(g.s.sehat, ATUR.sehat - 1);
  assert.equal(g.s.uang, ATUR.uang + g.s.catatan.reduce((a, c) => a + c[2], 0));
});

test('hari yang santai: sewa jadi utang saat lewat batas', () => {
  const g = mulai(); let tagih = 0; g.addEventListener('tagih', () => tagih++);
  g.lewat(14 * 60); assert.equal(tagih, 1); assert.equal(g.s.sewa.status, 'jalan');
  g.lewat(3 * 60);
  assert.equal(g.s.sewa.status, 'utang'); assert.equal(g.totalUtang(), ATUR.sewa);
  g.tamat(); assert.equal(penutup(g)[0], 'Masih berutang'); assert.equal(g.s.sehat, ATUR.sehat - 1);
});

test('pinjam Rompal menutup sewa tapi meninggalkan utang', () => {
  const g = mulai(); g.lewat(13 * 60);
  bicara(g, DIALOG.rompal(g), 'Pinjam');
  bicara(g, DIALOG.ida(g), 'Bayar lunas');
  assert.equal(g.totalUtang(), ATUR.rompalKembali); assert.equal(penutup(g)[0], 'Lunas pakai uang pinjaman');
});

test('cicilan mengurangi sisa sewa, dan tempo minta kedekatan', () => {
  const g = mulai();
  bicara(g, DIALOG.ida(g), 'Cicil'); assert.equal(g.sisaSewa(), ATUR.sewa - 60);
  bicara(g, DIALOG.ida(g), 'Ngobrol'); bicara(g, DIALOG.ida(g), 'Ada yang bisa');
  g.lewat(14 * 60 - 50); bicara(g, DIALOG.ida(g), 'Minta tempo');
  assert.equal(g.s.sewa.status, 'tempo'); assert.equal(g.totalUtang(), 65);
});

test('antar: tip kalau cepat, dipotong kalau telat, pintu salah memakan waktu', () => {
  const g = mulai(), u = g.s.uang;
  antar(g, 10); assert.equal(g.s.uang, u + ATUR.ongkir + ATUR.tip);
  bicara(g, DIALOG.yanto(g), 'Tunggu pesanan'); const m = g.s.menit;
  bicara(g, DIALOG.pintu(g, '12B')); assert.ok(g.s.menit > m); assert.ok(g.s.antar);
  g.lewat(100); bicara(g, DIALOG.pintu(g, '12A')); assert.equal(g.s.uang, u + ATUR.ongkir + ATUR.tip + ATUR.ongkirTelat);
});

test('galon di depan pintu diketahui Bu Tini', () => {
  const g = mulai();
  bicara(g, DIALOG.tini(g), 'Tanya kerjaan', 'Angkat'); bicara(g, DIALOG.kakek(g), 'Tinggal');
  const n = g.s.nama; bicara(g, DIALOG.tini(g)); assert.equal(g.s.nama, n - 1);
});

test('simpanan bisa dibuka lagi', () => {
  const g = mulai(); g.lewat(100);
  const h = new Hari(JSON.parse(JSON.stringify(g.s)));
  assert.deepEqual(h.s, g.s); assert.equal(PESANAN.length, ATUR.maksAntar);
});

test('uang paling rendah nol, kekurangannya jadi utang bernama', () => {
  const g = mulai(); g.s.uang = 10; assert.throws(() => g.bayar(20, 'baju')); g.bayar(15, 'Bensin', 'pokok'); g.bayar(4, 'Ongkos bis', 'pokok'); g.bayar(15, 'Bensin', 'pokok');
  assert.equal(g.s.uang, 0); assert.deepEqual(g.s.utang, [['Kasbon SPBU', 20], ['Kasbon kernet bis', 4]]); assert.ok(!g.mampu(1)); assert.ok(g.mampu(ATUR.kasbon - 24, 'pokok')); assert.ok(!g.mampu(ATUR.kasbon - 23, 'pokok'));
  g.bayar(2000, 'Tilang', 'wajib'); assert.equal(g.s.uang, 0); assert.equal(g.totalUtang(), 2024); assert.ok(g.tujuan()); g.s.sewa.status = 'lunas'; g.s.hari = 2; g.tamat(); assert.ok(g.besok());
  const lama = new Hari({ ...g.s, utang: [], uang: -85 }); assert.equal(lama.s.uang, 0); assert.equal(lama.totalUtang(), 85);
});

test('SenyumCash: mulai hari kedua, satu pinjaman, bisa gali lubang, tumbuh setelah jatuh tempo', () => {
  const g = mulai(); assert.equal(g.pinjol(0, 'usaha'), false); g.s.hari = 2; const u = g.s.uang; assert.ok(g.pinjol(0, 'usaha')); assert.equal(g.s.uang, u + 200); assert.deepEqual(g.pinjaman(), ['SenyumCash', 450, 9]);
  assert.equal(g.pinjol(1, 'hidup'), false); assert.ok(g.pinjol(2, 'hidup')); assert.equal(g.s.uang, u + 250); assert.equal(g.pinjaman()[1], 1100); assert.equal(g.s.utang.length, 1); assert.equal(g.s.pinjol.kali, 2);
  g.s.hari = 7; g.s.sewa.status = 'lunas'; g.tamat(); assert.equal(g.pinjaman()[1], 1100);
});
