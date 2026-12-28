import assert from 'node:assert/strict';
import test from 'node:test';
import { buatHitung, dihitung } from '../src/hitung.js';

function alat(isi = {}) {
  const kotak = {}, terkirim = [], o = { hari: '2026-12-28', putus: false };
  const buat = () => buatHitung({ aktif: true, simpanan: { getItem: (k) => kotak[k] ?? null, setItem: (k, v) => { kotak[k] = v; } }, kirim: async (n) => { if (o.putus) throw new Error('putus'); terkirim.push(n); }, tanggal: () => o.hari, ...isi });
  return { buat, terkirim, o };
}
const tunggu = () => new Promise((r) => setTimeout(r));

test('hanya halaman yang terbit yang dihitung, dan hanya kalau kodenya sudah diisi', () => {
  const laman = 'https://chalidade.github.io/simulator-game/';
  assert.equal(dihitung(laman, false, 'x'), true); assert.equal(dihitung('https://disuruhsabar.covatom.com/', false, 'x'), true); assert.equal(dihitung(laman, false, ''), false); assert.equal(dihitung(laman, true, 'x'), false);
  assert.equal(dihitung('http://localhost:5173/', false, 'x'), false); assert.equal(dihitung('file:///dist/index.html', false, 'x'), false);
});
test('tiap tonggak terkirim sekali per browser, walau dibuka atau diulang lagi', async () => {
  const a = alat();
  for (let i = 0; i < 2; i++) { const h = a.buat(); h.buka(); h.mulai(); h.hari(1); h.selesai(1, null); h.hari(2); h.selesai(2, 'pas'); await tunggu(); }
  assert.deepEqual(a.terkirim, ['buka', 'main-harian', 'mulai', 'hari-01', 'hari-01-selesai', 'hari-02', 'hari-02-selesai', 'ending-pas']);
  a.o.hari = '2026-12-29'; a.buat().mulai(); await tunggu(); assert.equal(a.terkirim.filter((n) => n === 'main-harian').length, 2);
});
test('yang gagal terkirim menyusul, dan tidak dobel', async () => {
  const a = alat(); a.o.putus = true; a.buat().hari(1); await tunggu(); assert.deepEqual(a.terkirim, []);
  a.o.putus = false; a.buat().hari(2); await tunggu(); assert.deepEqual(a.terkirim, ['hari-01', 'hari-02']);
});
test('pemain yang menolak tidak dihitung, juga setelah halaman dibuka lagi', async () => {
  const a = alat(); a.buat().atur(false); const h = a.buat(); assert.equal(h.boleh, false); h.buka(); h.mulai(); h.hari(1); h.selesai(1, 'naik'); await tunggu(); assert.deepEqual(a.terkirim, []);
});
test('penyimpanan yang diblokir tidak merusak game', async () => {
  const tolak = () => { throw new Error('diblokir'); }, a = alat({ simpanan: { getItem: tolak, setItem: tolak } }), h = a.buat(); h.hari(1); h.hari(1); await tunggu(); assert.deepEqual(a.terkirim, ['hari-01']);
});
