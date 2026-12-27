import test from 'node:test';
import assert from 'node:assert/strict';
import { BALAP, TERIAK_BALAP, balapTerbuka, diajakBalap, ingatBalap, kalahBalap, menangBalap } from '../src/balap-data.js';
import { LINTASAN, cariJarak, kemudi, maju } from '../src/balap.js';
import { diJalur } from '../src/lalu-lintas.js';
import { jalanDi } from '../src/peta.js';
import { misiTerbuka, questMisi } from '../src/misi-data.js';
import { ORANG } from '../src/data.js';
import { Hari } from '../src/state.js';

const hari = (n = 4, jam = 19, misi = {}) => { const g = new Hari(); g.s.hari = n; g.s.menit = jam * 60; g.s.sewa.status = 'lunas'; g.s.uang = 500; Object.assign(g.s.misi, { bukan: 'serah', dodi: 'bebas', markas: 'salin', ...misi }); return g; };
function cabang(buat, node, jalan = [], hasil = []) {
  const g = buat(), keluar = []; let n = node(g, (c) => keluar.push(c)); const ikut = (n) => { for (const [siapa, teks] of n.baris) { assert.ok(ORANG[siapa], siapa); assert.ok(teks.length > 1); } n.selesai?.(); }; ikut(n);
  for (const i of jalan) { n = n.pilihan[i].aksi(g); ikut(n); }
  if (!n.pilihan?.length) hasil.push({ g, keluar }); else n.pilihan.forEach((_, i) => cabang(buat, node, [...jalan, i], hasil)); return hasil;
}

test('balapan terbuka malam hari mulai hari keempat, sesudah urusan Dodi', () => {
  assert.equal(misiTerbuka(hari()), 'balap'); assert.equal(misiTerbuka(hari(4, 19, { markas: null })), 'balap'); assert.equal(misiTerbuka(hari(4, 10, { markas: null })), 'markas');
  assert.equal(misiTerbuka(hari(3)), null); assert.equal(misiTerbuka(hari(4, 21)), null); assert.equal(misiTerbuka(hari(4, 19, { balap: 'stnk' })), null); assert.equal(balapTerbuka(hari(4, 19, { dodi: null })), false);
  assert.equal(questMisi(hari(4, 12)).nanti, true); assert.equal(questMisi(hari(4, 19)).nanti, false); assert.equal(questMisi(hari(4, 19, { balap: 'biar' })), null);
});
test('ajakan: setiap jalan punya akibat, dan melapor butuh nama baik', () => {
  for (const { g, keluar } of cabang(() => { const g = hari(); g.s.nama = 6; return g; }, diajakBalap)) if (keluar.length) { assert.equal(g.s.misi.balap, keluar[0] === 'balap' ? null : keluar[0]); if (keluar[0] !== 'balap') assert.ok(ingatBalap(g)); }
  const g = hari(); g.s.nama = 0; assert.ok(diajakBalap(g, () => {}).pilihan[1].kunci);
});
test('menang: surat, uang, atau bebas setoran kalau namamu disegani', () => {
  const hasil = (nama) => cabang(() => { const g = hari(); g.s.nama = nama; return g; }, menangBalap).map((h) => h.g.s); const [a, b, c] = hasil(2), d = hasil(BALAP.disegani)[2];
  assert.deepEqual([a, b, c, d].map((s) => s.misi.balap), ['stnk', 'uang', 'stnk', 'bebas']); assert.equal(b.uang - a.uang, BALAP.hadiah); assert.ok(a.nama > b.nama && b.jejakKotor > a.jejakKotor && b.preman.dendam !== null);
});
test('kalah: taruhan melayang secukupnya, dan bisa dicoba besok malam', () => {
  for (const uang of [0, 20, 500]) { const g = hari(); g.s.uang = uang; kalahBalap(g); assert.equal(g.s.uang, Math.max(0, uang - BALAP.taruhan)); assert.equal(g.s.utang.length, new Hari().s.utang.length); assert.equal(misiTerbuka(g), null); g.s.hari++; assert.equal(misiTerbuka(g), 'balap'); }
  assert.ok(TERIAK_BALAP.warga.length);
});
test('lintasannya seluruhnya di jalan, dan bisa diselesaikan dengan setang dan rem yang sama dengan pemain', () => {
  for (let s = 0; s < LINTASAN.panjang; s += 1) { const p = diJalur(LINTASAN, s); assert.ok(jalanDi(p.x, p.z), `${p.x} ${p.z}`); }
  const s0 = cariJarak(BALAP.garis, 5.9), p = diJalur(LINTASAN, s0), o = { ...p, v: 0 }; let s = s0, t = 0, jauh = 0;
  while (s < s0 + LINTASAN.panjang && t < 120) { const k = kemudi(o, s, 8.7), dt = 1 / 30; o.v = Math.max(0, o.v + (k.gas > 0 ? 5 * (1 - o.v / 10) : 11 * k.gas) * dt); o.h -= k.belok * Math.min(1, o.v / 1.6) * 2.3 / (1 + o.v * .13) * dt; o.x += Math.sin(o.h) * o.v * dt; o.z += Math.cos(o.h) * o.v * dt; s = maju(s, o.x, o.z); const q = diJalur(LINTASAN, s); jauh = Math.max(jauh, Math.hypot(q.x - o.x, q.z - o.z)); t += dt; }
  assert.ok(t > 40 && t < 75, `${t} detik`); assert.ok(jauh < 1.6, `melebar ${jauh}`);
});
