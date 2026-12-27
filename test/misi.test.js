import test from 'node:test';
import assert from 'node:assert/strict';
import { MISI, copetKena, dituduh, dodiDibawa, dodiKalah, dodiPulang, ingatMisi, kamarKosong, lepaskanDodi, lolos, misiTerbuka, questMisi, tertangkap } from '../src/misi-data.js';
import { ASAL, DALAM, DENAH, LEBAR, MARKAS, bukaKomputer, diajakRani, diperiksa, ditangkapJalan, ditangkapMarkas, markasPulang, terlarang } from '../src/markas-data.js';
import { buktiku } from '../src/babak.js';
import { lorong } from '../src/misi.js';
import { bekas, kejutan, sikapWarga, tiniMau } from '../src/misi-suasana.js';
import { SIARAN, bolehSiar } from '../src/radio-data.js';
import { ORANG } from '../src/data.js';
import { daftarQuest } from '../src/quest.js';
import { Hari } from '../src/state.js';

const hari = (n, jam, misi = {}) => { const g = new Hari(); g.s.hari = n; g.s.menit = jam * 60; g.s.sewa.status = 'lunas'; g.s.uang = 500; Object.assign(g.s.misi, misi); return g; };
/** Telusuri semua cabang sebuah percakapan, tiap cabang dengan hari yang baru. */
function cabang(buat, node, jalan = [], hasil = []) {
  const g = buat(), keluar = []; let n = node(g, (c) => keluar.push(c)); const ikut = (n) => { for (const [siapa, teks] of n.baris) { assert.ok(ORANG[siapa], siapa); assert.ok(teks.length > 1); } n.selesai?.(); }; ikut(n);
  for (const i of jalan) { n = n.pilihan[i].aksi(g); ikut(n); }
  if (!n.pilihan?.length) hasil.push({ jalan, g, keluar }); else n.pilihan.forEach((_, i) => cabang(buat, node, [...jalan, i], hasil)); return hasil;
}

