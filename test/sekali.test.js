import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { ATUR, DIALOG, pernahAntar } from '../src/data.js';
import { BANTU } from '../src/jadwal-data.js';
import { KEJADIAN_ACAK, buatKejadian } from '../src/kejadian.js';
import { daftarQuest } from '../src/quest.js';
import { Hari } from '../src/state.js';

const mulai = (s) => { const g = new Hari(s); g.s.sewa.status = 'lunas'; g.s.menit = 600; return g; }, tidur = (g) => { g.s.sewa.status = 'lunas'; g.s.tamat = true; g.s.alasan = 'tidur'; assert.ok(g.besok()); }, opsi = (n, t) => n.pilihan.filter(Boolean).find((o) => o.t.startsWith(t));

test('warga yang sudah dibantu tidak minta tolong lagi di hari berikutnya, juga sesudah simpanan dimuat ulang', () => {
  let g = mulai(); for (const id of Object.keys(BANTU)) DIALOG.minta(g, id).pilihan[0].aksi(); for (let i = 0; i < 7; i++) tidur(g); g = mulai(JSON.parse(JSON.stringify(g.s)));
  for (const id of Object.keys(BANTU)) assert.ok(!opsi(DIALOG.warga(g, id, 'bekerja'), 'Ada'), id); assert.ok(!daftarQuest(g, { letak: () => [0, 0] }).some((q) => q.nama.startsWith('Bantu')));
});
test('antar galon tetap bisa diulang untuk uang, tapi kisahnya sekali dan sesudahnya masuk daftar cari uang', () => {
  const g = mulai(), jenis = () => daftarQuest(g).find((q) => q.nama.startsWith('Galon'))?.jenis, antar = () => { opsi(DIALOG.galon(g), 'Angkat').aksi(); const u = g.s.uang, n = opsi(DIALOG.kakek(g), 'Angkat').aksi(); assert.equal(g.s.uang, u + ATUR.galon); return n.baris.length; };
  assert.equal(jenis(), 'sampingan'); assert.equal(antar(), 3); g.s.tonton.galon = 1; tidur(g); g.s.menit = 600; assert.ok(pernahAntar(g)); assert.equal(jenis(), 'kerja'); assert.equal(antar(), 1);
  const lama = mulai(); lama.s.tonton = { galon: 4 }; assert.ok(pernahAntar(lama));
});
test('kejadian yang sudah dijawab hilang, yang cuma dilewati dari jauh boleh datang lagi', () => {
  const g = mulai(), [a, b, c] = KEJADIAN_ACAK; g.kejadianAcak(a, 0); g.lewatiKejadian(b); g.lewatiKejadian(c, true); tidur(g); assert.ok(g.s.sudah.includes(a.id) && g.s.sudah.includes(b.id) && !g.s.sudah.includes(c.id));
});
test('sesudah semua kejadian habis, tidak ada yang diulang kecuali razia di jalan', () => {
  const g = mulai(); g.s.hari = 12; g.s.sudah = KEJADIAN_ACAK.map((k) => k.id); g.s.momen.hari = 12; let naik = false;
  const k = buatKejadian({ scene: new THREE.Scene(), props: { 'motor-matic': [] }, ramai: { orang: [] }, hari: () => g, hero: { position: new THREE.Vector3(0, 0, 8) }, bebas: () => true, boleh: () => true, menyetir: () => naik, berhenti() {}, ajak() {}, kabar() {}, kejar() {}, rupa: () => 0, cetakan: {}, acak: () => .2 });
  for (let i = 0; i < 30; i++) k.update(6); assert.equal(k.kini, null); naik = true; for (let i = 0; i < 30 && !k.kini; i++) k.update(6); assert.equal(k.kini?.k.id, 'razia');
  naik = false; k.bubar(); g.s.sudah = g.s.sudah.filter((id) => id !== 'mogok'); for (let i = 0; i < 30 && !k.kini; i++) k.update(6); assert.equal(k.kini?.k.id, 'mogok');
});
