import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ATUR, DIALOG, MOBIL_PARKIR, ORANG, daftarPesanan, parkiran, penutup } from '../src/data.js';
import { lokasi } from '../src/peta.js';
import { Hari } from '../src/state.js';

const mulai = (p = .99) => { const g = new Hari(); g.acak = () => p; g.s.tanda.kenalIda = true; g.tagihanBaru(); g.lewat(150); return g; };
const opsi = (n, t) => n.pilihan.filter(Boolean).find((p) => p.t.includes(t));
const satu = (g) => { g.lewat(ATUR.jedaOjek + 1); assert.equal(g.s.ojek?.tahap, 'tawar'); g.terimaOjek(); g.jemput(); return g.selesaiOjek(); };

test('pesanan taksi dan becak lengkap, dan cukup untuk satu hari', () => {
  for (const k of ['taksi', 'becak']) { const l = daftarPesanan(k); assert.ok(l.length > ATUR.jatahPesanan); for (const p of l) { assert.ok(lokasi(p.dari) && lokasi(p.ke) && p.turun.length); assert.ok(p.jenis === 'penumpang' ? ORANG[p.siapa] && p.naik && p.cerita : p.barang); } }
});

test('taksi online: sewa dibayar waktu pulang, penyok menambah, jatah pesanan sama dengan ojek', () => {
  const g = mulai(); opsi(DIALOG.rental(g), 'narik').aksi().selesai(); assert.equal(g.s.uang, ATUR.uang); assert.equal(g.kerja(), 'taksi'); let kotor = 0; for (let i = 0; i < 6; i++) kotor += satu(g).uang;
  assert.ok(kotor > 330 && kotor < 460, `kotor ${kotor}`); assert.equal(g.adaPesanan(), false); g.penyok(); assert.equal(g.biayaSewa(), ATUR.mobil.sewa + ATUR.mobil.penyok);
  g.sewaDekat = true; opsi(DIALOG.rental(g), 'Kembalikan').aksi(); assert.equal(g.s.sewaan, null); assert.equal(g.s.uang, ATUR.uang + kotor - 225);
});

test('becak: tidak pakai bensin tapi menghabiskan tenaga, dan tidak bisa merangkap ojek', () => {
  const g = mulai(); opsi(DIALOG.juragan(g), 'Bawa').aksi().selesai(); const t = g.s.tenaga; g.jalanMotor(400); assert.equal(g.s.sewaan.bensin, 100); assert.equal(g.s.tenaga, t - 400 * ATUR.becak.lelah);
  let kotor = 0; for (let i = 0; i < 6; i++) kotor += satu(g).uang; assert.ok(kotor > 90 && kotor < 150, `kotor ${kotor}`); assert.ok(!opsi(DIALOG.yanto(g), 'Pinjam')); assert.ok(opsi(DIALOG.rental(g), 'narik').kunci);
});

test('mobil yang telat dijemput rentalnya dengan denda; nama buruk tidak dipercaya', () => {
  const g = mulai(), n = g.s.nama; g.sewa('mobil'); g.lewat((ATUR.mobil.tutup - g.jam()) * 60 + 1); assert.equal(g.s.sewaan, null); assert.equal(g.s.nama, n - 1); assert.equal(g.s.utang.at(-1)[1], ATUR.mobil.sewa + ATUR.mobil.telat - ATUR.uang);
  const h = mulai(); h.s.nama = 0; assert.ok(opsi(DIALOG.rental(h), 'narik').kunci);
});

test('menjual mobil rental langsung jadi buronan', () => { const g = mulai(); g.sewa('mobil'); opsi(DIALOG.jualSewaan(g), 'Jual').aksi().selesai(); assert.ok(g.s.buron); assert.equal(g.s.sewaan, null); assert.equal(g.hasilKotor(), ATUR.mobil.jual); });

test('menabrak: menolong mahal tapi bersih, kabur murah tapi dicari', () => {
  const a = mulai(0), n = a.s.nama; a.menabrak(2, 'raka'); opsi(DIALOG.tabrak(a, 'raka', 2, () => {}), 'puskesmas').aksi().selesai(); assert.equal(a.s.nama, n); assert.equal(a.s.uang - a.totalUtang(), ATUR.uang - ATUR.tabrak.obat); assert.equal(a.s.buronPada, null);
  const b = mulai(0); b.menabrak(2, 'raka'); opsi(DIALOG.tabrak(b, 'raka', 2, () => {}), 'Kabur').aksi().selesai(); assert.equal(b.s.nama, 0); assert.equal(b.s.jejakKotor, ATUR.tabrak.jejak); b.lewat(ATUR.jedaBuron[0] + 1); assert.ok(b.s.buron); assert.equal(penutup(b)[0], 'Suara benturannya');
  const c = mulai(0); c.menabrak(0, 'raka'); c.tamat(); assert.equal(c.s.tabrak.lari, 1);
});

test('mobil curian: mahal, sering ketahuan, ganti ruginya besar', () => {
  assert.equal(parkiran(100), MOBIL_PARKIR[0]); const g = mulai(.6); g.curi(100, { x: 0, z: 0, h: 0 }, 0); assert.ok(g.s.curian.dicari); assert.equal(g.kataCurian(), 'mobil'); assert.ok(g.jebakan()); assert.equal(g.hargaCurian(), 4200); g.tertangkap(false); assert.equal(g.s.uang - g.totalUtang(), ATUR.uang - ATUR.curiMobil.ganti); assert.ok(penutup(g));
});
test('bis: ongkos dibayar, menyelinap meninggalkan jejak dan bisa ketahuan', () => {
  const g = new Hari(); const u = g.s.uang; g.naikBis(); assert.equal(g.s.uang, u - 4);
  const j = g.s.jejakKotor; g.acak = () => 0; assert.equal(g.bisGelap(), true); assert.equal(g.s.jejakKotor, j + 1); g.acak = () => .9; assert.equal(g.bisGelap(), false);
});

test('bentuk kendaraan muat di angka 16 bit, jadi tidak ada titik yang terlempar', () => {
  const dir = new URL('../vendor/kendaraan/', import.meta.url);
  for (const f of readdirSync(dir)) { const b = readFileSync(new URL(f, dir)), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)));
    for (const m of j.meshes) for (const p of m.primitives) { const a = j.accessors[p.attributes.POSITION]; assert.ok(Math.min(...a.min) >= -32768 && Math.max(...a.max) <= 32767, f); } }
});
