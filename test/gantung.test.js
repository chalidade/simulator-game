import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { malam, pagi, titikCerita } from '../src/cerita.js';
import { DIALOG, ORANG } from '../src/data.js';
import { GANTUNG, PETUNJUK, tanyaBesok } from '../src/gantung.js';
import { GIRING, ajakMisi } from '../src/giring.js';
import { dimainkan, hariMainBerikut } from '../src/hari-main.js';
import { tanyaRencana } from '../src/lompat.js';
import { besok } from '../src/quest.js';
import { Hari } from '../src/state.js';

const hari = (h = 1, j = 9) => { const g = new Hari(); g.s.hari = h; g.s.menit = j * 60; g.s.sewa.status = 'lunas'; g.s.tanda.kenalIda = true; return g; };
const opsi = (n, t) => n.pilihan.find((p) => p && p.t.includes(t));

test('tiap hari 1 sampai 30 punya penutup menggantung, dan yang terakhir selalu berlaku', () => {
  const sumber = readFileSync('src/babak.js', 'utf8') + readFileSync('src/jalan.js', 'utf8') + readFileSync('src/giring.js', 'utf8'), kode = readFileSync('src/gantung.js', 'utf8');
  for (let h = 1; h <= 30; h++) {
    assert.ok(PETUNJUK[h + 1] !== undefined); assert.equal(GANTUNG[h].filter(([s]) => !s).length, 1, `hari ${h}`);
    for (const [, m, tanya, p] of GANTUNG[h]) { assert.ok(tanya.endsWith('?') && tanya.length < 75, tanya); assert.ok(m.length && p.length); for (const [siapa, teks] of [...m, ...p]) { assert.ok(ORANG[siapa] || siapa === 'layar', siapa); assert.ok(teks.length > 3); } }
  }
  for (const [, id, isi] of kode.matchAll(/jawab\('(\w+)', '(\w+)'\)/g)) assert.ok(id === 'kenalan' ? sumber.includes(`jawab(g, '${isi}')`) : sumber.includes(`pilih(g, '${id}', '${isi}')`), `${id} ${isi}`);
});
test('yang ditanyakan malam ini tampil di layar akhir hari, lalu dijawab paginya', () => {
  for (let h = 1; h <= 30; h++) {
    const g = hari(h, 22); if (h > 1 && h !== 7) { let n = malam(g); while (n?.pilihan) n = n.pilihan.filter(Boolean).at(-1).aksi(); } g.tamat();
    const t = tanyaBesok(g); assert.ok(t, `hari ${h}`); const b = besok(g); assert.equal(b.tanya, t.tanya); assert.equal(b.petunjuk, PETUNJUK[hariMainBerikut(h)]); assert.ok(PETUNJUK[hariMainBerikut(h)] || hariMainBerikut(h) === 31, 'petunjuk hari main'); if (!dimainkan(h)) continue;
    const [, i] = g.s.cerita.gantung, jawaban = GANTUNG[h][i][3]; assert.ok(g.besok()); const lewat = hariMainBerikut(h) > h + 1; if (lewat) g.melompat = { dari: h, ke: hariMainBerikut(h) }; const baris = JSON.stringify((lewat ? tanyaRencana(g, () => {}) : pagi(g)).baris); for (const l of jawaban) assert.ok(baris.includes(JSON.stringify(l)), `pagi ${h + 1}`);
  }
});
test('sore pertama: dua tawaran, dan malamnya mengikuti pilihan', () => {
  const g = hari(1, GIRING.sore[0] + .1), t = titikCerita(g); assert.equal(t[0].id, 'kenalan'); assert.match(g.tujuan(), /Bang Rompal/);
  const u = g.s.uang; opsi(t[0].node(g), 'Simpan amplop').aksi(); assert.equal(g.s.uang, u + GIRING.amplop); assert.equal(titikCerita(g).length, 0);
  const n = DIALOG.telepon(g).pilihan[0].aksi(); assert.ok(n.baris.some(([, x]) => /namamu, lengkap/.test(x))); g.tamat(); g.besok(); assert.ok(pagi(g).baris.some(([, x]) => /Baru satu/.test(x)));
  const b = hari(1, 16); opsi(titikCerita(b)[0].node(b), 'Cuci').aksi(); assert.ok(DIALOG.telepon(b).pilihan[1].aksi().baris.some(([s]) => s === 'tini'));
  const x = hari(1, 18.5); x.s.sewa.status = 'jalan'; assert.equal(titikCerita(x).length, 0, 'sewa lebih dulu');
});
test('misi yang terbuka jadi tujuan, kecuali sewa sudah mendesak', () => {
  const g = hari(1, 9); assert.equal(ajakMisi(g), null); g.s.tanda.kenalTini = true; assert.match(g.tujuan(), /pasar/);
  const d = hari(2, 19); d.s.misi.bukan = 'serah'; d.s.cerita.nanti = true; assert.match(d.tujuan(), /Dodi/); d.s.sewa.status = 'jalan'; assert.equal(ajakMisi(d), null);
});
