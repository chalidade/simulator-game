import * as THREE from 'three';
import { Builder } from './bahan.js';
import { RUMAH_GANG } from './deret-data.js';
import { HP } from './perangkat.js';

// Yang membuat Gang Sempit terasa ditinggali: daun kering, sampah kecil, rumput di sela semen, tanaman rambat, dan pot yang rapat.
// Hanya hiasan, tidak ada tabrakannya. Di HP jumlahnya kira-kira separuh, dan dari jauh tidak digambar.

const TAMPAK = [0, 46];      // meter dari tengah gang
export const KERING = ['#8a5a2b', '#a9742f', '#c2923c', '#6e4a28', '#b5652c', '#cfae52', '#7d6a35'], DAUN = ['#3f6f2c', '#55863a', '#6f9c42', '#345f2b', '#86aa4a'], BUNGA = ['#c8286f', '#d94a8c', '#b81f62', '#e36aa2'];

/** Sehelai daun terlipat di tulang tengahnya: pangkal, dua titik lebar di tiap sisi, ujung. */
export const helai = (p, l, lipat = .25) => { const A = [0, 0, 0], Z = [0, -p * lipat * .3, p], K = (e, t, w) => [e * l * w, l * lipat, p * t], titik = [];
  for (const e of [1, -1]) for (const [a, c, d] of [[A, K(e, .28, .46), K(e, .66, .38)], [A, K(e, .66, .38), Z]]) titik.push(...a, ...(e > 0 ? [...c, ...d] : [...d, ...c]));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(titik, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(24).fill(.5), 2)); g.computeVertexNormals(); return g; };
/** Pengacak sendiri, supaya letak rumah dan pohon di kota tidak ikut bergeser. */
export function buatPengacak(benih) { const acak = (a = 1, b) => { benih = (benih * 16807) % 2147483647; const v = benih / 2147483647; return b === undefined ? v * a : a + v * (b - a); }; return { acak, pilih: (l) => l[Math.floor(acak(l.length))] }; }

/** Pohon di balik rumah: [x, y, z, putar, besar]. Tajuknya muncul di atas atap dan menyaring matahari. */
const POHON = [[-.9, 0, -39.6, .4, 1.3], ...(HP ? [] : [[-8.6, 0, -14.6, 1.9, 1.5], [8.2, 0, -25.6, 3.4, 1.35]])];

