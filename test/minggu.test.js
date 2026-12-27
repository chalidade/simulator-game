import test from 'node:test';
import assert from 'node:assert/strict';
import { ATUR, DIALOG, ORANG, penutup } from '../src/data.js';
import { CERITA, HARI_TERAKHIR, TEMPO, ingatCerita, malam, pagi, titikCerita, tujuanCerita } from '../src/cerita.js';
import { nasib } from '../src/ponsel-data.js';
import { Hari } from '../src/state.js';

const mulai = (uang = 400) => { const g = new Hari(); g.acak = () => .99; g.s.tanda.kenalIda = true; g.tagihanBaru(); g.s.uang = uang; return g; };
const opsi = (n, t) => n.pilihan.filter(Boolean).find((p) => p.t.includes(t));
const periksa = (n) => { for (const [id] of n.baris) assert.ok(ORANG[id], id); };
/** Jalankan satu percakapan sampai habis; pilih: potongan teks pilihan pertama. */
function jalani(g, n, pilih) { let i = 0; while (n && i++ < 9) { periksa(n); if (n.pilihan) { const p = opsi(n, pilih) ?? n.pilihan.find(Boolean); assert.ok(!p.kunci, `${pilih}: ${p.kunci}`); assert.ok(!(p.harga > g.s.uang), `kurang uang untuk ${p.t}`); n = p.aksi?.(g); } else { n.selesai?.(); return; } } }
const jam = (g, j) => g.lewat(j * 60 - g.s.menit), titik = (g, id) => titikCerita(g).find((t) => t.id === id);
const tidur = (g) => { jam(g, 20.5); if (g.s.sewa.status === 'jalan') { if (g.s.uang >= g.sisaSewa()) g.bayarSewa(g.sisaSewa()); else g.gagalSewa(); } g.s.makan = 3; jam(g, 22); if (g.s.hari === 1) { g.s.tanda.ibu = 'baik'; g.tamat(); } else jalani(g, malam(g), 'bohong'); assert.ok(g.s.tamat); penutup(g).forEach((t) => assert.ok(t)); ingatCerita(g); assert.match(nasib(g), /\.$/); };

for (const [surat, kerja, upah] of [['Antre', 'Ojol', 'Terima'], ['Mas Cepat', 'pasar', 'Protes'], ['Nanti', 'parkir', 'malam'], ['Nanti', 'Ojol', 'Protes']]) test(`seminggu penuh: ${surat}, ${kerja}, ${upah}`, () => {
  const g = mulai(); tidur(g);
  while (g.s.hari < HARI_TERAKHIR) {
    assert.ok(g.besok()); const s = g.s, h = s.hari; periksa(pagi(g)); assert.equal(g.jam(), 6); assert.equal(s.catatan.length, 0); assert.ok(g.tujuan().length > 5);
    jam(g, 9); if (h === 2) { assert.match(tujuanCerita(g), /domisili/); jalani(g, titik(g, 'loket').node(g), surat); } if (titik(g, 'giliran')) { const u = s.uang; jalani(g, titik(g, 'giliran').node(g), 'jam'); assert.ok(s.uang > u); assert.equal(titik(g, 'giliran'), undefined); }
    jam(g, 15.1); if (h === 3) { jalani(g, titik(g, 'kerja').node(g), kerja); assert.ok(s.cerita.kerja); } if (h === 6) jalani(g, titik(g, 'upah').node(g), upah); tidur(g);
  }
  assert.equal(g.besok(), false); assert.ok(g.s.sehat >= 1); assert.equal(!!g.s.cerita.surat, surat !== 'Nanti'); assert.equal(g.s.koper.includes('domisili'), surat !== 'Nanti');
  assert.equal(g.s.ibu, 'jujur'); const lagi = new Hari(JSON.parse(JSON.stringify(g.s))); assert.equal(lagi.s.hari, 7);
});
test('hari baru: yang harian mulai lagi, yang diingat orang ikut', () => {
  const g = mulai(); g.s.tanda.galon = 'dalam'; g.s.dekat.tini = 3; g.s.acak.hasil.dompet = 1; g.s.antarKe = 4; g.s.maling.dicuri = 1; tidur(g); g.besok();
  assert.equal(g.s.tanda.galon, undefined); assert.ok(g.s.tanda.kenalIda); assert.equal(g.s.dekat.tini, 3); assert.equal(g.s.antarKe, 0); assert.ok(g.s.sudah.includes('dompet')); assert.ok(g.s.kemarin.dicuri); jam(g, 8.1); assert.ok(g.s.pesan.some((p) => p.id === 'rt_motor'));
});
test('tempo tiga hari habis di hari keempat', () => {
  const g = mulai(0); jam(g, 20.2); g.tempo(); g.s.tanda.ibu = 'baik'; g.tamat(); assert.equal(g.s.utang[0][0], TEMPO); const n = g.s.nama; while (g.s.hari < 4) { g.besok(); g.tamat(); } assert.equal(g.s.utang[0][0], 'Sewa kamar'); assert.ok(g.s.nama < n);
});
test('utang bisa dicicil, dan tumbuh di akhir minggu', () => {
  const g = mulai(60); g.gagalSewa(); g.lunasi(0, 20); assert.equal(g.totalUtang(), ATUR.sewa - 20); g.s.uang = 500; g.lunasi(0); assert.equal(g.totalUtang(), 0); assert.equal(g.s.sewa.status, 'lunas');
  g.utang(100, 'Bang Rompal, minggu depan'); g.s.hari = 7; g.tamat(); assert.equal(g.totalUtang(), Math.round(100 * (1 + CERITA.bunga)));
});
test('motor cicilan tanpa setoran, dan wifi tetangga tidak membawa pesanan', () => {
  const g = mulai(); g.s.hari = 4; g.s.cerita.kerja = 'ojol'; assert.equal(g.setoran(), 0); g.pinjamMotor(); assert.ok(g.adaPesanan()); g.s.tanda.nebeng = true; assert.equal(g.adaPesanan(), false); const u = g.s.uang; g.kembaliMotor(); assert.equal(g.s.uang, u); assert.ok(opsi(DIALOG.yanto((g.s.motorKe = 0, g)), 'cicilanmu'));
});
test('tiga kali ditangkap atau kabur mengakhiri musim', () => { const g = mulai(); g.s.ditangkap = 2; g.dipenjara(); assert.equal(g.bisaLanjut(), false); const h = mulai(); h.dipenjara(); assert.ok(h.besok()); assert.ok(h.s.kemarin.sel); });
