import test from 'node:test';
import assert from 'node:assert/strict';
import { ADEGAN, ATUR, DIALOG, ORANG, penutup } from '../src/data.js';
import { lokasi } from '../src/peta.js';
import { buatPreman } from '../src/preman.js';
import { Hari } from '../src/state.js';

const mulai = () => { const g = new Hari(); g.acak = () => 0; g.s.tanda.kenalIda = true; g.tagihanBaru(); return g; };
const opsi = (n, t) => n.pilihan.find((p) => p.t.includes(t));

test('melawan preman menaikkan nama dan tidak pernah dihitung kejahatan', () => {
  for (const a of ADEGAN) {
    const g = mulai(), n = g.s.nama; let hasil; opsi(DIALOG.preman(g, a, (h) => { hasil = h; }), 'lawan').aksi().selesai(); assert.equal(hasil, 'lawan'); assert.ok(lokasi(a.di) && ORANG[a.korban]);
    g.lawanPreman(a.id); assert.equal(g.s.nama, n + ATUR.preman.nama); assert.equal(g.s.jahat.pukul, 0); assert.equal(g.s.jejakKotor, 0); assert.equal(g.s.buronPada, null);
    assert.equal(g.s.preman.dendam, g.s.menit + ATUR.preman.dendam[0]);
  }
});

test('setelah menang: menolak imbalan menaikkan nama lagi, menerima menambah uang', () => {
  const g = mulai(), a = ADEGAN[0], n = g.s.nama, u = g.s.uang; opsi(DIALOG.diselamatkan(g, a), 'simpan').aksi().selesai(); assert.equal(g.s.nama, n + 1); assert.equal(g.s.uang, u);
  opsi(DIALOG.diselamatkan(g, a), 'Terima').aksi().selesai(); assert.equal(g.s.nama, n + 1); assert.equal(g.s.uang, u + ATUR.preman.imbalan);
});

test('membayar mengundang mereka lagi, membiarkan menurunkan nama, kalah kehilangan uang', () => {
  const a = ADEGAN[0], b = mulai(); opsi(DIALOG.preman(b, a, () => {}), 'Bayarkan').aksi().selesai(); assert.equal(b.s.uang, ATUR.uang - ATUR.preman.jatah); assert.ok(b.s.preman.dendam > b.s.menit);
  const c = mulai(), n = c.s.nama; opsi(DIALOG.preman(c, a, () => {}), 'Bukan').aksi().selesai(); assert.equal(c.s.nama, n - 1); assert.equal(c.s.preman.dendam, null);
  const d = mulai(); DIALOG.kalahPreman(d, a).selesai(); assert.equal(d.s.uang, ATUR.uang - 25); assert.equal(d.s.nama, n + 1); assert.equal(d.s.sehat, ATUR.sehat - 1);
});

test('Bang Rompal: nama naik sekali, dan utang kepadanya bertambah', () => {
  const g = mulai(), n = g.s.nama; g.s.tanda.rompal = 'pinjam'; assert.ok(g.lawanRompal()); assert.equal(g.s.nama, n + 1); assert.equal(g.totalUtang(), 50); assert.equal(g.lawanRompal(), false); assert.equal(g.s.nama, n + 1);
});

test('dua kali membela warga punya penutup sendiri; simpanan lama tetap bisa dibuka', () => {
  const g = mulai(); g.lawanPreman('pasar'); g.lawanPreman('halte'); assert.equal(penutup(g)[0], 'Pahlawan gang');
  const s = structuredClone(g.s); delete s.preman; assert.deepEqual(new Hari(s).s.preman.selesai, {});
});

test('memanggil warga: berhasil kalau namamu baik, tanpa dendam', () => {
  const a = ADEGAN[0], g = mulai(); let h; const n = g.s.nama; opsi(DIALOG.preman(g, a, (x) => { h = x; }), 'Panggil').aksi().selesai(); assert.equal(h, 'warga'); assert.equal(g.s.nama, n + 1); assert.equal(g.s.preman.dendam, null);
  const b = mulai(); b.s.nama = 1; opsi(DIALOG.preman(b, a, (x) => { h = x; }), 'Panggil').aksi().selesai(); assert.equal(h, 'lawan');
});

test('korban tidak berdiri angkat tangan sendirian kalau premannya tidak terlihat', () => {
  const a = ADEGAN[0], [x, z] = lokasi(a.di).di, orang = () => ({ object: { visible: false }, position: { x: 0, y: 0, z: 0, set(x, y, z) { Object.assign(this, { x, y, z }); } }, tangan: false, handsUp(ya = true) { this.tangan = ya; } }), warga = Object.fromEntries(['codet', 'gondrong', a.korban].map((id) => [id, orang()])), g = mulai(); g.s.hari = Math.max(2, a.hari ?? 1); g.s.menit = (a.jam[0] + .5) * 60;
  let boleh = false; const p = buatPreman({ hero: { position: { x: x + a.geser[0] - 20, y: 0, z: z + a.geser[1] }, state: 'free' }, warga, laga: { semua: [], tantang() {} }, hari: () => g, tembok() {}, pandang: () => 99, bebas: () => true, ajak() {}, celetuk() {}, kabar() {}, boleh: () => boleh });
  p.update(1); assert.equal(p.kini, null); boleh = true; p.update(1); assert.equal(p.kini.fase, 'palak'); p.update(.1); assert.ok(warga[a.korban].tangan && warga.codet.object.visible);
  warga.codet.object.visible = false; p.update(.1); assert.equal(p.kini.fase, 'usai'); assert.equal(warga[a.korban].tangan, false);
});
