import test from 'node:test';
import assert from 'node:assert/strict';
import { LaluLintas, bertumpuk, lingkar } from '../src/lalu-lintas.js';
import { Kerumunan, melangkah } from '../src/pejalan.js';
import { acak } from '../src/peta.js';

const PUTAR = [[[0, 2], [0, 0], [3, 0], [3, 2]], [[3, 3], [0, 3], [0, 2], [3, 2]], [[1, 3], [1, 2], [2, 2], [2, 3]], [[2, 2], [2, 0], [1, 0], [1, 2]]];
function kota(n = 40) {
  const rnd = acak(5), mobil = PUTAR.map((p) => lingkar(p, [2.9, 1.5])), motor = PUTAR.map((p) => lingkar(p, [1.1, 1])), L = new LaluLintas(rnd);
  for (let i = 0; i < n; i++) { const jenis = ['motor', 'keluarga', 'motor', 'bus'][i % 4], j = (jenis === 'motor' ? motor : mobil)[i % 4 + (i >> 2) % 4 & 3]; L.tambah({ id: i, jenis, j, s: rnd(j.panjang), v0: 7, v: 7, l: { motor: 1.9, keluarga: 4.4, bus: 9 }[jenis] }); }
  return L;
}
const jauh = { x: 0, z: 5, lihat: () => true };      // seolah semuanya terlihat, jadi tidak ada yang boleh dipindahkan

test('kendaraan tidak pernah saling menembus dan tidak macet total', () => {
  const L = kota(); let jarak = 0;
  for (let n = 0; n < 30 * 120; n++) {
    L.update(1 / 30, [], jauh); if (n > 30 * 90) for (const c of L.semua) jarak += c.v / 30;
    for (const [i, a] of L.semua.entries()) for (const b of L.semua.slice(0, i)) assert.ok(!bertumpuk(a, b, -.03), `${a.jenis} ${a.id} menembus ${b.jenis} ${b.id} di detik ${n / 30 | 0}`);
  }
  assert.ok(jarak / L.semua.length / 30 > 1.5, 'lalu lintas masih bergerak setelah satu setengah menit');
});
test('kendaraan berhenti sebelum pemain yang berdiri di jalan', () => {
  const L = kota(20), orang = { x: 20, z: 5.2, h: 0, l: .6, w: .6 };
  for (let n = 0; n < 30 * 60; n++) { L.update(1 / 30, [orang], jauh); assert.ok(!L.semua.some((c) => bertumpuk(c, orang)), 'pemain tertembus'); }
  assert.ok(L.semua.some((c) => c.macet > 5), 'ada yang menunggu');
});
test('orang di trotoar menyingkir dan tidak saling menembus', () => {
  const t = { datar: true, p: 0, o: 4, a: -12, b: 12 }, rnd = acak(3), K = new Kerumunan(), diam = [{ diam: true, x: 0, z: 4 }, { diam: true, x: 5, z: 4.2 }];
  const orang = Array.from({ length: 7 }, (_, i) => ({ t, s: -11 + i * 3.4, arah: i % 2 ? 1 : -1, v: rnd(.95, 1.35), o: 4, x: -11 + i * 3.4, z: 4, h: 0, fase: 0 })); let jalan = 0;
  for (let n = 0; n < 30 * 90; n++) {
    K.isi([...orang, ...diam]); for (const o of orang) { melangkah(o, 1 / 30, K, () => false, { x: 0, z: 0 }); jalan += !o.terhalang; }
    const semua = [...orang, ...diam]; if (n > 60) for (const [i, a] of orang.entries()) for (const b of semua) if (a !== b && !(semua.indexOf(b) < i && !b.diam)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > .36, `bertumpuk di detik ${n / 30 | 0}`);
  }
  assert.ok(jalan / orang.length / (30 * 90) > .7, 'kebanyakan tetap berjalan');
});

test('kendaraan yang disimpan di tingkat grafik ringan bisa kembali tanpa menabrak', () => {
  const L = kota(), c = L.semua[4]; for (let n = 0; n < 300; n++) L.update(1 / 30, [], jauh); L.keluar(c); assert.ok(!L.semua.includes(c)); assert.ok(!L.simpang.some((a) => [...a].some((e) => e.c === c)));
  for (let n = 0; n < 300; n++) L.update(1 / 30, [], jauh); let ya = false; for (let n = 0; n < 200 && !ya; n++) ya = L.pindah(c, { x: 0, z: 0, lihat: () => false }); assert.ok(ya); assert.ok(!L.semua.some((o) => bertumpuk(c, o))); L.semua.push(c); L.update(1 / 30, [], jauh);
});
