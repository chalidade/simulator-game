import test from 'node:test';
import assert from 'node:assert/strict';
import { Hari } from '../src/state.js';
import { buatGelapMisi } from '../src/gelap-misi.js';
import { DI, WILAYAH } from '../src/gelap-data.js';

/** Tiruan secukupnya: orang tanpa badan, dan perkelahian yang hasilnya diatur dari sini. */
function alat(di) {
  const g = new Hari(); let m = null; const orang = () => ({ position: { x: 0, y: 0, z: 0 }, laga: null }), warga = { codet: orang(), gondrong: orang(), copet: orang(), raka: orang() }, catat = { spanduk: [], node: null, badan: null, lepas: 0 };
  const hero = { position: { x: di[0], y: 0, z: di[1] }, heading: 0, state: 'free' }, laga = { tantang: (id) => { warga[id].laga = { mode: 'lawan' }; }, bantu: (id) => { warga[id].laga = { mode: 'teman' }; } };
  const M = buatGelapMisi({ kini: () => m, mulai: (b) => (m = b), bubar: () => { M.selesai(m); m = null; }, taruh: (id, x, z) => Object.assign(warga[id].position, { x, z }), sembunyikan: (id) => { warga[id].laga = null; }, ajakMisi: (node, siapa, lalu) => { catat.node = node; node.selesai?.(); lalu?.(); }, hero, warga, laga, hari: () => g, pandang: () => 20, celetuk() {}, kabar() {}, play: {}, spanduk: (...a) => catat.spanduk.push(a), naik: () => false, turun() {}, bis: () => null, dandani: async (ids, badan) => { catat.badan = [ids, badan]; return () => { catat.lepas++; }; }, bubarPreman() {} });
  return { g, k: g.s.gelap, M, hero, warga, catat, get m() { return m; }, async mulai(id) { this.k.siap = id; M.napas(); await new Promise((r) => setTimeout(r)); }, langkah(dt = .1) { if (m) { m.t += dt; M.update(m); } }, robohkan() { for (const id of m.lawan) warga[id].laga = { mode: 'jatuh' }; } };
}
test('setoran: dua kali dihadang, lalu sampai di terminal', async () => {
  const a = alat(DI.rompal); a.k.tahap = 1; const uang = a.g.s.uang; await a.mulai('setoran'); assert.equal(a.k.siap, null); assert.equal(a.m.tahap, 'antar'); a.langkah(); assert.equal(a.m.tahap, 'antar', 'masih jauh, belum dihadang');
  Object.assign(a.hero.position, { x: 105, z: 50 }); a.langkah(); assert.deepEqual(a.m.lawan, ['codet', 'gondrong']); a.robohkan(); a.langkah(); a.langkah(2); a.langkah(); assert.equal(a.m.tahap, 'antar');
  Object.assign(a.hero.position, { x: 114, z: 74 }); a.langkah(); assert.deepEqual(a.m.lawan, ['copet']); a.robohkan(); a.langkah(); a.langkah(2); Object.assign(a.hero.position, { x: DI.terminal[0], z: DI.terminal[1] }); a.langkah();
  assert.equal(a.m, null); assert.ok(a.k.setoran); assert.equal(a.k.tahap, 2); assert.ok(a.g.s.uang > uang); assert.equal(a.catat.lepas, 1, 'badan pinjaman dikembalikan');
});
test('rebut wilayah: anak buah ikut, ketuanya datang belakangan', async () => {
  const a = alat(WILAYAH.pasar.di); a.k.tahap = 2; a.k.anak.push({ nama: 'Gepeng', tugas: 'tagih', bagian: 1, kesal: 0 }); a.k.rebut = 'pasar'; await a.mulai('rebut:pasar');
  assert.equal(a.warga.raka.laga.mode, 'teman'); const badan = a.catat.badan[1]; assert.equal(new Set(badan).size, badan.length, 'tidak ada badan yang sama'); assert.equal(badan.length, a.catat.badan[0].length);
  a.robohkan(); a.langkah(); a.langkah(2); assert.deepEqual(a.m.lawan, ['copet']); a.robohkan(); a.langkah(); a.langkah(2); assert.equal(a.m, null); assert.ok(a.k.wilayah.pasar); assert.equal(a.k.tahap, 3);
});
test('rebut wilayah: kabur tidak dihitung menang, dan boleh dicoba lagi', async () => {
  const a = alat(WILAYAH.pasar.di); a.k.tahap = 2; a.k.anak.push({ nama: 'Jabrik', tugas: 'tagih', bagian: 1, kesal: 0 }); a.k.rebut = 'pasar'; await a.mulai('rebut:pasar');
  for (const id of a.m.lawan) a.warga[id].laga = { mode: 'lari' }; a.langkah(); assert.equal(a.m, null); assert.ok(!a.k.wilayah.pasar); assert.equal(a.k.rebut, 'pasar');
});
test('kalah waktu merebut: rugi, tapi wilayahnya masih bisa dicoba', async () => {
  const a = alat(WILAYAH.pasar.di); a.k.tahap = 2; a.g.s.uang = 500; a.k.anak.push({ nama: 'Jabrik', tugas: 'tagih', bagian: 1, kesal: 0 }); a.k.rebut = 'pasar'; await a.mulai('rebut:pasar');
  a.M.kalah(a.m); assert.equal(a.g.s.uang, 400); a.M.ulang(a.m); assert.equal(a.m, null); assert.equal(a.k.rebut, 'pasar');
});
