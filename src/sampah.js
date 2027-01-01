import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Kantong plastik sampah yang terikat di atas: badannya menggembung tidak rata, lipatannya menyebar dari ikatannya, alasnya rebah di tanah.

const { sin, cos, PI, max, min } = Math;
/** @param benih angka pembeda bentuk. Ukurannya sekitar satu meter lebarnya; alasnya di 0. */
export function kantongSampah(benih = 0) {
  const N = 32, B = 16, p = [], idx = [], b = benih * 1.7;
  for (let j = 0; j <= B; j++) for (let k = 0; k < N; k++) {
    const t = j / B, u = k / N * PI * 2, atas = max(0, (t - .55) / .45), lebar = t < .8 ? .5 * sin(PI * (.25 + t * .66)) ** .7 : .5 * sin(PI * .778) ** .7 * (1 - (t - .8) / .2) ** .8 + .035;
    const lipat = (sin(u * 9 + b) * .5 + sin(u * 14 + b * 2.3) * .35 + sin(u * 23 + b) * .15) * (.02 + .16 * atas), gembung = sin(u * 2 + b) * .05 + sin(u * 3 - b * 1.3 + t * 4) * .05 + sin(u * 5 + t * 9 + b) * .025 + sin(u * 8 - t * 13) * .012, r = lebar * (1 + lipat + gembung);
    p.push(cos(u) * r, .74 * t ** .9 + (t > .15 && t < .9 ? .018 * sin(u * 6 + t * 11 + b) : 0), sin(u) * r);
    if (j) { const m = (j - 1) * N + k, n = (j - 1) * N + (k + 1) % N; idx.push(m, m + N, n, n, m + N, n + N); }
  }
  // dua ujung ikatannya
  for (const e of [-1, 1]) { const n0 = p.length / 3; for (let i = 0; i <= 5; i++) { const t = i / 5; for (let k = 0; k < 7; k++) { const u = k / 6 * PI - PI / 2; p.push(e * (.015 + t * .17 * cos(b * .2)) + sin(u) * .012, .73 + t * .13 + .035 * sin(k * 2.4 + i) * t, sin(u) * (.02 + t * .085)); if (i && k) { const m = n0 + (i - 1) * 7 + k; idx.push(m - 1, m, m + 6, m, m + 7, m + 6); } } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// [warna, x, z, tinggi alasnya, lebar, putar, miring]
const HITAM = '#17181c', KANTONG = [[HITAM, -.95, .42, 0, .62, 0, 0], [HITAM, -.42, .6, 0, .7, 1.1, 0], [HITAM, .2, .48, 0, .66, 2.3, .05], [HITAM, .78, .56, 0, .72, .6, 0], [HITAM, -.66, .2, .02, .6, 3, 0], [HITAM, .5, .24, .02, .6, 4.1, 0], [HITAM, -.1, .24, .03, .62, 5.2, 0],
  [HITAM, -.64, .4, .36, .56, 2, .22], [HITAM, .02, .42, .38, .58, .4, -.16], [HITAM, .6, .4, .38, .54, 3.6, .2], ['#b3262a', .98, .92, 0, .36, 1.4, .12], ['#dcd8cc', -.08, .98, 0, .38, .7, 0], ['#2a55a0', -.9, .88, 0, .34, 2.6, -.1], ['#dcd8cc', .3, .5, .68, .32, 4, .3], ['#b3262a', -.32, .44, .64, .3, 5, -.2]];
/** Tumpukan di satu titik, menghadap +z. a: alatBentuk di momen.js. Satu warna satu kali gambar. */
export function tumpukanSampah(a) {
  const per = new Map(), T = new THREE.Matrix4(), E = new THREE.Euler();
  KANTONG.forEach(([w, x, z, y, s, putar, miring], i) => { const g = kantongSampah(i); g.applyMatrix4(T.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(E.set(miring * .6, putar, miring)), new THREE.Vector3(s, s * .88, s))); if (!per.has(w)) per.set(w, []); per.get(w).push(g); });
  for (const [w, l] of per) { const m = new THREE.Mesh(mergeGeometries(l), a.cat(w, { roughness: w === HITAM ? .34 : .5, side: THREE.DoubleSide })); for (const g of l) g.dispose(); m.castShadow = m.receiveShadow = true; a.grup.add(m); }
  a.kotak('#a87d4c', 1.42, .16, .42, .46, .32, .36, [0, .35, 0]); a.kotak('#93693c', 1.4, .34, .43, .36, .05, .3, [.1, .7, .12]);
  for (const [x, z, r, w] of [[-1.42, .7, .5, '#a9c9c4'], [.55, 1.08, 2.1, '#a9c9c4'], [-.5, 1.16, 1.2, '#8fb08a']]) { a.tabung(w, x, .035, z, .035, .17, [PI / 2, 0, r]); a.tabung('#2a55a0', x + sin(r) * .1, .035, z - cos(r) * .1, .016, .03, [PI / 2, 0, r]); }
}
