import test from 'node:test';
import assert from 'node:assert/strict';
import { ORANG } from '../src/data.js';
import { GEDUNG, kotakGedung } from '../src/gedung-data.js';
import { MEJA, ORANG_GEDUNG, kelurahan, puskesmas, sekolah } from '../src/isi-gedung.js';
import { TEMPAT } from '../src/peta.js';
import { Hari } from '../src/state.js';

const KOTAK = GEDUNG.flatMap(kotakGedung).filter((b) => b.h > .3), bebas = (x, z, r) => !KOTAK.some((b) => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r);
const mulai = (jam) => { const g = new Hari(); g.s.menit = jam * 60; g.acak = () => .1; return g; };

test('orang di dalam bangunan tidak menembus perabot, tidak bertumpuk, dan murid selalu aman', () => {
  for (const o of ORANG_GEDUNG) if (o.gaya === 8) assert.ok(bebas(o.x, o.z, .1), `${o.gedung} ${o.x.toFixed(1)}, ${o.z.toFixed(1)}`);
  ORANG_GEDUNG.forEach((a, i) => ORANG_GEDUNG.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > .5, `${a.gedung} bertumpuk`)));
  assert.ok(ORANG_GEDUNG.filter((o) => ['sekolah-sd', 'puskesmas', 'masjid-kampung'].includes(o.gedung)).every((o) => o.aman));
});
test('dari trotoar bisa berjalan sampai ke petugasnya', () => {
  for (const [id, tempat] of [['kelurahan', 'layanan'], ['puskesmas', 'puskesmas'], ['sekolah', 'sekolah'], ['rental', 'rental']]) {
    const dari = TEMPAT[tempat].di, ke = MEJA[id], K = .1, antre = [[0, 0]], lihat = new Set(['0,0']); let sampai = false; const orang = (x, z) => ORANG_GEDUNG.some((o) => Math.hypot(o.x - x, o.z - z) < .45);
    while (antre.length && !sampai) { const [i, j] = antre.shift(), x = dari[0] + i * K, z = dari[1] + j * K; if (Math.hypot(x - ke[0], z - ke[1]) < 1) sampai = true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${i + a},${j + b}`; if (!lihat.has(k) && Math.hypot(i + a, j + b) < 280 && bebas(x + a * K, z + b * K, .28) && !orang(x + a * K, z + b * K)) { lihat.add(k); antre.push([i + a, j + b]); } } }
    assert.ok(sampai, id);
  }
});
test('petugas: membantu dan periksa hanya sekali sehari, dan ada akibatnya', () => {
  for (const buat of [kelurahan, puskesmas, sekolah]) { assert.equal(buat(mulai(20)).pilihan, undefined); for (const p of buat(mulai(9)).pilihan) for (const [siapa, teks] of p.aksi?.().baris ?? []) assert.ok(ORANG[siapa] && teks); }
  const g = mulai(9), nama = g.s.nama; kelurahan(g).pilihan[0].aksi(); assert.equal(g.s.nama, nama + 1); assert.ok(kelurahan(g).pilihan[0].kunci);
  const h = mulai(9); h.s.sehat = 5; const uang = h.s.uang; puskesmas(h).pilihan[0].aksi(); assert.equal(h.s.sehat, 6); assert.equal(h.s.uang, uang - 15); assert.ok(puskesmas(h).pilihan[0].kunci);
});
