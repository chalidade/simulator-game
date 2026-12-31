import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { aset, asetAda, bahanAset } from './aset-adegan.js';
import { bahanFoto, FONT, makeCanvas, papanFoto, texture } from './bahan.js';
import { luarJendela } from './dapur.js';
import { jamDinding } from './isi-rumah.js';
import { bajuGantung, muatKamar, taruhPerabot } from './kamar-kos.js';

// Dandanan ruangan panggung (`ruang` di kegiatan.js): dinding dua warna, jendela bergorden dengan pemandangan di luarnya, lampu, dan perabot.
// Semua titiknya di ruang panggung: tengah lantainya (0, 0, 0), dinding belakang di -z.
const { PI, sin, cos } = Math;
const mat = (color, roughness = .8, lain) => new THREE.MeshStandardMaterial({ color, roughness, ...lain });
const taruh = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const papan = (g, jenis, w, x, y, z, l, t, d) => taruh(g, papanFoto(jenis, l, t, d), bahanFoto(jenis, w), x, y, z);
const kotak = (g, l, t, d, m, x, y, z) => taruh(g, new THREE.BoxGeometry(l, t, d), typeof m === 'string' ? mat(m) : m, x, y, z);
const empuk = (g, l, t, d, m, x, y, z, r = .05) => taruh(g, new RoundedBoxGeometry(l, t, d, 4, Math.min(r, t / 2 - .001, d / 2 - .001, l / 2 - .001)), typeof m === 'string' ? mat(m, .95) : m, x, y, z);
const kelompok = (g, x, y, z, ry = 0) => { const n = new THREE.Group(); n.position.set(x, y, z); n.rotation.y = ry; g.add(n); return n; };
/** Gambar yang dibuat sekali lalu dipakai terus. */
const simpan = new Map(), lukisan = (k, l, t, isi, ulang) => { if (!simpan.has(k)) { const [c, x] = makeCanvas(l, t); x.textAlign = 'center'; x.textBaseline = 'middle'; isi(x, l, t); simpan.set(k, texture(c, ulang)); } return simpan.get(k); };
const kain = (dasar, garis, n = 6) => lukisan(`kain|${dasar}|${garis}`, 256, 256, (c) => { c.fillStyle = dasar; c.fillRect(0, 0, 256, 256); const s = 256 / n; for (const [a, w] of [[.32, .5], [.75, .28]]) for (let i = 0; i < n; i++) for (const tegak of [0, 1]) { c.globalAlpha = w; c.fillStyle = garis; if (tegak) c.fillRect((i + a) * s, 0, s * .16, 256); else c.fillRect(0, (i + a) * s, 256, s * .16); } c.globalAlpha = 1; }, true);

