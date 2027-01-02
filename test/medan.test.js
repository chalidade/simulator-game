import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DALAM, LEBAR, Medan, PETAK, PENUH, SATUAN, X0, Z0 } from '../src/medan.js';
import { Panjat, GAPAI, cariTepi, lantai, menghalangi } from '../src/panjat.js';
import { Bidang, buatKap } from '../src/kap.js';
import { HARTA, HINGGAP } from '../src/atap.js';

const titik = (x, y, z) => ({ x, y, z, set(a, b, c) { this.x = a; this.y = b; this.z = c; }, clone() { return titik(this.x, this.y, this.z); } });
/** Kota kosong dengan beberapa kotak: [x0, x1, z0, z1, tinggi, lapis]. */
const kota = (...l) => { const a = new Uint8Array(LEBAR * DALAM), r = new Uint8Array(LEBAR * DALAM); for (const [x0, x1, z0, z1, y, lapis = 'atas'] of l) for (let z = z0 + .1; z < z1; z += PETAK) for (let x = x0 + .1; x < x1; x += PETAK) { const k = Math.floor((z - Z0) / PETAK) * LEBAR + Math.floor((x - X0) / PETAK); if (lapis === 'atas') a[k] = y > 12.6 ? PENUH : Math.round(y / SATUAN.atas); if (y < 2.3) r[k] = Math.round(y / SATUAN.rendah); } return new Medan(a, r); };
const isi = () => { const b = gunzipSync(readFileSync(new URL('../medan/kota.bin', import.meta.url))), n = LEBAR * DALAM; for (let k = 0; k < b.length; k++) if (k % LEBAR) b[k] = b[k] + b[k - 1] & 255; return new Medan(b.subarray(0, n), b.subarray(n)); };

test('tepi atap dipegang, ditarik, lalu berdiri di atasnya', () => {
  const m = kota([-10, -6, -30, -26, 2.6]), p = titik(-8, 0, -25.6), P = new Panjat(), ke = cariTepi([m], p, Math.PI); assert.ok(ke && Math.abs(ke.y - 2.6) < .03);
  P.raih(p, ke); assert.ok(P.gantung && !P.naik); for (let i = 0; i < 20; i++) P.update(p, .05, [m]); assert.ok(P.gantung && p.y > .4 && p.y < .8 && p.z > -26.1, `${p.y} ${p.z}`);
  assert.ok(P.tarik(p)); for (let i = 0; i < 40; i++) P.update(p, .05, [m]); assert.ok(!P.sibuk && Math.abs(p.y - 2.6) < .05 && p.z < -26.2, `${p.y} ${p.z}`);
});
test('tepi dilepas: jatuh lagi ke tanah', () => {
  const m = kota([-10, -6, -30, -26, 2.6]), p = titik(-8, 0, -25.6), P = new Panjat(); P.raih(p, cariTepi([m], p, Math.PI)); for (let i = 0; i < 20; i++) P.update(p, .05, [m]); P.lepas(); for (let i = 0; i < 30; i++) P.update(p, .05, [m]); assert.ok(p.y < .01);
});
test('yang terlalu tinggi, membelakangi, atau atap yang menaungi pemain tidak bisa dipegang', () => {
  const m = kota([-10, -6, -30, -26, GAPAI + .3]), rendah = kota([-10, -6, -30, -26, 2.6]); assert.equal(cariTepi([m], titik(-8, 0, -25.6), Math.PI), null); assert.equal(cariTepi([rendah], titik(-8, 0, -25.6), 0), null); assert.equal(cariTepi([rendah], titik(-8, 0, -28), Math.PI), null);
});
test('lompatan melewati celah: selama melayang belum jatuh', () => {
  const m = kota([-10, -6, -30, -26, 4]), p = titik(-8, 4, -25.5), P = new Panjat(); P.update(p, .05, [m], true); assert.equal(p.y, 4); for (let i = 0; i < 5; i++) P.update(p, .05, [m], false); assert.ok(p.y < 4);
});
test('di atap, dinding yang lebih tinggi menahan dan lantainya tidak', () => {
  const m = kota([-10, -6, -30, -26, 4], [-6, -4, -30, -26, 6]); assert.ok(m.buntu(-5, -28, 4)); assert.ok(!m.buntu(-8, -28, 4)); assert.ok(m.lewat(-8, -28, 4)); assert.ok(!m.lewat(-5, -28, 4)); assert.equal(lantai([m], -8, -28, 4), 4);
});

// mobil sederhana: kap setinggi 0,9 dan atap setinggi 1,5
const papan = (x0, x1, z0, z1, y) => { const v = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], i = [0, 2, 1, 0, 3, 2].flatMap((k) => v[k]); return { p: { count: 6, getX: (k) => i[k * 3], getY: (k) => i[k * 3 + 1], getZ: (k) => i[k * 3 + 2] }, i: null }; }, bidang = new Bidang([papan(-.85, .85, .8, 2, .9), papan(-.85, .85, -2, .8, 1.5)]);
test('kap dan atap mobil punya tinggi sendiri, dari arah mana pun mobilnya', () => {
  for (const h of [0, .7, 2.5]) { const c = { kunci: {}, x: 5, z: 5, h, y: 0, bidang: () => bidang }, kap = buatKap(() => [c]), s = Math.sin(h), k = Math.cos(h); kap.segar(titik(5, 0, 2), new Panjat()); const [b] = kap.dekat; assert.ok(Math.abs(b.atDi(5 + s * 1.4, 5 + k * 1.4) - .9) < .04); assert.ok(Math.abs(b.atDi(5 - s, 5 - k) - 1.5) < .04); assert.equal(b.atDi(5 + k * 2, 5 - s * 2), undefined); assert.ok(!menghalangi(b, 0));
    const p = titik(5 + s * 2.35, 0, 5 + k * 2.35), ke = cariTepi(kap.dekat, p, h + Math.PI); assert.ok(ke && ke.y < 1.55 && ke.y > .85); }
});
test('mobil yang jalan membawa orang di atapnya', () => {
  const c = { kunci: {}, x: 0, z: 0, h: 0, y: 0, bidang: () => bidang }, kap = buatKap(() => [c]), P = new Panjat(), p = titik(.3, 1.5, -1); kap.segar(p, P); assert.equal(kap.diinjak, c.kunci); c.x = .2; c.z = .4; kap.segar(p, P); assert.ok(Math.abs(p.x - .5) < 1e-6 && Math.abs(p.z + .6) < 1e-6);
  c.h = Math.PI / 2; const putar = kap.segar(p, P); assert.ok(Math.abs(putar - Math.PI / 2) < 1e-6); assert.ok(Math.abs(p.x - (.2 - 1)) < 1e-6 && Math.abs(p.z - (.4 - .3)) < 1e-6);
  p.y = 0; kap.segar(p, P); assert.equal(kap.diinjak, null);
});

test('peta kota: barang di atap dan tempat hinggap burung ada di permukaannya', () => {
  const m = isi(); for (const [x, y, z] of [...HARTA.map((h) => h.di), ...HINGGAP]) { const t = lantai([m], x, z, y); assert.ok(Math.abs(t - y) < .3, `${[x, y, z]}: ${t}`); }
});
