import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MEJA_BENSIN, MEJA_JAJAN } from './jajanan.js';
import { lukisBaris } from './momen.js';
import { makeCanvas, texture } from './bahan.js';

// Meja kecil di trotoar: bensin botolan dan jajanan. Satu bentuk dicetak untuk semua tempat, jadi sebelas meja tetap satu kali gambar.
const KUBUS = new THREE.BoxGeometry(1, 1, 1), warnai = (g, w) => { const c = new THREE.Color(w), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const kotak = (w, x, y, z, l, t, d) => warnai(KUBUS.clone().scale(l, t, d).translate(x, y, z), w), tabung = (w, x, y, z, r, t, r2 = r) => warnai(new THREE.CylinderGeometry(r2, r, t, 10).translate(x, y, z), w);
const meja = (kaki, atas) => [kotak(atas, 0, .72, 0, 1.24, .05, .5), kotak(kaki, 0, .3, 0, 1.08, .04, .4), ...[-.54, .54].flatMap((x) => [-.19, .19].map((z) => kotak(kaki, x, .36, z, .05, .72, .05)))];
const botol = (x, y, z, isi) => [tabung(isi, x, y + .1, z, .045, .2), tabung(isi, x, y + .225, z, .045, .05, .016), tabung('#dfe9e4', x, y + .27, z, .016, .05), tabung('#c9302c', x, y + .3, z, .02, .02)];

const bensin = () => mergeGeometries([...meja('#6b5138', '#8a6a45'), ...[-.45, -.27, -.09, .09, .27].flatMap((x, i) => botol(x, .745, i % 2 ? .06 : -.06, '#3f9d5a')), ...[-.36, 0, .36].flatMap((x) => botol(x, .32, 0, '#3f9d5a')),
  tabung('#c9302c', .47, .8, .02, .075, .1, .1), tabung('#c9302c', .47, .765, .02, .02, .06), kotak('#4b4f52', -.55, 1.15, -.2, .035, .9, .035), kotak('#4b4f52', .55, 1.15, -.2, .035, .9, .035), kotak('#1b1b2a', 0, 1.62, -.2, 1.2, .46, .03)]);
const jajan = () => mergeGeometries([...meja('#4b4f52', '#d9dcdc'), tabung('#c9ccce', -.42, .87, -.05, .09, .26, .08), tabung('#22242a', -.42, 1.02, -.05, .03, .04), ...[-.16, -.04, .08].map((x) => tabung('#f2c230', x, .8, .06, .045, .11, .06)), ...[.24, .33, .42].flatMap((x) => botol(x, .745, .08, '#8a4a1a')),
  kotak('#f4efe2', .1, .82, -.14, .5, .15, .14), kotak('#c9302c', .1, .9, -.14, .5, .015, .145), ...[-.55, .55].map((x) => kotak('#4b4f52', x, 1.45, -.2, .035, 1.5, .035)), kotak('#1762a8', 0, 2.2, .05, 1.5, .04, 1), kotak('#1b1b2a', 0, 1.62, -.2, 1.2, .46, .03)]);
const papan = (baris) => { const [c, g] = makeCanvas(348, 132); g.textAlign = 'center'; g.textBaseline = 'middle'; lukisBaris(...baris)(g, 348, 132); const map = texture(c); return new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: .22, roughness: .8 }); };

export function buatMejaJalan(scene) {
  const bahan = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55 }), muka = new THREE.PlaneGeometry(1.16, .44).translate(0, 1.62, -.18), m = new THREE.Matrix4();
  for (const [bentuk, tempat, tulisan] of [[bensin(), MEJA_BENSIN, ['#ffc914', [['BENSIN ECERAN', .5, '#a81d30'], ['buka terus, seliter kira-kira', .27, '#1b1b2a']]]], [jajan(), MEJA_JAJAN, ['#fffdf4', [['MI GELAS, TEH', .5, '#1762a8'], ['utang: lihat muka', .27, '#1b1b2a']]]]])
    for (const [g, b] of [[bentuk, bahan], [muka, papan(tulisan)]]) { const o = new THREE.InstancedMesh(g, b, tempat.length); tempat.forEach(([x, z, h], i) => o.setMatrixAt(i, m.makeRotationY(h).setPosition(x, 0, z))); o.computeBoundingSphere(); o.castShadow = b === bahan; o.receiveShadow = true; scene.add(o); }
}
