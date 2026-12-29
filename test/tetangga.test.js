import test from 'node:test';
import assert from 'node:assert/strict';
import { ORANG } from '../src/data.js';
import { Hari } from '../src/state.js';
import { JENIS_TOKO, KERJA_SEHARI, bukaToko, huni, ingatan, ketukRumah, kosong, masukToko, pagiGadai } from '../src/tetangga-data.js';

const mulai = (jam = 17) => { const g = new Hari(); g.s.menit = jam * 60; g.s.uang = 300; g.s.tenaga = 100; g.acak = () => .5; return g; }, kata = (n) => n.baris.length > 0 && n.baris.every(([o, t]) => ORANG[o] && t), isi = (n) => (n.pilihan ?? []).filter(Boolean);

test('semua pilihan di rumah dan toko jalan', () => {
  for (let i = 0; i < 40; i++) { const n = isi(ketukRumah(mulai(), i)).length; for (let k = 0; k < n; k++) { const g = mulai(), a = ketukRumah(g, i), r = isi(a)[k].aksi?.(); assert.ok(kata(a)); if (r) assert.ok(kata(r)); } }
  assert.equal(JENIS_TOKO.length, 24); JENIS_TOKO.forEach((_, n) => { const banyak = isi(masukToko(mulai(), 1, n, 'Toko')).length; assert.ok(banyak); for (let k = 0; k < banyak; k++) { const g = mulai(); g.s.motor.lecet = 2; const p = isi(masukToko(g, 1, n, 'Toko'))[k]; if (p.kunci) continue; const r = p.aksi?.(); if (r) assert.ok(kata(r), `${n} ${p.t}`); } });
});
test('siang hari sebagian rumah kosong, malam semua tidur, dan pekerjaannya dibatasi', () => {
  const g = mulai(10); let n = 0; for (let i = 0; i < 100; i++) n += kosong(g, i); assert.ok(n > 15 && n < 45, `${n}`); assert.ok(ketukRumah(mulai(23), 1).kosong); assert.ok(!kosong(mulai(18), 1));
  const h = mulai(); for (let i = 0; i < KERJA_SEHARI; i++) { h.s.tenaga = 100; isi(ketukRumah(h, i))[0].aksi(); } h.s.tenaga = 100; assert.ok(isi(ketukRumah(h, 9))[0].kunci); assert.ok(h.s.uang > 300);
});
test('datang di hari berbeda membuka cerita baru dan yang dibantu tiga kali memberi hadiah', () => {
  const g = mulai(), i = 4, cerita = new Set(); for (let h = 1; h <= 3; h++) { g.s.hari = h; g.s.tanda = {}; g.s.tenaga = 100; g.s.menit = 17 * 60; const n = ketukRumah(g, i); cerita.add(isi(n).find((p) => p.t.startsWith('Mengobrol')).aksi().baris[0][1]); isi(n)[0].aksi(); }
  assert.equal(cerita.size, huni(i).cerita.length); assert.ok(g.punya('gorengan')); assert.equal(ingatan(g, i).jasa, 3);
});
test('potong rambut mengurangi kecurigaan, dan gadai yang lewat tempo hilang', () => {
  const g = mulai(); g.s.lirik.n = 3; isi(masukToko(g, 1, 6, 'Pangkas')).find((p) => p.t === 'Potong rambut').aksi(); assert.equal(g.s.lirik.n, 2);
  const h = mulai(); isi(masukToko(h, 1, 21, 'Gadai')).find((p) => p.t.startsWith('Gadaikan')).aksi(); assert.ok(!h.punya('kipas')); h.s.hari += 6; pagiGadai(h); assert.equal(h.s.gadai, null); assert.ok(h.s.kantor.surat.some((m) => /Gadai/.test(m.teks)));
  assert.ok(bukaToko(mulai(3), 8)); assert.ok(!bukaToko(mulai(3), 0));
});
