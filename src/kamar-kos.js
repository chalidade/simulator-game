import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bahanFoto, FONT, makeCanvas, papanFoto, texture } from './bahan.js';
import { ambilGlb } from './loader.js';

// Kamar kos dan lorong di depannya untuk adegan yang panggungnya terpisah dari kota. Tampilannya mengikuti kamar kos Bu Ida di kota (world.js):
// tembok krem, plint keramik merah, pintu papan hijau, dan perabot yang sama. Dinding belakang panggungnya diganti dinding berpintu.
const { PI, sin, cos } = Math, NAMA = ['kasur-busa', 'koper-lawas', 'kipas-berdiri', 'rice-cooker', 'galon-air', 'lidah-mertua', 'sirih-gading', 'ac-dinding'];
const TEMBOK = '#d9d2c0', KUSEN = '#ded8cb', DAUN = '#4e7d6a', PLINT = '#7a3b34', LEBAR = .9, TINGGI = 2.02;
let perabot = null, unduhan = null;
/** Unduh perabotnya sekali saja. Yang gagal diunduh tidak ditaruh. */
export const muatKamar = () => (unduhan ??= Promise.all(NAMA.map(async (n) => { try { return [n, (await ambilGlb(`tanaman/${n}.glb`)).scene]; } catch { return null; } })).then((l) => (perabot = Object.fromEntries(l.filter(Boolean)))));
/** Adegan yang panggungnya memakai kamar atau lorong ini. */
export const PAKAI_KAMAR = new Set(['kisah-beban-datang', 'kisah-usir', 'kisah-ketuk', 'kisah-rusak', 'kisah-slot', 'kisah-slot-temani', 'kisah-dodi-kosong', 'kisah-bocor', 'kisah-tas-foto', 'kisah-beban-kabar', 'tidur']);

const papan = (g, jenis, warna, x, y, z, l, t, d) => { const m = new THREE.Mesh(papanFoto(jenis, l, t, d), bahanFoto(jenis, warna)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const bentuk = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const polos = (color, lain) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...lain });
/** Taruh perabot. Yang belum terunduh menyusul sendiri; yang gagal diunduh: null. */
export function taruhPerabot(g, nama, x, y, z, h = 0, s = 1) {
  if (!perabot) { const n = new THREE.Group(); g.add(n); muatKamar().then(() => { if (n.parent) taruhPerabot(n, nama, x, y, z, h, s); }); return n; }
  const a = perabot[nama]; if (!a) return null; const o = a.clone(); o.position.set(x, y, z); o.rotation.y = h; o.scale.setScalar(s); o.traverse((m) => { if (m.isMesh) { m.userData.pinjam = true; m.castShadow = m.receiveShadow = true; } }); g.add(o); return o; }
const gambar = (g, l, t, x, y, z, h, isi) => { const [c, k] = makeCanvas(Math.round(l * 512), Math.round(t * 512)); k.textAlign = 'center'; k.textBaseline = 'middle'; isi(k, c.width, c.height); return bentuk(g, new THREE.PlaneGeometry(l, t).rotateY(h), polos('#fff', { map: texture(c), roughness: .7 }), x, y, z); };

