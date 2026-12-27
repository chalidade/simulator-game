import test from 'node:test';
import assert from 'node:assert/strict';
import { ATUR, ORANG } from '../src/data.js';
import { Hari } from '../src/state.js';
import { agen, ramaiPembeli, razia, stand, tawarkan, toko } from '../src/shift.js';
import { TEMPAT } from '../src/peta.js';

const mulai = (jam = 8) => { const g = new Hari(); g.s.menit = jam * 60; let n = 7; g.acak = () => (n = (n * 16807) % 2147483647) / 2147483647; return g; };
const opsi = (n, t) => n.pilihan.find((o) => o.t.includes(t));
/** Mainkan sampai habis; pilih(node) menentukan pilihannya. */
function habiskan(g, n, pilih) { let i = 0; while (n) { assert.ok(++i < 40); for (const [siapa] of n.baris) assert.ok(ORANG[siapa], siapa); n.selesai?.(); if (!n.pilihan) return n; const o = pilih(n); assert.ok(!o.kunci, o.kunci); n = o.aksi?.(g); } }
const pintar = (n) => { const b = n.baris.find(([, t]) => t.includes('Uangnya Rp')); if (b) { const [, h, u] = b[1].match(/Belanjanya Rp(\d+) ribu\. Uangnya Rp(\d+)/).map(Number); return opsi(n, `Rp${u - h} `); } const p = n.baris.find(([, t]) => t.startsWith('Bang, ')); if (p) return n.pilihan.find((o) => p[1].toLowerCase().includes(o.t.toLowerCase())); return n.pilihan.findLast((o) => !o.harga); };

test('jaga toko: kembalian benar dibayar penuh, yang salah dipotong', () => {
  const a = mulai(), u = a.s.uang; habiskan(a, toko(a), (n) => opsi(n, 'Jaga delapan') ?? (opsi(n, 'keranjang') || opsi(n, 'Tidak bisa') || opsi(n, 'Tegur') || opsi(n, 'Kasih saja') || pintar(n)));
  assert.ok(a.s.uang - u >= 100 && a.s.uang - u <= 110, a.s.uang - u); assert.ok(Math.abs(a.jam() - 16) < .01); assert.ok(opsi(toko(a), 'empat').kunci);
  const b = mulai(); habiskan(b, toko(b), (n) => opsi(n, 'Jaga empat') ?? (n.baris.some(([, t]) => t.includes('Uangnya Rp')) ? n.pilihan.find((o) => o !== pintar(n)) : n.pilihan.at(-1))); assert.ok(b.s.uang - u <= 15 && b.s.uang >= u); assert.ok(Math.abs(b.jam() - 12) < .01);
});
test('jaga stand: ingatan yang baik lebih banyak gelasnya', () => {
  const main = (p) => { const g = mulai(), u = g.s.uang; habiskan(g, stand(g), (n) => opsi(n, 'Jaga stand') ?? opsi(n, 'esnya habis') ?? opsi(n, 'air putih') ?? p(n)); assert.ok(Math.abs(g.jam() - 13) < .01); return g.s.uang - u; };
  const baik = main(pintar), buruk = main((n) => n.pilihan.find((o) => o !== pintar(n))); assert.equal(baik, 50 + 2 * 30); assert.equal(buruk, 50 + 2 * 12);
});
test('shift ditolak kalau buron, namanya buruk, atau kesorean', () => { const g = mulai(16); assert.ok(opsi(toko(g), 'empat').kunci); g.s.menit = 480; g.s.nama = 0; assert.ok(opsi(stand(g), 'Jaga').kunci); });
test('jualan: tempat dan jam menentukan, sisa kembali separuh, razia menyita', () => {
  const [x, z] = TEMPAT.sekolah.di; assert.ok(ramaiPembeli(x, z, 7) > ramaiPembeli(x, z, 10)); assert.ok(ramaiPembeli(0, -30, 7) <= ATUR.jualan.biasa);
  const g = mulai(7); opsi(agen(g), 'Ambil').aksi().selesai(); assert.equal(g.s.uang, 5); let i = 0; while (g.s.jualan && i++ < 60) tawarkan(g, x, z); assert.equal(g.s.jualan, null); assert.equal(g.s.uang, 125);
  opsi(agen(g), '18').aksi().selesai(); g.s.jualan.sisa = 6; opsi(agen(g), 'Kembalikan').aksi(); assert.equal(g.s.uang, 65 + 15); assert.ok(opsi(agen(g), 'Ambil').kunci);
  const h = mulai(9); h.ambilDagangan(false); opsi(razia(h), 'Serahkan').aksi(); assert.equal(h.s.jualan, null);
});
