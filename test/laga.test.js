import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { ATUR, DIALOG, KORBAN } from '../src/data.js';
import { buatLaga } from '../src/laga.js';
import { Hari } from '../src/state.js';

// orang tiruan: cukup untuk laga.js, tanpa gambar
const tulang = () => { const simpan = {}; return new Proxy({}, { get: (_, k) => (simpan[k] ??= (() => { const b = new THREE.Object3D(); b.position.set(0, .2, 0); new THREE.Object3D().add(b); return b; })()) }); };
function orang(x = 0, z = 0) {
  return { position: new THREE.Vector3(x, 0, z), object: { rotation: {}, visible: true }, bones: tulang(), state: 'free', heading: 0, speed: 0, wish: new THREE.Vector3(), move(a, b) { this.wish.set(a, 0, b); }, update() {}, punch() {}, kick() {}, hit() {}, handsUp() {}, leave() { this.state = 'free'; }, sit() { this.state = 'sitting'; }, fall() { this.state = 'down'; }, getUp() { this.state = 'free'; return true; } };
}
function siapkan({ lewat = [], warga = {}, r = .99 } = {}) {
  const catat = [], hero = orang(), w = { raka: orang(90, 90), codet: orang(80, 80), ...warga }, kabari = new Proxy({}, { get: (_, k) => (k === 'kuat' || k === 'tahan' ? () => 1 : (...a) => { catat.push([k, ...a]); }) }); w.raka.object.visible = false;
  const laga = buatLaga({ hero, warga: w, preman: ['codet', 'gondrong', 'rompal'], kolam: ['raka'], ramai: { orang: lewat }, tembok() {}, pandang: () => 99, sibuk: () => false, orangDekat: () => [], peluang: () => r, kabari });
  const jalan = (t, tiap) => { for (let i = 0; i < t * 60; i++) { tiap?.(); laga.update(1 / 60); } }, pukul = (jenis = 'pukul') => { laga.serang(jenis); jalan(.9); };
  return { laga, hero, w, catat, jalan, pukul, ada: (k) => catat.filter((c) => c[0] === k).length };
}

test('pejalan kaki bisa ditantang: mode bertarung, tanpa laporan dan tanpa keroyokan', () => {
  const o = { x: 0, z: 1, h: 0, rupa: 0 }, t = siapkan({ lewat: [o] }), f = t.laga.cegat(o); t.laga.duel(f); t.jalan(.05); assert.equal(t.laga.kunci, f); assert.ok(f.hp >= KORBAN.raka.kuat * 2);
  for (let i = 0; i < 40 && f.mode === 'lawan'; i++) { t.pukul(i % 2 ? 'tendang' : 'pukul'); t.hero.position.set(f.p.position.x, 0, f.p.position.z - 1); } assert.equal(f.mode, 'jatuh'); assert.equal(t.ada('memukul'), 0); assert.equal(t.ada('unggul'), 1); assert.equal(f.dompet, null); assert.equal(t.laga.kunci, null);
});

test('memukul tanpa menantang dicatat sekali per korban', () => {
  const o = { x: 0, z: 1, h: 0, rupa: 0 }, t = siapkan({ lewat: [o], r: 0 }); t.pukul(); assert.equal(t.ada('memukul'), 1); assert.equal(t.laga.semua[0].mode, 'lawan'); t.pukul(); assert.equal(t.ada('memukul'), 1);
});

test('anak-anak, Ucup, dan orang di dalam kendaraan tidak pernah kena', () => {
  for (const l of [{ aman: true }, { dalam: true }, { peran: 'x' }]) { const t = siapkan({ lewat: [{ x: 0, z: 1, h: 0, rupa: 0, ...l }] }); assert.equal(t.laga.sasaran(2.2), null); t.pukul(); assert.equal(t.laga.semua.length, 0); }
  for (const id of ['ucup', 'adik', 'ibu']) assert.equal(siapkan({ warga: { [id]: orang(0, 1) } }).laga.sasaran(2.2), null, id);
});

test('orang yang dikenal: tekan dua kali dulu; Mas Yanto melawan lalu duduk lagi di tempatnya', () => {
  const y = orang(0, 1); y.state = 'sitting'; y.seat = { position: new THREE.Vector3(0, 0, 1), heading: 2 }; const t = siapkan({ warga: { yanto: y } }); t.pukul(); assert.equal(t.ada('yakin'), 1); assert.equal(t.ada('kenal'), 0);
  t.pukul(); assert.equal(t.ada('kenal'), 1); const f = t.laga.semua[0]; assert.equal(f.id, 'yanto'); assert.equal(f.mode, 'lawan'); t.laga.lepas(f); assert.equal(y.state, 'sitting'); assert.equal(y.position.z, 1);
});

test('menangkis menahan hampir semua luka, menghindar membuat pukulan meleset', () => {
  const luka = (cara) => { const t = siapkan(); const f = (t.w.codet.position.set(0, 0, 1), t.laga.tantang('codet')); t.jalan(.05); f.cd = 9; f.aksi = { jenis: 'pukul', t: 0, kena: false }; if (cara === 'hindar') { t.jalan(.15); assert.ok(t.laga.hindar(1, 0)); } t.jalan(.3, () => t.laga.langkah(0, 0, false, cara === 'tangkis', 1 / 60)); return 100 - t.laga.darah; };
  assert.equal(luka('diam'), ATUR.preman.luka); assert.ok(luka('tangkis') < ATUR.preman.luka * .2); assert.equal(luka('hindar'), 0);
});

test('selama menghadapi lawan pemain bergeser sambil terus menghadapnya, dan lari tetap bisa', () => {
  const t = siapkan(); t.w.codet.position.set(0, 0, 2); t.laga.tantang('codet').cd = 9; t.jalan(.05); let x = 0; for (let i = 0; i < 30; i++) { assert.ok(t.laga.langkah(1, 0, false, false, 1 / 60)); } x = t.hero.position.x; assert.ok(x > .5 && x < 1); assert.ok(Math.abs(t.hero.heading - Math.atan2(t.w.codet.position.x - x, t.w.codet.position.z)) < .2); assert.equal(t.laga.langkah(0, -1, true, false, 1 / 60), false);
});

test('napas habis kalau menyerang terus, dan pulih kalau berhenti', () => {
  const t = siapkan(); for (let i = 0; i < 200; i++) { t.laga.serang('tendang'); t.jalan(1 / 60); } const n = t.laga.napas; assert.ok(n < 80); t.jalan(5); assert.equal(t.laga.napas, 100);
});

test('percakapan menantang: dia mau, atau menolak baik-baik', () => {
  for (const [p, mau] of [[0, 'lawan'], [.99, 'lepas']]) { const g = new Hari(); g.acak = () => p; let hasil; const n = DIALOG.tantang(g, 'warga', (h) => { hasil = h; }); n.pilihan[0].aksi().selesai(); assert.equal(hasil, mau); n.pilihan[1].aksi(); assert.equal(hasil, 'lepas'); }
});
