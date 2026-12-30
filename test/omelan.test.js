import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { BECAK, OJEK, ORANG, TAKSI } from '../src/data.js';
import { BIS, lokasi } from '../src/peta.js';
import { DI_ANGKOT, DI_BIS, KIRI, OMELAN, SUARA_NAIK } from '../src/omelan-data.js';
import { buatOmelan, buatSeisi } from '../src/omelan.js';
import { SIARAN, barisSiaran } from '../src/radio-data.js';

const lama = () => 2, penumpang = () => { const l = []; return { l, o: buatOmelan({ ucap: (id, k) => l.push([id, k]), lama, acak: () => 0 }) }; };
const jalan = (o, detik, k) => { for (let t = 0; t < detik; t += .05) o.update(.05, { kunci: 'a', id: 'wati', v: 6, cepat: .6, telat: false, lawan: false, tujuan: false, ...k }); };
const dari = (l, apa, id = 'wati') => l.filter(([, k]) => OMELAN[id][apa].includes(k)).length;

test('penumpang mengomel menurut cara menyetir, dan diam kalau jalannya wajar', () => {
  const { l, o } = penumpang(); jalan(o, 60); assert.equal(l.length, 0);
  jalan(o, 3, { v: 9 }); jalan(o, 1, { v: 0 }); assert.equal(dari(l, 'rem'), 1); jalan(o, 14, { v: 0 }); assert.equal(dari(l, 'diam'), 1);
  jalan(o, 200, { v: 9.5, cepat: .95 }); assert.equal(dari(l, 'ngebut'), 2); jalan(o, 6, { lawan: true }); assert.equal(dari(l, 'lawan'), 1); jalan(o, 60, { telat: true }); assert.equal(dari(l, 'telat'), 1);
});
test('berhenti di tempat tujuan tidak diomeli, dan guncangan memotong omelan lain tanpa mengulang kalimatnya', () => {
  const { l, o } = penumpang(); jalan(o, 5, { v: 9 }); jalan(o, 20, { v: 0, tujuan: true }); assert.equal(l.length, 0);
  o.guncang('wati', 'lubang'); jalan(o, 2.2); o.guncang('wati', 'lubang'); assert.equal(l.length, 2); assert.notEqual(l[0][1], l[1][1]);
});
test('di angkot dan bis: yang mengomel disahuti sampai selesai, macet dan rem punya omelannya sendiri', () => {
  for (const D of [DI_ANGKOT, DI_BIS]) {
    const l = [], s = buatSeisi(D, { ucap: (...k) => l.push(k), lama, acak: () => 0 }), maju = (detik, v, halte = false) => { for (let t = 0; t < detik; t += .05) s.update(.05, { v, halte }); };
    maju(12, 6); assert.deepEqual(l.map((k) => k[1]), D.jalan[0].map((k) => k[1])); l.length = 0; maju(4, 6); maju(6, 0); assert.equal(l[0][1], D.rem[0][0][1]); maju(30, 0); assert.ok(l.some((k) => k[1] === D.macet[0][0][1]));
  }
});
test('semua omelan, ucapan penumpang, dan siaran radio ada rekamannya, dengan suara yang dikenal', () => {
  const S = JSON.parse(readFileSync(new URL('../suara/daftar.json', import.meta.url))), l = [];
  for (const [id, o] of Object.entries(OMELAN)) { assert.ok(ORANG[id]); for (const k of [...Object.values(o).flat(), ...KIRI[id]]) l.push([id, k]); }
  for (const D of [DI_ANGKOT, DI_BIS]) for (const b of Object.values(D).flat(1)) for (const [siapa, k, suara] of b) { assert.ok(ORANG[siapa]); assert.ok(siapa === 'warga' ? SUARA_NAIK.includes(suara) : !suara, k); l.push([suara ?? siapa, k]); }
  for (const p of [...OJEK, ...TAKSI, ...BECAK]) if (p.siapa) l.push(...p.cerita.map((k) => [p.siapa, k]), ...[...p.naik ?? [], ...p.turun].filter(([s]) => s === p.siapa));
  for (const [id] of BIS.flatMap((b) => b.halte)) l.push(['kernet', `Depan ${lokasi(id).nama}! Yang turun siap-siap!`]); for (const r of SIARAN) l.push(...barisSiaran(r));
  const hilang = l.filter(([s, k]) => { const d = S[`${s}|${k}`]; return !d || !existsSync(new URL(`../suara/${d.berkas}`, import.meta.url)); }).map((k) => k.join('|')); assert.deepEqual(hilang, []);
});
