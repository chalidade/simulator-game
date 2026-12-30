import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
globalThis.document ??= { querySelector: () => null, baseURI: 'http://localhost/' };
const { UCAPAN, kalimatCerita } = await import('../tools/suara-cerita.mjs'), { ANAK, PENGUTANG, bersuara } = await import('../src/gelap-data.js'), { titikCerita } = await import('../src/cerita.js'), { Hari } = await import('../src/state.js');
const S = JSON.parse(readFileSync(new URL('../suara/daftar.json', import.meta.url))), punya = (s, t) => { const d = S[`${s}|${t}`]; return !!d && existsSync(new URL(`../suara/${d.berkas}`, import.meta.url)); };

test('semua kalimat usaha, karier ojek, kebakaran, jalan gelap, dan rumah sakit ada rekamannya', () => {
  const l = kalimatCerita(); assert.ok(l.length > 500); assert.deepEqual(l.filter(([s, t]) => !punya(s, t)).map((k) => k.join('|')), []);
});
test('pilihan yang diucapkan pemain memang ada di percakapannya', () => {
  const kode = ['beban', 'gelap', 'usaha-tumbuh'].map((f) => readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8')).join('\n'); assert.deepEqual(UCAPAN.filter((t) => !kode.includes(`t: '${t}'`)), []);
});
test('orang yang ditagih dan anak buah punya suaranya sendiri, juga di jawaban berikutnya', () => {
  for (const l of [PENGUTANG, ANAK]) assert.equal(new Set(l.map((o) => o.suara)).size, l.length);
  PENGUTANG.forEach((P, i) => {
    const g = new Hari(); g.s.hari = 3; g.s.menit = 720; g.s.sewa.status = 'lunas'; g.s.uang = 5000; g.acak = () => .5; g.s.gelap.undang = 3; g.s.gelap.tahap = 1; g.s.gelap.tagih.kini = i; const n = titikCerita(g).find((t) => t.id === 'gelap-tagih').node(g), minta = n.pilihan.find((o) => o.t === 'Minta baik-baik').aksi(g);
    for (const b of [...n.baris, ...minta.baris].filter(([s]) => s === 'utang')) { assert.equal(b[2], P.suara); assert.ok(punya(b[2], b[1]), b.join('|')); }
  });
  const n = bersuara({ baris: [['utang', 'a'], ['kamu', 'b']], pilihan: [{ t: 'x', aksi: () => ({ baris: [['utang', 'c']] }) }, { t: 'y' }] }, 'utang', 'z'); assert.deepEqual([n.baris, n.pilihan[0].aksi().baris, n.pilihan[1].aksi], [[['utang', 'a', 'z'], ['kamu', 'b']], [['utang', 'c', 'z']], undefined]);
});
