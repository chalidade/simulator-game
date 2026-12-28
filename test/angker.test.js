import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ADEGAN, ANGKER, angkerTerbuka, diRumah, diajakSri, ingatAngker, ketemuBroto, papanRumah, questAngker, ukurTakut } from '../src/angker-data.js';
import { ORANG } from '../src/data.js';
import { GEDUNG, kotakGedung } from '../src/gedung-data.js';
import { daftarQuest } from '../src/quest.js';
import { Hari } from '../src/state.js';

const hari = (n = 7, jam = 20) => { const g = new Hari(); g.s.hari = n; g.s.menit = jam * 60; g.s.sewa.status = 'lunas'; g.s.uang = 100; g.s.nama = 5; return g; };
test('terbuka malam hari mulai hari keenam, dan tampil di peta', () => {
  assert.ok(angkerTerbuka(hari())); assert.ok(!angkerTerbuka(hari(5))); assert.ok(!angkerTerbuka(hari(7, 15))); assert.ok(!angkerTerbuka(hari(7, 23))); assert.equal(questAngker(hari(7, 15)).nanti, true); assert.ok(daftarQuest(hari()).some((q) => q.nama === ANGKER.nama)); const g = hari(); g.s.buron = { curiga: 0 }; assert.equal(questAngker(g), null);
});
test('tiap pilihan punya akibat sendiri, adegan penutup, dan papan rumah', () => {
  const H = [0, 1, 2, 3].map((i) => { const g = hari(); let isi; const n = ketemuBroto(g, (t) => { isi = t; }).pilihan[i].aksi(); for (const [s, t] of n.baris) { assert.ok(ORANG[s] || s === 'layar' || s === 'kamu', s); assert.ok(t); } n.selesai(); assert.ok(isi); assert.ok(ADEGAN[g.s.misi.angker]); assert.ok(ingatAngker(g)); assert.equal(questAngker(g), null); assert.equal(papanRumah(g).length, 3); return g.s; });
  assert.deepEqual(H.map((s) => s.misi.angker), ['serah', 'lapor', 'jual', 'tipu']); const [serah, lapor, jual, tipu] = H;
  assert.ok(jual.uang > tipu.uang && tipu.uang > serah.uang); assert.ok(lapor.nama > serah.nama && serah.nama > jual.nama); assert.ok(jual.jejakKotor > tipu.jejakKotor && tipu.preman.dendam && !serah.preman.dendam);
  const g = hari(); g.s.nama = 1; assert.ok(ketemuBroto(g, () => {}).pilihan[1].kunci);
});
test('menunda tidak menutup misinya, menolak menutupnya', () => {
  const g = hari(); let c; const n = diajakSri(g, (x) => { c = x; }).pilihan[1].aksi(); n.pilihan[0].aksi(); assert.ok(angkerTerbuka(g)); n.pilihan[1].aksi().selesai(); assert.equal(c, 'tolak'); assert.ok(!angkerTerbuka(g)); g.s.misi.angker = null; g.s.misi.angkerLagi = 8; assert.ok(!angkerTerbuka(g)); g.s.hari = 8; assert.ok(angkerTerbuka(g));
});
test('diam waktu didengarkan aman, bergerak membuatnya datang', () => {
  assert.equal(ukurTakut(0, 1, { mendengar: true, laju: 0, jarak: 3 }), 0); assert.ok(ukurTakut(0, 1, { mendengar: true, laju: 1.4, jarak: 3 }) > .8); assert.equal(ukurTakut(0, 1, { mendengar: false, laju: 1.4, jarak: 5 }), 0); assert.ok(ukurTakut(0, 1, { mendengar: false, laju: 4, jarak: 5 }) > .9); assert.equal(ukurTakut(.9, 9, { mendengar: true, laju: 0, jarak: 1 }), 1);
});
test('kunci, koper, dan jalur penjaganya bisa dicapai dari gerbang', () => {
  const [x0, x1, z0, z1] = ANGKER.lahan, kotak = kotakGedung(GEDUNG.find((g) => g.nama === 'rumah-angker-belanda')), r = .3, n = .15, K = (x, z) => `${Math.round(x / n)},${Math.round(z / n)}`;
  const isi = (x, z) => x > x0 + r + .15 && x < x1 - r - .15 && z > z0 + r + .15 && z < z1 + 1 && !(z > z1 - .15 - r && (x < ANGKER.gerbang[0] + r || x > ANGKER.gerbang[1] - r)) && !kotak.some((b) => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r);
  const antre = [[...diRumah(0, 6)]], sudah = new Set([K(...antre[0])]); while (antre.length) { const [x, z] = antre.pop(); for (const [a, b] of [[n, 0], [-n, 0], [0, n], [0, -n]]) { const k = K(x + a, z + b); if (!sudah.has(k) && isi(x + a, z + b)) { sudah.add(k); antre.push([x + a, z + b]); } } }
  const sampai = ([x, z], d) => [...sudah].some((k) => { const [a, b] = k.split(',').map((v) => v * n); return Math.hypot(a - x, b - z) < d; });
  for (const p of ANGKER.sembunyi) assert.ok(sampai(p, 1.2), `${p}`); assert.ok(sampai(ANGKER.koper, 1.1)); for (const p of ANGKER.rute) assert.ok(sampai(p, .2), `${p}`);
});
test('pemeran dan tulisannya lengkap', () => { for (const f of ['mbak-jamu', 'pemuda-batik', 'suster-ngesot-klasik', 'tuyul-klasik', 'genderuwo-hutan']) assert.ok(existsSync(new URL(`../angker/${f}.glb`, import.meta.url))); for (const [n, b] of Object.entries(ADEGAN)) if (n !== 'sama') for (const [s, t] of b) assert.ok((s === 'layar' || ORANG[s]) && t.length < 110, `${n}: ${t}`); });