/** @param o { doors, pot: [x, z, besar][] } @returns { rimbun: [nama aset, x, y, z, putar, besar][], pohon } */
export function hiasGang(scene, dari, { doors, pot }) {
  const { acak, pilih } = buatPengacak(4211);
  const b = new Builder({ dari }), n = (v) => Math.round(HP ? v * .5 : v), grup = new THREE.Group();
  const dekatPintu = (x, z, r) => doors.some((d) => Math.sign(d.x) === Math.sign(x) && Math.abs(d.z - z) < r);

  // ---- di lantai: paling banyak di kaki tembok, sedikit di tengah ----
  const lantai = () => { if (acak() < .2) { const x = acak(2, 13.6), q = acak() ** 2 * 1.1; return [x, acak() < .5 ? -16.08 - q : -18.32 + q]; } return [(acak() < .5 ? -1 : 1) * (1.64 - acak() ** 2 * 1.5), acak(-35.7, -.3)]; };
  for (let i = 0; i < n(520); i++) { const [x, z] = lantai(), s = acak(.05, .105); b.add(helai(s, s * .55, acak(.1, .5)), 'leaf', pilih(KERING), x, acak(.012, .03), z, acak(-.25, .1), acak(6.3), acak(-.25, .25)); }
  const SAMPAH = [
    (x, z, a) => b.add(new THREE.CylinderGeometry(.035, .026, .1, 9, 1, true), 'gelas', '#e9efee', x, .032, z, Math.PI / 2, a, 0),                                   // gelas plastik
    (x, z, a) => b.add(new THREE.PlaneGeometry(.1, .07, 3, 2).rotateX(-Math.PI / 2), 'kemasan', pilih(['#d7263d', '#e8a21c', '#1762a8', '#2f8f5b']), x, .02, z, acak(-.2, .2), a, acak(-.2, .2)),      // bungkus kopi
    (x, z, a) => { for (let k = 0; k < 3; k++) b.add(new THREE.CylinderGeometry(.004, .004, .03, 5), 'kemasan', '#e8dcc0', x + acak(-.08, .08), .008, z + acak(-.08, .08), Math.PI / 2, a + k, 0); },      // puntung
    (x, z, a) => { const g = new THREE.IcosahedronGeometry(.07, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = 1 + .4 * Math.sin(p.getX(i) * 91 + p.getZ(i) * 67 + p.getY(i) * 53); p.setXYZ(i, p.getX(i) * q, p.getY(i) * q * .55, p.getZ(i) * q); } g.computeVertexNormals(); b.add(g, 'kemasan', pilih(['#dfe3e2', '#2b2b2e', '#c9464a']), x, .035, z, 0, a); },      // kresek
    (x, z, a) => { b.add(new THREE.CylinderGeometry(.03, .03, .15, 9), 'gelas', '#cfe3e6', x, .03, z, Math.PI / 2, a, 0); b.add(new THREE.CylinderGeometry(.013, .013, .022, 7), 'kemasan', '#1762a8', x + Math.sin(a) * .088, .03, z + Math.cos(a) * .088, Math.PI / 2, a, 0); },      // botol air
    (x, z, a) => b.add(new THREE.PlaneGeometry(.22, .3).rotateX(-Math.PI / 2), 'kemasan', '#a98457', x, .014, z, 0, a),      // kardus gepeng
  ];
  for (let i = 0; i < n(46); i++) { const [x, z] = lantai(); SAMPAH[i % SAMPAH.length](x, z, acak(6.3)); }
  for (let i = 0; i < n(150); i++) {      // rumput liar di sela semen dan tepi got
    const x = (acak() < .55 ? -1.665 : 1.665) + acak(-.02, .02), z = acak(-35.8, -.4); if (dekatPintu(x, z, .5)) continue; const t = acak(.07, .2);
    for (let k = 0; k < 5; k++) b.add(helai(t * acak(.6, 1.2), .014, .1), 'leaf', pilih(DAUN), x, 0, z + acak(-.05, .05), -acak(.8, 1.5), acak(6.3));
  }

  // ---- tanaman rambat ----
  /** Sulur menjuntai dari satu titik. bunga: seberapa banyak bunganya, 0..1 */
  const sulur = (x, y, z, panjang, bunga = 0) => {
    let a = acak(6.3), px = x, pz = z; const m = Math.ceil(panjang / (HP ? .06 : .03));
    for (let i = 0; i < m; i++) { a += acak(-.5, .5); px += Math.cos(a) * .008; pz += Math.sin(a) * .012; const mekar = acak() < bunga * (i / m + .35), s = mekar ? acak(.035, .06) : acak(.045, .085) * (1 - i / m * .35); b.add(helai(s, s * (mekar ? .9 : .7), .18), 'leaf', pilih(mekar ? BUNGA : DAUN), px + acak(-.035, .035), y - i / m * panjang + acak(-.02, .02), pz + acak(-.04, .04), acak(.3, 1.35), acak(6.3)); }
  };
  /** Semak di atas tembok atau pagar, dari [x0, z0] ke [x1, z1]. */
  const semak = ([x0, z0], [x1, z1], y, tebal, bunga = 0) => { const l = Math.hypot(x1 - x0, z1 - z0); for (let i = 0; i < n(l * 170); i++) { const t = acak(), mekar = acak() < bunga, s = mekar ? acak(.04, .065) : acak(.05, .1); b.add(helai(s, s * (mekar ? .9 : .65), .2), 'leaf', pilih(mekar ? BUNGA : DAUN), x0 + (x1 - x0) * t + acak(-tebal, tebal), y + acak() ** 1.5 * tebal * 1.6, z0 + (z1 - z0) * t + acak(-tebal, tebal), acak(-1.4, .6), acak(6.3)); } };
  const juntai = (p, q, y, jumlah, l0, l1, bunga) => { for (let i = 0; i < n(jumlah); i++) { const t = (i + acak()) / n(jumlah); sulur(p[0] + (q[0] - p[0]) * t, y + acak(-.05, .08), p[1] + (q[1] - p[1]) * t, acak(l0, l1), bunga); } };
  for (const [z0, z1] of [[-31.1, -28.9], [-25, -23.4]]) { semak([-.8, z0], [-.8, z1], 3.42, .14, .5); juntai([-.7, z0], [-.7, z1], 3.45, 20, .35, 1.1, .6); }      // bugenvil di balkon kos
  semak([-1.6, -36], [1.7, -36], 3.08, .17, .06); juntai([-1.65, -35.95], [1.65, -35.95], 3.12, 34, .2, .8, .05);      // tembok ujung gang
  semak([14.02, -20.8], [14.02, -16.2], 2.58, .15); juntai([13.97, -20.8], [13.97, -16.2], 2.6, 30, .3, 1.3, .04);      // tembok bata gang samping
  // balkon rumah kayu, selang-seling
  RUMAH_GANG.filter((r) => r.bentuk === 'kayu' && Math.abs(r.x) === 1.7).forEach((r, i) => { const s = Math.sign(r.x), x = r.x - s * .84, w = 1.3; if (i % 2) juntai([x, r.z - w], [x, r.z + w * .1], 3.4, 16, .3, .9, 0); else juntai([x, r.z], [x, r.z + w], 3.4, 16, .3, 1, .35); });

  // ---- pot dari aset, digabung di tanaman.js ----
  const JENIS = ['lidah-mertua', 'paku-hias', 'bougenville', ...(HP ? ['lidah-mertua'] : [])], rimbun = pot.map(([x, z, k], i) => [JENIS[i % JENIS.length], x, 0, z, acak(6.3), k * acak(1.1, 1.35)]);
  const terisi = [...pot.map(([x, z]) => [x, z, .42]), [1.18, -25.6, 1.3], [1.35, -23, .5], [-1.55, -23.6, .3], [1.6, -6.8, .25], [1.6, -17.4, 1.3], [1.6, -29, .25], [1.45, -14.5, 1.6], [-1.6, -1.35, .3], [1.42, -21.6, .3]];
  for (let i = 0; i < (HP ? 8 : 26); i++) for (let coba = 0; coba < 12; coba++) {      // pot tambahan, berkelompok di dekat yang sudah ada
    const [x0, z0] = pilih(pot), z = z0 + pilih([-1, 1]) * acak(.36, .8), x = Math.sign(x0) * acak(1.42, 1.52); if (Math.abs(x0) > 1.6 || z > -2.4 || z < -35.4 || dekatPintu(x, z, .72) || terisi.some(([a, c, r]) => Math.abs(a - x) < .6 && Math.abs(c - z) < r * .85)) continue;
    terisi.push([x, z, .38]); rimbun.push([pilih(JENIS), x, 0, z, acak(6.3), acak(.75, 1.2)]); break;
  }
  for (const z of [-30.7, -28.2, -26.4, -24.2]) rimbun.push([pilih(['paku-hias', 'bougenville']), -1.0, 2.66, z, acak(6.3), 1.15]);      // balkon kos
  for (const [x, z] of HP ? [[-1.3, -8.9], [1.3, -19.2]] : [[-1.3, -8.9], [-1.3, -19.0], [1.3, -8.3], [1.3, -19.2], [1.3, -28.4], [-1.3, -34.6]]) rimbun.push(['sirih-gading', x, .6, z, acak(6.3), .82]);      // tergantung di tepi kanopi

  b.material('gelas').roughness = .25; b.material('kemasan').side = THREE.DoubleSide; b.finish(grup, null);
  for (const o of [...grup.children[0].children]) if (o.name === 'bayangan' || o.castShadow) { if (o.name === 'bayangan') o.removeFromParent(); else o.castShadow = false; } else o.userData.jarak = TAMPAK;
  grup.name = 'hiasan-gang'; scene.add(grup); return { rimbun, pohon: POHON };
}
