import test from 'node:test';
import assert from 'node:assert/strict';
import { ATUR } from '../src/data.js';
import { LaluLintas, diJalur, lingkar } from '../src/lalu-lintas.js';
import { ALAMAT, DATAR, TEGAK, TEMPAT } from '../src/peta.js';
import { Hari } from '../src/state.js';
import { dilewati, jalurBecak, lewatSimpang, titikJalur } from '../src/tumpangan.js';

const semua = [...Object.values(TEMPAT), ...Object.values(ALAMAT)];
test('becak sampai di dekat tempat mana pun, lewat jalan yang wajar', () => {
  for (const c of [{ x: -30, z: 6.5, h: Math.PI / 2 }, { x: 58, z: 40, h: 0 }, { x: -20, z: -57, h: -Math.PI / 2 }]) for (const t of semua) {
    const r = jalurBecak(c, t.di), p = diJalur(r.j, r.sampai), lurus = Math.hypot(t.di[0] - c.x, t.di[1] - c.z); if (lurus < 35) continue;
    assert.ok(Math.hypot(p.x - t.di[0], p.z - t.di[1]) < 12, `${t.nama}: berhenti terlalu jauh`); assert.ok(titikJalur(r.j, c.x, c.z).d < 7, `${t.nama}: becaknya melompat`); assert.ok(r.meter < (Math.abs(t.di[0] - c.x) + Math.abs(t.di[1] - c.z)) * 1.6 + 90, `${t.nama}: memutar ${Math.round(r.meter)} m`);
  }
});
test('angkot menyebut tempat menurut urutan yang dilewati', () => {
  const j = lingkar([[0, 2], [0, 0], [3, 0], [3, 2]], [2.9, 1.5]), l = dilewati(j, 0); assert.ok(l.length > 2); for (let i = 1; i < l.length; i++) assert.ok(l[i][1] >= l[i - 1][1]);
});
test('kendaraan bisa dipindah ke jalur lain tanpa menumpuk', () => {
  const j = lingkar([[0, 2], [0, 0], [3, 0], [3, 2]], [2.9, 1.5]), k = lingkar([[0, 3], [0, 2], [3, 2], [3, 3]], [2.9, 1.5]), L = new LaluLintas((n = 1) => n * .5), a = L.tambah({ jenis: 'becak', j, s: 20, v: 2, v0: 2, l: 2.5 }), b = L.tambah({ jenis: 'angkot', j: k, s: 40, v: 0, v0: 0, l: 4 });
  assert.ok(L.alihkan(a, k, 40)); assert.equal(a.j, k); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 2.5);
});
test('ongkos dibayar waktu turun, yang kurang jadi kasbon, yang lari menanggung namanya', () => {
  const g = new Hari(); g.s.uang = 20; g.bayarNaik('angkot', ATUR.naikAngkot.ongkos); assert.equal(g.s.uang, 15); assert.ok(g.ongkosBecak(400) > g.ongkosBecak(100));
  g.s.uang = 2; g.bayarNaik('becak', 10); assert.equal(g.s.uang, 0); assert.ok(g.s.utang.some(([n, sisa]) => n === 'Kasbon abang becak' && sisa === 8));
  const h = new Hari(), nama = h.s.nama, kotor = h.s.jejakKotor; h.acak = () => 0; h.lariOngkos('becak'); assert.ok(h.s.nama < nama && h.s.jejakKotor > kotor && h.tingkat() > 0);
});
test('becak tidak pernah berhenti di tengah persimpangan', () => {
  const simpang = ({ x, z }) => TEGAK.some((t) => Math.abs(x - t.p) < 8) && DATAR.some((d) => Math.abs(z - d.p) < 8); let geser = 0;
  for (const t of semua) for (const d of DATAR) for (let x = -120; x <= 120; x += 30) { const r = jalurBecak({ x, z: d.p, h: Math.PI / 2 }, t.di), s = lewatSimpang(r.j, r.sampai); if (s !== r.sampai) geser++; assert.ok(!simpang(diJalur(r.j, s)), `${t.nama}: berhenti di persimpangan`); }
  assert.ok(geser > 0);
});
test('kendaraan yang menahan becak pemain dipindahkan, yang tidak membawa pemain tetap menunggu', () => {
  const j = lingkar([[0, 2], [0, 0], [3, 0], [3, 2]], [2.9, 1.5]);
  for (const naik of [true, false]) { let u = 0; const L = new LaluLintas((n = 1) => n * ((u += .37) % 1)), a = L.tambah({ jenis: 'becak', j, s: 40, v: 2, v0: 3, l: 2.5 }), b = L.tambah({ jenis: 'angkot', j, s: 60, v: 0, v0: 0, l: 4 }); if (naik) a.tumpang = (mau) => mau; for (let i = 0; i < 600; i++) L.update(.05, [], { x: a.x, z: a.z, lihat: (o) => Math.hypot(o.x - a.x, o.z - a.z) < 50 }); assert.equal(a.s > 60, naik); assert.equal(Math.abs(b.s - 60) > 5, naik); }
});
