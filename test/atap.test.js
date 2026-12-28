import test from 'node:test';
import assert from 'node:assert/strict';
import { ATAP, HARTA, HINGGAP, PETI, burungKakek, petiTanah, questAtap, tangkapBurung } from '../src/atap.js';
import { JANGKAU, cariPijakan, lantai } from '../src/panjat.js';
import { Hari } from '../src/state.js';

const kotak = [...petiTanah().map((b) => ({ ...b, atap: b.h, atap2: b.h })), ...ATAP], utara = Math.PI, selatan = 0, timur = Math.PI / 2, barat = -Math.PI / 2;
/** Ukur dari datanya: permukaan tertinggi di titik itu yang masih di bawah y. */
const ukur = (x, z, y) => { const t = lantai(kotak, x, z, y); return t > .7 ? [t, 9] : null; };
const naik = (p, arah) => { const h = cariPijakan(kotak, p, arah, ukur); assert.ok(h, `tidak bisa naik dari ${[p.x, p.y, p.z]}`); assert.ok(h.y - p.y <= JANGKAU[1]); return { x: h.x, y: h.y, z: h.z }; };

test('tiap jalur atap bisa dinaiki dari tanah', () => {
  let p = naik({ x: -12.2, y: 0, z: 13.05 }, selatan); p = naik({ ...p, x: -11.87 }, timur); p = naik(p, selatan); assert.equal(+p.y.toFixed(2), 3.8);
  p = naik({ x: -10, y: 3.8, z: 18.4 }, selatan); p = naik({ x: -8.7, y: p.y, z: 20.6 }, timur); p = naik(p, timur); assert.ok(p.y > 5.9);
  for (const [x, lewat, ujung] of [[-43.9, 2.36, 4.88], [120.1, 2.2, 4.68]]) { let q = naik({ x, y: 0, z: lewat + .85 }, utara); q = naik(q, barat); q = naik(q, utara); const batas = ATAP.find((b) => b.atap === ujung && x > b.x0 - 1 && x < b.x1 + 1); q = naik({ ...q, z: batas.z1 + .4 }, utara); assert.equal(q.y, ujung); }
});
test('barang dan tempat hinggap burung ada di atas lantai atap', () => {
  for (const [x, y, z] of [...HARTA.map((h) => h.di), ...HINGGAP]) assert.ok(Math.abs(lantai(kotak, x, z, y) - y) < .15, `melayang di ${[x, y, z]}: lantai ${lantai(kotak, x, z, y)}`);
  assert.ok(PETI.length);
});
test('burung Kakek: diantar membuat nama baik, dijual merusaknya', () => {
  const mulai = () => { const g = new Hari({ simpan: null, kabar() {} }); g.s.hari = 2; const n = burungKakek(g); n.pilihan[0].aksi().selesai(); assert.equal(g.s.burung, 'cari'); assert.ok(questAtap(g, [0, 0])); return g; };
  const a = mulai(), na = a.s.nama, ua = a.s.uang; tangkapBurung(a).pilihan[0].aksi(); burungKakek(a).selesai(); assert.equal(a.s.burung, 'pulang'); assert.ok(a.s.uang > ua); assert.ok(a.s.nama >= na); assert.equal(burungKakek(a), null);
  const b = mulai(), kotor = b.s.jejakKotor, ub = b.s.uang; tangkapBurung(b).pilihan[1].aksi(); assert.equal(b.s.uang - ub, 250); assert.equal(b.s.jejakKotor, kotor + 1); burungKakek(b).selesai(); assert.equal(burungKakek(b), null); assert.equal(questAtap(b, [0, 0]), null);
});
