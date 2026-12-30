import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { malam } from '../src/cerita.js';
import { PESAN_SUARA, akhirSuara, belumDiputar, dengarkan, giliranIbu, ingatSuara, malamIbu } from '../src/pesan-suara.js';
import { Hari } from '../src/state.js';

const SUARA = JSON.parse(readFileSync('suara/daftar.json')), ada = (siapa, teks) => { const s = SUARA[`${siapa}|${teks}`]; return s && existsSync(`suara/${s.berkas}`); };
const hari = (h, j = 21) => { const g = new Hari(); g.s.hari = h; g.s.sewa.status = 'lunas'; g.lewat(j * 60 - g.s.menit); return g; };
const pilih = (n, t) => n.pilihan.find((p) => p.t.includes(t)).aksi();

test('semua kalimat Ibu di pesan suara dan di teleponnya punya rekaman', () => {
  for (const p of PESAN_SUARA) for (const t of p.suara) assert.ok(ada('ibu', t), t);
  for (const cara of ['Telepon', 'Putar']) { const n = pilih(malam(hari(25)), cara); for (const [s, t] of n.baris) if (s === 'ibu' || s === 'kamu') assert.ok(ada(s, t), t); }
});
test('pesan yang harinya terlewat menyusul di tanggal aslinya, urut, dan kabarnya sekali', () => {
  const g = new Hari(); g.s.sewa.status = 'lunas'; g.s.hari = 12; let n = 0; g.addEventListener('pesan', (e) => { if (e.pesan.suara) n++; }); g.lewat(60);
  assert.deepEqual(belumDiputar(g.s).map((m) => m.hari), [1, 3, 6, 10]); assert.equal(n, 1); g.lewat(60); assert.equal(belumDiputar(g.s).length, 4); assert.equal(n, 1);
  const urut = g.s.pesan.map((m) => m.hari * 1440 + m.menit); assert.deepEqual(urut, [...urut].sort((a, b) => a - b));
});
test('mendengarkan mendekatkan ke Ibu, sekali saja', () => {
  const g = hari(3), a = g.s.dekat.ibu ?? 0; assert.ok(dengarkan(g, 'suara_1')); assert.ok(!dengarkan(g, 'suara_1')); assert.equal(g.s.dekat.ibu, a + 1); assert.equal(belumDiputar(g.s).length, 1);
});
test('malam ke-25: tiap jawaban punya akibat, dan malamnya cuma sekali', () => {
  assert.ok(!giliranIbu(hari(24, 23)));
  for (const [jalan, hasil, beda] of [[['Telepon'], 'telepon', 2], [['Biarkan'], 'biar', -2], [['Putar', 'Telepon'], 'telepon', 9], [['Putar', 'Tidur'], 'dengar', 7]]) {
    const g = hari(25); g.s.dekat.ibu = 3; let naik = 0; const asli = g.dekat.bind(g); g.dekat = (id, n) => { if (id === 'ibu') naik += n; asli(id, n); };
    let n = malam(g); assert.equal(n.adegan, 'rumah-25'); for (const t of jalan) n = pilih(n, t); assert.equal(g.s.cerita.q.suara, hasil); assert.equal(n.sesudah, `rumah-25-${hasil}`); assert.equal(naik, beda); assert.ok(ingatSuara(g)); assert.ok(!giliranIbu(g));
    n.selesai(); assert.ok(g.s.tamat && n.baris.length > 2);
  }
});
test('yang sudah mendengar semuanya dapat malam yang lain, dan penutup musim mengikuti jawabannya', () => {
  const g = hari(25); for (const m of belumDiputar(g.s)) dengarkan(g, m.id); const n = malam(g); assert.equal(n.pilihan.length, 2); assert.match(n.baris[0][1], /7 pesan suara dari Ibu sudah/);
  pilih(n, 'Telepon'); assert.match(akhirSuara(g, 'pas')[0][1], /langsung kamu putar/); assert.equal(akhirSuara(g, 'tangan').length, 0);
  const h = hari(25); pilih(malam(h), 'Biarkan'); assert.match(akhirSuara(h, 'pas')[0][1], /belum kamu putar/);
});
test('malam pesan Ibu tidak memutar adegan rumah selama Ibu di rumah sakit', () => {
  const g = new Hari(); g.s.hari = 25; g.s.pesan.push({ id: 'suara_19', hari: 19, jam: 7, putar: true, baca: true }); assert.equal(malamIbu(g).adegan, 'rumah-25');
  g.s.beban = { tahap: 'rawat', sisa: 500, total: 900 }; const n = malamIbu(g); assert.equal(n.adegan, undefined); assert.equal(n.pilihan.at(-1).aksi().sesudah, undefined);
});