test('Bukan Aku terbuka siang hari di pasar, tidak untuk yang sedang dicari', () => {
  assert.equal(misiTerbuka(hari(1, 9)), 'bukan'); assert.equal(misiTerbuka(hari(1, 7)), null); assert.equal(misiTerbuka(hari(1, 19)), null);
  const g = hari(1, 9); g.s.buron = { curiga: 0 }; assert.equal(misiTerbuka(g), null); g.s.buron = null; g.s.sewa.status = 'belum'; assert.equal(misiTerbuka(g), null);
  assert.ok(daftarQuest(hari(1, 9)).some((q) => q.jenis === 'misi' && q.nama === 'Bukan Aku'));
});
test('dituduh: setiap cabang berakhir dengan lari atau mengejar copetnya; nama baik menolong', () => {
  for (const nama of [1, 6]) for (const h of cabang(() => { const g = hari(1, 9); g.s.nama = nama; return g; }, dituduh)) { assert.equal(h.keluar.length, 1); assert.ok(['lari', 'copet'].includes(h.keluar[0])); assert.equal(h.g.s.misi.bukan, h.keluar[0] === 'copet' ? 'copet' : null); }
  const g = hari(1, 9); g.s.nama = 6; assert.ok(!dituduh(g, () => {}).pilihan[1].aksi(g).pilihan); g.s.nama = 1; assert.ok(dituduh(g, () => {}).pilihan[1].aksi(g).pilihan);
});
test('tertangkap tidak pernah buntu, dan setiap jalan keluarnya ada harganya', () => {
  const l = cabang(() => hari(1, 9), (g, p) => tertangkap(g, p, true)); assert.deepEqual(l.map((h) => h.keluar[0]), ['lagi', 'copet', 'copet']);
  assert.ok(l[0].g.s.tenaga < hari(1, 9).s.tenaga); assert.ok(l[1].g.s.menit > 9 * 60 && l[1].g.s.nama < hari(1, 9).s.nama); assert.equal(l[2].g.s.uang, 450); assert.equal(l[2].g.s.jejakKotor, 1);
  assert.equal(tertangkap(hari(1, 9), () => {}, false).pilihan.length, 2);
  const g = hari(1, 9); lolos(g).selesai(); assert.equal(misiTerbuka(g), 'copet'); assert.equal(g.s.misi.kabur, 'lolos');
});
test('nasib copet menentukan uang, nama, dan siapa yang menolong nanti', () => {
  const l = cabang(() => hari(1, 9, { bukan: 'copet' }), copetKena), h = Object.fromEntries(l.map((q) => [q.g.s.misi.bukan, q.g.s])); assert.deepEqual(Object.keys(h).sort(), ['bagi', 'lepas', 'serah']);
  assert.ok(h.serah.nama > h.lepas.nama && h.lepas.nama > h.bagi.nama); assert.ok(h.bagi.uang > h.serah.uang && h.serah.uang > h.lepas.uang); assert.equal(h.bagi.jejakKotor, 2);
  for (const q of l) assert.ok(ingatMisi(q.g).length);
});
test('Jemput Dodi: malam, mulai hari kedua, sesudah misi pertama', () => {
  assert.equal(misiTerbuka(hari(2, 19, { bukan: 'serah' })), 'dodi'); assert.equal(misiTerbuka(hari(1, 19, { bukan: 'serah' })), null); assert.equal(misiTerbuka(hari(2, 19)), null); assert.equal(misiTerbuka(hari(2, 15, { bukan: 'serah' })), null);
  assert.equal(questMisi(hari(2, 15, { bukan: 'serah' })).nanti, true); assert.equal(misiTerbuka(hari(3, 19, { bukan: 'serah', dodi: 'biar' })), null); assert.equal(misiTerbuka(hari(21, 19, { bukan: 'serah' })), null);
  for (const b of ['serah', 'lepas', 'bagi']) for (const h of cabang(() => hari(2, 19, { bukan: b }), dodiDibawa)) if (h.keluar.length) assert.equal(h.g.s.misi.dodi, { jalan: null, tebus: 'tebus', biar: 'biar' }[h.keluar[0]]);
  assert.ok(kamarKosong.baris.length);
});
test('membawa pulang Dodi: hubungan naik, bukunya jadi bukti, berkelahi mengundang balas dendam', () => {
  const l = cabang(() => hari(2, 20), lepaskanDodi); assert.deepEqual(l.map((h) => h.keluar[0]), [false, true]); assert.ok(l[1].g.s.cerita.bukti.includes('dodi'));
  for (const tumbang of [0, 2]) { const g = hari(2, 21), a = g.s.nama; let isi; dodiPulang(g, { tumbang, buku: true }, (t) => { isi = t; }).selesai(); assert.equal(g.s.misi.dodi, 'bebas'); assert.equal(g.s.dekat.dodi, 2); assert.equal(g.s.nama, a + 1); assert.equal(g.s.preman.dendam !== null, tumbang > 0); assert.ok(isi); assert.ok(ingatMisi(g).length); }
  const g = hari(2, 21, { bukan: 'serah' }), s = g.s.sehat; dodiKalah(g); assert.equal(g.s.sehat, s - 1); assert.equal(misiTerbuka(g), 'dodi');
});
test('simpanan lama tanpa misi tetap bisa dibuka, dan hasil misi ikut ke hari berikutnya', () => {
  const s = structuredClone(new Hari().s); delete s.misi; assert.equal(new Hari(s).s.misi.bukan, null);
  const g = hari(1, 23, { bukan: 'lepas' }); g.s.tamat = true; assert.ok(g.besok()); assert.equal(g.s.misi.bukan, 'lepas');
});
test('jalan penjaga selalu lewat lorong, tidak menembus lapak', () => {
  const lapak = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) lapak.push([-52.5 + k * 5.8, 20 + r * 7]);
  for (const a of [[-43.8, 23.5], [-26.4, 44.4], [-55, 16.2]]) for (const b of MISI.panci) { const l = [a, ...lorong(a, b).slice(0, 3)]; for (let i = 1; i < l.length; i++) for (let t = 0; t <= 1; t += .02) { const x = l[i - 1][0] + (l[i][0] - l[i - 1][0]) * t, z = l[i - 1][1] + (l[i][1] - l[i - 1][1]) * t; assert.ok(!lapak.some(([p, q]) => Math.abs(p - x) < 1.4 && Math.abs(q - z) < 1.2), `${x} ${z}`); } }
});

test('warga menolong yang namanya baik, dan hanya menunjuk yang namanya buruk', () => {
  const g = hari(1, 9), sikap = (n) => { g.s.nama = n; return sikapWarga(g); }; assert.deepEqual([6, 4, 2, 0, -1].map(sikap), ['tolong', 'tolong', 'rekam', 'rekam', 'tunjuk']);
  g.s.nama = 0; assert.ok(!tiniMau(g)); g.s.dekat.tini = 2; assert.ok(tiniMau(g)); g.s.misi.gagal = 0; const a = kejutan(g); g.s.misi.gagal = 1; assert.notEqual(kejutan(g), a);
});
test('motor titipan Mas Yanto hilang bersama misinya, juga kalau gamenya ditutup di tengah jalan', () => {
  const g = hari(2, 20); g.titipMotor(-38, 10, 0); assert.ok(g.s.motor.ada && g.s.motor.misi && g.s.bensin >= 40);
  assert.equal(new Hari(JSON.parse(JSON.stringify(g.s))).s.motor.ada, false); g.ambilTitipan(); assert.equal(g.s.motor.ada, false);
});
test('kota mengingat misi: selebaran, tembok, dan radio mengikuti pilihannya', () => {
  const g = hari(3, 9), siaran = () => SIARAN.filter((r) => r.id.startsWith('kb-misi') && bolehSiar(r, g)).map((r) => r.id); assert.deepEqual([bekas(g).selebaran, bekas(g).tembok, siaran()], [null, null, []]);
  g.s.misi.bukan = 'serah'; assert.equal(bekas(g).selebaran[0], 'RALAT'); assert.ok(siaran().includes('kb-misi-serah')); g.s.misi.dodi = 'bebas'; assert.ok(bekas(g).tembok.join(' ').includes('ORANG')); assert.ok(siaran().includes('kb-misi-dodi'));
});

