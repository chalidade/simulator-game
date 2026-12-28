import assert from 'node:assert/strict';
import test from 'node:test';
import { KALI, LAMA, PETUNJUK, Petunjuk, kalimat } from '../src/petunjuk.js';

const kotak = () => { const isi = {}; return { getItem: (k) => isi[k] ?? null, setItem: (k, v) => { isi[k] = v; } }; };
const K = { gerak: false, lari: false, naik: false, tiba: false, pilihan: false, pesan: 0, radio: false, isi: 3, sibuk: false, tulisan: false };
const main = (p, detik, k = {}) => { const l = []; for (let t = 0; t < detik; t += .1) { const x = p.update(.1, { ...K, ...k }); if (x && l.at(-1) !== x.id) l.push(x.id); } return l; };

test('berjalan diajarkan lebih dulu, lalu hilang begitu pemain berjalan', () => {
  const p = new Petunjuk(kotak()); assert.deepEqual(main(p, 3), ['jalan']); main(p, 3, { gerak: true }); assert.equal(p.kini, null); assert.ok(p.tahu('jalan'));
});
test('yang sudah dilakukan sendiri tidak pernah diajarkan, juga sesudah halaman dibuka lagi', () => {
  const s = kotak(), p = new Petunjuk(s); p.sudah('peta', 'ponsel'); const q = new Petunjuk(s);
  const muncul = main(q, 600, { gerak: true, pesan: 2 }); assert.ok(muncul.includes('kamera')); assert.ok(!muncul.includes('peta') && !muncul.includes('ponsel'));
});
test('yang diabaikan berhenti sesudah beberapa kali', () => {
  const p = new Petunjuk(kotak()); let n = 0, lama = null; for (let t = 0; t < 900; t += .1) { const x = p.update(.1, { ...K, tiba: true }); if (x && !lama) n++; lama = x; } assert.equal(n, KALI); assert.ok(LAMA >= 8);
});
test('bicara baru diajarkan waktu ada yang bisa dilakukan, motor waktu sudah naik', () => {
  const p = new Petunjuk(kotak()); p.sudah('jalan', 'lari', 'kamera'); assert.deepEqual(main(p, 5), []); assert.deepEqual(main(p, 5, { pilihan: true }), ['bicara']);
  p.sudah('bicara'); main(p, 8); assert.deepEqual(main(p, 3, { naik: true }), ['gas']); assert.equal(main(p, 4, { naik: true, gerak: true }).at(-1), 'gas'); assert.deepEqual(main(p, 8, { naik: true }), ['turun']);
});
test('tidak muncul waktu tegang, dan yang tidak mendesak menunggu tulisan lain selesai', () => {
  const p = new Petunjuk(kotak()); assert.deepEqual(main(p, 5, { sibuk: true }), []); p.sudah('jalan', 'lari'); main(p, 6, { gerak: true, sibuk: true });
  assert.deepEqual(main(p, 5, { tulisan: true }), []); assert.deepEqual(main(p, 3), ['kamera']);
});
test('tas hanya disebut kalau ada barang baru, bukan bawaan pagi itu', () => {
  const p = new Petunjuk(kotak()); p.sudah(...PETUNJUK.map((q) => q.id).filter((id) => id !== 'tas')); p.hari(1); assert.deepEqual(main(p, 5), []); assert.deepEqual(main(p, 5, { isi: 4 }), ['tas']); p.hari(2); assert.deepEqual(main(p, 8, { isi: 9 }), []);
});
test('hari kedua dan seterusnya tidak mengajari berjalan; bisa dimatikan dan diulang', () => {
  const s = kotak(), p = new Petunjuk(s); p.hari(4); assert.deepEqual(main(p, 5), []); p.ulang(); assert.deepEqual(main(p, 3), ['jalan']); p.aktif(false); assert.deepEqual(main(p, 20), []); assert.equal(new Petunjuk(s).mati, true);
});
test('versi HP tidak menyebut tombol papan ketik', () => {
  for (const p of PETUNJUK) for (const pesan of [0, 1]) { assert.doesNotMatch(kalimat(p, true, { pesan }), /\[|tekan/i, p.id); assert.ok(kalimat(p, false, { pesan }).length < 75, p.id); }
});
