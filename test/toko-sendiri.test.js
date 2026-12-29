import test from 'node:test';
import assert from 'node:assert/strict';
import { ORANG } from '../src/data.js';
import { Hari } from '../src/state.js';
import { ingatan, JENIS_TOKO } from '../src/tetangga-data.js';
import { ATUR_TOKO, HARGA_TOKO, KARTU_TOKO, hargaStok, nilaiToko, punyaToko, tawarToko, tokoMalam, tokoku } from '../src/toko-sendiri.js';

const mulai = (uang = 5000, acak = .5) => { const g = new Hari(); g.s.menit = 9 * 60; g.s.uang = uang; g.s.tenaga = 100; g.s.nama = 6; g.s.motor.ada = false; g.acak = () => acak; ingatan(g, 3).kenal = 2; return g; }, isi = (n) => (n.pilihan ?? []).filter(Boolean), opsi = (n, t) => isi(n).find((p) => p.t.includes(t)), kata = (n) => n.baris.length > 0 && n.baris.every(([o, t]) => ORANG[o] && t && !/undefined|NaN/.test(t));
const beli = (g, cara = 'lunas', pegawai = 0) => { const n = opsi(tawarToko(g, 3, 0, 'Seblak').aksi(), cara).aksi(); assert.ok(kata(n)); isi(n)[pegawai].aksi(); return punyaToko(g, 3); };

test('toko cuma dijual ke yang sudah dikenal, paling banyak dua, dan yang pernah membantu dapat potongan', () => {
  assert.equal(HARGA_TOKO.length, JENIS_TOKO.length); assert.equal(tawarToko(mulai(), 3, 11, 'Kos'), null); const g = mulai(); ingatan(g, 3).kenal = 1; assert.equal(isi(tawarToko(g, 3, 0, 'Seblak').aksi()).length, 0);
  const penuh = opsi(tawarToko(mulai(), 3, 0, 'Seblak').aksi(), 'lunas').harga, h = mulai(); ingatan(h, 3).jasa = 2; assert.ok(opsi(tawarToko(h, 3, 0, 'Seblak').aksi(), 'lunas').harga < penuh);
  const t = beli(mulai()); assert.ok(t.nama && t.jaga === 'lama');
});
test('pegawai menyetor tiap malam sampai stoknya habis, dan harga menentukan hasil', () => {
  const g = mulai(), t = beli(g), awal = g.s.uang; assert.equal(awal, 5000 - HARGA_TOKO[0]); tokoMalam(g); assert.ok(g.s.uang > awal && t.stok === 1); tokoMalam(g); const habis = g.s.uang; tokoMalam(g); assert.ok(g.s.uang < habis && /kosong/.test(t.kabar));
  opsi(tokoku(g, 3), 'Belanja').aksi(); assert.equal(t.stok, ATUR_TOKO.stok); assert.equal(hargaStok(t), 190); const hasil = {}; for (const jual of ['murah', 'pas', 'mahal']) { const h = mulai(), q = beli(h); q.jual = jual; const u = h.s.uang; tokoMalam(h); hasil[jual] = h.s.uang - u; } assert.ok(hasil.murah < hasil.pas && hasil.pas < hasil.mahal);
});
test('rata-rata toko mengembalikan modal dalam dua sampai lima minggu', () => {
  for (const n of [0, 4, 12, 16]) { let u = 0; const N = 4000; let s = 7; const acak = () => (s = (s * 16807) % 2147483647) / 2147483647; const g = mulai(1e7); g.acak = acak; ingatan(g, 3).kenal = 2; isi(opsi(tawarToko(g, 3, n, 'Toko').aksi(), 'lunas').aksi())[0].aksi(); const t = punyaToko(g, 3); u = g.s.uang; for (let k = 0; k < N; k++) { t.stok = 5; tokoMalam(g); } const bersih = (g.s.uang - u) / N - hargaStok(t) / ATUR_TOKO.stok, hari = t.harga / bersih; assert.ok(hari > 10 && hari < 40, `${n}: ${hari.toFixed(1)} hari`); }
});
test('cicilan dipotong dari hasil, dan yang tidak lunas diambil lagi', () => {
  const g = mulai(), t = beli(g, 'separuh'), sisa = t.sisa; tokoMalam(g); assert.ok(t.sisa < sisa); g.s.hari = t.hari + ATUR_TOKO.tempo; tokoMalam(g); assert.equal(punyaToko(g, 3), null); assert.ok(g.s.kantor.surat.some((m) => /belum lunas/.test(m.teks))); assert.ok(!g.s.tamat);
});
test('menjaga sendiri: semua kartu dan pilihan jalan, lalu toko bisa dijual', () => {
  for (const f of KARTU_TOKO) for (let k = 0; k < 3; k++) for (const nama of [1, 8]) { const g = mulai(); g.s.nama = nama; const n = f(g, { hasil: 0 }, (b) => ({ baris: b })), p = isi(n)[k]; if (!p) continue; assert.ok(kata(n)); assert.ok(kata(p.aksi())); }
  const g = mulai(), t = beli(g, 'lunas', 2), u = g.s.uang; assert.equal(t.jaga, null); let n = opsi(tokoku(g, 3), 'Jaga toko').aksi(); for (let i = 0; i < 9 && isi(n).length; i++) n = isi(n)[0].aksi(); assert.match(n.baris.at(-1)[1], /Hasil toko/); assert.ok(g.s.uang > u); assert.ok(opsi(tokoku(g, 3), 'Jaga toko').kunci);
  assert.ok(nilaiToko(g) > 0); opsi(opsi(tokoku(g, 3), 'Jual').aksi(), 'Jual').aksi(); assert.equal(punyaToko(g, 3), null);
});
test('yang pernah mencuri, suatu malam tokonya yang kemalingan, sekali saja', () => {
  const g = mulai(5000, .2), t = beli(g); g.s.rampok = { barang: [], rumah: {}, jumlah: 1, ketahuan: 0 }; tokoMalam(g); assert.match(t.kabar, /kemalingan/); t.kabar = null; t.stok = 3; tokoMalam(g); assert.doesNotMatch(t.kabar ?? '', /kemalingan/);
});