// ---- Bongkar markas pinjol ---------------------------------------------------------------------------------
const siapMarkas = (o = {}) => hari(o.hari ?? 3, o.jam ?? 10, { bukan: 'serah', dodi: o.dodi ?? 'bebas' });
test('markas pinjol terbuka sesudah urusan Dodi, mulai hari ketiga, jam kantor', () => {
  assert.equal(misiTerbuka(siapMarkas()), 'markas'); assert.equal(misiTerbuka(siapMarkas({ hari: 2 })), null); assert.equal(misiTerbuka(siapMarkas({ jam: 17 })), null); assert.equal(questMisi(siapMarkas({ jam: 8 })).nanti, true); assert.equal(questMisi(siapMarkas()).nama, MARKAS.nama);
  const g = siapMarkas(); g.s.misi.markasLagi = 4; assert.equal(misiTerbuka(g), null); assert.equal(questMisi(g), null); g.s.hari = 4; assert.equal(misiTerbuka(g), 'markas');
});
test('ajakan Rani: masuk, menunda tanpa akibat, atau menolak dengan akibat', () => {
  for (const kuitansi of [true, false]) { const l = cabang(() => { const g = siapMarkas(); if (!kuitansi) g.s.koper = g.s.koper.filter((k) => k !== 'kuitansi'); return g; }, diajakRani); assert.deepEqual(l.map((h) => h.keluar[0]), ['masuk', undefined, undefined, 'biar']); assert.equal(l[3].g.s.misi.markas, 'biar'); assert.ok(l[3].g.s.nama < siapMarkas().s.nama); assert.ok(ingatMisi(l[3].g).length); }
});
test('komputer: tiga pilihan, dan tiap pilihan punya untung dan rugi', () => {
  assert.deepEqual(cabang(() => siapMarkas(), bukaKomputer).map((h) => h.keluar[0]), ['salin', 'hapus', 'jual']); const h = {};
  for (const c of ['salin', 'hapus', 'jual']) { const g = siapMarkas(); g.s.hari = 5; assert.ok(g.pinjol(0, 'hidup')); const uang = g.s.uang, nama = g.s.nama; const n = markasPulang(g, c, () => {}); for (const [siapa] of n.baris) assert.ok(ORANG[siapa]); n.selesai(); h[c] = { g, uang: g.s.uang - uang, nama: g.s.nama - nama }; assert.equal(g.s.misi.markas, c); assert.ok(g.s.preman.dendam); assert.ok(ingatMisi(g).length); }
  assert.ok(buktiku(h.salin.g).includes('data') && h.salin.g.pinjaman()); assert.ok(!h.hapus.g.pinjaman() && !buktiku(h.hapus.g).includes('data') && !h.hapus.g.bukaPinjol()); assert.equal(h.jual.uang, MARKAS.uang); assert.ok(h.jual.nama < 0 && h.jual.g.s.jejakKotor >= 3 && h.hapus.nama > 0);
});
test('tertangkap di markas atau di jalan tidak pernah buntu', () => {
  for (const f of [ditangkapMarkas, ditangkapJalan]) for (const lepas of [true, false]) for (const hasil of [null, 'salin', 'hapus', 'jual']) { const l = cabang(() => siapMarkas(), (g, p) => f(g, hasil, p, lepas)); assert.equal(l.some((h) => h.keluar[0] === 'lagi'), lepas); assert.ok(l.some((h) => h.keluar[0] === 'keluar')); for (const h of l) { assert.equal(h.g.s.misi.markas, null); if (h.keluar[0] === 'keluar') assert.equal(h.g.s.misi.gagal, 1); } }
  assert.deepEqual(cabang(() => siapMarkas(), diperiksa).map((h) => h.keluar[0]), [true, false, false]);
});
test('denah lantai 3: titiknya di dalam ruangan, ruang terlarang dikenali', () => {
  const dalamRuang = ([x, z]) => x > ASAL[0] && x < ASAL[0] + LEBAR && z > ASAL[1] && z < ASAL[1] + DALAM; for (const p of [DENAH.tangga, DENAH.naskah, DENAH.arsip, DENAH.komputer, ...DENAH.kosong, ...DENAH.staf, ...DENAH.pengawas, ...DENAH.satpam]) assert.ok(dalamRuang(p), String(p));
  assert.ok(terlarang(...DENAH.komputer) && terlarang(...DENAH.arsip)); for (const p of [DENAH.tangga, DENAH.naskah, ...DENAH.kosong]) assert.ok(!terlarang(...p));
});
