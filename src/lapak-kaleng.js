import * as THREE from 'three';
import { FONT, makeCanvas, texture } from './bahan.js';
import { boneka } from './boneka.js';
import { sela } from './sela.js';
import { gabungkan, lintasan } from './tantangan-luar.js';

// Lapak tembak kaleng di pinggir lapangan masjid, buka sore sampai malam. Bentuk yang sama dipakai di kota dan di panggung mainnya.
// Semua permukaannya dilukis sendiri dan sedikit menyala, supaya kelihatan diterangi lampunya tanpa menambah lampu di kota.
/** Tempat pemainnya berdiri, menghadap ke lapaknya. */
export const LAPAK_KALENG = { x: -3, z: -58, h: Math.PI, jam: [17, 22] };
const { sin, cos, PI, abs, min } = Math, SIMPAN = new Map(), sekali = (k, f) => { if (!SIMPAN.has(k)) SIMPAN.set(k, f()); return SIMPAN.get(k); };
const benda = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; o.userData.pinjam = true; g.add(o); return o; };
const dadu = (benih) => { let n = benih; return () => (n = n * 16807 % 2147483647) / 2147483647; };
/** Bahan dari lukisan. nyala: seberapa terang kena cahaya lampu hias. */
const lukis = (nama, l, t, f, { nyala = .3, ...lain } = {}) => sekali(nama, () => { const [c, x] = makeCanvas(l, t); f(x, l, t, dadu(nama.length * 977 + 13)); const map = texture(c, true); return new THREE.MeshStandardMaterial({ map, roughness: .85, emissive: '#ffd9a0', emissiveMap: map, emissiveIntensity: nyala, ...lain }); });
const serat = (x, l, t, a, n = 260, gelap = 'rgba(50,26,10,', terang = 'rgba(255,214,160,') => { for (let i = 0; i < n; i++) { const y = a() * t, p = l * (.15 + a() * .85), q = a() * l - p / 2; x.strokeStyle = `${a() < .65 ? gelap : terang}${.04 + a() * .16})`; x.lineWidth = .6 + a() * 2; x.beginPath(); x.moveTo(q, y); x.bezierCurveTo(q + p * .3, y + (a() - .5) * 9, q + p * .6, y + (a() - .5) * 9, q + p, y + (a() - .5) * 7); x.stroke(); } };
const kayu = () => lukis('kayu', 1024, 512, (x, l, t, a) => { x.fillStyle = '#a86a36'; x.fillRect(0, 0, l, t); for (let i = 0; i < 4; i++) { x.fillStyle = `rgba(${a() < .5 ? '60,28,8' : '255,196,120'},${.05 + a() * .12})`; x.fillRect(0, i * t / 4, l, t / 4); } serat(x, l, t, a, 620); for (let i = 0; i < 5; i++) { const p = a() * l, q = a() * t; for (let r = 13; r > 1; r -= 2.5) { x.strokeStyle = 'rgba(62,30,10,.4)'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(p, q, r * 2, r, 0, 0, 7); x.stroke(); } } for (let i = 1; i < 4; i++) { x.fillStyle = 'rgba(30,14,4,.75)'; x.fillRect(0, i * t / 4 - 2, l, 4); x.fillStyle = 'rgba(255,220,170,.22)'; x.fillRect(0, i * t / 4 + 2, l, 2); } }, { roughness: .6, nyala: .2 });
/** Papan belakang: papan kayu dicat biru tua bergambar sinar, dengan cat terkelupas dan bekas peluru. */
const latar = () => lukis('latar', 2048, 1280, (x, l, t, a) => {
  const cx = l / 2, cy = t * .52; x.fillStyle = '#123a52'; x.fillRect(0, 0, l, t); for (let i = 0; i < 28; i += 2) { x.fillStyle = '#1b5570'; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, l, i / 28 * PI * 2, (i + 1) / 28 * PI * 2); x.fill(); }
  const bintang = (p, q, r, w) => { x.fillStyle = w; x.beginPath(); for (let i = 0; i < 10; i++) { const b = -PI / 2 + i * PI / 5, s = i % 2 ? r * .42 : r; x.lineTo(p + cos(b) * s, q + sin(b) * s); } x.fill(); }; for (let i = 0; i < 34; i++) bintang(70 + i % 9 * 238 + (Math.floor(i / 9) % 2) * 118, 90 + Math.floor(i / 9) * 330, 17 + i % 3 * 6, i % 4 ? 'rgba(238,186,78,.72)' : 'rgba(244,230,200,.6)');
  x.strokeStyle = '#e2ab3d'; x.lineWidth = 16; x.strokeRect(30, 30, l - 60, t - 60); x.strokeStyle = '#a5282a'; x.lineWidth = 8; x.strokeRect(52, 52, l - 104, t - 104);
  for (let i = 0; i < 13; i++) { const p = i * l / 13; x.fillStyle = `rgba(${a() < .5 ? '0,0,0' : '255,240,210'},${a() * .09})`; x.fillRect(p, 0, l / 13, t); x.fillStyle = 'rgba(4,12,18,.7)'; x.fillRect(p - 2, 0, 4, t); x.fillStyle = 'rgba(200,230,240,.16)'; x.fillRect(p + 2, 0, 2, t); for (const q of [26, t * .5, t - 26]) { x.fillStyle = 'rgba(10,14,18,.8)'; x.beginPath(); x.arc(p + 20, q, 4, 0, 7); x.fill(); } }
  x.save(); x.translate(l, 0); x.rotate(PI / 2); serat(x, t, l, a, 700, 'rgba(3,16,26,', 'rgba(170,214,226,'); x.restore(); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(150,130,104,${.12 + a() * .25})`; x.beginPath(); x.ellipse(a() * l, a() * t, 1 + a() * 5, 4 + a() * 20, 0, 0, 7); x.fill(); } for (let i = 0; i < 46; i++) { const p = l * (.1 + a() * .8), q = t * (.12 + a() * .55); x.fillStyle = 'rgba(4,10,16,.6)'; x.beginPath(); x.arc(p, q, 3 + a() * 2, 0, 7); x.fill(); }
  const g = x.createRadialGradient(cx, t * .32, t * .15, cx, t * .5, l * .62); g.addColorStop(0, 'rgba(255,206,130,.3)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,4,12,.62)'); x.fillStyle = g; x.fillRect(0, 0, l, t);
}, { nyala: .42 });
/** Terpal bergaris merah dan krem: anyaman, jahitan, dan noda. Lebarnya empat pasang garis. */
const terpal = () => lukis('terpal', 1024, 1024, (x, l, t, a) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#e6d8ba' : '#981d26'; x.fillRect(i * l / 8, 0, l / 8 + 1, t); x.setLineDash([9, 7]); x.strokeStyle = i % 2 ? 'rgba(120,70,40,.55)' : 'rgba(255,220,190,.4)'; x.lineWidth = 2; x.beginPath(); x.moveTo(i * l / 8 + 7, 0); x.lineTo(i * l / 8 + 7, t); x.stroke(); } x.setLineDash([]); for (let i = 0; i < l; i += 4) { x.fillStyle = `rgba(0,0,0,${.035 + a() * .05})`; x.fillRect(i, 0, 2, t); x.fillStyle = `rgba(255,255,255,${.02 + a() * .05})`; x.fillRect(0, i, l, 2); } for (let i = 0; i < 40; i++) { const p = a() * l, q = a() * t, r = 30 + a() * 130, g = x.createRadialGradient(p, q, 0, p, q, r); g.addColorStop(0, `rgba(84,52,28,${.05 + a() * .09})`); g.addColorStop(1, 'rgba(84,52,28,0)'); x.fillStyle = g; x.fillRect(p - r, q - r, r * 2, r * 2); } const g = x.createLinearGradient(0, 0, 0, t); g.addColorStop(0, 'rgba(255,190,110,.12)'); g.addColorStop(.35, 'rgba(40,10,10,.06)'); g.addColorStop(1, 'rgba(24,8,14,.5)'); x.fillStyle = g; x.fillRect(0, 0, l, t); }, { side: THREE.DoubleSide, nyala: .2, roughness: .95 });
const papanNama = () => lukis('papan', 2048, 384, (x, l, t, a) => { x.fillStyle = '#a81f26'; x.fillRect(0, 0, l, t); serat(x, l, t, a, 200, 'rgba(50,4,4,', 'rgba(255,160,140,'); x.strokeStyle = '#f0b93f'; x.lineWidth = 22; x.strokeRect(20, 20, l - 40, t - 40); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `236px ${FONT}`; x.lineJoin = 'round'; x.strokeStyle = '#4c0c10'; x.lineWidth = 34; x.strokeText('TEMBAK KALENG', l / 2 + 7, t * .53 + 9, l * .84); const g = x.createLinearGradient(0, 80, 0, 310); g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#ffb92e'); x.fillStyle = g; x.fillText('TEMBAK KALENG', l / 2, t * .53, l * .84); }, { nyala: .6 });
const papanHarga = () => lukis('harga', 512, 384, (x, l, t, a) => { x.fillStyle = '#23302a'; x.fillRect(0, 0, l, t); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(230,240,230,${a() * .035})`; x.fillRect(a() * l, a() * t, 60 + a() * 160, 12 + a() * 30); } x.strokeStyle = '#a86a36'; x.lineWidth = 30; x.strokeRect(0, 0, l, t); x.textAlign = 'center'; x.fillStyle = '#ffe9b8'; x.font = `92px ${FONT}`; x.fillText('Rp5 ribu', l / 2, 150, 420); x.fillStyle = '#f4f1e6'; x.font = `56px ${FONT}`; x.fillText('13 peluru', l / 2, 228, 420); x.fillText('8 kaleng, menang!', l / 2, 304, 420); }, { nyala: .4 });
/** Empat label kaleng dan logamnya, dalam satu gambar: tiap label seperempat lebar, logamnya di jalur paling bawah. */
const LABEL = [['SARDEN', 'saus tomat', '#c4272d', '#ffd75a'], ['SUSU', 'kental manis', '#1d64ae', '#ffffff'], ['KORNET', 'sapi pilihan', '#1f8a4c', '#fff0b8'], ['NANAS', 'potong segar', '#e49a16', '#7d1f16']];
const kulitKaleng = () => lukis('kaleng', 2048, 640, (x, l, t, a) => {
  const L = l / 4, H = 512; LABEL.forEach(([n, k, w, h], i) => { x.save(); x.beginPath(); x.rect(i * L, 0, L, H); x.clip(); x.translate(i * L, 0); x.fillStyle = w; x.fillRect(0, 0, L, H); for (const e of [0, 1]) { const p = L * (.25 + e * .5); x.fillStyle = '#fbf2dc'; x.beginPath(); x.ellipse(p, H * .47, L * .215, H * .3, 0, 0, 7); x.fill(); x.strokeStyle = h; x.lineWidth = 9; x.stroke(); x.textAlign = 'center'; x.fillStyle = w; x.font = `72px ${FONT}`; x.fillText(n, p, H * .47, L * .37); x.fillStyle = '#4a342a'; x.font = `30px ${FONT}`; x.fillText(k, p, H * .57, L * .34); x.fillStyle = h; x.beginPath(); x.arc(p, H * .29, 18, 0, 7); x.fill(); } for (const y of [.035, .9]) { x.fillStyle = h; x.fillRect(0, H * y, L, H * .055); } x.restore(); });
  for (let i = 0; i < 9; i++) { const y = 40 + i * 52; x.fillStyle = 'rgba(0,0,0,.13)'; x.fillRect(0, y, l, 9); x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(0, y + 9, l, 7); } for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(226,226,220,${.25 + a() * .5})`; x.beginPath(); x.ellipse(a() * l, a() * H, 1 + a() * 6, 1 + a() * 3, a() * 3, 0, 7); x.fill(); }
  const g = x.createLinearGradient(0, 0, l, 0); for (let i = 0; i <= 32; i++) g.addColorStop(i / 32, i % 2 ? '#8e959b' : '#e9ecee'); x.fillStyle = g; x.fillRect(0, H, l, t - H);
}, { nyala: .3, roughness: .34, metalness: .15 });
const WARNA_LAMPU = '#ffdf9c', lampuNyala = () => sekali('lampu', () => new THREE.MeshBasicMaterial({ color: WARNA_LAMPU })), sinar = () => sekali('sinar', () => { const [c, x] = makeCanvas(128), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,130,.85)'); g.addColorStop(.25, 'rgba(255,176,80,.3)'); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }); });
const hitam = () => sekali('hitam', () => new THREE.MeshStandardMaterial({ color: '#23262a', roughness: .5 }));
/** Balok kayu dengan seratnya searah sisi terpanjang. */
function balok(g, l, t, d, m, x, y, z, ulang = 1.1) { const q = new THREE.BoxGeometry(l, t, d), P = q.attributes.position, N = q.attributes.normal, U = q.attributes.uv, tegak = t > l && t > d; for (let i = 0; i < P.count; i++) { const [a, b, c] = [P.getX(i), P.getY(i), P.getZ(i)], nx = abs(N.getX(i)) > .5, ny = abs(N.getY(i)) > .5, u = tegak ? b : nx ? c : a, v = tegak ? nx ? c : a : ny ? c : b; U.setXY(i, u / ulang + x * .37 + z * .2, v / ulang * 2 + y * .31); } return benda(g, q, m, x, y, z); }
/** Rangkaian lampu yang menggantung dari satu titik ke titik lain. */
function untaian(g, dari, ke, n, turun, besar = .03) { const A = new THREE.Vector3(...dari), B = new THREE.Vector3(...ke), di = (k) => A.clone().lerp(B, k).add(new THREE.Vector3(0, -turun * 4 * k * (1 - k), 0)); benda(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => di(i / 12))), 24, .005, 5), hitam()).castShadow = false; for (let i = 0; i < n; i++) { const p = di((i + .5) / n); benda(g, new THREE.CylinderGeometry(.012, .014, .035, 10), hitam(), p.x, p.y - .015, p.z).castShadow = false; benda(g, new THREE.SphereGeometry(besar, 14, 10).scale(1, 1.2, 1), lampuNyala(), p.x, p.y - .03 - besar, p.z).castShadow = false; const s = benda(g, new THREE.PlaneGeometry(besar * 9, besar * 9), sinar(), p.x, p.y - .03 - besar, p.z - .02); s.castShadow = s.receiveShadow = false; } }
/** Lembar terpal dari f(u, v) yang memberi titiknya; garis-garisnya menurut u. */
function kain(g, f, garis, nu = 48, nv = 12) { const q = new THREE.PlaneGeometry(1, 1, nu, nv), P = q.attributes.position, U = q.attributes.uv; for (let i = 0; i < P.count; i++) { const u = U.getX(i), v = U.getY(i); P.setXYZ(i, ...f(u, v)); U.setXY(i, u * garis / 8, v); } q.computeVertexNormals(); return benda(g, q, terpal()); }
/** Boneka hadiahnya: jenis, warna bulu, warna pita. */
const HADIAH = [['beruang', '#9a6233', '#c8232c'], ['kelinci', '#efe6da', '#2f7fb8'], ['beruang', '#e08aa6', '#ffffff'], ['beruang', '#d9b27a', '#2f8a55'], ['kelinci', '#b9b3c4', '#d8427a'], ['beruang', '#5b4030', '#f0b93f']];
const rangka = {};
/** Rangka lapaknya. Titik nolnya tempat pemain berdiri, lapaknya di arah +z. lapis: tebalnya bulu boneka. */
function bentuk(lapis) {
  const n = new THREE.Group(), K = kayu();
  for (const x of [-1.78, 1.78]) for (const z of [.98, 3.02]) balok(n, .085, 2.78, .085, K, x, 1.39, z);
  // meja depan: papan tebal, kain bergaris, dan barang di atasnya
  balok(n, 3.7, .055, .56, K, 0, .98, 1.02); balok(n, 3.72, .05, .03, K, 0, .945, .735); kain(n, (u, v) => [-1.8 + u * 3.6, v * .93, .775 - .022 * sin(u * PI * 22) * (1 - v * .7)], 14, 132, 6);
  { const m = sekali('kaleng-timah', () => new THREE.MeshStandardMaterial({ color: '#aab0b4', roughness: .35, metalness: .35, side: THREE.DoubleSide })), gabus = sekali('gabus', () => new THREE.MeshStandardMaterial({ color: '#c99a63', roughness: 1 })), a = dadu(77); benda(n, new THREE.CylinderGeometry(.1, .075, .07, 28, 1, true), m, -.62, 1.044, 1.02); benda(n, new THREE.TorusGeometry(.1, .005, 8, 28).rotateX(PI / 2), m, -.62, 1.079, 1.02); for (let i = 0; i < 26; i++) { const r = Math.sqrt(a()) * .064, b = a() * 7, c = benda(n, new THREE.CylinderGeometry(.011, .013, .028, 10), gabus, -.62 + cos(b) * r, 1.062 + a() * .016, 1.02 + sin(b) * r); c.rotation.set(a() * 3, a() * 3, a() * 3); }
    const h = benda(n, new THREE.PlaneGeometry(.44, .33), papanHarga(), -1.36, 1.17, .92); h.rotation.set(.16, PI, 0, 'YXZ'); balok(n, .46, .35, .012, K, -1.36, 1.17, .93).rotation.x = -.16; }
  // rak tiga tingkat dengan bibir depan, rak hadiah di bawahnya, dan papan belakang
  for (const y of [1.02, 1.42, 1.83]) { balok(n, 3.42, .035, .24, K, 0, y, 2.68); balok(n, 3.42, .045, .018, K, 0, y - .012, 2.555); for (const x of [-1.1, 0, 1.1]) balok(n, .03, .09, .16, K, x, y - .06, 2.72); } balok(n, 3.42, .04, .42, K, 0, .5, 2.74); for (const x of [-1.68, 1.68]) balok(n, .055, 2.08, .24, K, x, 1.04, 2.68);
  { const b = benda(n, new THREE.PlaneGeometry(3.56, 2.24), latar(), 0, 1.6, 2.985); b.rotation.y = PI; balok(n, 3.6, .5, .03, K, 0, .25, 3.0); }
  // dinding terpal di kiri dan kanan, atap yang sedikit melengkung, dan rumbai di depannya
  for (const e of [-1, 1]) kain(n, (u, v) => [e * (1.77 + .03 * sin(u * PI * 11 + e) * (1 - v * .6)), v * 2.68, 1.0 + u * 2.0], 6, 60, 10);
  kain(n, (u, v) => [-1.92 + u * 3.84, 2.6 + v * .3 - .05 * sin(v * PI) - .03 * sin(u * PI * 4) ** 2, 3.12 - v * 2.56], 14, 60, 14); kain(n, (u, v) => { const k = abs(sin(u * PI * 14)); return [-1.92 + u * 3.84, 2.9 - (1 - v) * (.14 + .1 * Math.sqrt(k)), .555 - .012 * k]; }, 14, 168, 5);
  // lampu: satu untaian di depan rak, dua di bawah atap depan
  untaian(n, [-1.7, 2.52, 2.34], [1.7, 2.52, 2.34], 11, .13, .026); untaian(n, [-1.85, 2.72, .62], [0, 2.72, .62], 6, .12); untaian(n, [0, 2.72, .62], [1.85, 2.72, .62], 6, .12);
  // boneka hadiah: duduk di rak bawah, dan digantung di dinding
  HADIAH.forEach((h, i) => { const b = boneka(...h, lapis); b.position.set(1.4 - i * .56, .52, 2.72); b.rotation.y = (i % 2 ? .16 : -.14); n.add(b); });
  for (const [i, x, y, z] of [[2, -1.6, 1.62, 1.95], [3, 1.6, 1.62, 1.95], [0, -1.6, 1.98, 2.3], [4, 1.6, 1.98, 2.3]]) { const b = boneka(...HADIAH[i], lapis); b.scale.setScalar(.82); b.position.set(x, y, z); b.rotation.y = x < 0 ? -PI * .7 : PI * .7; n.add(b); benda(n, new THREE.CylinderGeometry(.003, .003, 2.62 - y - .3, 5), hitam(), x, (2.62 + y + .3) / 2, z).castShadow = false; }
  return n;
}
function kalengCetak() {
  return sekali('cetak', () => LABEL.map((_, i) => {
    const r = .062, titik = [[0, .004], [.05, .004], [.056, 0], [.0625, .003], [.0625, .009], [r - .001, .013], ...Array.from({ length: 19 }, (_, k) => [r - .0011 * (k % 2 && k > 4 && k < 14 ? 1 : 0), .015 + k * .17 / 18]), [r - .001, .187], [.0628, .191], [.0628, .198], [.058, .2], [.055, .195], [0, .195]].map(([a, b]) => new THREE.Vector2(a, b)), q = new THREE.LatheGeometry(titik, 28), P = q.attributes.position, U = q.attributes.uv;
    for (let k = 0; k < P.count; k++) { const y = P.getY(k), u = U.getX(k), d = Math.hypot(P.getX(k), P.getZ(k)); if (y >= .0149 && y <= .1851 && d > .059) U.setXY(k, (i + min(.998, u)) / 4, .2 + (y - .015) / .17 * .8); else U.setXY(k, u, .1 - min(.09, d)); }
    q.rotateY(PI / 2); const g = new THREE.Group(); benda(g, q, kulitKaleng()); const c = new THREE.TorusGeometry(.013, .0025, 6, 14).rotateX(PI / 2), V = c.attributes.uv; for (let k = 0; k < V.count; k++) V.setXY(k, .1, .1); benda(g, c, kulitKaleng(), .012, .199, 0); return gabungkan(g);
  }));
}
export const kaleng = (i) => { const k = kalengCetak()[i % 4].clone(); return k; };
/** Senapan mainan berpeluru gabus. Larasnya ke +z, titik nolnya di atas pelatuk. */
export function senapan() {
  const g = new THREE.Group(), K = kayu(), besi = sekali('besi', () => new THREE.MeshStandardMaterial({ color: '#4a5056', metalness: .45, roughness: .32, emissive: '#ffd9a0', emissiveIntensity: .04 })), kuning = sekali('kuningan', () => new THREE.MeshStandardMaterial({ color: '#c99a3c', metalness: .45, roughness: .35 }));
  // popor dan gagangnya satu potong kayu, tepinya dibulatkan
  const s = new THREE.Shape(); s.moveTo(-.37, -.02); s.lineTo(-.36, -.135); s.quadraticCurveTo(-.3, -.14, -.2, -.095); s.quadraticCurveTo(-.13, -.06, -.09, -.085); s.quadraticCurveTo(-.05, -.09, -.045, -.045); s.lineTo(.3, -.028); s.quadraticCurveTo(.33, -.015, .31, .002); s.lineTo(-.06, .006); s.quadraticCurveTo(-.12, .004, -.17, -.018); s.closePath();
  const q = new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .009, bevelThickness: .009, bevelSegments: 4, curveSegments: 10 }); q.translate(0, 0, -.01); const U = q.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * 1.6 + .2, U.getY(i) * 1.6 + .1); q.rotateY(-PI / 2); benda(g, q, K);
  benda(g, new THREE.CylinderGeometry(.0115, .0135, .56, 20).rotateX(PI / 2), besi, 0, .02, .37); benda(g, new THREE.CylinderGeometry(.018, .018, .15, 20).rotateX(PI / 2), besi, 0, .016, .02); benda(g, new THREE.TorusGeometry(.024, .0035, 8, 20).rotateY(PI / 2), kuning, 0, -.058, .0); const p = benda(g, new THREE.CylinderGeometry(.003, .004, .03, 8), besi, 0, -.052, .0); p.rotation.x = .3; for (const z of [.15, .27]) benda(g, new THREE.TorusGeometry(.0165, .004, 8, 20), kuning, 0, .014, z); benda(g, new THREE.CylinderGeometry(.0165, .0165, .035, 20).rotateX(PI / 2), kuning, 0, .02, .645); benda(g, new THREE.BoxGeometry(.004, .02, .01), besi, 0, .044, .63); const t = benda(g, new THREE.CylinderGeometry(.004, .004, .045, 8).rotateZ(PI / 2), besi, -.028, .022, -.02); void t; benda(g, new THREE.SphereGeometry(.008, 10, 8), kuning, -.052, .022, -.02); return gabungkan(g);
}
/** Pasang lapaknya di induk ini. Mengembalikan garis dari pemain ke lapaknya. isi: yang di kota, dengan kalengnya dan boneka yang lebih ringan. */
export function pasangLapak(induk, isi = false) {
  const lapis = isi ? 2 : 6; rangka[lapis] ??= gabungkan(bentuk(lapis)); const n = rangka[lapis].clone(), { x, z, h } = LAPAK_KALENG, T = lintasan(x, z, h); n.position.set(...T.at(0)); n.rotation.y = h; induk.add(n);
  const papan = benda(n, new THREE.PlaneGeometry(3.5, .62), papanNama(), 0, 3.12, .56); papan.rotation.y = PI;
  if (isi) for (const [r, y] of [1.038, 1.438, 1.848].entries()) for (let i = 0; i < 5; i++) { const k = kaleng(i + r); k.position.set(-1.2 + i * .6 + r * .05, y, 2.62); n.add(k); } return { T, n };
}
/** Lapaknya di kota: muncul sore, bubar malam, dan tidak pernah di depan mata pemain. @param alat { scene, hero, halang, hangatkan } */
export function buatLapakKaleng({ scene, hero, halang, hangatkan }) {
  const grup = new THREE.Group(), { x, z } = LAPAK_KALENG, kotak = { x0: x - 1.85, x1: x + 1.85, z0: z - 3.1, z1: z - .75, h: 2.8 }; grup.visible = false; scene.add(grup); let siap = null;
  /** Dilukis dan disusun sedikit demi sedikit di sela-sela gambar, supaya permainannya tidak tersendat waktu lapaknya buka. */
  async function dirikan() {
    for (const f of [kayu, latar, terpal, papanNama, papanHarga, kulitKaleng, kalengCetak, ...HADIAH.map((h) => () => boneka(...h, 2)), () => { rangka[2] = bentuk(2); }, () => { rangka[2] = gabungkan(rangka[2]); }]) { await sela(); f(); }
    await sela(); const { n } = pasangLapak(grup, true); await sela(); const satu = gabungkan(n); satu.position.copy(n.position); satu.rotation.copy(n.rotation); grup.clear(); grup.add(satu); grup.visible = false; await hangatkan?.([grup]);
  }
  return { grup, tampil(ya) {
    if (ya === grup.visible || Math.hypot(hero.position.x - x, hero.position.z - z) < 14 && siap) return; if (ya && !siap) { siap = 'muat'; dirikan().catch(() => {}).then(() => { siap = 'ya'; }); return; }
    if (siap !== 'ya') return; grup.visible = ya; halang(kotak, ya);
  } };
}
