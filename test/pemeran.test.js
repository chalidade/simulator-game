import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { ADEGAN, ORANG } from '../src/data.js';
import { ORANG_GEDUNG } from '../src/isi-gedung.js';
import { BAKUL, PENJUAL } from '../src/jajanan.js';
import { BERDIAM } from '../src/keseharian.js';
import { PERAN } from '../src/peran-kejadian.js';
import { MENYUSUL, PENJAGA_TEMPAT, SOAL, buatPenjaga, buatPustaka, pintar, streamer } from '../src/pemeran.js';
import { RASA } from '../src/peran.js';
import { RUPA_BARU } from '../src/karakter-baru.js';
import { jalanDi } from '../src/peta.js';
import { Hari } from '../src/state.js';

const pemeran = Object.values(PERAN).flatMap((n) => n.orang.map(([id]) => id));
test('tiap karakter yang menyusul ada berkasnya, ringan, punya pengganti, dan benar-benar dipakai', () => {
  for (const [n, ganti] of Object.entries(MENYUSUL)) {
    const f = new URL(`../karakter/${n}.glb`, import.meta.url); assert.ok(existsSync(f) && statSync(f).size < 1e6, n); assert.ok(RUPA_BARU[ganti], `${n}: ${ganti}`); assert.notEqual(ganti, 'slamet');
    assert.ok(PENJAGA_TEMPAT.some((p) => p.nama === n) || pemeran.includes(n), `${n} tidak dipakai`);
  }
  assert.ok(ADEGAN.some((a) => a.geng)); assert.match(readFileSync(new URL('../src/preman.js', import.meta.url), 'utf8'), /'preman-jalanan', 'preman-penagih'/);
});
test('penjaga menempati titik orang yang memang bekerja di sana, tidak di tengah jalan', () => {
  const orang = [...[...BERDIAM, ...BAKUL].flatMap((k) => k.di.map(([x, z, h]) => ({ tetap: true, x, z, h, jam: k.jam }))), ...ORANG_GEDUNG.map((o) => ({ ...o, tetap: true }))];
  const { semua } = buatPenjaga({ pustaka: null, scene: null, hero: null, camera: null, orang, penjual: PENJUAL });
  for (const h of semua) { if (h.ganti) assert.ok(h.o, h.nama); assert.equal(jalanDi(h.di[0], h.di[1]), undefined, h.nama); assert.ok(h.jam?.length === 2, h.nama); }
  assert.equal(new Set(semua.filter((h) => h.o).map((h) => h.o)).size, semua.filter((h) => h.ganti).length);
});
test('pustaka: diunduh sekali untuk dua peminjam, dibuang sesudah keduanya selesai, dan gagal berarti null', async () => {
  let n = 0; const p = { mixer: { stopAllAction() {} }, object: { removeFromParent() {}, traverse() {} } }, P = buatPustaka({ muat: async (nama) => { n++; if (nama === 'x') throw new Error('putus'); return p; }, tahan: 5 }), jeda = () => new Promise((r) => { setTimeout(r, 25); });
  const warn = console.warn; console.warn = () => {}; assert.equal(await P.pinjam('a'), p); await P.pinjam('a'); assert.equal(n, 1); P.kembali('a'); await jeda(); assert.equal(P.dapat('a'), p); P.kembali('a'); await jeda(); assert.equal(P.dapat('a'), null); assert.equal(await P.pinjam('x'), null); P.kembali('x'); console.warn = warn; await jeda(); assert.deepEqual(P.nama, []);
});
test('obrolan pembuat video: hadiahnya sekali sehari, soalnya punya satu jawaban benar', () => {
  for (const [t, l, b, s] of SOAL) { assert.ok(t && s && l[b]); assert.equal(new Set(l).size, 3); }
  for (let h = 1; h <= SOAL.length; h++) { const g = new Hari(); g.s.hari = h; const n = pintar(g); for (const [id] of n.baris) assert.ok(ORANG[id]); n.pilihan[SOAL[h % SOAL.length][2]].aksi(); assert.equal(pintar(g).pilihan, undefined); }
  const g = new Hari(), u = g.s.uang; streamer(g).pilihan[0].aksi(); assert.ok(g.s.uang > u); assert.equal(streamer(g).pilihan, undefined);
});
test('perasaan tiap pemeran kejadian dikenal, supaya orangnya tidak batal muncul', () => { for (const [id, n] of Object.entries(PERAN)) for (const [rupa, , rasa] of n.orang) assert.ok(RASA[rasa], `${id}: ${rupa} ${rasa}`); });