/** bawah: [jenis, warna, tinggi] lapisan bawah dinding; null: warna dinding yang digelapkan. tirai: gorden, kerai, atau null. */
const GAYA = {
  kos: { bawah: ['tile', '#7a3b34', .42], kusen: '#5f7f6c', tirai: 'gorden', warna: ['#b9643f', '#e8c78e'], lampu: 'bola', teralis: true },
  rumah: { bawah: ['plaster', null, 1], kusen: '#8a5f3c', tirai: 'gorden', warna: ['#8d5a3c', '#e3c48c'], lampu: 'bola', lis: true, teralis: true },
  dapur: { bawah: ['tile', '#dbe5e0', 1.3], kusen: '#8a5f3c', tirai: 'pendek', warna: ['#c9553f', '#f3e3bd'], lampu: 'tabung', teralis: true },
  kantor: { bawah: ['plain', '#59616a', .1], kusen: '#dfe3e6', tirai: 'kerai', lampu: 'panel' },
  rs: { bawah: ['tile', '#9dc0b3', .16], kusen: '#dfe6e4', tirai: 'kerai', lampu: 'panel' },
  toko: { bawah: ['tile', '#cfd6d6', .3], kusen: '#7f8a90', tirai: null, lampu: 'tabung' },
  mandi: { bawah: ['tile', '#dfeaea', 1.75], kusen: '#dfe3e6', tirai: null, lampu: 'bola' },
  pos: { bawah: ['wood', '#8d6237', .95], kusen: '#6d4a2c', tirai: null, lampu: 'bola', teralis: true, lis: true },
  sel: { bawah: ['plaster', '#6f7a6f', 1.05], kusen: '#4a5056', tirai: null, lampu: 'bola', teralis: true },
};
/** gaya: [berkas aset, akhiran nama temboknya]. */
const ASLI = { kos: ['kamar', '-putih'], dodi: ['kamar'], rumah: ['rumah'], dapur: ['dapur'], kantor: ['kantor'], rs: ['kantor'], toko: ['cuci'], mandi: ['mandi'] };
/** Lantai, tembok, dan jendela dari aset, sudut kiri belakangnya pas di sudut panggung. Tembok kanannya cermin tembok kiri. */
function ruangAsli(g, { l, d, jendela, luar, gaya, berkas, tembok }) {
  if (berkas === 'mandi') { for (const o of g.children.slice(0, 13)) o.visible = false; aset(g, 'mandi.mandi', 0, 0, 0); g.children[3].visible = true; g.children[3].material.color.set('#b3a78c'); papan(g, 'tile', '#c9bfa8', 1.49, .75, 0, .02, 1.5, d); return lampuLangit(g, l, 'bola'); }
  const x = -l / 2, z = -d / 2, s = [Math.max(1, l / 4), 1, Math.max(1, (d + .2) / 3.6)], ada = Math.abs(jendela) < l / 2 - .2; for (const i of [0, 1, 2, 3]) g.children[i].visible = false;
  aset(g, `${berkas}.lantai`, x, -.01, z, 0, s); aset(g, `${berkas}.kiri${tembok}`, -x, 0, z, -PI / 2, [1, 1, Math.max(1, l / 3.6)]); aset(g, `${berkas}.plint-kiri`, -x, 0, z, -PI / 2, [1, 1, Math.max(1, l / 3.6)]); for (const [a, k] of [[x, 1], [-x, -1]]) for (const n of [`kiri${tembok}`, 'plint-kiri']) aset(g, `${berkas}.${n}`, a, 0, z, 0, [k, 1, s[2]]);
  if (ada && GAYA[gaya].tirai !== 'kerai' && aset(g, `${berkas}.jendela`, jendela, 0, z + .035)) { luar.map = simpan.get('luar') ?? luarJendela(); simpan.set('luar', luar.map); luar.needsUpdate = true; g.children[6].scale.set(.56, 1.06, 1); g.children[6].position.y = 1.55; } else jendelaBuatan(g, { jendela, z, luar, G: GAYA[gaya], ada });
  return lampuLangit(g, l, GAYA[gaya].lampu);
}
GAYA.dodi = GAYA.kos;
/** Kain berlipat yang tergantung, atasnya di y. */
function gorden(g, l, t, warna, x, y, z) {
  const n = 40, geo = new THREE.PlaneGeometry(l, t, n, 6), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / l, b = .5 - p.getY(i) / t; p.setZ(i, sin(u * 34) * (.012 + .012 * b) + sin(u * 15 + 1) * .007); } geo.computeVertexNormals(); const map = kain(...warna, 3); const o = taruh(g, geo, mat('#fff', .95, { map, side: THREE.DoubleSide }), x, y - t / 2, z); return o;
}
/**
 * Dinding, jendela, dan lampu satu ruangan. Dipanggil `ruang` di kegiatan.js.
 * @param luar bahan pemandangan di jendela, warnanya diurus kegiatan.js  @param jendela x tengah jendelanya
 */
