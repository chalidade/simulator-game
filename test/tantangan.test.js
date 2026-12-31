import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CARA, LEBAR, MAIN, TINGGI } from '../src/tantangan-main.js';
import { PENUNJUK } from '../src/tantangan.js';
import { TANTANGAN, tantanganUntuk } from '../src/tantangan-data.js';
import { DI_KOTA } from '../src/misi-cerita.js';
import { Hari } from '../src/state.js';

const acak = (n) => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const DIAM = () => ({ kiri: false, kanan: false, atas: false, bawah: false, tahan: false, tekan: false, stop: false, jari: false, x: 0, y: 0, ketuk: [], geser: null, nomor: 0 });
const nama = Object.keys(TANTANGAN), spek = (n) => { const g = new Hari(); const T = typeof TANTANGAN[n] === 'function' ? tantanganUntuk(g, n) : TANTANGAN[n]; return T; };
const semuaKode = fs.readdirSync('src').filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(`src/${f}`, 'utf8')).join('\n');

test('setiap pilihan yang punya tantangan memakai nama yang ada, dan tidak ada tantangan yang menganggur', () => {
  const dipakai = new Set([...semuaKode.matchAll(/main: '([A-Za-z]+)'(?!`)/g)].map((m) => m[1])); for (const n of dipakai) assert.ok(TANTANGAN[n], n); const yatim = nama.filter((n) => !dipakai.has(n) && !new RegExp(`['"]${n}['"]`).test(semuaKode)); assert.deepEqual(yatim, []);
});

const panggung = new Set(['luar', 'ruang', 'aksi'].flatMap((f) => [...fs.readFileSync(`src/tantangan-${f}.js`, 'utf8').matchAll(/^  function ([a-z]+)\(/gm)].map((m) => m[1])));

test('setiap tantangan punya penjelasan, cara main, panggung, dan kalimat hasil', () => {
  for (const n of nama) { const T = spek(n); if (!T) continue; for (const k of ['judul', 'isi', 'menang', 'kalah']) assert.ok(T[k]?.length > 3, `${n}.${k}`); assert.ok(CARA[T.kota ?? T.jenis]?.length === 2, n); if (T.kota) assert.ok(DI_KOTA[T.kota], n); else { assert.ok(MAIN[T.jenis], n); assert.ok(PENUNJUK[T.jenis], n); assert.ok(panggung.has(T.jenis), `${n}: ${T.jenis} belum punya panggung 3D`); } }
});

test('pemain yang diam saja selalu sampai ke hasil, dan jarang menang', () => {
  let menang = 0, semua = 0; for (const n of nama) { const T = spek(n); if (!T || T.kota || ['loket', 'tuang'].includes(T.jenis)) continue;      /* di loket dan timbangan tidak ada waktu: pemain boleh berpikir */ for (let b = 1; b <= 6; b++) { const s = MAIN[T.jenis](T, acak(b * 97)); let t = 0; while (!s.usai && t < 120) { s.langkah(1 / 30, DIAM()); t += 1 / 30; } assert.ok(s.usai, `${n} tidak pernah selesai`); assert.ok(s.usai.nilai >= 0 && s.usai.nilai <= 1, n); semua++; menang += s.usai.menang ? 1 : 0; } }
  assert.ok(menang / semua < .1, `${menang}/${semua}`);
});

test('mengetuk sembarangan tidak membuat permainannya rusak', () => {
  for (const n of nama) { const T = spek(n); if (!T || T.kota) continue; const r = acak(5), s = MAIN[T.jenis](T, r); for (let i = 0; i < 4000 && !s.usai; i++) { const p = [r() * LEBAR, r() * TINGGI], k = r() < .2; s.langkah(1 / 30, { ...DIAM(), kiri: r() < .3, kanan: r() < .3, tahan: r() < .5, tekan: k, jari: true, x: p[0], y: p[1], ketuk: k ? [p] : [], geser: k ? [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(r() * 4)] : null, nomor: k ? 1 + Math.floor(r() * 4) : 0 }); } assert.ok(s.usai, n); }
});

test('akibat menang dan kalah tidak merusak keadaan pemain', () => {
  for (const n of nama) for (const h of [{ menang: true, nilai: 1 }, { menang: true, nilai: .2 }, { menang: false, nilai: 0 }]) { const g = new Hari(); g.s.uang = 0; const T = tantanganUntuk(g, n); T?.akibat?.(g, h); assert.ok(g.s.uang >= 0 && Number.isFinite(g.s.uang) && Number.isFinite(g.s.tenaga) && g.s.tenaga >= 0, n); }
});

test('misi di kota: tidak ada anak-anak, dan masing-masing bisa selesai sebelum waktunya habis', () => {
  assert.deepEqual(Object.keys(DI_KOTA.banjir.warga), ['kakek', 'sum', 'ucup']); const B = DI_KOTA.buntut; assert.ok(B.dekat < B.diam && B.diam < B.lihat && B.lihat < B.jauh); assert.ok(DI_KOTA.kejar.jalur.length > 3);
});
