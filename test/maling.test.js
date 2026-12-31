import test from 'node:test';
import assert from 'node:assert/strict';
import { ORANG } from '../src/data.js';
import { Hari } from '../src/state.js';
import { RUANG, depanPintu, ruangDi } from '../src/rumah-data.js';
import { DENAH, LOOT, SECARIK, akibatMaling, catatanMaling, hargaBarang, isiUang, jualBarang, langkahKe, rumahKorban, sudahDimasuki, tertangkapDiRumah } from '../src/maling-data.js';
import { tabrakOrang } from '../src/rumah-orang-data.js';
import { suaraLangkah } from '../src/maling.js';
import { ketukRumah } from '../src/tetangga-data.js';

const mulai = (acak = .5) => { const g = new Hari(); g.s.menit = 17 * 60; g.s.uang = 300; g.acak = () => acak; return g; }, isi = (n) => (n.pilihan ?? []).filter(Boolean), kata = (n) => n.baris.length > 0 && n.baris.every(([o, t]) => ORANG[o] && t && !/undefined|NaN/.test(t));

test('denah: semua titik di dalam rumahnya, dan jalan antar ruangan selalu ketemu', () => {
  for (const [id, D] of Object.entries(DENAH)) {
    const R = RUANG[id], titik = [...Object.values(D.barang).map((b) => b.slice(0, 2)), D.bangun, D.secarik, [R.pintu, R.d - .75]]; assert.equal(ruangDi(...depanPintu(+id)), +id); assert.deepEqual(Object.keys(D.barang).sort(), Object.keys(LOOT).sort());
    for (const [x, z] of titik) assert.ok(x > .2 && x < R.l - .2 && z > .2 && z < R.d - .2, `${id} ${x} ${z}`);
    for (const a of titik) for (const b of titik) { let p = [...a], n = 0; while (Math.hypot(p[0] - b[0], p[1] - b[1]) > .05 && n++ < 600) { const [x, z] = langkahKe(id, p, b), l = Math.hypot(x - p[0], z - p[1]), k = Math.min(1, .05 / (l || 1)); p = [p[0] + (x - p[0]) * k, p[1] + (z - p[1]) * k]; } assert.ok(n < 600, `${id}: ${a} ke ${b}`); }
  }
  assert.ok(suaraLangkah(0) < 0 && suaraLangkah(1.4) > 0 && suaraLangkah(3.5) > suaraLangkah(1.4) * 5); for (const s of SECARIK) assert.ok(s.every(Boolean));
});
test('dari pintu depan, pemain bisa berjalan ke semua barang tanpa menembus perabot', () => {
  for (const [id, D] of Object.entries(DENAH)) {
    const R = RUANG[id], S = .1, r = .27, l = tabrakOrang(id), bebas = (x, z) => x > r && x < R.l - r && z > r && z < R.d - r && !l.some(([a, b, c, d]) => x > a - r && x < b + r && z > c - r && z < d + r);
    const awal = [Math.round(R.pintu / S), Math.round((R.d - .75) / S)], sudah = new Set([String(awal)]), antre = [awal]; assert.ok(bebas(awal[0] * S, awal[1] * S), `${id}: pintu`);
    while (antre.length) { const [i, j] = antre.pop(); for (const n of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (!sudah.has(String(n)) && bebas(n[0] * S, n[1] * S)) { sudah.add(String(n)); antre.push(n); } }
    const sampai = [...sudah].map((q) => q.split(',').map((v) => v * S)); for (const [n, [x, z]] of [...Object.entries(D.barang), ['secarik', D.secarik], ['bangun', D.bangun]]) assert.ok(sampai.some(([a, b]) => Math.hypot(a - x, b - z) < .3), `${id}: ${n}`);
    assert.ok(l.length <= R.kotak, `${id}: tabrakan ${l.length}`);
  }
});
test('keluar tanpa ketahuan: uang dan barang dibawa, rumahnya tidak bisa dimasuki lagi, dan pemiliknya bercerita', () => {
  const g = mulai(), u = isiUang('uang', () => .5); assert.ok(u >= 70 && u <= 160 && isiUang('laptop', () => .5) === 0); assert.ok(kata(akibatMaling(g, 7, ['laptop', 'uang'], u, false)));
  assert.equal(g.s.uang, 300 + u); assert.equal(catatanMaling(g).barang.length, 1); assert.ok(sudahDimasuki(g, 7) && !sudahDimasuki(g, 8)); assert.ok('maling_rumah' in g.s.rantai); assert.equal(g.s.lirik.n, 0);
  const jumlah = isi(rumahKorban(g, 7)).length; for (let k = 0; k < jumlah; k++) { const h = mulai(); akibatMaling(h, 7, ['laptop'], 0, false); const n = rumahKorban(h, 7), p = isi(n)[k]; assert.ok(kata(n)); if (p.aksi) { assert.ok(kata(p.aksi())); assert.equal(rumahKorban(h, 7), null); } }
  assert.equal(rumahKorban(g, 8), null); const kosong = mulai(); akibatMaling(kosong, 3, [], 0, false); assert.ok(!sudahDimasuki(kosong, 3) && kosong.s.jejakKotor === 0);
});
test('terlihat: dilaporkan, diingat, dan dikejar', () => {
  const g = mulai(); akibatMaling(g, 9, ['ponsel'], 0, true); assert.ok(g.s.buronPada > g.s.menit); assert.ok(g.s.lirik.n >= 2); assert.match(ketukRumah(g, 9).baris[0][1], /ingat wajahmu/); assert.equal(rumahKorban(g, 9), null);
});
test('tertangkap: setiap jawaban punya akibat, dan yang kedua kali masuk penjara', () => {
  for (const [ditangkap, nama] of [[0, 2], [0, 8], [1, 2]]) for (const bawa of [[], ['laptop']]) for (let k = 0; k < 3; k++) { const g = mulai(.9), hasil = []; g.s.ditangkap = ditangkap; g.s.nama = nama; const r = isi(tertangkapDiRumah(g, 5, bawa, (...a) => hasil.push(a)))[k].aksi(); assert.ok(kata(r)); r.selesai(); assert.equal(hasil.length, 1); assert.ok(sudahDimasuki(g, 5)); if (k === 0) assert.equal(!!g.s.tanda.sel, ditangkap > 0); if (k === 2) assert.deepEqual(hasil[0], [true, true]); }
});
test('menjual barang curian: gadai lebih murah dan lebih sering ketahuan', () => {
  const g = mulai(.3); akibatMaling(g, 4, ['laptop', 'ponsel'], 0, false); const n = hargaBarang(g); assert.ok(hargaBarang(g, .6) < n); assert.ok(kata(jualBarang(g, 'penadah'))); assert.ok(kata(isi(jualBarang(g, 'penadah'))[0].aksi())); assert.equal(g.s.uang, 300 + n); assert.equal(catatanMaling(g).barang.length, 0); assert.equal(g.s.buronPada, null);
  const h = mulai(.3); akibatMaling(h, 4, ['laptop'], 0, false); isi(jualBarang(h, 'gadai'))[0].aksi(); assert.ok(h.s.buronPada !== null && h.s.tetangga[4].marah);
});
