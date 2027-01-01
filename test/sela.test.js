import test from 'node:test';
import assert from 'node:assert/strict';
import { banyakAntre, isiSela, sela, selaDepan } from '../src/sela.js';
import { buatIrama } from '../src/irama.js';

test('pekerjaan yang antre dibagi ke beberapa gambar, urut, dan tidak ada yang tertinggal', async () => {
  const urut = [], sibuk = () => { const t = performance.now(); while (performance.now() - t < 3); };
  const kerja = [0, 1, 2, 3, 4, 5].map(async (i) => { await sela(); sibuk(); urut.push(i); }); let gambar = 0;
  while (urut.length < 6 && gambar < 50) { isiSela(4); gambar++; await new Promise((r) => setTimeout(r, 0)); }
  await Promise.all(kerja); assert.deepEqual(urut, [0, 1, 2, 3, 4, 5]); assert.ok(!(typeof banyakAntre === 'function' ? banyakAntre() : 0));
});
test('selama kota dimuat gambarnya tidak diturunkan, hanya lajunya dikunci sementara', () => {
  let ringan = 0; const i = buatIrama({ kunci: true, bebas: true, ringankan: () => { ringan++; } });
  for (let n = 0; n < 900; n++) i.catat(1 / 25, .03, true); assert.equal(i.hz, 30); assert.equal(ringan, 0);
  i.catat(1 / 60, .005); assert.equal(i.hz, 60);
});
test('bangunan di depan pemain didahulukan dari yang sudah lama antre', async () => {
  const urut = []; await isiSela(0); const kerja = [sela().then(() => urut.push('kota')), sela().then(() => urut.push('kota')), selaDepan().then(() => urut.push('depan'))];
  for (let i = 0; i < 50 && urut.length < 3; i++) { isiSela(4); await new Promise((r) => setTimeout(r, 1)); } await Promise.all(kerja); assert.deepEqual(urut, ['depan', 'kota', 'kota']); assert.equal(banyakAntre(), 0);
});
