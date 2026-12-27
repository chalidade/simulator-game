import test from 'node:test';
import assert from 'node:assert/strict';
import { HARI_TERAKHIR, pagi, malam, titikCerita } from '../src/cerita.js';
import { ORANG } from '../src/data.js';
import { KANTOR, LOWONGAN, PERTANYAAN } from '../src/kantor-data.js';
import { ambilIjazah, harusMasuk, izin, lamar, lawanPalsu, lowongan, peluang, takBisaLamar } from '../src/kantor.js';
import { PINJOL, Hari } from '../src/state.js';

const mulai = (hari = 2, a = .01) => { const g = new Hari(); g.acak = () => a; g.s.hari = hari; g.s.uang = 900; g.s.menit = 480; g.s.nama = 4; g.s.tanda.kenalIda = true; g.s.sewa.status = 'lunas'; g.s.cerita.surat = 'antre'; return g; };
const besok = (g) => { if (g.s.sewa.status === 'jalan') g.s.sewa.status = 'lunas'; g.s.sehat = 8; g.tamat(); assert.ok(g.besok()); g.s.makan = 2; };
const ke = (g, jam) => g.lewat(jam * 60 - g.s.menit), titik = (g, id) => titikCerita(g).find((t) => t.id === id);
/** Jalankan percakapan; pilih(node) mengembalikan nomor pilihan. */
const jalankan = (n, pilih = () => 0) => { let m = 0; while (n.pilihan) { assert.ok(n.baris.every(([o, t]) => (o === 'layar' || ORANG[o]) && t)); n = n.pilihan[pilih(n)].aksi(); assert.ok(n && ++m < 15); } return n; };
const terima = (id = 'gudang') => { const g = mulai(); g.s.kantor.kerja = { id, mulai: 3, masuk: 0, telat: 0, sp: 0, bersih: 0, izin: [], kinerja: 5, gaji: lowongan(id).gaji, tunggak: 0, kali: 0, naik: false }; besok(g); return g; };

test('lamar, dipanggil, wawancara, diterima, lalu masuk dan gajian hari Jumat', () => {
  const g = mulai(); assert.ok(lamar(g, 'gudang')); assert.ok(takBisaLamar(g, 'gudang')); ke(g, 20); assert.equal(g.s.kantor.lamar.gudang.status, 'panggil'); assert.match(g.s.pesan.at(-1).teks, /Hari ke-3 pukul 09.00/);
  besok(g); ke(g, 8); const u = g.s.uang; jalankan(titik(g, 'wawancara').node(g)); assert.equal(g.s.kantor.lamar.gudang.status, 'tunggu'); ke(g, 19); assert.equal(g.s.kantor.kerja.id, 'gudang'); assert.equal(g.s.kantor.kerja.mulai, 4); assert.equal(g.s.uang, u);
  for (const h of [4, 5]) { besok(g); assert.equal(g.s.hari, h); ke(g, 7.5); assert.match(g.tujuan(), /Masuk kantor/); jalankan(titik(g, 'kantor').node(g), (n) => Math.max(0, n.pilihan.findIndex((p) => p.t.includes('Warteg')))); assert.ok(g.jam() >= 17); assert.ok(!harusMasuk(g.s)); }
  assert.equal(g.s.kantor.kerja.tunggak, 0); assert.ok(g.s.catatan.some(([, t, n]) => t.startsWith('Gaji') && n >= 260)); besok(g); assert.ok(!harusMasuk(g.s));
});

test('tidak selalu diterima: jawaban, baju, dan jam menentukan peluangnya', () => {
  const L = lowongan('gudang'), g = mulai(), hitam = peluang(g, L, 8, false); g.s.baju.pakai = 'kemeja'; assert.ok(peluang(g, L, 8, false) > hitam); g.kotori(); assert.ok(peluang(g, L, 8, false) < hitam); assert.ok(peluang(g, L, 8, true) < peluang(g, L, 8, false));
  assert.equal(peluang(g, L, -9, true), KANTOR.terima.min); assert.ok(peluang(g, lowongan('sales'), 99, false) <= KANTOR.terima.maks);
  const h = mulai(); lamar(h, 'magang'); besok(h); ke(h, 8.9); h.acak = () => .99; jalankan(titik(h, 'wawancara').node(h)); ke(h, 19); assert.equal(h.s.kantor.lamar.magang.status, 'kandas'); assert.equal(h.s.kantor.kerja, null);
  const t = mulai(2, .4); lamar(t, 'gudang'); besok(t); ke(t, 11); assert.equal(t.s.kantor.lamar.gudang.status, 'tolak'); const w = mulai(); lamar(w, 'magang'); besok(w); besok(w); assert.equal(w.s.kantor.lamar.magang.status, 'lewat');
  assert.equal(PERTANYAAN.length, 14); for (const q of PERTANYAAN) assert.equal(q.jawab.length, 3);
});

