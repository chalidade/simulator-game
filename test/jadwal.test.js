import test from 'node:test';
import assert from 'node:assert/strict';
import { BANTU, JADWAL, KATA, KELUAR } from '../src/jadwal-data.js';
import { buatJadwal, jalanKaki, kini } from '../src/jadwal.js';
import { DIALOG, KORBAN, ORANG } from '../src/data.js';
import { Hari } from '../src/state.js';
import { TEMPAT, ALAMAT, jalanDi, lokasi } from '../src/peta.js';

test('jadwal: tempat, nama, kalimat, dan pilihan lengkap', () => {
  for (const [id, d] of Object.entries(JADWAL)) { assert.ok(ORANG[id] && KORBAN[id] && KATA[id].length === 2 && BANTU[id].pilih.length === 2, id); let jam = -1; for (const e of d.jadwal) { assert.ok(e.jam > jam && e.kerja); jam = e.jam; assert.ok(e.tempat === null || lokasi(e.tempat), e.tempat); } }
  for (const l of Object.values(KELUAR)) for (const e of l) assert.ok(lokasi(e.tempat)); assert.equal(kini(JADWAL.heru.jadwal, 13).tempat, 'warteg'); assert.equal(kini(JADWAL.heru.jadwal, 5).tempat, 'terminal');
});
test('jalan kaki antar tempat lewat trotoar, bukan di tengah jalan', () => {
  const semua = [...Object.keys(TEMPAT), ...Object.keys(ALAMAT)];
  for (const a of semua) for (const b of semua) { if (a === b) continue; const t = jalanKaki(lokasi(a).di, lokasi(b).di); let total = 0, jalan = 0; for (let i = 1; i < t.length; i++) { const [p, q] = [t[i - 1], t[i]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); assert.ok(Number.isFinite(l)); assert.ok(Math.min(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) < .01, `${a} ke ${b}: serong`); for (let s = .25; s < l; s += .5) { total += .5; if (jalanDi(p[0] + (q[0] - p[0]) * s / l, p[1] + (q[1] - p[1]) * s / l)) jalan += .5; } } assert.ok(jalan < 48 && jalan < total * .5 + 14, `${a} ke ${b}: ${jalan} dari ${total}`); }
});
test('sepanjang hari tiap orang sampai ke tempatnya', () => {
  const j = buatJadwal({ bebas: () => true }), hero = [0, -20]; let jam = 6; const pernah = {}; while (jam < 23) { j.update(.5, jam, hero); for (const o of [...j.orang, ...j.tokoh]) if (o.hadir && !o.jalan) (pernah[o.id] ??= new Set()).add(o.kini.tempat); jam += .5 / 75; }
  for (const [id, d] of Object.entries(JADWAL)) for (const [i, e] of d.jadwal.entries()) if (e.tempat && !e.dalam && e.jam > 6 && (d.jadwal[i + 1]?.jam ?? 22) - e.jam >= 2) assert.ok(pernah[id].has(e.tempat), `${id} tidak sampai ke ${e.tempat}`);
  for (const id of Object.keys(KELUAR)) for (const e of KELUAR[id]) if (!e.dalam) assert.ok(pernah[id]?.has(e.tempat), `${id} tidak sampai ke ${e.tempat}`); assert.equal(j.cari('ida').hadir, false);
});
test('membantu warga: sekali sehari, dengan akibat', () => {
  for (const id of Object.keys(BANTU)) for (const k of [0, 1]) { const g = new Hari(); g.s.menit = 600; const n = DIALOG.warga(g, id, 'bekerja').pilihan.filter(Boolean).find((o) => o.t.startsWith('Ada')).aksi(), a = BANTU[id].pilih[k].akibat, u = g.s.uang; n.pilihan[k].aksi(); assert.equal(g.s.uang, u + (a.uang ?? 0)); assert.equal(g.s.jejakKotor, a.jejak ?? 0); assert.ok(!DIALOG.warga(g, id, 'bekerja').pilihan.filter(Boolean).some((o) => o.t.startsWith('Ada'))); }
});