export function dandani(g, { l, d, warna, jendela, luar, gaya }) {
  const [berkas, tembok = ''] = ASLI[gaya] ?? []; if (berkas && asetAda(berkas)) return ruangAsli(g, { l, d, jendela, luar, gaya, berkas, tembok });
  const G = GAYA[gaya], [jenis, w0, t] = G.bawah, w = w0 ?? new THREE.Color(warna).multiplyScalar(.72), z = -d / 2, ada = Math.abs(jendela) < l / 2 - .2;
  const sisi = (jns, wr, y, tinggi, tebal) => { papan(g, jns, wr, 0, y, z + tebal / 2, l, tinggi, tebal); papan(g, jns, wr, 0, y, -z - tebal / 2, l, tinggi, tebal); for (const s of [-1, 1]) papan(g, jns, wr, s * (l / 2 - tebal / 2), y, 0, tebal, tinggi, d); };
  sisi(jenis, w, t / 2, t, .012); if (G.lis) sisi('plain', gaya === 'pos' ? '#5b3f28' : '#efe8d8', t + .015, .03, .022); if (t > .5) sisi('plain', gaya === 'mandi' || gaya === 'dapur' ? '#b9c6c2' : '#5b4a3c', .045, .09, .02); sisi('plain', '#f1ede2', 2.765, .07, .03);
  jendelaBuatan(g, { jendela, z, luar, G, ada }); return lampuLangit(g, l, G.lampu);
}
function jendelaBuatan(g, { jendela, z, luar, G, ada }) {
  if (ada) {
    luar.map = simpan.get('luar') ?? luarJendela(); simpan.set('luar', luar.map); luar.needsUpdate = true; const j = kelompok(g, jendela, 1.6, z), k = mat(G.kusen, .6), b = (a, h, x, y, dl = .07, zz = .03) => kotak(j, a, h, dl, k, x, y, zz);
    for (const s of [-1, 1]) { b(1.36, .075, 0, s * .54); b(.075, 1.14, s * .64, 0); } b(.06, 1.02, 0, 0, .05); for (const s of [-1, 1]) for (const a of [-1, 1]) { b(.04, 1.0, s * .31 + a * .27, 0, .03, .022); b(.56, .04, s * .31, a * .48, .03, .022); } kotak(j, 1.46, .035, .15, k, 0, -.6, .07);
    if (G.teralis) { const bs = mat('#3a4148', .5, { metalness: .5 }); for (let i = -5; i <= 5; i++) if (i) taruh(j, new THREE.CylinderGeometry(.0055, .0055, 1.0, 8), bs, i * .105, 0, .045); for (const y of [-.2, .2]) taruh(j, new THREE.CylinderGeometry(.0055, .0055, 1.2, 8).rotateZ(PI / 2), bs, 0, y, .045); }
    if (G.tirai === 'kerai') { const p = mat('#e9ecec', .7, { side: THREE.DoubleSide }); kotak(j, 1.3, .05, .05, p, 0, .53, .1); for (let i = 0; i < 12; i++) kotak(j, 1.26, .004, .036, p, 0, .47 - i * .043, .1).rotation.x = .55; for (const s of [-.45, .45]) kotak(j, .004, .52, .004, p, s, .25, .1); kotak(j, 1.27, .018, .04, p, 0, -.05, .1); }
    else if (G.tirai) { const batang = mat('#c9a35a', .35, { metalness: .7 }); taruh(j, new THREE.CylinderGeometry(.01, .01, 1.62, 10).rotateZ(PI / 2), batang, 0, .64, .12); for (const s of [-1, 1]) taruh(j, new THREE.SphereGeometry(.02, 12, 8), batang, s * .82, .64, .12); if (G.tirai === 'pendek') gorden(j, 1.4, .34, G.warna, 0, .64, .12); else for (const s of [-1, 1]) gorden(j, .36, 1.36, G.warna, s * .6, .64, .12); }
  }
}
function lampuLangit(g, l, jenis) {
  const nyala = new THREE.MeshBasicMaterial({ color: '#fff1d2' }), badan = mat('#e9e6dc', .5); let pijar; if (jenis === 'panel') { for (const x of [-l / 4, l / 4]) { pijar = taruh(g, new THREE.BoxGeometry(.9, .012, .3), new THREE.MeshBasicMaterial({ color: '#f6f9ff' }), x, 2.785, 0); pijar.castShadow = false; kotak(g, .96, .014, .36, badan, x, 2.792, 0).castShadow = false; } }
  else if (jenis === 'tabung') { kotak(g, 1.2, .04, .07, badan, 0, 2.78, 0).castShadow = false; pijar = taruh(g, new THREE.CylinderGeometry(.014, .014, 1.1, 12).rotateZ(PI / 2), nyala, 0, 2.735, 0); pijar.castShadow = false; }
  else { taruh(g, new THREE.CylinderGeometry(.05, .06, .05, 20), badan, 0, 2.775, .3).castShadow = false; pijar = taruh(g, new THREE.SphereGeometry(.05, 18, 14), nyala, 0, 2.71, .3); pijar.castShadow = false; }
  return pijar;
}

