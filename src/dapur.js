import * as THREE from 'three';
import { buatAsap, buatLidah } from './api-dapur.js';
import { bahanFoto, makeCanvas, papanFoto, texture } from './bahan.js';
import { ambilGlb } from './loader.js';
import { pose } from './people.js';

// Adegan `padam`: masuk ke dapur orang dan menutup wajan yang terbakar dengan karung basah.
// Perabotnya satu berkas, perabot/dapur.glb, disusun tools/ambil-dapur.mjs. Apinya di api-dapur.js.
const { sin, cos, PI, min, max, hypot } = Math;
let unduhan = null;
/** Perabot dapur, diunduh sekali. Kalau gagal boleh dicoba lagi. */
export const muatDapur = () => (unduhan ??= ambilGlb('perabot/dapur.glb').then(({ scene }) => {
  scene.traverse((o) => { if (!o.isMesh) return; o.userData.pinjam = true; o.castShadow = !o.material.transparent; o.receiveShadow = true; o.material.envMapIntensity = .9; if (o.material.map) o.material.map.anisotropy = 4; }); return scene;
}).catch((e) => { unduhan = null; throw e; }));

const WAJAN = [0, .885, -1.31];      // tungku kiri di rak kompornya
const lukis = (l, t, isi) => { const [c, g] = makeCanvas(l, t); isi(g, l, t); return texture(c); };
/** Pemandangan di luar jendela: tembok tetangga, atap, dan pohon, agak kabur karena jauh. Warnanya dikalikan warna langit. */
export const luarJendela = () => lukis(384, 320, (g, l, t) => {
  const s = g.createLinearGradient(0, 0, 0, t * .7); s.addColorStop(0, '#dcecf6'); s.addColorStop(1, '#ffffff'); g.fillStyle = s; g.fillRect(0, 0, l, t); g.filter = 'blur(2.5px)';
  for (let i = 0; i < 90; i++) { const a = sin(i * 12.9) * 43758.5, u = a - Math.floor(a), v = (u * 91.7) % 1; g.fillStyle = ['#4c6f3a', '#5f8546', '#3c5a30', '#7a9a55'][i % 4]; g.beginPath(); g.ellipse(l * (.62 + u * .42), t * (.2 + v * .36), 13 + v * 15, 9 + u * 11, u * 3, 0, 7); g.fill(); }
  g.fillStyle = '#c9b492'; g.fillRect(-9, t * .5, l + 18, t); g.fillStyle = '#a4553a'; g.beginPath(); g.moveTo(-9, t * .5); g.lineTo(l * .1, t * .3); g.lineTo(l * .66, t * .3); g.lineTo(l * .78, t * .5); g.fill(); g.strokeStyle = 'rgba(90,40,25,.35)'; g.lineWidth = 2; for (let i = 0; i < 24; i++) { g.beginPath(); g.moveTo(l * (.1 + i * .024), t * .3); g.lineTo(l * (-.02 + i * .034), t * .5); g.stroke(); }
  g.fillStyle = 'rgba(70,62,50,.35)'; g.fillRect(-9, t * .5, l + 18, 9); g.fillStyle = '#5a4634'; g.fillRect(l * .2, t * .6, l * .17, t * .24); g.fillStyle = '#31383c'; g.fillRect(l * .215, t * .62, l * .14, t * .2); g.fillStyle = '#9c5a44'; for (const [x, y] of [[.5, .8], [.56, .8], [.53, .84], [.6, .84], [.5, .88]]) g.fillRect(l * x, t * y, l * .05, t * .03); g.fillStyle = 'rgba(70,90,50,.4)'; g.fillRect(-9, t * .93, l + 18, t * .1);
});
const goni = () => { const m = lukis(128, 128, (g, l) => { g.fillStyle = '#6f5836'; g.fillRect(0, 0, l, l); for (let i = 0; i < 32; i++) for (let k = 0; k < 32; k++) { const v = Math.abs(sin(i * 7.3 + k * 13.1)); g.fillStyle = (i + k) % 2 ? `rgba(150,122,78,${.35 + v * .4})` : `rgba(52,39,22,${.3 + v * .35})`; g.fillRect(i * 4, k * 4, 3.4, 3.4); } }); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.repeat.set(6, 6); return new THREE.MeshStandardMaterial({ map: m, roughness: .62, side: THREE.DoubleSide }); };
/** Kain persegi yang tinggi tiap titiknya dihitung f(x, z), mendatar di y 0. */
const kain = (l, p, f, m) => { const g = new THREE.PlaneGeometry(l, p, 44, 36).rotateX(-PI / 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const [x, y, z] = f(a.getX(i), a.getZ(i)); a.setXYZ(i, x, y, z); } g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };

