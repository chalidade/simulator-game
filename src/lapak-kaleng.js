import * as THREE from 'three';
import { bahanFoto, board, FONT } from './bahan.js';
import { gabungkan, lintasan } from './tantangan-luar.js';

// Lapak tembak kaleng di pinggir lapangan masjid, buka sore sampai malam. Bentuk yang sama dipakai di kota dan di panggung mainnya.
/** Tempat pemainnya berdiri, menghadap ke lapaknya. */
export const LAPAK_KALENG = { x: -3, z: -58, h: Math.PI, jam: [17, 22] };
const bahan = (color, lain) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...lain }), PI = Math.PI;
const benda = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, kubus = (g, l, t, d, m, x, y, z) => benda(g, new THREE.BoxGeometry(l, t, d), m, x, y, z);
const WARNA = ['#c8232c', '#1f6fb5', '#2f9d58', '#e0a21c'];
let rangka, CETAK;
/** Rangka lapaknya. Titik nolnya tempat pemain berdiri, lapaknya di arah +z. */
function bentuk() {
  const n = new THREE.Group(), kayu = bahanFoto('wood', '#a87a4a'), tua = bahanFoto('wood', '#6f4a2c'), merah = bahan('#c8232c', { side: THREE.DoubleSide }), putih = bahan('#f4efe2', { side: THREE.DoubleSide });
  for (const x of [-1.75, 1.75]) for (const z of [1, 3]) kubus(n, .08, 2.7, .08, tua, x, 1.35, z); kubus(n, 3.5, .06, .5, kayu, 0, .98, 1); for (let i = 0; i < 7; i++) kubus(n, .5, .94, .03, i % 2 ? merah : putih, -1.5 + i * .5, .48, .8);
  // rak tiga tingkat, dan kain di belakangnya
  for (const y of [1.02, 1.42, 1.83]) { kubus(n, 3.3, .035, .2, kayu, 0, y, 2.66); } for (const x of [-1.62, 1.62]) kubus(n, .05, 2, .2, tua, x, 1, 2.66); kubus(n, 3.5, 2.6, .03, bahan('#3f7cbd', { roughness: .95 }), 0, 1.3, 3.02); for (const e of [-1, 1]) kubus(n, .03, 1.7, 2, bahan('#5590cc', { roughness: .95 }), e * 1.75, 1.85, 2);
  // atap terpal bergaris
  for (let i = 0; i < 8; i++) { const s = kubus(n, .47, .03, 2.7, i % 2 ? merah : putih, -1.645 + i * .47, 2.74, 1.9); s.rotation.x = .1; kubus(n, .47, .2, .02, i % 2 ? putih : merah, -1.645 + i * .47, 2.75, .56); }
  // hadiah yang digantung: boneka dan bola
  for (const [i, x] of [-1.45, -1.15, 1.15, 1.45].entries()) { const w = bahan(['#d9973f', '#e58fb0', '#7fb3d8', '#d9973f'][i], { roughness: 1 }), y = 2.2; benda(n, new THREE.SphereGeometry(.11, 18, 14), w, x, y, 1.12); benda(n, new THREE.SphereGeometry(.085, 18, 14), w, x, y + .17, 1.12); for (const e of [-1, 1]) { benda(n, new THREE.SphereGeometry(.032, 10, 8), w, x + e * .06, y + .245, 1.12); benda(n, new THREE.SphereGeometry(.04, 10, 8), w, x + e * .11, y + .03, 1.09); benda(n, new THREE.SphereGeometry(.045, 10, 8), w, x + e * .06, y - .11, 1.08); benda(n, new THREE.SphereGeometry(.011, 8, 6), bahan('#1b1d22'), x + e * .03, y + .19, 1.04); } }
  const lampu = new THREE.MeshBasicMaterial({ color: '#ffe3a1' }); for (let i = 0; i < 9; i++) benda(n, new THREE.SphereGeometry(.035, 10, 8), lampu, -1.6 + i * .4, 2.5 - Math.sin(i / 8 * PI) * .12, .62).castShadow = false;
  return n;
}
function kalengCetak() { return CETAK ??= WARNA.map((w) => { const g = new THREE.Group(); benda(g, new THREE.CylinderGeometry(.062, .062, .2, 24), bahan(w, { roughness: .35, metalness: .2 }), 0, .1, 0); benda(g, new THREE.CylinderGeometry(.0625, .0625, .06, 24), bahan('#f3efe2', { roughness: .4 }), 0, .1, 0); for (const y of [.003, .2]) benda(g, new THREE.CylinderGeometry(.056, .06, .008, 24), bahan('#b9bec3', { metalness: .25, roughness: .4 }), 0, y, 0); return gabungkan(g); }); }
export const kaleng = (i) => kalengCetak()[i % 4].clone();
/** Senapan mainan berpeluru gabus. Larasnya ke +z, titik nolnya di atas pelatuk. */
export function senapan() { const g = new THREE.Group(), kayu = bahanFoto('wood', '#8a4f28'), besi = bahan('#3b4046', { metalness: .6, roughness: .4 }); kubus(g, .035, .09, .3, kayu, 0, -.045, -.2).rotation.x = .16; kubus(g, .04, .055, .34, kayu, 0, -.02, .14); benda(g, new THREE.CylinderGeometry(.013, .013, .62, 14).rotateX(PI / 2), besi, 0, .02, .36); benda(g, new THREE.TorusGeometry(.026, .004, 8, 18).rotateY(PI / 2), besi, 0, -.06, .02); kubus(g, .005, .022, .008, besi, 0, .042, .66); benda(g, new THREE.CylinderGeometry(.017, .017, .03, 12).rotateX(PI / 2), bahan('#d8232c'), 0, .02, .67); return g; }
/** Pasang lapaknya di induk ini. Mengembalikan garis dari pemain ke lapaknya. */
export function pasangLapak(induk, isi = false) {
  rangka ??= gabungkan(bentuk()); const n = rangka.clone(), { x, z, h } = LAPAK_KALENG, T = lintasan(x, z, h); n.position.set(...T.at(0)); n.rotation.y = h; induk.add(n);
  const papan = board(3.3, .46, (c, l, t) => { c.fillStyle = '#ffc917'; c.fillRect(0, 0, l, t); c.fillStyle = '#c8232c'; c.font = `${t * .66}px ${FONT}`; c.fillText('TEMBAK KALENG', l / 2, t * .55, l * .92); }, 200); papan.position.set(0, 3.02, .6); papan.rotation.y = PI; n.add(papan);
  if (isi) for (const [r, y] of [1.038, 1.438, 1.848].entries()) for (let i = 0; i < 5; i++) { const k = kaleng(i + r); k.position.set(-1.2 + i * .6 + r * .05, y, 2.62); n.add(k); } return { T, n };
}
/** Lapaknya di kota: muncul sore, bubar malam, dan tidak pernah di depan mata pemain. @param alat { scene, hero, halang, hangatkan } */
export function buatLapakKaleng({ scene, hero, halang, hangatkan }) {
  const grup = new THREE.Group(), { x, z } = LAPAK_KALENG, kotak = { x0: x - 1.85, x1: x + 1.85, z0: z - 3.1, z1: z - .75, h: 2.8 }; grup.visible = false; scene.add(grup); let siap = null;
  return { grup, tampil(ya) {
    if (ya === grup.visible || Math.hypot(hero.position.x - x, hero.position.z - z) < 14 && siap) return; if (ya && !siap) { siap = 'muat'; const { n } = pasangLapak(grup, true); const satu = gabungkan(n); satu.position.copy(n.position); satu.rotation.copy(n.rotation); grup.clear(); grup.add(satu); grup.visible = false; Promise.resolve(hangatkan?.([grup])).catch(() => {}).then(() => { siap = 'ya'; }); return; }
    if (siap !== 'ya') return; grup.visible = ya; halang(kotak, ya);
  } };
}