/** Ranjang kayu, kepalanya di -z. atas: tinggi permukaan kasurnya. */
export function ranjang(g, x, z, { l = 1.02, p = 2, atas = .42, kayu = '#8f6840', sprei = ['#5f86a8', '#e9eef2'], selimut = '#8c4a3a', kepala = true } = {}) {
  const asli = kepala ? aset(g, 'kamar.ranjang', x, 0, z, 0, [1, atas / .503, p / 2.04]) : aset(g, 'kamar.kasur-busa', x, 0, z, 0, [l / .9, atas / .16, 1]); if (asli) return asli;
  const n = kelompok(g, x, 0, z), t = Math.max(.1, atas - .2); if (kepala) { for (const s of [-1, 1]) { papan(n, 'wood', kayu, s * (l / 2 + .015), t - .06, 0, .035, .14, p); for (const b of [-1, 1]) papan(n, 'wood', kayu, s * (l / 2), t / 2, b * (p / 2 - .02), .07, t + .06, .07); } papan(n, 'wood', kayu, 0, atas + .02, -p / 2 - .02, l + .08, .55, .045); papan(n, 'wood', '#6f4d2d', 0, atas + .32, -p / 2 - .02, l + .12, .05, .06); papan(n, 'wood', kayu, 0, t, p / 2 + .02, l + .08, .24, .04); }
  const tebal = atas - t + .02, kasur = empuk(n, l, tebal, p - .02, mat('#fff', .95, { map: kain(...sprei, 8) }), 0, atas - tebal / 2, 0, .06); void kasur; const b = empuk(n, .56, .12, .36, '#f3efe4', 0, atas + .055, -p / 2 + .25, .058); b.rotation.x = .1;
  if (selimut) { const s = kelompok(n, 0, atas, p / 2 - .32); empuk(s, l + .05, .05, .46, selimut, 0, .012, 0, .022); empuk(s, l - .06, .05, .36, selimut, 0, .05, .02, .022); empuk(s, l - .1, .035, .1, '#e9dcc0', 0, .075, -.12, .016); } return n;
}
/** Selimut lurik dari kain asetnya: gambarnya disusun sekali, 1024 titik supaya tetap tajam dari dekat. */
export function kainSelimut() {
  const b = bahanAset('kamar.kain-selimut'); if (!b?.map) return null;
  return mat('#fff', .95, { side: THREE.DoubleSide, map: lukisan('selimut', 1024, 1024, (c, n) => {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) c.drawImage(b.map.image, i * n / 6, j * n / 6, n / 6 + 1, n / 6 + 1);
    for (const [y, t, w] of [[.04, .035, '#f1ead8'], [.09, .012, '#c96a3f'], [.115, .03, '#f1ead8'], [.4, .01, '#dfe6e6'], [.6, .01, '#dfe6e6'], [.86, .03, '#f1ead8'], [.905, .012, '#c96a3f'], [.93, .035, '#f1ead8']]) { c.globalAlpha = .82; c.fillStyle = w; c.fillRect(0, y * n, n, t * n); }
    c.globalAlpha = .1; for (let i = 0; i < n; i += 3) { c.fillStyle = i % 2 ? '#fff' : '#000'; c.fillRect(i, 0, 1, n); c.fillRect(0, i, n, 1); } c.globalAlpha = 1;
  }) });
}
/** Lemari baju dua pintu. t: tinggi, puncaknya rata. */
export function lemari(g, x, z, ry, { l = 1, t = 1.5, d = .5, kayu = '#8f6840', pintu = '#a87b4c' } = {}) {
  const asli = aset(g, asetAda('kamar') ? 'kamar.lemari' : 'rumah.lemari-hias', x, 0, z, ry, [l / 1.1, t / 1.93, d / .55]); if (asli) return asli;
  const n = kelompok(g, x, 0, z, ry); papan(n, 'wood', kayu, 0, t / 2 + .03, 0, l, t - .06, d); for (const s of [-1, 1]) { papan(n, 'wood', pintu, s * l / 4, t / 2 + .02, d / 2 + .01, l / 2 - .03, t - .16, .022); papan(n, 'wood', kayu, s * l / 4, t / 2 + .02, d / 2 + .024, l / 2 - .16, t - .34, .008); taruh(n, new THREE.SphereGeometry(.017, 14, 10), mat('#c9a35a', .3, { metalness: .7 }), s * .045, t / 2, d / 2 + .045); for (const b of [-1, 1]) kotak(n, .06, .06, .06, '#4a3220', s * (l / 2 - .05), .03, b * (d / 2 - .05)); } return n;
}
/** Laci arsip besi empat susun. */
export function lemariArsip(g, x, z, ry = 0, warna = '#a9b3b8') { const asli = aset(g, 'kantor.arsip', x, 0, z, ry); if (asli) return asli; const n = kelompok(g, x, 0, z, ry), m = mat(warna, .45, { metalness: .35 }), s = mat('#dfe3e5', .3, { metalness: .6 }); empuk(n, .46, 1.32, .58, m, 0, .67, 0, .012); for (let i = 0; i < 4; i++) { empuk(n, .42, .29, .02, m, 0, .19 + i * .32, .295, .008); kotak(n, .13, .014, .022, s, 0, .15 + i * .32, .315); kotak(n, .1, .045, .004, '#f6f4ea', 0, .25 + i * .32, .307); } return n; }
/** Bingkai atau poster di dinding: y tengahnya, ry arah muka. isi(c, l, t) menggambar. */
export function gantung(g, nama, l, t, x, y, z, ry, isi, kayu = '#5b3b22') { const n = kelompok(g, x, y, z, ry); if (kayu) papan(n, 'wood', kayu, 0, 0, .01, l + .05, t + .05, .022); taruh(n, new THREE.PlaneGeometry(l, t), mat('#fff', .6, { map: lukisan(nama, Math.round(l * 512), Math.round(t * 512), isi) }), 0, 0, kayu ? .023 : .006); return n; }
const garis = (c, l, t, y0, n, tinggi, w = '#6b7480', kiri = .12) => { c.fillStyle = w; for (let i = 0; i < n; i++) c.fillRect(l * kiri, t * (y0 + i * tinggi), l * (1 - 2 * kiri) * (i % 3 === 2 ? .6 : .92), t * tinggi * .32); };
export const GAMBAR = {
  kalender: (c, l, t) => { c.fillStyle = '#fff'; c.fillRect(0, 0, l, t); c.fillStyle = '#2f7d5b'; c.fillRect(0, 0, l, t * .42); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(l * .72, t * .16, t * .07, 0, 7); c.fill(); c.fillStyle = '#1f5b41'; c.beginPath(); c.moveTo(0, t * .42); c.lineTo(l * .3, t * .2); c.lineTo(l * .6, t * .42); c.fill(); c.fillStyle = '#23262b'; c.font = `${t * .036}px ${FONT}`; for (let i = 0; i < 31; i++) c.fillText(i + 1, l * (.12 + (i % 7) * .127), t * (.52 + Math.floor(i / 7) * .1)); },
  band: (c, l, t) => { const s = c.createLinearGradient(0, 0, l, t); s.addColorStop(0, '#2a1a3d'); s.addColorStop(1, '#b3324a'); c.fillStyle = s; c.fillRect(0, 0, l, t); for (let i = 0; i < 4; i++) { const x = l * (.2 + i * .2); c.fillStyle = '#120c18'; c.beginPath(); c.arc(x, t * .45, l * .055, 0, 7); c.fill(); c.fillRect(x - l * .07, t * .5, l * .14, t * .3); } c.fillStyle = '#ffd23f'; c.font = `${l * .15}px ${FONT}`; c.fillText('TELAT GAJIAN', l / 2, t * .16, l * .9); c.font = `${l * .065}px ${FONT}`; c.fillText('KONSER KELILING', l / 2, t * .9); },
  bola: (c, l, t) => { c.fillStyle = '#1f6fb3'; c.fillRect(0, 0, l, t); c.fillStyle = '#3f9f57'; c.fillRect(0, t * .7, l, t * .3); c.fillStyle = '#fff'; c.beginPath(); c.arc(l * .5, t * .56, l * .2, 0, 7); c.fill(); c.fillStyle = '#1b1d21'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(l * .5 + cos(i * 1.257) * l * .13, t * .56 + sin(i * 1.257) * l * .13, l * .035, 0, 7); c.fill(); } c.fillStyle = '#ffd23f'; c.font = `${l * .14}px ${FONT}`; c.fillText('GANG FC', l / 2, t * .16); },
  foto: (c, l, t) => { const s = c.createLinearGradient(0, 0, 0, t); s.addColorStop(0, '#bcd3cc'); s.addColorStop(1, '#e6d6b4'); c.fillStyle = s; c.fillRect(0, 0, l, t); for (const [x, y, k, b, r] of [[.3, .42, 1, '#3f5a78', '#23180f'], [.56, .45, 1, '#a8566a', '#7d8fa6'], [.78, .56, .8, '#e6e2d6', '#23180f']]) { c.fillStyle = b; c.beginPath(); c.ellipse(l * x, t * (y + .42 * k), l * .15 * k, t * .3 * k, 0, 0, 7); c.fill(); c.fillStyle = r; c.beginPath(); c.arc(l * x, t * y, t * .15 * k, 0, 7); c.fill(); c.fillStyle = '#d9a27a'; c.beginPath(); c.ellipse(l * x, t * (y + .03), t * .1 * k, t * .125 * k, 0, 0, 7); c.fill(); } },
  sertifikat: (c, l, t) => { c.fillStyle = '#fbf6e6'; c.fillRect(0, 0, l, t); c.strokeStyle = '#b58a3a'; c.lineWidth = l * .02; c.strokeRect(l * .05, t * .07, l * .9, t * .86); c.fillStyle = '#2b3a55'; c.font = `${t * .12}px ${FONT}`; c.fillText('SERTIFIKAT', l / 2, t * .26); garis(c, l, t, .42, 4, .09, '#8a8f98', .2); c.fillStyle = '#b3324a'; c.beginPath(); c.arc(l * .78, t * .78, t * .08, 0, 7); c.fill(); },
  grafik: (c, l, t) => { c.fillStyle = '#fdfefe'; c.fillRect(0, 0, l, t); c.fillStyle = '#23405f'; c.font = `${t * .09}px ${FONT}`; c.fillText('TARGET BULAN INI', l * .32, t * .11, l * .55); for (let i = 0; i < 6; i++) { c.fillStyle = ['#3f8fc4', '#e0a13c', '#4f9f6a'][i % 3]; const h = t * (.16 + (i * 7 % 5) * .075); c.fillRect(l * (.08 + i * .075), t * .82 - h, l * .05, h); } c.fillStyle = '#23405f'; c.fillRect(l * .06, t * .82, l * .48, t * .01); garis(c, l, t, .26, 7, .085, '#a33a3a', .62); c.fillStyle = '#fdfefe'; c.fillRect(l * .94, 0, l * .06, t); for (const [x, y, w] of [[.64, .8, '#ffe27a'], [.74, .82, '#f7b7c6'], [.84, .79, '#bfe3a8']]) { c.fillStyle = w; c.fillRect(l * x, t * y, l * .08, l * .08); } },
  ronda: (c, l, t) => { c.fillStyle = '#f6f4ea'; c.fillRect(0, 0, l, t); c.fillStyle = '#1f6b46'; c.fillRect(0, 0, l, t * .17); c.fillStyle = '#fff'; c.font = `${t * .1}px ${FONT}`; c.fillText('JADWAL RONDA', l / 2, t * .09); const H = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU', 'MINGGU'], N = ['Yanto, Udin', 'Slamet, Jono', 'Heru, Dodi', 'Pak RT, Agus', 'Raka, Karyo', 'Yanto, Ucup', 'Semua warga']; c.font = `${t * .062}px ${FONT}`; H.forEach((h, i) => { const y = t * (.25 + i * .108); c.textAlign = 'left'; c.fillStyle = '#1f6b46'; c.fillText(h, l * .06, y); c.fillStyle = '#33384a'; c.fillText(N[i], l * .42, y, l * .54); c.fillStyle = '#c9c6b8'; c.fillRect(l * .04, y + t * .05, l * .92, t * .004); }); c.textAlign = 'center'; },
  harga: (c, l, t) => { c.fillStyle = '#1762a8'; c.fillRect(0, 0, l, t); c.fillStyle = '#fff'; c.font = `${t * .14}px ${FONT}`; c.fillText('CUCI KILOAN', l / 2, t * .14); c.font = `${t * .082}px ${FONT}`; [['Cuci kering', '6 ribu'], ['Cuci setrika', '9 ribu'], ['Selimut', '15 ribu'], ['Sepatu', '20 ribu']].forEach(([a, b], i) => { const y = t * (.36 + i * .15); c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText(a, l * .08, y); c.textAlign = 'right'; c.fillStyle = '#ffd23f'; c.fillText(b, l * .92, y); }); c.textAlign = 'center'; },
};
/** Perabot yang mengikuti dandanannya. Tempat yang sudah dipakai adegannya tidak diisi: tanpa berisi namanya. */
export function isiKos(g, l, d, { tanpa = '', poster = 'kalender', jemuran = true, meja = 0 } = {}) {
  const x0 = -l / 2, z0 = -d / 2, boleh = (n) => !tanpa.includes(n);
  if (asetAda('kamar')) {
    if (boleh('kipas')) aset(g, 'kamar.kipas', l / 2 - .3, 0, z0 + .32, -.5); if (boleh('gambar')) aset(g, 'kamar.kalender', x0 + .012, -.2, -.35, PI / 2); if (boleh('galon')) aset(g, 'kamar.galon', l / 2 - .28, 0, z0 + .85, -PI / 2);
    if (jemuran) aset(g, 'kamar.gantungan', x0 + .06, .12, .6, PI / 2); if (meja) { aset(g, 'kamar.meja-belajar', meja, 0, z0 + .31); aset(g, 'kamar.ransel', x0 + .1, .1, -.95, PI / 2); } return;
  }
  if (boleh('kipas')) taruhPerabot(g, 'kipas-berdiri', l / 2 - .32, .005, z0 + .32, -.5, .95);
  if (boleh('gambar')) gantung(g, poster, .34, .48, x0 + .008, 1.62, -.75, PI / 2, GAMBAR[poster], null); if (boleh('galon')) taruhPerabot(g, 'galon-air', l / 2 - .28, .005, z0 + .82, -1.2, 1);
  if (jemuran) { const x = x0 + .22, z = .55; taruh(g, new THREE.CylinderGeometry(.008, .008, 1, 10).rotateX(PI / 2), mat('#55595e', .4, { metalness: .6 }), x, 1.78, z); for (const a of [-.45, .45]) kotak(g, .22, .02, .02, '#55595e', x0 + .11, 1.78, z + a); ['#e9e4da', '#3b5876', '#7f8a4d', '#8c3f36'].forEach((w, i) => { const n = kelompok(g, x, 0, z - .34 + i * .22, -PI / 2 + (i % 2 ? .12 : -.1)); bajuGantung(n, 0, 1.74, 0, w); }); }
}
/** Pojok kantor: laci arsip, tanaman, jam, papan tulis, dan pendingin ruangan. */
export function isiKantor(g, l, d, { tanpa = '', jam = 10.1, map = 1.05 } = {}) {
  const x0 = -l / 2, z0 = -d / 2, boleh = (n) => !tanpa.includes(n);
  if (asetAda('kantor')) { if (boleh('arsip')) { aset(g, 'kantor.arsip', x0 + .32, 0, z0 + .34); aset(g, 'kantor.map', x0 + map, 0, z0 + .34); } if (boleh('galon')) aset(g, 'kantor.galon', x0 + .28, 0, z0 + 1.05, PI / 2); if (boleh('foto')) aset(g, 'kantor.foto', x0 + .75, .35, z0 + .1); }
  else if (boleh('arsip')) { lemariArsip(g, x0 + .3, z0 + .34); lemariArsip(g, x0 + .8, z0 + .34, 0, '#9aa6ad'); for (let i = 0; i < 5; i++) empuk(g, .065, .28, .22, ['#c8473a', '#3f6d8f', '#e0b23a'][i % 3], x0 + .16 + i * .075, 1.47, z0 + .3, .008); }
  if (boleh('tanaman')) taruhPerabot(g, 'lidah-mertua', l / 2 - .32, 0, z0 + .32, .5, 1); if (boleh('papan')) gantung(g, 'grafik', 1.3, .8, x0 + .01, 1.55, -.1, PI / 2, GAMBAR.grafik, '#c3c9cd'); if (boleh('jam')) jamDinding(g, l / 2 - .45, 2.25, z0 + .03, jam); if (boleh('ac')) taruhPerabot(g, 'ac-dinding', l / 2 - .14, 2.28, -.1, -PI / 2, 1);
}
/** Kursi kantor beroda. */
export function kursiKantor(g, x, z, ry, warna = '#2f4f7a') { const asli = aset(g, 'kantor.kursi', x, 0, z, ry + PI); if (asli) return asli; const n = kelompok(g, x, 0, z, ry), h = mat('#23262b', .5), k = mat(warna, .95); empuk(n, .48, .08, .46, k, 0, .43, 0, .035); const p = empuk(n, .44, .5, .07, k, 0, .82, -.235, .035); p.rotation.x = -.08; kotak(n, .05, .3, .03, h, 0, .58, -.25); taruh(n, new THREE.CylinderGeometry(.025, .025, .3, 14), h, 0, .24, 0); for (let i = 0; i < 5; i++) { const a = i * 1.257, b = kotak(n, .04, .03, .26, h, sin(a) * .13, .075, cos(a) * .13); b.rotation.y = a; taruh(n, new THREE.SphereGeometry(.028, 12, 8), h, sin(a) * .25, .03, cos(a) * .25); } return n; }
export { muatKamar };
