import test from 'node:test';
import assert from 'node:assert/strict';
import { buatHadir, tempatBicara, terdengarSaja } from '../src/hadir.js';

const orang = (x, z, tampak = true) => ({ position: { x, y: 0, z, set(a, b, c) { this.x = a; this.y = b; this.z = c; }, distanceTo(o) { return Math.hypot(this.x - o.x, this.z - o.z); } }, heading: 0, state: 'free', object: { visible: tampak, children: [] }, move() {}, update() {}, leave() { this.state = 'free'; } });
const siapkan = (kamar = false) => { const warga = { rompal: orang(80, 80, false), dodi: orang(0, -30, false), tini: orang(2, 1) }, hero = orang(kamar ? -3 : 0, kamar ? -25.35 : 0); return { warga, hero, hadir: buatHadir({ warga, hero, bebas: () => true, dalamKamar: () => kamar, duduk() {}, dodiDiLuar() {}, boleh: () => true }) }; };

test('yang bicara tapi sedang di tempat lain didatangkan ke dekat pemain, lalu pulang', () => {
  const { warga: { rompal }, hero, hadir } = siapkan(); assert.equal(hadir.bicara('rompal', 'Kerja sama Abang saja.'), 'rompal');
  assert.ok(rompal.object.visible); assert.ok(rompal.position.distanceTo(hero.position) < 1.8); hadir.selesai(); for (let i = 0; i < 200; i++) hadir.update(.05, false, () => false);
  assert.equal(rompal.object.visible, false); assert.equal(rompal.position.x, 80); assert.equal(rompal.tamu, false);
});
test('di kamar kos orangnya berdiri di ambang pintu', () => { const { warga: { rompal }, hadir } = siapkan(true); hadir.bicara('rompal', 'Rompi itu dulu dipakai penghuni lama.'); assert.ok(rompal.position.x < -1.75 && rompal.position.x > -4.7); });
test('suara dari balik tembok dan telepon tetap tanpa orang, sampai percakapannya selesai', () => {
  const { warga: { dodi }, hadir } = siapkan(true); assert.ok(terdengarSaja('(tetanggamu, dari balik tembok) Woi')); assert.ok(!terdengarSaja('(tersenyum) Woi'));
  hadir.bicara('dodi', '(dari balik tembok) Woi'); hadir.bicara('dodi', 'Kalau lu butuh apa-apa, ketok aja.'); assert.equal(dodi.object.visible, false); hadir.selesai(); hadir.bicara('dodi', 'Bro.'); assert.ok(dodi.object.visible);
});
test('yang sudah di dekat pemain tidak dipindah', () => { const { warga: { tini }, hadir } = siapkan(); hadir.bicara('tini', 'Teh?'); assert.equal(tini.position.x, 2); assert.equal(hadir.ada.size, 0); });
test('yang menunggu di titik cerita tetap di situ sesudah bicara, dan pergi waktu titiknya tutup', () => {
  const { warga: { rompal }, hadir } = siapkan(); hadir.tunggu({ rompal: [-.75, -3.1, 0] }); hadir.bicara('rompal', 'Halo.'); hadir.selesai(); for (let i = 0; i < 200; i++) hadir.update(.05, false, () => true); assert.equal(rompal.position.x, -.75); assert.ok(rompal.object.visible);
  hadir.tunggu({}); for (let i = 0; i < 400; i++) hadir.update(.05, false, () => false); assert.equal(rompal.object.visible, false);
});
test('tempat bicara tidak pernah di dalam benda', () => { const bebas = (x) => x < .3; const [x] = tempatBicara({ x: 0, z: 0, h: Math.PI / 2 }, bebas); assert.ok(x < .3); assert.equal(tempatBicara({ x: 0, z: 0, h: 0 }, () => false), null); });

test('orang bernama yang menunggu di titik cerita memakai tubuhnya sendiri, jadi tidak pernah ada dua', async () => {
  const { titikCerita } = await import('../src/cerita.js'), { QUEST_JALAN } = await import('../src/jalan.js'), { Hari } = await import('../src/state.js');
  const l = QUEST_JALAN.map((k) => k.titik).filter(Boolean); for (const tahap of ['undang', 'tas', 'antar', 'setia']) { const g = new Hari(); g.s.hari = 9; g.s.menit = 12 * 60; g.s.cerita.bos = { tahap, hari: 8 }; l.push(...titikCerita(g).filter((t) => t.id.startsWith('bos'))); }
  assert.ok(l.length > 8); for (const t of l) for (const [r] of t.orang ?? []) assert.ok(typeof r === 'number' || r === 'polisi' || /^[lp]\d$/.test(r), `${t.nama}: ${r} harus di hadir`); assert.ok(l.find((t) => t.nama === 'Temui Om Gun').hadir.gun);
  assert.ok('rt' in QUEST_JALAN.find((k) => k.id === 'bansos').titik.hadir);
});
