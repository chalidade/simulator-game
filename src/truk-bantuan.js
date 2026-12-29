import * as THREE from 'three';
import { FONT, makeCanvas, texture } from './bahan.js';
import { Motor } from './motor.js';

// Truk bantuan di mulut gang (quest `bansos`): berdiri di sana selama questnya terbuka, dan jadi panggung cutscene-nya.
const { sin, cos, PI, floor, hypot } = Math, cat = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: .85, ...o });
/** Truknya di trotoar, menghadap ke timur, baknya di dekat jalan masuk gang. */
export const TRUK = { x: 1.75, z: 2.02, h: PI / 2, bak: .72 };
/** Tumpukan yang sudah diturunkan: [x, z, tingkat] */
export const TUMPUKAN = [[-.62, .62, 0], [-.62, 1.0, 0], [-.17, .6, 0], [-.62, .62, 1], [-.17, .98, 0], [-.62, 1.0, 1], [-.17, .6, 1]];
export const UKURAN = [.42, .3, .34];

let bahan = null, cetak = null;
/** Kardus bantuan bertulisan. buka: tutupnya terbuka dan isinya kelihatan. */
export function kardusBantuan(buka = false) {
  if (!bahan) { const [c, x] = makeCanvas(256, 176), m = texture(c); x.fillStyle = '#b98a55'; x.fillRect(0, 0, 256, 176); x.fillStyle = '#7d5a33'; x.fillRect(0, 118, 256, 6); x.fillStyle = '#a3201f'; x.textAlign = 'center'; x.font = `44px ${FONT}`; x.fillText('BANTUAN', 128, 66, 230); x.font = `26px ${FONT}`; x.fillText('UNTUK WARGA', 128, 100, 220); m.needsUpdate = true; bahan = { muka: cat('#fff', { map: m }), polos: cat('#b98a55'), selotip: cat('#d8bd8d'), dalam: cat('#8f6a3f', { side: THREE.DoubleSide }), minyak: cat('#e3b233', { transparent: true, opacity: .85, roughness: .2 }), mi: cat('#d8452f') }; for (const b of Object.values(bahan)) b.dispose = () => {}; }      // bahannya dipakai bersama
  const [l, t, d] = UKURAN, B = bahan, g = new THREE.Group(), kotak = (a, b, c, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  if (!buka) { kotak(l, t, d, [B.polos, B.polos, B.polos, B.polos, B.muka, B.muka], 0, t / 2, 0); kotak(.055, .003, d + .002, B.selotip, 0, t + .001, 0); return g; }
  for (const [a, c, x, z, m] of [[l, .008, 0, d / 2, B.muka], [l, .008, 0, -d / 2, B.muka], [.008, d, l / 2, 0, B.polos], [.008, d, -l / 2, 0, B.polos]]) kotak(a, t, c, m, x, t / 2, z); kotak(l, .008, d, B.dalam, 0, .004, 0); for (const e of [-1, 1]) { const s = kotak(l / 2, .006, d, B.polos, e * (l / 2 + .075), t - .06, 0); s.rotation.z = -e * .95; }
  const beras = kantong(.2, .27, .13); beras.position.set(-.08, .17, -.06); g.add(beras); const botol = new THREE.Mesh(new THREE.CylinderGeometry(.036, .036, .24, 18), B.minyak); botol.position.set(.12, .14, -.07); g.add(botol); for (let i = 0; i < 3; i++) kotak(.12, .02, .09, B.mi, .07 - i * .05, .2 + i * .022, .09); return g;
}
/** Kantong plastik beras: gembung di tengah, pipih di jahitan atas dan bawahnya. */
function kantong(l, t, d) {
  if (!cetak) { const [c, x] = makeCanvas(256, 340), m = texture(c); x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, 256, 340); x.fillStyle = '#3f8a4a'; x.fillRect(0, 84, 256, 150); x.fillRect(0, 0, 256, 16); x.fillRect(0, 324, 256, 16); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `62px ${FONT}`; x.fillText('BERAS', 128, 158, 210); x.font = `34px ${FONT}`; x.fillText('2 kilo', 128, 208, 200); m.needsUpdate = true; cetak = cat('#fff', { map: m, roughness: .5 }); cetak.dispose = () => {}; }
  const geo = new THREE.BoxGeometry(l, t, d, 12, 18, 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / l * 2, v = p.getY(i) / t * 2, k = Math.sqrt(Math.max(0, (1 - u ** 4 * .9) * (1 - v ** 6 * .97))), z = p.getZ(i); p.setZ(i, z * k + Math.sign(z) * .004 * sin(u * 9 + v * 5)); p.setX(i, p.getX(i) * (1 - .06 * cos(v * PI) * .5 - .03)); } geo.computeVertexNormals(); const o = new THREE.Mesh(geo, cetak); o.castShadow = true; return o;
}
/** Satu kantong beras dua kilo, berdiri di alasnya. */
export function beras2kg() { const g = new THREE.Group(), b = kantong(.21, .29, .13); b.position.y = .145; g.add(b); return g; }

/** @param alat { scene, props, halang(kotak, ya) memasang atau melepas tabrakannya, hangatkan } */
export function buatTruk({ scene, props, halang, hangatkan }) {
  const grup = new THREE.Group(), diBak = [], diTanah = []; grup.visible = false; scene.add(grup); let motor = null; const halangan = [{ x0: TRUK.x - 2.05, x1: TRUK.x + 2, z0: TRUK.z - .82, z1: TRUK.z + .82, h: 1.9 }, { x0: -.84, x1: .06, z0: .42, z1: 1.16, h: .6 }];
  function siapkan() {
    if (motor) { motor.segarkan(); return; } motor = new Motor(props, ['pikap-bak', '#e9ecee']); grup.add(motor.object); motor.object.visible = true; motor.taruh(TRUK.x, TRUK.z, TRUK.h);
    for (let i = 0; i < 18; i++) { const b = kardusBantuan(), k = i % 6; b.position.set(TRUK.x - .28 - floor(k / 3) * .36, TRUK.bak + floor(i / 6) * UKURAN[1], TRUK.z - .45 + k % 3 * .45); b.rotation.y = -PI / 2; grup.add(b); diBak.push(b); }
    for (const [x, z, y] of TUMPUKAN) { const b = kardusBantuan(); b.position.set(x, y * UKURAN[1], z); b.rotation.y = -PI / 2 + (x * 7 + z * 3) % .12; grup.add(b); diTanah.push(b); } hangatkan?.([grup]);
  }
  return {
    grup, diBak, diTanah, get ada() { return grup.visible; },
    tampil(ya) { if (ya === grup.visible) { if (ya && motor.nama !== 'pikap-bak') { motor.segarkan(); motor.taruh(TRUK.x, TRUK.z, TRUK.h); } return; } if (ya) siapkan(); grup.visible = ya; for (const b of halangan) halang(b, ya); },
    /** Jarak titik ke truknya. */
    jarak: (x, z) => hypot(x - TRUK.x, z - TRUK.z),
  };
}