export function buatDapur({ L, salin, letak, ruang, taruh, kotak, cat, hero, dapur }) {
  function memadamkan() {
    const [s, g, luar] = ruang(3.4, 3.2, '#d9cdb0', '#c3b49c', .98), p = salin(hero, s), isi = dapur(), putih = bahanFoto('tile', '#dfe8e2'), semen = bahanFoto('plaster', '#cfc7b4'), kayu = bahanFoto('wood', '#8a623c'), besi = cat('#24262a', { roughness: .42, metalness: .55 }), pasang = (m, l, t, d, x, y, z) => taruh(g, papanFoto(m === kayu ? 'wood' : m === semen ? 'plaster' : 'tile', l, t, d), m, x, y, z);
    luar.map = luarJendela(); luar.needsUpdate = true;
    // meja semen berlapis ubin di kiri dan kanan kompor, dan ubin dinding di belakangnya
    for (const [x, l] of [[-.55, .62], [1.18, 1.04]]) { pasang(putih, l, .05, .62, x, .825, -1.28); pasang(semen, l - .02, .8, .54, x, .4, -1.32); for (let i = 0; i < Math.round(l / .5); i++) { const w = l / Math.round(l / .5), a = x - l / 2 + w * (i + .5); pasang(kayu, w - .07, .6, .025, a, .4, -1.04); kotak(g, .1, .015, .02, besi, a, .62, -1.018); } } pasang(putih, 3.36, .5, .015, 0, 1.0, -1.592);
    // teralis jendela dan ambangnya
    for (let i = -2; i <= 2; i++) taruh(g, new THREE.CylinderGeometry(.007, .007, 1.02, 8), besi, .98 + i * .2, 1.6, -1.545); pasang(kayu, 1.42, .035, .14, .98, 1.055, -1.54);
    // rak bumbu dan alat masak yang tergantung di bawahnya
    pasang(kayu, 1.0, .028, .19, -.46, 1.72, -1.5); for (const x of [-.86, -.06]) kotak(g, .02, .14, .15, besi, x, 1.64, -1.52);
    ['#8c3b22', '#d9a13a', '#5d6e35', '#e8dcc0', '#6b452a', '#c96a2a', '#efe6d2'].forEach((w, i) => { const x = -.88 + i * .14, h = .1 + (i * 5 % 3) * .02; taruh(g, new THREE.CylinderGeometry(.04, .04, h, 20), cat(w, { roughness: .5 }), x, 1.735 + h / 2, -1.5); taruh(g, new THREE.CylinderGeometry(.042, .042, .02, 20), cat(i % 2 ? '#b3262c' : '#d8d2c0', { roughness: .4 }), x, 1.745 + h, -1.5); });
    const perak = cat('#b9bfc3', { metalness: .85, roughness: .32 }); [[-.72, .1], [-.5, .085], [-.31, .07]].forEach(([x, r]) => { const panci = taruh(g, new THREE.CylinderGeometry(r, r * .82, .045, 28), perak, x, 1.45, -1.55); panci.rotation.x = PI / 2; kotak(g, .018, .16, .01, besi, x, 1.45 + r + .06, -1.56); }); for (const x of [-.16, -.09]) { kotak(g, .013, .24, .006, perak, x, 1.55, -1.56); taruh(g, new THREE.SphereGeometry(.032, 16, 10), perak, x, 1.42, -1.555).scale.set(1, 1.25, .3); }
    if (isi) { const q = isi.clone(); g.add(q); } else { pasang(kayu, .84, .05, .5, .2, .7, -1.28); kotak(g, .7, .12, .4, besi, .2, .8, -1.28); }
    // wajan besi dengan ikan asin di dalamnya
    const w = new THREE.Group(); w.position.set(...WAJAN); g.add(w); const lengkung = [[0, 0], [.06, .004], [.11, .024], [.15, .056], [.178, .096], [.184, .098], [.16, .056], [.115, .02], [.06, -.004], [0, -.006]].map(([x, y]) => new THREE.Vector2(x, y)); taruh(w, new THREE.LatheGeometry(lengkung, 48), cat('#1b1c1f', { roughness: .5, metalness: .5, side: THREE.DoubleSide }));
    for (const e of [-1, 1]) { const t = taruh(w, new THREE.TorusGeometry(.032, .007, 8, 20), besi, e * .2, .1, 0); t.rotation.x = PI / 2 - .2; } taruh(w, new THREE.CylinderGeometry(.128, .128, .003, 36), cat('#4a2c10', { roughness: .08 }), 0, .034, 0); [[-.04, .02, .4], [.05, -.02, -.5], [.0, .06, 1.2]].forEach(([x, z, r]) => { const i = taruh(w, new THREE.SphereGeometry(.05, 18, 12), cat('#5a3a1c', { roughness: .9 }), x, .04, z, r); i.scale.set(1.25, .22, .42); const e = taruh(w, new THREE.CylinderGeometry(.002, .026, .035, 3), cat('#3f2712', { roughness: .9 }), x - cos(r) * .072, .04, z + sin(r) * .072, r); e.rotation.set(PI / 2, 0, -r - PI / 2); });
    // dinding yang menghitam di belakang apinya
    const hangus = taruh(g, new THREE.PlaneGeometry(1.5, 1.75), new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 1, map: lukis(256, 256, (c, n) => { for (let i = 0; i < 80; i++) { const a = Math.abs(sin(i * 91.17) * 437.5) % 1, b = Math.abs(sin(i * 37.7) * 917.3) % 1, v = .9 - b * .75, x = (.5 + (a - .5) * (.25 + b * .5)) * n, r = (.08 + b * .12) * n, q = c.createRadialGradient(x, v * n, 0, x, v * n, r); q.addColorStop(0, 'rgba(20,15,12,.13)'); q.addColorStop(1, 'rgba(20,15,12,0)'); c.fillStyle = q; c.fillRect(0, 0, n, n); } }) }), WAJAN[0], 1.85, -1.578); hangus.castShadow = false;
    const [X, Y, Z] = WAJAN, lidah = buatLidah([[0, 0, -.05, .34, .62], [-.07, 0, .01, .25, .46], [.075, 0, 0, .26, .5], [.02, 0, .05, .24, .36], [-.03, 0, .08, .16, .24]]); lidah.position.set(X, Y + .03, Z); g.add(lidah);
    const asap = buatAsap({ asal: [X, Y + .42, Z], sebar: [.07, .06, .05], keluar: [.1, .28], naik: 1.35, awal: .09, akhir: .55, banyak: 34, lama: 3, warna: '#5c5650', pekat: .5 }), langit = buatAsap({ asal: [0, 2.5, -.7], sebar: [1.5, .16, .9], naik: .1, awal: .5, akhir: .8, banyak: 20, lama: 7, warna: '#6a625a', bara: '#000000', pekat: .26 }); g.add(asap, langit);
    // karungnya: menggantung di dua tangan, lalu menutupi wajannya
    const bahan = goni(), bawa = kain(.62, .7, (x, z) => { const k = z + .35, t = max(0, k - .1); return [x * (1 - t * .12), -t + .012 * sin(x * 21) * min(1, k * 4), min(k, .1) * .9 + (.05 * sin(x * 15 + k * 3) + .025 * sin(x * 31 - k * 6)) * min(1, t * 2.4)]; }, bahan), tutup = kain(.74, .7, (x, z) => { const r = hypot(x, z * 1.04), a = Math.atan2(z, x), j = max(0, r - .235); return [x * (1 - j * .75), .012 * cos(r * 11) - min(.12, j * 1.3) + .016 * sin(a * 7 + 1) * min(1, j * 14) + .004 * sin(x * 60) * sin(z * 53), z * (1 - j * .75)]; }, bahan); p.object.add(bawa); bawa.position.set(0, 1.03, .34); tutup.position.set(X, Y + .148, Z); tutup.visible = false; g.add(tutup);
    const sinar = new THREE.PointLight('#ff8a2a', 4, 5, 1.5); sinar.position.set(X, 1.28, Z + .22); s.add(sinar); letak(p, 0, .75, PI); let t = 0; const TUTUP = 2.5;
    L().gerak = (dt) => {
      t += dt; const sisa = p.position.z + .74; if (sisa > .03) p.move(0, -min(.8, sisa * 3)); else p.move(0, 0); p.position.x = 0; p.update(dt); p.heading = PI; const mati = t > TUTUP, k = mati ? max(0, 1 - (t - TUTUP) * 5) : 1; bawa.visible = !mati; tutup.visible = mati;
      lidah.visible = k > 0; lidah.scale.set(1, max(.01, k), 1); sinar.intensity = k * (3.4 + sin(t * 23) * .45 + sin(t * 13.7) * .5); asap.bara = k; asap.kuat = mati ? max(.35, 1 - (t - TUTUP) / 3) : 1; asap.terang = langit.terang = .55 + k * .35;
    };
    L().pasca = () => pose(p, t < TUTUP + .4 ? 'bawa' : 'dorong', t < TUTUP + .4 ? 1 : .5);
    return [{ lama: 3.4, dari: [1.4, 1.62, .85], ke: [1.12, 1.5, .42], lihat: [-.05, 1.05, -.95], fov: [54, 49], rasa: () => [[p, 'cemas', 1, null]] }, { lama: 2.4, dari: [1.3, 1.5, -.8], ke: [1.2, 1.52, -.76], lihat: [-.05, 1.3, -.85], fov: [58, 54], rasa: () => [[p, 'senyum', .6, null]] }];
  }
  return { padam: memadamkan };
}
