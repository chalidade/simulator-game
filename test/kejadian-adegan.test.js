import test from 'node:test';
import assert from 'node:assert/strict';
import { PERAN } from '../src/peran-kejadian.js';
import { GERAK, gerakPilihan, pecahKalimat } from '../src/adegan-kejadian.js';
import { KEJADIAN_ACAK } from '../src/kejadian.js';
import { MOMEN } from '../src/momen.js';
import { rautTelepon, tandaTelepon } from '../src/menelepon.js';

const semua = [...KEJADIAN_ACAK, ...MOMEN.filter((m) => !KEJADIAN_ACAK.includes(m))];
test('tiap kejadian yang ada orangnya punya adegan', () => {
  const kurang = semua.filter((k) => k.langka !== 'gaib' && (k.orang ?? []).length && !PERAN[k.id]).map((k) => k.id); assert.deepEqual(kurang, []);
});
test('gerak pemeran dan pilihannya ada, dan Pak Slamet tidak jadi orang jahat', () => {
  for (const [id, n] of Object.entries(PERAN)) for (const [rupa, gerak] of n.orang) { assert.ok(gerak === 'duduk' || GERAK[gerak], `${id}: ${gerak}`); if (rupa === 'slamet') assert.equal(id, 'jatuh'); }
  for (const k of semua) for (const p of k.pilih) assert.ok(GERAK[gerakPilihan(p.t)], `${k.id}: ${p.t}`);
});
test('kalimat pembuka dipecah tanpa ada yang hilang', () => {
  for (const k of semua) { const l = pecahKalimat(k.buka); assert.ok(l.length <= 3, k.id); assert.equal(l.map((t) => t.trim()).join(' '), k.buka); }
});
test('telepon Ibu: bergetar, tersambung, ditutup', () => {
  assert.equal(tandaTelepon('layar', 'Kamu baru merebahkan badan waktu ponsel bergetar.'), 'getar'); assert.equal(tandaTelepon('ibu', 'Halo'), 'sambung'); assert.equal(tandaTelepon('layar', 'Telepon ditutup. Kamu khawatir.'), 'tutup'); assert.equal(tandaTelepon('tini', 'Halo'), null);
  assert.equal(rautTelepon('kamu', 'Kantornya bohong, Bu.'), 'sedih'); assert.equal(rautTelepon('ibu', '(batuk) Debu.'), 'cemas');
});