/** Dinding berpintu di z, menghadap +z: kusen, lubang angin, dan daun pintu papan berengsel di kiri. Mengembalikan daunnya; putar .rotation.y ke arah negatif untuk membukanya ke +z. */
function dindingPintu(g, l, z, nomor) {
  const b = LEBAR / 2 + .06, sisi = l / 2 - b; for (const s of [-1, 1]) { papan(g, 'plaster', TEMBOK, s * (b + sisi / 2), 1.4, z - .05, sisi, 2.8, .1); papan(g, 'tile', PLINT, s * (b + sisi / 2), .21, z + .006, sisi, .42, .014); bentuk(g, new THREE.BoxGeometry(.06, 2.46, .15), polos(KUSEN, { roughness: .55 }), s * (b - .03), 1.23, z - .04); }
  papan(g, 'plaster', TEMBOK, 0, 2.63, z - .05, b * 2, .34, .1); for (const y of [2.05, 2.44]) bentuk(g, new THREE.BoxGeometry(LEBAR + .12, .05, .15), polos(KUSEN, { roughness: .55 }), 0, y, z - .04); for (let i = 0; i < 6; i++) { const k = bentuk(g, new THREE.BoxGeometry(LEBAR, .012, .07), polos(KUSEN, { roughness: .6 }), 0, 2.11 + i * .055, z - .04); k.rotation.x = -.6; }
  const daun = new THREE.Group(); daun.position.set(-LEBAR / 2, 0, z - .02); g.add(daun); const lebar = LEBAR / 6; for (let i = 0; i < 6; i++) papan(daun, 'wood', i % 2 ? DAUN : '#487663', lebar * (i + .5), .01 + TINGGI / 2, 0, lebar - .006, TINGGI, .032); for (const s of [-1, 1]) for (const y of [.28, 1.02, 1.76]) papan(daun, 'wood', '#416b5a', LEBAR / 2, y, s * .024, LEBAR - .04, .11, .016);
  const logam = polos('#c9b27a', { metalness: .75, roughness: .32 }); for (const s of [-1, 1]) { bentuk(daun, new THREE.BoxGeometry(.045, .17, .008), logam, LEBAR - .07, 1.02, s * .036); bentuk(daun, new THREE.CapsuleGeometry(.0085, .1, 4, 10).rotateZ(PI / 2), logam, LEBAR - .115, 1.05, s * .075); bentuk(daun, new THREE.CylinderGeometry(.008, .008, .045, 10).rotateX(PI / 2), logam, LEBAR - .07, 1.05, s * .055); }
  if (nomor) gambar(g, .2, .15, b + .2, 1.68, z + .008, 0, (k, w, h) => { k.fillStyle = '#1f4e8c'; k.fillRect(0, 0, w, h); k.strokeStyle = '#fff'; k.lineWidth = w * .04; k.strokeRect(w * .06, h * .08, w * .88, h * .84); k.fillStyle = '#fff'; k.font = `${h * .62}px ${FONT}`; k.fillText(nomor, w / 2, h * .54); });
  return daun;
}
/** Plint di tiga dinding lain. */
const plint = (g, l, d) => { for (const s of [-1, 1]) papan(g, 'tile', PLINT, s * (l / 2 - .004), .21, 0, .014, .42, d); papan(g, 'tile', PLINT, 0, .21, d / 2 - .004, l, .42, .014); };
/** Tabung kain: L deretan lingkar [x, y, z, lebar di z, tebal di x], tiap lingkarnya sedikit berkerut. */
function tabungKain(L, benih) {
  const N = 28, P = [], I = []; L.forEach(([x, y, z, w, t, kerut = .06], b) => { for (let i = 0; i <= N; i++) { const a = i / N * PI * 2, r = 1 + kerut * sin(a * 5 + benih + b * .35) + kerut * .5 * sin(a * 9 + benih * 2); P.push(x + sin(a) * t * r, y, z + cos(a) * w * r); if (b && i < N) { const k = (b - 1) * (N + 1) + i, m = k + N + 1; I.push(k, m, k + 1, k + 1, m, m + 1); } } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals(); return geo;
}
/** Baju di gantungan, bergantung menghadap sepanjang x: badannya mengembung, ujungnya berkerut, lengannya jatuh. */
export function bajuGantung(g, x, y, z, warna) {
  const benih = x * 31 + z * 47 + warna.charCodeAt(1), kain = polos(warna, { roughness: 1, side: THREE.DoubleSide }), n = new THREE.Group(); n.position.set(x, y, z); n.rotation.y = sin(benih) * .16; g.add(n);
  bentuk(n, tabungKain([[0, -.005, 0, .062, .034, 0], [0, -.03, 0, .1, .04, .01], [0, -.055, 0, .165, .046, .02], [0, -.1, 0, .196, .052, .03], [0, -.2, 0, .184, .056, .05], [0, -.34, 0, .18, .056, .09], [0, -.48, 0, .186, .058, .13], [0, -.6, 0, .194, .06, .17], [0, -.625, 0, .19, .056, .17]], benih), kain);
  for (const s of [-1, 1]) bentuk(n, tabungKain([[0, -.05, s * .15, .05, .036, 0], [0, -.09, s * .198, .054, .04, .03], [0, -.17, s * .222, .056, .042, .06], [0, -.27, s * .236, .058, .04, .1], [0, -.285, s * .236, .054, .036, .1]], benih + s), kain);
  bentuk(n, new THREE.TorusGeometry(.036, .009, 8, 24).rotateX(PI / 2).scale(.9, 1, 1.6), kain, 0, -.008, 0); bentuk(n, new THREE.TorusGeometry(.022, .003, 6, 14, 4.4), polos('#3a3f44'), 0, .025, 0);
}
const sandal = (g, x, z, h, warna) => { for (const s of [-1, 1]) { const n = new THREE.Group(); n.position.set(x + cos(h) * s * .065, 0, z - sin(h) * s * .065); n.rotation.y = h + s * .08; g.add(n); const alas = bentuk(n, new RoundedBoxGeometry(.092, .018, .25, 3, .008), polos(warna, { roughness: .9 }), 0, .012, 0); alas.scale.x = 1; for (const k of [-1, 1]) { const t = bentuk(n, new THREE.CylinderGeometry(.006, .006, .1, 8), polos('#22262c'), k * .022, .032, .045); t.rotation.set(1.05, 0, k * .55); } } };

/**
 * Isi kamar. s, g, luar: panggung dari ruang(l, d, ...) di kegiatan.js; pintunya di tengah dinding belakang, membuka ke dalam. Di luarnya lorong gang.
 * @returns daun pintunya
 */
export function isiKamar(g, l, d, hari = 1) {
  g.children[1].visible = false; const daun = dindingPintu(g, l, -d / 2); plint(g, l, d);
  // lorong di luar pintu: lantai, tembok seberang, dan tanaman, supaya yang terlihat bukan gelap
  papan(g, 'tile', '#9b9384', 0, -.06, -d / 2 - 1.0, l + 2, .1, 1.9); papan(g, 'plaster', '#b7a98c', 0, 1.4, -d / 2 - 1.95, l + 2, 2.8, .1); papan(g, 'tile', '#54756c', 0, .4, -d / 2 - 1.89, l + 2, .8, .02); for (const s of [-1, 1]) papan(g, 'plaster', '#a99c80', s * (l / 2 + .9), 1.4, -d / 2 - 1, .1, 2.8, 1.9);
  taruhPerabot(g, 'lidah-mertua', .62, 0, -d / 2 - 1.62, .4, .95); taruhPerabot(g, 'sirih-gading', .1, .7, -d / 2 - 1.55, 0, 1);
  // kasur di sepanjang dinding kiri, kipas di kakinya, koper dan galon di pojok, baju di dinding kanan
  if (!taruhPerabot(g, 'kasur-busa', -l / 2 + .52, .005, .55, PI, 1)) { bentuk(g, new RoundedBoxGeometry(.92, .16, 1.9, 4, .05), polos('#3f6fa3', { roughness: 1 }), -l / 2 + .52, .085, .55); }
  taruhPerabot(g, 'kipas-berdiri', -l / 2 + .3, .005, -d / 2 + .3, .7, .95); taruhPerabot(g, 'galon-air', l / 2 - .28, .005, -d / 2 + .28, -.6, 1); taruhPerabot(g, 'koper-lawas', l / 2 - .3, .005, d / 2 - .45, -PI / 2, 1);
  const rak = l / 2 - .2; papan(g, 'wood', '#a87a4a', rak, .47, -.35, .36, .03, .62); for (const a of [-.27, .27]) papan(g, 'wood', '#a87a4a', rak, .23, -.35 + a, .34, .46, .03); papan(g, 'wood', '#a87a4a', rak, .2, -.35, .34, .025, .56); taruhPerabot(g, 'rice-cooker', rak, .487, -.42, -PI / 2, 1);
  for (const [z, w] of [[-.18, '#e9e4da'], [-.12, '#7fb0c4']]) bentuk(g, new THREE.CylinderGeometry(.036, .03, .085, 20), polos(w, { roughness: .35 }), rak - .04, .53, z);
  const bx = -l / 2 + .24, bz = .55; bentuk(g, new THREE.CylinderGeometry(.008, .008, 1.1, 10).rotateX(PI / 2), polos('#55595e', { metalness: .6, roughness: .4 }), bx, 1.78, bz); for (const a of [-.5, .5]) bentuk(g, new THREE.BoxGeometry(.24, .02, .02), polos('#55595e'), -l / 2 + .12, 1.78, bz + a);
  ['#f4f4f1', '#33506b', '#7f8a4d', '#8c3f36'].forEach((w, i) => { const n = new THREE.Group(); n.position.set(bx, 0, bz - .36 + i * .24); g.add(n); n.rotation.y = -PI / 2 + (i % 2 ? .12 : -.1); bajuGantung(n, 0, 1.74, 0, w); });
  gambar(g, .36, .48, l / 4 + .22, 1.6, -d / 2 + .008, 0, (k, w, h) => { k.fillStyle = '#fff'; k.fillRect(0, 0, w, h); k.fillStyle = '#d7263d'; k.fillRect(0, 0, w, h * .3); k.fillStyle = '#fff'; k.font = `${h * .17}px ${FONT}`; k.fillText('HARI', w / 2, h * .16); k.fillStyle = '#1b1b2a'; k.font = `${h * .48}px ${FONT}`; k.fillText(String(hari), w / 2, h * .65); });
  const pijar = bentuk(g, new THREE.SphereGeometry(.05, 18, 14), new THREE.MeshBasicMaterial({ color: '#fff0cc' }), 0, 2.52, .3); pijar.castShadow = false; bentuk(g, new THREE.CylinderGeometry(.006, .006, .24, 8), polos('#22262c'), 0, 2.68, .3);
  return daun;
}
/** Lorong kos dilihat dari luar, di depan pintu kamar pemain: jendela berteralis, tanaman, dan sandal. @returns daun pintunya */
export function isiLorong(g, l, d) {
  g.children[1].visible = false; const daun = dindingPintu(g, l, -d / 2, '3'), z = -d / 2; plint(g, l, d); papan(g, 'plaster', '#2a2622', 0, 1.2, z - .9, LEBAR + .6, 2.6, .1); papan(g, 'tile', '#6f675d', 0, -.05, z - .5, LEBAR + .6, .1, .9); for (const s of [-1, 1]) papan(g, 'plaster', '#3a342c', s * .72, 1.2, z - .5, .06, 2.6, .8);
  const x = -1.38, k = polos(KUSEN, { roughness: .6 }); bentuk(g, new THREE.PlaneGeometry(.78, .86), polos('#6b5f49', { emissive: '#ffcf94', emissiveIntensity: .2, roughness: .4 }), x, 1.5, z + .006); for (const [a, b, w, h] of [[-.42, 0, .06, 1.0], [.42, 0, .06, 1.0], [0, .47, .9, .06], [0, -.47, .94, .06], [0, 0, .035, .9]]) bentuk(g, new THREE.BoxGeometry(w, h, .06), k, x + a, 1.5 + b, z + .03); for (let i = -4; i <= 4; i++) bentuk(g, new THREE.CylinderGeometry(.006, .006, .9, 8), polos('#30353a', { metalness: .5 }), x + i * .09, 1.5, z + .07);
  taruhPerabot(g, 'lidah-mertua', -.78, 0, z + .28, .5, .8); sandal(g, .66, z + .24, .15, '#3f6fa3'); 
  bentuk(g, new THREE.CylinderGeometry(.05, .085, .07, 22), polos('#e9e4d6'), 0, 2.66, z + .16); const pijar = bentuk(g, new THREE.SphereGeometry(.042, 18, 14), new THREE.MeshBasicMaterial({ color: '#fff0cc' }), 0, 2.6, z + .16); pijar.castShadow = false; return daun;
}
/** Rantang susun tiga: badan, gelang, tutup, rangka, dan pegangan. Titik nolnya di alasnya. */
export function rantang() {
  const g = new THREE.Group(), l = polos('#d5dade', { metalness: .7, roughness: .28 }), r = polos('#9aa1a7', { metalness: .8, roughness: .3 }); for (let i = 0; i < 3; i++) { bentuk(g, new THREE.CylinderGeometry(.082, .078, .066, 32), l, 0, .035 + i * .07, 0); bentuk(g, new THREE.TorusGeometry(.083, .0035, 8, 36).rotateX(PI / 2), r, 0, .068 + i * .07, 0); }
  const tutup = bentuk(g, new THREE.SphereGeometry(.083, 28, 8, 0, PI * 2, 0, PI / 2), l, 0, .208, 0); tutup.scale.y = .22; for (const s of [-1, 1]) bentuk(g, new THREE.BoxGeometry(.006, .27, .02), r, s * .09, .135, 0); bentuk(g, new THREE.TorusGeometry(.09, .005, 8, 28, PI), r, 0, .268, 0); bentuk(g, new THREE.CylinderGeometry(.011, .011, .075, 14).rotateZ(PI / 2), polos('#7a4a2e'), 0, .356, 0); return g;
}
