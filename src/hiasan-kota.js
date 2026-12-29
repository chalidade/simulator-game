import * as THREE from 'three';
import { Builder } from './bahan.js';
import { BLOK, jalanDi, petak } from './peta.js';
import { TEMBOK } from './gedung-data.js';
import { BUNGA, DAUN, KERING, buatPengacak, helai } from './hiasan-gang.js';
import { HP } from './perangkat.js';

// Daun kering, sampah kecil, rumput, dan tanaman rambat di trotoar, kaki tembok, dan gang kecil seluruh kota, serta teman untuk pot
// yang sendirian. Digabung per petak 40 meter dengan satu bahan, jadi satu petak cukup sekali gambar, dan petak yang jauh tidak digambar.

const PETAK = 40, TAMPAK = [0, 48], SAMPAH = ['#e9efee', '#d7263d', '#e8a21c', '#1762a8', '#2f8f5b', '#dfe3e2', '#a98457', '#e8dcc0'];

/**
 * @param o { solid: kotak tabrakan, pohon: [x, y, z][], pot: [x, z][], kecuali: (x, z) => boolean }
 * @returns { rimbun: [nama aset, x, y, z, putar, besar][] }
 */
export function hiasKota(scene, dari, { solid, pohon, pot, kecuali }) {
  const { acak, pilih } = buatPengacak(90217), petakDi = new Map(), kisi = new Map(), banyak = HP ? .3 : 1;
  for (const o of solid) for (let i = Math.floor((o.x0 - 1) / 8); i <= Math.floor((o.x1 + 1) / 8); i++) for (let j = Math.floor((o.z0 - 1) / 8); j <= Math.floor((o.z1 + 1) / 8); j++) { const k = i * 1000 + j; if (!kisi.has(k)) kisi.set(k, []); kisi.get(k).push(o); }
  const isi = (x, z, r = 0) => (kisi.get(Math.floor(x / 8) * 1000 + Math.floor(z / 8)) ?? []).find((o) => x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r);
  const taruh = (g, warna, x, y, z, rx, ry, rz) => { const k = `${Math.floor(x / PETAK)},${Math.floor(z / PETAK)}`; if (!petakDi.has(k)) petakDi.set(k, new Builder({ dari })); petakDi.get(k).add(g, 'leaf', warna, x, y, z, rx, ry, rz); };
  const daun = (x, z) => { if (isi(x, z) || kecuali(x, z)) return; const s = acak(.07, .14); taruh(helai(s, s * .55, acak(.1, .5)), pilih(KERING), x, (jalanDi(x, z) ? -.12 : 0) + acak(.012, .03), z, acak(-.25, .1), acak(6.3), acak(-.25, .25)); };
  const sampah = (x, z) => { if (isi(x, z) || kecuali(x, z)) return; const w = acak(.05, .13); taruh(new THREE.PlaneGeometry(w, w * acak(.6, 1.1), 2, 1).rotateX(-Math.PI / 2), pilih(SAMPAH), x, (jalanDi(x, z) ? -.12 : 0) + .02, z, acak(-.25, .25), acak(6.3), acak(-.25, .25)); };
  const rumput = (x, z, t = acak(.07, .22)) => { if (isi(x, z) || kecuali(x, z)) return; for (let k = 0; k < (HP ? 3 : 5); k++) taruh(helai(t * acak(.6, 1.2), .016, .1), pilih(DAUN), x + acak(-.05, .05), 0, z + acak(-.05, .05), -acak(.8, 1.5), acak(6.3)); };

  // tepi jalan: jalur trotoar 1,5 meter di keliling tiap blok. a: sepanjang jalan, m: dari bibir jalan ke arah tembok
  for (const [x0, x1, z0, z1] of BLOK) for (const [sisi, l] of [[0, x1 - x0], [1, x1 - x0], [2, z1 - z0], [3, z1 - z0]]) {
    const di = (a, m) => (sisi === 0 ? [x0 + a, z0 + m] : sisi === 1 ? [x0 + a, z1 - m] : sisi === 2 ? [x0 + m, z0 + a] : [x1 - m, z0 + a]);
    for (let i = 0; i < l * 5 * banyak; i++) { const q = acak() ** 2; daun(...di(acak(l), acak() < .4 ? -.04 - q * .5 : 1.48 - q * 1.3)); }
    for (let i = 0; i < l * .22 * banyak; i++) sampah(...di(acak(l), acak() < .5 ? -.05 - acak(.35) : acak(.1, 1.45)));
    for (let i = 0; i < l * .8 * banyak; i++) { const a = acak(l), [x, z] = di(a, 1.47), [p, q] = di(a, 2.1); if (isi(p, q)?.h > 1.2) rumput(x, z); }
  }
  for (const [x0, x1, z0, z1] of petak().gang) { const mendatar = x1 - x0 > z1 - z0, l = mendatar ? x1 - x0 : z1 - z0, w = mendatar ? z1 - z0 : x1 - x0, di = (a, m) => (mendatar ? [x0 + a, z0 + m] : [x0 + m, z0 + a]); for (let i = 0; i < l * 4 * banyak; i++) { const q = acak() ** 2 * w * .5, a = acak(l), m = acak() < .5 ? .05 + q : w - .05 - q; i % 5 ? daun(...di(a, m)) : i % 2 ? rumput(...di(a, acak() < .5 ? .06 : w - .06)) : sampah(...di(a, m)); } }
  for (const [x, , z] of pohon) { for (let i = 0; i < 34 * banyak; i++) { const a = acak(6.3), r = .3 + Math.sqrt(acak()) * 2.3; daun(x + Math.cos(a) * r, z + Math.sin(a) * r); } for (let i = 0; i < 9 * banyak; i++) { const a = acak(6.3), r = acak(.24, .4); if (!isi(x + Math.cos(a) * r, z + Math.sin(a) * r)) rumput(x + Math.cos(a) * r, z + Math.sin(a) * r, acak(.12, .3)); } }

  // tanaman rambat di atas tembok pembatas
  if (!HP) TEMBOK.forEach(([x0, x1, z0, z1, h], n) => {
    if (Math.min(x1 - x0, z1 - z0) > 1 || h > 3.5) return; const datar = x1 - x0 > z1 - z0, l = datar ? x1 - x0 : z1 - z0, bunga = n % 3 ? .05 : .4;
    for (let a = acak(.4); a < l; a += acak(.12, .5)) { const p = datar ? x0 + a : z0 + a, sisi = acak() < .5 ? -.06 : .06, t = datar ? (sisi < 0 ? z0 : z1) + sisi : (sisi < 0 ? x0 : x1) + sisi, panjang = acak(.2, h * .55);
      for (let y = h + .08; y > h - panjang; y -= .045) { const mekar = acak() < bunga, s = mekar ? acak(.04, .065) : acak(.05, .1), u = p + acak(-.09, .09), v = t + acak(-.03, .03); taruh(helai(s, s * .75, .18), pilih(mekar ? BUNGA : DAUN), datar ? u : v, y, datar ? v : u, acak(.3, 1.35), acak(6.3)); } }
  });

  const akar = new THREE.Group(); akar.name = 'hiasan-kota';
  for (const b of petakDi.values()) { b.finish(akar, dari); for (const m of akar.children.at(-1).children) { m.castShadow = false; m.userData.jarak = TAMPAK; } }
  scene.add(akar);

  // ---- pot: yang tadinya sendirian ditemani satu sampai tiga pot lain, berjajar di tembok yang sama ----
  const JENIS = ['lidah-mertua', 'paku-hias', 'bougenville'], rimbun = pot.map(([x, z], i) => [JENIS[Math.abs(Math.round(x * 7 + z * 13) + i) % 3], x, 0, z, x + z, 1.05]);
  if (!HP) for (const [x, z] of pot) {
    const datar = !!(isi(x, z - .45) ?? isi(x, z + .45)), arah = pilih([-1, 1]); let j = 0;
    for (let k = 0, n = 1 + Math.floor(acak(3)); k < n; k++) { j += acak(.38, .56); const p = datar ? x + arah * j : x, q = datar ? z : z + arah * j; if (isi(p, q, .14) || jalanDi(p, q, .25) || kecuali(p, q)) break; rimbun.push([pilih(JENIS), p, 0, q, acak(6.3), acak(.75, 1.25)]); }
  }
  // pot di sudut muka bangunan yang menempel ke trotoar; di sudut supaya tidak menutupi pintu
  const diTrotoar = (x, z) => BLOK.some(([x0, x1, z0, z1]) => { const d = Math.min(x - x0, x1 - x, z - z0, z1 - z); return d > .9 && d < 2.4; });
  for (const o of solid) { if (o.h < 2.5) continue; const l = o.x1 - o.x0, t = o.z1 - o.z0;
    for (const [panjang, di] of [[l, (a) => [o.x0 + a, o.z0 - .24]], [l, (a) => [o.x0 + a, o.z1 + .24]], [t, (a) => [o.x0 - .24, o.z0 + a]], [t, (a) => [o.x1 + .24, o.z0 + a]]]) { if (panjang < 3) continue;
      for (const arah of [1, -1]) { if (acak() > (HP ? .15 : .5)) continue; let j = .3; for (let k = 0, n = HP ? 1 : 1 + Math.floor(acak(3)); k < n; k++) { const [x, z] = di(arah > 0 ? j : panjang - j); j += acak(.36, .5); if (isi(x, z, .12) || !diTrotoar(x, z) || jalanDi(x, z, .25) || kecuali(x, z)) break; rimbun.push([pilih(JENIS), x, 0, z, acak(6.3), acak(.7, 1.3)]); } } } }
  return { rimbun };
}
