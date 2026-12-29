import test from 'node:test';
import assert from 'node:assert/strict';
import { ANGKA, KLIK, buatPutaran } from '../src/gembok.js';

const urut = () => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
/** Pemain yang memutar dengan laju tetap dan berhenti `telat` detik sesudah mendengar klik. */
function main({ laju, telat, dt = 1 / 60, acak = urut(), arah = 1 }) { const s = buatPutaran(acak), jejak = []; let t = 0, dengar = -1, balik = 1; while (s.selesai === null && t < 120) { if (dengar < 0 || t - dengar < telat) s.putar(laju * dt * arah * balik); for (const j of s.langkah(dt)) { if (j !== 'detik') jejak.push(j); if (j === 'klik') dengar = t; if (j === 'kena') { dengar = -1; balik = 1; } if (j === 'lewat') { dengar = -1; balik *= -1; } } t += dt; } return { s, jejak, t }; }

test('memutar pelan ke arah mana pun lalu berhenti di klik membuka gembok', () => {
  for (const arah of [1, -1]) for (const dt of [1 / 60, 1 / 20]) { const { s, jejak, t } = main({ laju: 9, telat: .22, arah, dt }); assert.equal(s.selesai, true); assert.equal(jejak.filter((j) => j === 'klik').length, KLIK); assert.equal(jejak.at(-1), 'buka'); assert.ok(s.bising < .05 && t < 20, `${t}`); }
});
test('klik tidak terlompati waktu diputar cepat, dan yang terlewat bisa diputar balik', () => {
  const s = buatPutaran(urut()); s.putar(ANGKA); const l = s.langkah(.05); assert.ok(l.includes('klik') && l.includes('lewat'));
  const { s: r, jejak } = main({ laju: 9, telat: .4 }); assert.ok(jejak.includes('lewat')); assert.notEqual(r.selesai, null);
});
test('memutar sembarangan membuat ribut, diam saja tidak membuka apa-apa', () => {
  const s = buatPutaran(urut()); let l = []; for (let i = 0; i < 600 && s.selesai === null; i++) { s.putar(1.2); l = s.langkah(1 / 60); } assert.equal(s.selesai, false); assert.ok(l.includes('ribut')); s.putar(5); assert.deepEqual(s.langkah(.1), []);
  const d = buatPutaran(urut()); for (let i = 0; i < 600; i++) assert.deepEqual(d.langkah(1 / 60), []); assert.equal(d.kena, 0);
});