test('bolos dapat SP, yang ketiga dipecat dan gaji terkumpul tetap dibayar', () => {
  const g = terima(); g.s.kantor.kerja.tunggak = 500; besok(g); assert.equal(g.s.kantor.kerja.sp, 1); ke(g, 8); assert.match(g.s.pesan.at(-1).teks, /SURAT PERINGATAN 1/); besok(g); assert.equal(g.s.kantor.kerja.sp, 2); const u = g.s.uang; besok(g); assert.equal(g.s.kantor.kerja, null); assert.ok(g.s.uang > u); assert.equal(g.s.kantor.dipecat, 1); assert.ok(takBisaLamar(g, 'gudang'));
  const l = terima(); for (let i = 0; i < 3; i++) { while (!harusMasuk(l.s)) besok(l); ke(l, 9); jalankan(titik(l, 'kantor').node(l), (n) => Math.max(0, n.pilihan.findIndex((p) => p.t.includes('Warteg')))); besok(l); } assert.equal(l.s.kantor.kerja.telat, 3); assert.equal(l.s.kantor.kerja.sp, 1);
});

test('izin, ijazah yang ditahan, dan lowongan palsu', () => {
  const g = terima(); g.s.sehat = 4; assert.ok(izin(g, false)); g.s.sewa.status = 'lunas'; g.tamat(); assert.equal(g.s.kantor.kerja.sp, 0); const b = terima(); b.s.sehat = 8; assert.equal(izin(b, false), false); assert.equal(b.s.kantor.kerja.sp, 1); const c = terima(); c.s.menit = 400; c.s.sehat = 8; assert.ok(izin(c, true)); assert.equal(c.s.jejakKotor, 1);
  const k = mulai(); k.buang('ijazah'); k.s.kantor.ijazah = { lapor: null }; assert.match(takBisaLamar(k, 'magang'), /Ijazah/); ambilIjazah(k, false); besok(k); besok(k); assert.ok(ambilIjazah(k, false)); assert.ok(k.punya('ijazah'));
  const p = mulai(); lamar(p, 'senyum'); lawanPalsu(p, true); assert.equal(p.s.uang, 600); assert.equal(p.s.tanda.tertipu, true); const q = mulai(); lamar(q, 'senyum'); lawanPalsu(q, false); assert.equal(q.s.nama, 5);
});

test('sebulan penuh jalan sampai hari ke-31, sewa tiap minggu, dan pinjol lewat tempo ditagih bertahap', () => {
  let r = 11; const g = mulai(); g.acak = () => (r = (r * 16807) % 2147483647) / 2147483647; g.pinjol(1, 'usaha'); g.beliGerobak('es'); const sewa = [], pesan = [];
  while (g.s.hari < HARI_TERAKHIR) { assert.ok(pagi(g).baris.length && malam(g).baris.length); if (g.s.sewa.status === 'jalan') sewa.push(g.s.hari); for (const l of LOWONGAN) if (!takBisaLamar(g, l.id)) lamar(g, l.id); ke(g, 19); pesan.push(...g.s.pesan.map((m) => m.id)); g.tujuan(); g.s.nama = 5; g.s.ditangkap = 0; besok(g); }
  assert.deepEqual(sewa, [7, 14, 21, 28]); assert.equal(g.s.usaha.jenis, null); assert.ok(g.pinjaman()[1] > 0 && g.pinjaman()[0] === PINJOL); for (const d of ['senyumcash#', 'grup_rt#', 'penagih#', 'hrd#']) assert.ok(pesan.some((i) => i.startsWith(d)), d); g.tamat(); assert.equal(g.bisaLanjut(), false); JSON.parse(JSON.stringify(g.s));
});
