import test from 'node:test';
import assert from 'node:assert/strict';
import { pagi, ingatCerita } from '../src/cerita.js';
import { ATUR, DIALOG, ORANG } from '../src/data.js';
import { RUMAH, pulang, tanyaKamar } from '../src/rumah.js';
import { Hari } from '../src/state.js';

const mulai = (hari = 8) => { const g = new Hari(); g.acak = () => .5; g.s.hari = hari; g.s.uang = 2000; g.s.nama = 4; g.s.menit = 600; g.s.tanda.kenalIda = true; g.s.sewa.status = 'lunas'; g.s.cerita = { surat: 'antre', kerja: 'pasar', upah: 'terima' }; return g; };
const opsi = (n, t) => n.pilihan.find((p) => p && p.t.includes(t)), besok = (g) => { g.s.sehat = 8; g.tamat(); assert.ok(g.besok()); g.s.makan = 2; };
const kata = (n) => { assert.ok(n.baris.every(([o, t]) => (o === 'layar' || ORANG[o]) && t)); return n; };

test('pindah ke yang lebih baik: bayar di depan, sewa minggu berikutnya ikut naik, panjar kembali', () => {
  const g = mulai(); kata(opsi(kata(tanyaKamar(g, 3)), 'Pindah').aksi()); assert.equal(g.s.uang, 1200); assert.equal(g.s.rumah.id, 3); besok(g); assert.equal(g.s.tenaga, 90); assert.equal(g.s.makan, 2);
  g.s.hari = 13; besok(g); assert.equal(g.s.hari, 14); assert.equal(g.sisaSewa(), 400); assert.equal(pagi(g).baris.at(-1)[0], 'mamat'); assert.ok(tanyaKamar(g, 2).pilihan[0].kunci); g.s.menit = 1200; opsi(kata(pulang(g)), 'Bayar').aksi(); assert.equal(g.s.sewa.status, 'lunas');
  const u = g.s.uang; opsi(tanyaKamar(g, 2), 'Pindah').aksi(); assert.equal(g.s.uang, u + 400 - 275); opsi(kata(DIALOG.ida(g)), 'kamar lama').aksi(); assert.equal(g.s.rumah.id, 1); assert.equal(g.hargaSewa(), ATUR.sewa);
});

test('menunggak dua minggu: kunci diganti, tidur di terminal, lalu ada yang mencari', () => {
  const g = mulai(13); g.s.uang = 0; besok(g); assert.equal(g.s.sewa.status, 'jalan'); besok(g); assert.equal(g.s.rumah.nunggak, 1); assert.equal(g.s.rumah.id, 1); g.s.uang = 0; g.s.hari = 20; besok(g); besok(g); assert.equal(g.s.rumah.id, 0); assert.match(JSON.stringify(pagi(g)), /Terminal/); ingatCerita(g); assert.equal(g.hargaSewa(), 0);
  g.s.menit = 600; const n = kata(pulang(g)); for (const t of ['botol', 'Minta']) kata(opsi(n, t).aksi()); assert.ok(g.s.uang >= 50); assert.ok(opsi(pulang(g), 'botol').kunci); g.s.nama = 4; besok(g); besok(g); assert.equal(g.s.tenaga, 50); g.lewat(180); assert.equal(g.s.rumah.dari, 'tini');
  const p = kata(pulang(g)).pilihan[0].aksi(); kata(p).selesai(); assert.equal(g.s.rumah.id, 1); assert.ok(g.s.utang.some(([k]) => /Bu Tini/.test(k)));
});

test('nama buruk: yang datang Bang Rompal; barang bisa dijual; simpanan lama tetap jalan', () => {
  const g = mulai(); g.pindahRumah(0, true); g.s.nama = 0; besok(g); besok(g); g.lewat(180); assert.equal(g.s.rumah.dari, 'rompal'); const j = g.s.jejakKotor; g.kamarDari('rompal'); assert.equal(g.s.jejakKotor, j + 2);
  g.ambil('batik'); const u = g.s.uang; opsi(opsi(DIALOG.warga(g, 'udin', 'x'), 'Jual barang').aksi(), 'Batik').aksi(); assert.equal(g.s.uang, u + 30); assert.equal(new Hari({ uang: 5 }).s.rumah.id, 1); assert.equal(RUMAH.length, 4);
});
