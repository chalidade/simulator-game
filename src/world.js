import { petiTanah, siapkanAtap } from './atap.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Builder, FONT, acak, benihkan, board, gambarBintik, kakiDinding, makeCanvas, pick, rnd, smile, texture } from './bahan.js';
import { HP } from './perangkat.js';
import { buildTown } from './kota.js';
import { buatRuangMarkas } from './ruang-markas.js';
import { diMarkas } from './markas-data.js';
import { buatRuangRumah, papanJual, terangJam } from './ruang-rumah.js';
import { ruangDi } from './rumah-data.js';
import { RUMAH_GANG, pilihDeret } from './deret-data.js';
import { pasangIklan } from './iklan.js';
import { place, placeDua, single } from './props.js';
import { LAPIS_BAYANGAN } from './bayangan.js';
import { rinci } from './mutu.js';
import { buatMenara } from './menara.js';
import { buatTembokRinci } from './tembok-rinci.js';
import { LANGIT_RAYA, dalamGang, diRaya, letakMatahari, miring, udaraGang } from './cahaya-gang.js';
import { hiasGang } from './hiasan-gang.js';
import { hiasKota } from './hiasan-kota.js';
import { diGang } from './peta.js';

const PUTIH = new THREE.Color('#ffe9d2');
const BENIH_KOTA = 1397809217;

// Gang membujur ke arah -z dari jalan raya (z > 0). Lebarnya x -1.7 sampai 1.7.
// Gang samping mulai z -16 sampai -18.4 ke arah +x. Satuan meter.

/** adaDeret: rumah dan ruko dari aset sudah terunduh, jadi rumah kotak penggantinya tidak perlu dibuat. */
export function buildWorld(scene, props, photo, adaDeret = false) {
  const b = new Builder(), solid = [], doors = [], spots = {};
  const block = (x0, x1, z0, z1, h) => solid.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), h: h ?? 4, buta: h >= 3 });
  const sign = (w, h, x, y, z, ry, draw, parent = scene) => { const m = board(w, h, draw); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; parent.add(m); return m; };

  // ---- ground ---------------------------------------------------------------
  b.box('ground', '#a39c90', -1.7, 1.7, -.1, 0, -36, 0);
  b.box('ground', '#9d968b', 1.7, 14, -.1, 0, -18.4, -16);
  b.box('ground', '#a59b88', 9.6, 14, -.1, 0, -21, -18.4);
  b.box('paving', '#a8a196', -26, 26, -.1, .0, 0, 3.2);
  for (let x = -26; x < 26; x += 1) b.box('plain', x % 2 ? '#2a2a2b' : '#c9c5ba', x, x + 1, -.12, .02, 3.12, 3.24);
  // open drain with slabs along the west side
  b.box('plain', '#23251f', -1.62, -1.36, -.02, .004, -36, 0);
  for (let z = -35.5; z < 0; z += rnd(.9, 1.5)) if (rnd() > .28) b.box('ground', '#8b857b', -1.66, -1.33, 0, .035, z, z + .8);

  // ---- houses -----------------------------------------------------------------
  /** One house front. s: -1 west side, 1 east side; f: x of the wall face. */
  function house(o) {
    const { s, z0, z1, color, floor2, no, door = pintu[no], win = [], B = b, base = '#7d7468', key = 'plaster', roof = '#9a8f86' } = o;
    const f = o.f ?? s * 1.7, d = o.deep ?? 5, back = f + s * d, h = o.h ?? 2.75;
    if (!o.open) {
      B.box(key, color, f, back, 0, h, z0, z1); block(f, back, z0, z1, floor2 ? 5.6 : h); solid.at(-1).tutup = h;      // lantai duanya tidak selebar rumahnya, jadi yang pasti menutupi pandangan hanya lantai bawah
      B.box('tile', base, f - s * .03, f, 0, .62, z0 + .01, z1 - .01);
    }
    if (floor2) {
      B.box('plaster', floor2, f - s * .45, back, h, h + 2.5, z0 + .02, z1 - .02);
      B.box('plain', '#6f675d', f - s * .5, back, h - .1, h + .04, z0, z1);
      for (const w of [.28, .72]) { const z = z0 + (z1 - z0) * w; windowAt(B, f - s * .45, s, z, h + 1.35, 1.05, .95); }
      B.box('zinc', roof, f - s * .95, back, h + 2.5, h + 2.62, z0 - .1, z1 + .1);
      if (o.rail) for (let z = z0 + .15; z < z1; z += .16) B.box('plain', '#3d5a56', f - s * .95, f - s * .92, h + .05, h + .85, z, z + .025);
    } else B.box('zinc', roof, f - s * .55, back, h, h + .1, z0 - .05, z1 + .05);
    if (o.awning) { const [a0, a1] = o.awning; B.add(new THREE.BoxGeometry(1.0, .04, a1 - a0), 'zinc', o.awningColor ?? '#7e9aa0', f - s * .45, 2.28, (a0 + a1) / 2, 0, 0, s * .2); B.box('plain', '#5a5f60', f - s * .93, f - s * .97, 2.12, 2.2, a0, a1); for (const z of [a0 + .15, (a0 + a1) / 2, a1 - .15]) B.add(new THREE.CylinderGeometry(.014, .014, 1.02, 6), 'plain', '#4b4f52', f - s * .45, 2.0, z, 0, 0, s * 1.08); }
    for (const w of win) windowAt(B, f, s, w, 1.45, 1.0, .95);
    if (door !== undefined) {
      B.box('wood', o.doorColor ?? '#6b4a30', f - s * .05, f, .02, 2.02, door - .43, door + .43);
      B.box('plain', '#ded8cb', f - s * .07, f - s * .0, 0, 2.1, door - .5, door - .43); B.box('plain', '#ded8cb', f - s * .07, f, 0, 2.1, door + .43, door + .5); B.box('plain', '#ded8cb', f - s * .07, f, 2.02, 2.1, door - .5, door + .5);
      B.add(new THREE.SphereGeometry(.03, 8, 6), 'shiny', '#c9b46a', f - s * .08, 1.0, door + .33);
      B.box('cloth', '#5f4a3c', f - s * .58, f - s * .14, .0, .012, door - .33, door + .33); for (const e of [-.26, 0, .26]) B.box('cloth', '#a58a63', f - s * .56, f - s * .16, .012, .015, door + e - .035, door + e + .035);
    }
    if (no) {
      const [, y, z] = RUMAH_GANG.find((r) => r.no === no).pelat; plate(no, f - s * .035, y, z, -s * Math.PI / 2);
      doors.push({ no, x: f - s * .55, z: door });
    }
  }
  function plate(no, x, y, z, ry) {
    sign(.36, .26, x, y, z, ry, (g, w, h) => { g.fillStyle = '#12508c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#fff'; g.font = `${h * .24}px ${FONT}`; g.fillText('No.', w / 2, h * .26); g.font = `${h * .5}px ${FONT}`; g.fillText(no, w / 2, h * .63); });
  }
  function windowAt(B, f, s, z, y, w, h) {
    B.box('plain', '#ece6d8', f - s * .05, f, y - h / 2 - .06, y + h / 2 + .06, z - w / 2 - .06, z + w / 2 + .06);
    B.box('window', '#4c606a', f - s * .062, f - s * .02, y - h / 2, y + h / 2, z - w / 2, z + w / 2);
    for (let i = 1; i < 6; i++) B.box('plain', '#33383a', f - s * .085, f - s * .07, y - h / 2, y + h / 2, z - w / 2 + w * i / 6 - .008, z - w / 2 + w * i / 6 + .008);
  }

  // Bentuk aslinya dari aset character-3d (src/rumah-gang.js). Yang di sini rumah kotak yang tampil sampai aset itu terunduh; tabrakannya tetap dipakai.
  const rumahLama = new Builder({ dari: b }), rumahGrup = new THREE.Group(), pintu = Object.fromEntries(RUMAH_GANG.filter((r) => r.no).map((r) => [r.no, r.pintu[1]])), lamaB = { B: rumahLama };
  house({ ...lamaB, s: -1, z0: -6, z1: 0, color: '#e6c9a0', floor2: '#d8b487', no: '3', win: [-4], rail: true });
  house({ ...lamaB, s: -1, z0: -11, z1: -6, color: '#7fb8b0', no: '7', awning: [-10.6, -6.4], h: 2.9 });
  house({ ...lamaB, s: -1, z0: -17.5, z1: -11, color: '#d98c74', floor2: '#c97b66', no: '5', win: [-15.4], rail: true });
  house({ ...lamaB, s: -1, z0: -23.2, z1: -17.5, color: '#b9c98a', no: '12', win: [-19.4], awning: [-22.9, -18], awningColor: '#a5673f', h: 2.85 });
  house({ ...lamaB, s: -1, z0: -36, z1: -31.4, color: '#c9b7d4', no: '1', win: [-32.7], h: 2.8 });
  house({ ...lamaB, s: 1, z0: -11.2, z1: -6.6, color: '#f0dca8', floor2: '#e0a94f', no: '2', win: [-10] });
  house({ ...lamaB, s: 1, z0: -16, z1: -11.2, color: '#eef0ee', no: '12A', win: [-12.3], doorColor: '#2f6db3', h: 2.9 });
  house({ ...lamaB, s: 1, z0: -24.6, z1: -18.4, color: '#e7a7a0', floor2: '#d58c86', no: '6', win: [-23], deep: 7.5 });
  house({ ...lamaB, s: 1, z0: -30, z1: -24.6, color: '#9cc3d9', no: '8', win: [-26], awning: [-29.6, -25] });
  house({ ...lamaB, s: 1, z0: -36, z1: -30, color: '#c48f62', key: 'brick', floor2: '#cfc6b6', no: '12B', win: [-34], rail: true });
  // the blue fence of 12A
  { const p = pintu['12A'], a = p - .55, c = p + .55; for (let z = -16; z <= -13.1; z += .14) if (Math.abs(z - p) > .5) b.box('plain', '#2f6db3', 1.42, 1.45, .05, .95, z, z + .05);
    for (const y of [.25, .85]) { b.box('plain', '#2a62a1', 1.415, 1.455, y, y + .04, -15.95, a); b.box('plain', '#2a62a1', 1.415, 1.455, y, y + .04, c, -12.95); } block(1.4, 1.7, -16, a, 1); block(1.4, 1.7, c, -12.95, 1); }
  // end of the alley
  b.box('brick', '#b87f60', -1.8, 1.8, 0, 3.1, -36.4, -36); block(-2, 2, -37, -36, 3.1);
  sign(3.0, 1.7, 0, 1.45, -35.98, 0, (g, w, h) => {
    g.fillStyle = '#1762a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffc914'; g.beginPath(); g.arc(w * .82, h * .3, h * .17, 0, 7); g.fill();
    g.fillStyle = '#2f8f5b'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * .25, h * .5, w * .5, h * .82); g.quadraticCurveTo(w * .75, h * .5, w, h * .9); g.lineTo(w, h); g.fill();
    g.fillStyle = '#fff'; g.font = `${h * .2}px ${FONT}`; g.fillText('GANG SEMPIT', w * .42, h * .3); g.font = `${h * .11}px ${FONT}`; g.fillText('HATI LAPANG', w * .42, h * .5);
  });

  // ---- kos: my room can be looked into, so its shell is separate -------------------
  const K = new Builder(), F = new Builder();
  const kx0 = -1.7, kx1 = -4.7, kz0 = -26.9, kz1 = -24.3, dz = -25.0;
  b.box('plaster', '#d9d2c0', -4.85, -4.7, 0, 2.6, -31.4, -23.2);            // back
  b.box('plaster', '#d9d2c0', kx0, kx1, 0, 2.6, kz1, -23.2);                // towards no. 12
  b.box('plaster', '#d9d2c0', kx0, kx1, 0, 2.6, -31.4, kz0);                // Dodi's side
  block(-9, -1.7, kz1, -23.2, 5.6); block(-9, -1.7, -31.4, kz0, 5.6); block(-9, -4.7, kz0, kz1, 5.6);
  b.box('tile', '#c9b9a4', kx1, kx0, -.08, .012, kz0, kz1);
  F.box('plaster', '#d9d2c0', kx0 - .1, kx0, 0, 2.6, kz0, dz - .45); F.box('plaster', '#d9d2c0', kx0 - .1, kx0, 0, 2.6, dz + .45, kz1); F.box('plaster', '#d9d2c0', kx0 - .1, kx0, 2.05, 2.6, dz - .45, dz + .45);
  block(kx0 - .1, kx0, kz0, dz - .45, 2.6); block(kx0 - .1, kx0, dz + .45, kz1, 2.6);
  b.box('tile', '#7a3b34', -1.7, -1.67, 0, .62, -31.39, kz0); b.box('tile', '#7a3b34', -1.7, -1.67, 0, .62, kz1, -23.21); F.box('tile', '#7a3b34', -1.7, -1.67, 0, .62, kz0, dz - .45); F.box('tile', '#7a3b34', -1.7, -1.67, 0, .62, dz + .45, kz1);
  b.add(new THREE.BoxGeometry(.8, 2.0, .045), 'wood', '#4e7d6a', -2.12, 1.01, dz + .47);                  // my door, open inwards
  F.box('plaster', '#c7bda6', -1.25, -4.85, 2.6, 5.1, -31.4, -23.2); F.box('plain', '#6f675d', -1.2, -4.85, 2.52, 2.64, -31.4, -23.2); F.box('zinc', '#8f8378', -.75, -5, 5.1, 5.22, -31.5, -23.1);
  for (const z of [-29.4, -27, -24.8]) windowAt(F, -1.25, -1, z, 4.0, 1.0, .95);
  for (let z = -31.3; z < -23.2; z += .16) F.box('plain', '#7a3b34', -.78, -.75, 2.65, 3.5, z, z + .025);
  F.box('plain', '#6f675d', -.72, -1.25, 2.58, 2.66, -31.4, -23.2);
  const dodi = -29.6;
  b.box('wood', '#4e7d6a', -1.7, -1.65, .02, 2.02, dodi - .43, dodi + .43); b.box('plain', '#ded8cb', -1.7, -1.63, 0, 2.1, dodi - .5, dodi - .43); b.box('plain', '#ded8cb', -1.7, -1.63, 0, 2.1, dodi + .43, dodi + .5);
  plate('9', -1.688, 1.72, dodi + .78, Math.PI / 2); doors.push({ no: '9', x: -1.15, z: dodi });
  const front = F.finish(scene, b);
  sign(1.5, .5, -1.685, 2.28, -27.8, Math.PI / 2, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#d7263d'; g.fillRect(0, 0, w, h * .16); g.font = `${h * .42}px ${FONT}`; g.fillText('KOS BU IDA', w / 2, h * .46); g.fillStyle = '#1b1b2a'; g.font = `${h * .2}px ${FONT}`; g.fillText('Bebas banjir*', w / 2, h * .82); });

  // room contents. tukar: bentuk sementara sampai perabot dari aset character-3d datang (src/tanaman.js); benda: [nama, [x, y, z, putar, skala], jarak]
  const tukar = new Builder({ dari: b }), tukarGrup = new THREE.Group(), benda = [['kasur-busa', [-3.68, .012, -26.4, Math.PI / 2, 1], 14], ['koper-lawas', [-4.3, .012, -24.52, 0, 1], 14], ['kipas-berdiri', [-4.42, .012, -25.12, Math.PI / 2, .95], 14], ['rice-cooker', [-3.75, .012, -24.52, Math.PI, 1], 14], ['galon-air', [-3.35, .012, -24.5, .4, 1], 14]];
  tukar.box('cloth', '#3f6fa3', -4.62, -2.75, .01, .16, -26.82, -25.95); tukar.box('cloth', '#e9e4da', -4.55, -4.15, .16, .25, -26.72, -26.05); tukar.box('cloth', '#c96f4a', -3.55, -2.77, .155, .19, -26.84, -25.93);
  block(-4.7, -2.75, -26.9, -25.95, .2);
  b.box('plain', '#6d4a2c', -4.69, -4.685, .44, .47, kz0, kz1); b.box('plain', '#7a5636', kx1, kx0 - .1, .43, .46, kz1 - .006, kz1); b.box('plain', '#7a5636', kx1, kx0 - .1, .43, .46, kz0, kz0 + .006);
  tukar.box('wood', '#8a4d2f', -4.6, -4.0, .0, .42, -24.75, -24.4); tukar.box('shiny', '#2c1a10', -4.62, -3.98, .19, .22, -24.76, -24.39); tukar.add(new THREE.TorusGeometry(.06, .012, 6, 14, Math.PI), 'shiny', '#2c1a10', -4.3, .42, -24.58);
  tukar.add(new THREE.CylinderGeometry(.03, .11, .3, 12), 'shiny', '#e8e8e8', -4.45, .57, -24.58); tukar.add(new THREE.TorusGeometry(.15, .008, 6, 22), 'shiny', '#5aa0c8', -4.45, .8, -24.56, 0, Math.PI / 2); tukar.add(new THREE.BoxGeometry(.02, .24, .05), 'shiny', '#5aa0c8', -4.45, .8, -24.56, .5); tukar.add(new THREE.BoxGeometry(.02, .24, .05), 'shiny', '#5aa0c8', -4.45, .8, -24.56, 2.07);
  // baju di gantungan: badan, dua lengan, dan kerah, sedikit bergelombang
  const baju = (lebar, panjang) => { const q = new THREE.Shape(), a = lebar / 2; q.moveTo(-a * .3, 0); q.quadraticCurveTo(0, -.05, a * .3, 0); q.lineTo(a, -.05); q.lineTo(a * 1.5, -.27); q.lineTo(a * 1.12, -.32); q.lineTo(a * .92, -.19); q.lineTo(a * .96, -panjang); q.lineTo(-a * .96, -panjang); q.lineTo(-a * .92, -.19); q.lineTo(-a * 1.12, -.32); q.lineTo(-a * 1.5, -.27); q.lineTo(-a, -.05); q.closePath();
    const g = new THREE.ExtrudeGeometry(q, { depth: .035, bevelEnabled: true, bevelSize: .008, bevelThickness: .012, bevelSegments: 2, curveSegments: 6 }), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - .017 + Math.sin(p.getX(i) * 26) * .008 * Math.min(1, -p.getY(i) * 2)); g.computeVertexNormals(); return g; };
  for (const [i, c] of ['#f4f4f1', '#33506b', '#7f8a4d', '#8c3f36'].entries()) { b.add(baju(.4, .62), 'cloth', c, -2.82 - i * .17, 1.64, kz1 - .24, 0, Math.PI / 2 + .12 * (i % 2 ? 1 : -1), 0); b.add(new THREE.TorusGeometry(.022, .003, 5, 12, 4.4), 'plain', '#3a3f44', -2.82 - i * .17, 1.665, kz1 - .212, 0, Math.PI / 2, 0); }
  b.box('plain', '#555', -3.6, -2.7, 1.68, 1.695, kz1 - .22, kz1 - .205);
  let kalender = null; const hariKe = (n) => { kalender?.removeFromParent(); kalender = sign(.42, .56, -4.68, 1.5, -25.4, Math.PI / 2, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#d7263d'; g.fillRect(0, 0, w, h * .3); g.fillStyle = '#fff'; g.font = `${h * .17}px ${FONT}`; g.fillText('HARI', w / 2, h * .16); g.fillStyle = '#1b1b2a'; g.font = `${h * .48}px ${FONT}`; g.fillText(String(n), w / 2, h * .65); }); }; hariKe(1);

  // ---- warung (east corner of the mouth), open to the alley ---------------------------
  // Warungnya aset character-3d (src/gedung-data.js). Yang di sini tampil sampai aset itu terunduh; tabrakannya hanya dipakai saat kota disusun.
  const wx = 2.75, w = new Builder(), warungLama = new THREE.Group(), nWarung = solid.length;
  b.box('ground', '#b1a694', 1.7, wx, -.1, .02, -6.6, -.2);
  w.box('plaster', '#e8d9b0', 5.4, 5.55, 0, 2.7, -6.6, -.2); b.box('plaster', '#e3a13a', 1.75, 5.5, 0, 2.7, -6.6, -6.48); b.box('plaster', '#e3a13a', 1.75, 5.5, 0, 2.7, -.32, -.2);
  w.box('zinc', '#8fa3a4', 1.0, 5.6, 2.7, 2.79, -6.7, -.1); w.box('plaster', '#d58c3a', 1.75, 5.55, 2.8, 5.0, -6.6, -.2); w.box('zinc', '#97867a', 1.4, 5.7, 5.0, 5.1, -6.7, -.1);
  for (const z of [-5, -1.9]) windowAt(w, 1.75, 1, z, 3.9, 1.1, .9);
  b.box('tile', '#b8c8c4', wx, 5.4, -.08, .015, -6.5, -.3);
  w.box('tile', '#2f7d76', wx, wx + .5, 0, .92, -5.2, -.9); w.box('wood', '#a8733f', wx - .08, wx + .55, .92, .97, -5.25, -.85);
  block(wx, wx + .5, -6.5, -.9, 1); block(1.72, 5.6, -6.65, -6.45, 5); block(1.72, 5.6, -.35, -.15, 5);
  // glass case with food, jars, crackers, gas and gallons
  w.box('window', '#dcebe8', wx + .02, wx + .4, .97, 1.42, -2.3, -1.1); w.box('plain', '#c9b28a', wx, wx + .42, 1.42, 1.45, -2.33, -1.07);
  for (let i = 0; i < 5; i++) { const z = -2.7 - i * .24; w.add(new THREE.CylinderGeometry(.075, .075, .2, 14), 'shiny', pick(['#e8b04a', '#c9552f', '#f1e2b6', '#9b5d2f']), wx + .2, 1.07, z); w.add(new THREE.CylinderGeometry(.08, .08, .04, 14), 'shiny', '#d7263d', wx + .2, 1.19, z); }
  for (let r = 0; r < 3; r++) { w.box('wood', '#a8733f', 5.0, 5.4, .6 + r * .5, .63 + r * .5, -5.6, -1.2); }
  const wares = [['tea_bottle', .1, 1], ['energy_drink', .09, 1.1], ['condensed_milk', .1, 1.25], ['instant_noodle_cup', .13, 1.15], ['chili_sauce', .1, 1], ['instant_noodle_pack', .16, 1]];
  for (const [k, [name, step, size]] of wares.entries()) { const at = [], r = k % 3, z0 = k < 3 ? -5.5 : -3.35; for (let z = z0; z < z0 + 2.05; z += step) for (const x of [5.08, 5.24]) at.push([x, .63 + r * .5, z, -Math.PI / 2 + rnd(-.15, .15), size]); place(warungLama, props[name], at, false); }
  place(warungLama, props.coffee_sachets, [0, 1, 2, 3].map((i) => [wx - .04, 2.13, -5.1 + i * .22, -Math.PI / 2, 1]), false);
  place(warungLama, props.water_gallon, [[2.42, .02, -5.6, 1], [2.42, .02, -5.95, 2], [2.1, .02, -5.8, 0]]);
  block(1.95, 2.6, -6.15, -5.4, .6);
  place(warungLama, props.gas_cylinder, [[2.45, .02, -6.28, -1.4], [2.12, .02, -6.25, -1.8]]);
  b.box('shiny', '#8a2f2a', 1.88, 2.06, .5, .7, -3.04, -2.68); b.box('plain', '#e8dcc0', 1.87, 1.88, .53, .67, -3.01, -2.85); b.box('plain', '#ddd', 2, 2.01, .7, 1.12, -2.73, -2.72);      // radio di ujung bangku
  for (const o of solid.slice(nWarung)) o.lama = true; block(1.72, 5.6, -6.65, -6.45, 2.7); block(1.72, 5.6, -.35, -.15, 2.7);
  spots.radio = { x: 1.7, z: -2.5 };
  // bench
  const bench = (x, z, len, along, c = '#8d5f38') => { const t = .3; if (along) { b.box('wood', c, x - t / 2, x + t / 2, .43, .47, z - len / 2, z + len / 2); for (const e of [-1, 1]) b.box('wood', c, x - .11, x + .11, 0, .43, z + e * (len / 2 - .15) - .03, z + e * (len / 2 - .15) + .03); block(x - t / 2, x + t / 2, z - len / 2, z + len / 2, .5); } else { b.box('wood', c, x - len / 2, x + len / 2, .43, .47, z - t / 2, z + t / 2); for (const e of [-1, 1]) b.box('wood', c, x + e * (len / 2 - .15) - .03, x + e * (len / 2 - .15) + .03, 0, .43, z - .11, z + .11); block(x - len / 2, x + len / 2, z - t / 2, z + t / 2, .5); } };
  const seats = [-4.35, -3.65].map((z) => ({ position: new THREE.Vector3(1.97, 0, z), heading: -Math.PI / 2 }));      // bangku panjang di depan warung
  const stripes = (g, w, h, cols) => { const n = 16; for (let i = 0; i < n; i++) { g.fillStyle = cols[i % 2]; g.fillRect(i * w / n, 0, w / n + 1, h); } };
  sign(5.9, .95, 1.2, 2.42, -3.4, -Math.PI / 2, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#1762a8'; g.fillRect(0, h * .84, w, h * .16);
    g.lineJoin = 'round'; g.font = `${h * .52}px ${FONT}`; g.strokeStyle = '#ffc914'; g.lineWidth = 14; g.strokeText('WARUNG BU TINI', w / 2, h * .33); g.fillStyle = '#d7263d'; g.fillText('WARUNG BU TINI', w / 2, h * .33);
    g.fillStyle = '#1b1b2a'; g.font = `${h * .17}px ${FONT}`; g.fillText('NASI  •  KOPI  •  GALON  •  GAS  •  KABAR SATU GANG', w / 2, h * .71);
  }, warungLama);
  sign(.62, .5, wx - .06, .62, -1.6, -Math.PI / 2, (g, w, h) => { g.fillStyle = '#fff7cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b2a'; g.font = `${h * .17}px ${FONT}`; ['Hari ini bayar,', 'besok boleh utang.', '(besok baca lagi)'].forEach((t, i) => g.fillText(t, w / 2, h * (.24 + i * .26), w * .92)); }, warungLama);

  // ---- ojol stand on the west pavement --------------------------------------------------
  b.box('zinc', '#d97a28', -7.4, -2.6, 2.35, 2.42, .3, 2.7);
  for (const x of [-7.2, -2.8]) for (const z of [.5, 2.5]) b.add(new THREE.CylinderGeometry(.035, .035, 2.38, 8), 'plain', '#3a3f44', x, 1.18, z);
  bench(-5.4, .75, 2.6, false); block(-7.3, -7.1, .4, .6); block(-7.3, -7.1, 2.4, 2.6); block(-2.9, -2.7, 2.4, 2.6); block(-2.9, -2.7, .4, .6);
  seats.push({ position: new THREE.Vector3(-5.9, 0, .75), heading: 0 });
  sign(3.6, .55, -5.0, 2.12, 2.72, 0, (g, w, h) => { stripes(g, w, h, ['#22262b', '#22262b']); g.fillStyle = '#ffc914'; g.font = `${h * .5}px ${FONT}`; g.fillText('PANGKALAN OJOL', w / 2, h * .4); g.fillStyle = '#fff'; g.font = `${h * .24}px ${FONT}`; g.fillText('yang penting sampai', w / 2, h * .8); });
  b.box('brick', '#c9a98a', -26, -1.72, 0, 3.4, -.5, -.02);  block(-26, -1.7, -5, 0, 4); block(5.5, 26, -6.6, 0, 4);
  // ruko di sebelah warung: dari aset character-3d (src/deret.js). Sampai asetnya datang, tembok dengan pintu gulung yang tampil
  const rukoLama = new Builder({ dari: b, kosong: adaDeret }), rukoGrup = new THREE.Group(), rukoBaru = []; let papanKonter = null;
  rukoLama.box('plaster', '#e3cfae', 5.7, 26, 0, 3.6, -6.6, -.2);
  for (const [i, [c, t, rupa, cat]] of [['#c9552f', 'FOTOKOPI & LAMINATING', 'ruko-sempit-balkon', '#e6d3b1'], ['#1762a8', 'KONTER PULSA', 'ruko-sempit-rolling-door', '#9dbdb6'], ['#2f8f5b', 'APOTEK', 'ruko-sempit-balkon', '#efeee8'], ['#8f1d1a', 'PENJAHIT RAPI', 'ruko-sempit-rolling-door', '#ebdfbd']].entries()) {
    const u0 = 5.7 + i * 5.075, [r] = pilihDeret({ u0, u1: u0 + 5.075, w: -.1, s: 1, d: 6.5, toko: true, rupa }); r.cat = cat; rukoBaru.push(r); rukoLama.box('rolling', '#aab0b2', u0 + .2, u0 + 4.8, 0, 2.3, -.22, -.16);
    const P = r.papan, tanda = sign(P.lebar, P.tinggi, P.x, P.y, P.z + .06, 0, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `${h * .6}px ${FONT}`; g.fillText(t, w / 2, h / 2, w * .92); }); if (i === 1) papanKonter = tanda;      // rukonya bisa dibeli pemain, lihat usaha-rupa.js
  }

  // parked motorbikes, one with Mas Yanto's bag
  for (const [n, at, warna] of [['matic', [-6.3, 0, 1.8, .5], '#e8e6df'], ['matic', [1.18, 0, -25.6, Math.PI], '#7a1f2b'], ['trail', [-7.4, 0, 1.9, .62], '#1c5f3a']]) placeDua(scene, props[`motor-${n}_parkir`], props[`motor-${n}_jauh`], at, [warna]);
  block(-6.8, -5.8, 1.2, 2.4, 1); block(-7.9, -6.9, 1.35, 2.5, 1); block(.85, 1.5, -26.5, -24.7, 1);
  // the bakso cart whose owner is always just away
  place(warungLama, props.bakso_cart_printed, [[5.2, 0, 1.15, 0]]); block(4.1, 6.3, .6, 1.7, 1); solid.at(-1).lama = true; place(scene, props.market_umbrella, [[7.1, 0, 1.6, .3]]); block(7.0, 7.2, 1.5, 1.7, 3);
  place(scene, props.plastic_stool, [[6.75, 0, 1.0, .3], [7.6, 0, 1.2, 1], [7.4, 0, 2.2, 2]]); place(scene, props.plastic_chair, [[-3.35, 0, .72, .35], [11.0, 0, -16.55, Math.PI], [1.35, 0, -23.0, -1.7]]);
  place(warungLama, props.goods_sack, [[4.75, .02, -5.9, 0]]); place(scene, props.goods_sack, [[8.0, 0, -17.95, 2]]); block(7.6, 8.4, -18.3, -17.6, .9); block(1.15, 1.6, -23.3, -22.7, .9); block(-3.6, -3.1, .5, 1, .9); block(10.8, 11.25, -16.8, -16.2, .9);
  spots.bakso = { x: 5.2, z: 2.1 };
  place(scene, props.utility_pole, [[-9.2, 0, 2.7, Math.PI / 2]]);

  // banner over the mouth with the smiling logo
  for (const x of [-1.9, 1.62]) b.add(new THREE.CylinderGeometry(.04, .05, 4.4, 8), 'plain', '#6b6f72', x, 2.2, .35);
  sign(3.5, .85, -.14, 3.85, .36, 0, (g, w, h) => { g.fillStyle = '#f3ead6'; g.fillRect(0, 0, w, h); smile(g, h * .62, h * .42, h * .34); g.textAlign = 'left'; g.fillStyle = '#a8283a'; g.font = `${h * .33}px ${FONT}`; g.fillText('SENYUM RAKYAT', h * 1.15, h * .34); g.fillStyle = '#5b4d46'; g.font = `${h * .22}px ${FONT}`; g.fillText('peduli warga.', h * 1.17, h * .7); });
  spots.spanduk = { x: 0, z: 1.1 };

  // ---- side alley and the old man's house ----------------------------------------------
  rumahLama.box('plaster', '#cfd8c4', 6.7, 13.2, 0, 2.8, -15.99, -11.2); b.box('plaster', '#cfd8c4', 13.2, 14.3, 0, 2.8, -15.99, -11.2); block(6.7, 14.3, -16, -11, 2.8); rumahLama.box('zinc', '#94897c', 6.4, 13.2, 2.8, 2.9, -16.4, -11.2); b.box('zinc', '#94897c', 13.2, 14.4, 2.8, 2.9, -16.4, -11.2);
  b.box('plaster', '#cdbb98', 9.2, 9.6, 0, 2.6, -24, -18.4); block(9.2, 9.6, -24, -18.4, 2.6);
  b.box('brick', '#b87f60', 14, 14.33, 0, 2.6, -21.3, -11); block(14, 14.6, -21.3, -11, 2.6); b.box('brick', '#a8755a', 9.6, 14.3, 0, 2.4, -21.3, -21); block(9.4, 14.6, -21.6, -21, 2.4);
  rumahLama.box('wood', '#5c4430', 10.1, 10.95, .02, 2.0, -16.03, -15.98); for (const x of [10.02, 10.95]) rumahLama.box('plain', '#ded8cb', x, x + .08, 0, 2.08, -16.05, -15.97);
  rumahLama.box('plain', '#ece6d8', 11.9, 13.0, .95, 1.95, -16.05, -15.98); rumahLama.box('window', '#4c606a', 11.96, 12.94, 1.01, 1.89, -16.07, -16.0);
  bench(12.4, -16.6, 1.3, false, '#9b7448'); seats.push({ position: new THREE.Vector3(12.4, 0, -16.6), heading: Math.PI });
  spots.pintuKakek = { x: 10.5, z: -16.55 };
  rumahLama.box('window', '#4c606a', 7.6, 8.5, 1.05, 1.9, -16.05, -15.98); rumahLama.box('plain', '#ece6d8', 7.53, 8.57, .98, 1.97, -16.03, -15.98);
  // washing line; index 7 is the extra white one that appears late at night
  for (const z of [-19.9, -19.2]) for (const x of [9.9, 13.7]) b.add(new THREE.CylinderGeometry(.02, .02, 2.1, 6), 'plain', '#4b4f52', x, 1.05, z);
  const cloths = [], line = (x, z, w, h, c) => { const g = new THREE.PlaneGeometry(w, h, 6, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9 + x) * .025 * (1 - (p.getY(i) + h / 2) / h) * 2); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: .95 })); m.position.set(x, 2.02 - h / 2, z); m.castShadow = true; scene.add(m); cloths.push(m); return m; };
  for (const z of [-19.9, -19.2]) b.box('plain', '#777', 9.9, 13.7, 2.02, 2.028, z - .004, z + .004);
  [[10.3, -19.9, .5, .7, '#c9552f'], [11.0, -19.9, .6, .8, '#e8e2d2'], [11.8, -19.9, .55, .65, '#3f6fa3'], [12.6, -19.9, .7, .9, '#8c7cc4'], [10.5, -19.2, .6, .75, '#ffc914'], [11.4, -19.2, .5, .6, '#2f7d76'], [13.1, -19.2, .6, .85, '#d98c8c']].forEach((a) => line(...a));
  const ghost = line(12.3, -19.2, .62, 1.5, '#fbfdff'); ghost.visible = false; ghost.material.emissive.set('#8fb4d8'); ghost.material.emissiveIntensity = .35;
  spots.jemuran = { x: 11.8, z: -18.6 };

  // ---- clutter that makes it an alley -------------------------------------------------
  const potGang = []; const pot = (x, z, k = 1) => {
    tukar.add(new THREE.CylinderGeometry(.13 * k, .1 * k, .22 * k, 12), 'plain', pick(['#b5563a', '#e9e9e4', '#3a3f44', '#d9a441']), x, .11 * k, z);
    for (let i = 0; i < 9; i++) { const a = i * .7, g = new THREE.PlaneGeometry(.09 * k, .42 * k, 1, 3), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const t = p.getY(j) / (.42 * k) + .5; p.setZ(j, t * t * .14 * k); p.setX(j, p.getX(j) * (1 - t * .8)); } g.translate(0, .21 * k, 0); g.computeVertexNormals(); tukar.add(g, 'leaf', pick(['#4f7d3a', '#6b9a45', '#3d6b3a', '#7fae5a']), x, .2 * k, z, .35, a); }
  };
  for (const [x, z, k] of [[-1.42, -3.2, 1], [-1.42, -4.9, 1.2], [-1.45, -6.5, .9], [-1.45, -14, 1.1], [-1.45, -16.6, 1.2], [-1.45, -18.3, 1], [1.45, -7.2, 1.1], [1.45, -8.9, .9], [1.45, -19.0, 1], [1.45, -23.9, 1.2], [1.45, -23.9, 1], [-1.45, -32, 1.1], [-1.45, -33.4, .9], [1.45, -33, 1.2], [3.2, -16.25, 1], [5.2, -16.25, 1.2], [13.6, -16.5, 1.2], [9.9, -16.3, .9], [13.6, -20.6, 1.3]]) { pot(x, z, k); potGang.push([x, z, k]); }
  const toren = (x, z, y) => { benda.push(['toren-atap', [x, y, z, x, .8], 90]); tukar.add(new THREE.CylinderGeometry(.5, .5, 1.1, 20), 'shiny', '#e0702a', x, y + .85, z); tukar.add(new THREE.CylinderGeometry(.2, .5, .2, 20), 'shiny', '#e0702a', x, y + 1.5, z); for (const e of [-1, 1]) for (const f of [-1, 1]) tukar.box('plain', '#555a5e', x + e * .35 - .03, x + e * .35 + .03, y, y + .32, z + f * .35 - .03, z + f * .35 + .03); };
  toren(-2.6, -29.9, 5.22); toren(-2.9, -24.4, 5.22);
  for (const [s, z, y] of [[-1, -28.2, 3.75], [-1, -25.9, 3.75]]) { const x = s * (y > 3 ? 1.24 : 1.69); benda.push(['blower-ac', [x, y, z, -s * Math.PI / 2, .85], 26]); tukar.box('shiny', '#e9e9e4', x, x - s * .28, y, y + .5, z - .38, z + .38); tukar.add(new THREE.CylinderGeometry(.18, .18, .02, 18), 'plain', '#6a6e70', x - s * .285, y + .25, z - .08, 0, 0, Math.PI / 2); }
  // cables
  const wire = (a, c, sag, r = .011) => { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14; p.push(new THREE.Vector3(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - Math.sin(Math.PI * t) * sag, a[2] + (c[2] - a[2]) * t)); } b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 14, r, 4), 'plain', '#141516'); };
  for (const z of [-6.8, -17.4, -29.0]) { b.add(new THREE.CylinderGeometry(.06, .08, 6.2, 8), 'plain', '#7b766c', 1.6, 3.1, z); b.box('plain', '#55504a', .9, 1.55, 5.7, 5.78, z - .04, z + .04); block(1.5, 1.7, z - .1, z + .1, 6); }
  for (const [z0, z1] of [[2.6, -6.8], [-6.8, -17.4], [-17.4, -29], [-29, -36]]) for (let i = 0; i < 5; i++) wire([1.5 - i * .14, 5.75 - i * .1, z0], [1.5 - i * .14, 5.75 - i * .1, z1], rnd(.2, .7));
  for (const z of [-3, -8, -12.4, -20.5, -26, -32.5]) wire([-1.6, rnd(3.4, 4.6), z + rnd(-1, 1)], [1.5, rnd(4.6, 5.6), z + rnd(-2, 2)], rnd(.2, .5));
  for (const z of [-7.7, -11.5, -22.4, -30.6]) { // red and white bunting
    wire([-1.7, 2.95, z], [1.7, 2.95, z + .5], .28, .006);
    for (let i = 1; i < 14; i++) { const t = i / 14, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.09, 0, 0, .09, 0, 0, 0, -.2, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, .5, 1], 2)); g.computeVertexNormals(); b.add(g, 'cloth', i % 2 ? '#d7263d' : '#fafafa', -1.7 + 3.4 * t, 2.95 - Math.sin(Math.PI * t) * .28, z + .5 * t, rnd(-.3, .3)); }
  }
  // clothes drying upstairs, a broom, a bird cage, crates, sandals, a bucket
  for (const [x, z, c] of [[-.68, -28.6, '#d98c8c'], [-.68, -30.2, '#2f7d76']]) b.add(baju(.46, .6), 'cloth', c, x, 3.55, z, 0, Math.PI / 2, 0);
  b.add(new THREE.CylinderGeometry(.012, .012, 1.3, 6), 'wood', '#a8733f', -1.55, .72, -23.6, 0, 0, .12); b.add(new THREE.ConeGeometry(.1, .3, 10), 'leaf', '#c9a25a', -1.47, .16, -23.6);
  b.add(new THREE.CylinderGeometry(.13, .11, .24, 16), 'shiny', '#1762a8', 1.42, .12, -21.6); tukar.add(new THREE.CylinderGeometry(.12, .12, .3, 12), 'wood', '#b98a4a', -1.2, 2, -10.7); tukar.add(new THREE.ConeGeometry(.14, .14, 12), 'wood', '#8d5f38', -1.2, 2.2, -10.7); benda.push(['sangkar-burung', [-1.2, 1.78, -10.7, 0, 1], 20], ['jemuran-lipat', [5.2, 0, -16.75, 0, 1], 24], ['jemuran-bulat', [2.45, 2.3, -6.75, 0, 1], 18], ['jemuran-tali', [11.8, 0, -20.2, 0, .8], 26], ['toren-menara', [7.6, 0, -21.6, .4, 1], 90]); block(4.5, 5.9, -17.1, -16.4, 1.1);
  for (const [x, z] of [[-1.25, -1.35], [-1.25, -9.4], [1.2, -9.8], [1.25, -20.4], [-1.25, -25.6], [-1.25, -34.3]]) for (const e of [0, .12]) b.box('plain', pick(['#1b1b1d', '#2f8f5b', '#1762a8', '#8a4a3a']), x, x + .24, .01, .03, z + e, z + e + .085);
  for (let i = 0; i < 3; i++) b.box('plain', ['#c9302c', '#1762a8', '#c9302c'][i], 13.2, 13.75, i * .28, i * .28 + .26, -20.9, -20.5); block(13.2, 13.75, -20.9, -20.5, .9);
  // stickers and a poster
  const sticker = (x, y, z, ry, bg, lines) => sign(.34, .22, x, y, z, ry, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `${h * .3}px ${FONT}`; lines.forEach((t, i) => g.fillText(t, w / 2, h * (.32 + i * .38), w * .9)); });
  sticker(-1.69, 1.2, -5.4, Math.PI / 2, '#c9302c', ['SEDOT WC', '24 JAM']); sticker(-1.69, 1.35, -14.3, Math.PI / 2, '#1762a8', ['BADUT', 'ULANG TAHUN']); sticker(1.69, 1.3, -11.5, -Math.PI / 2, '#2f8f5b', ['GADAI BPKB', 'CEPAT']); sticker(1.69, 1.25, -25.0, -Math.PI / 2, '#c9302c', ['SEDOT WC', 'LAIN LAGI']); sticker(1.69, 1.1, -30.3, -Math.PI / 2, '#d9861c', ['LOWONGAN', 'TANPA IJAZAH']);
  sign(.6, .8, -1.69, 1.5, -17.9, Math.PI / 2, (g, w, h) => { g.fillStyle = '#ffc914'; g.fillRect(0, 0, w, h); smile(g, w / 2, h * .22, w * .26); g.fillStyle = '#1b1b2a'; g.font = `${h * .1}px ${FONT}`; ['BUTUH DANA?', 'KAMI TAHU.', 'Kami selalu tahu.'].forEach((t, i) => g.fillText(t, w / 2, h * (.55 + i * .15), w * .9)); });

  // Pak Lurah, asleep in the middle of the road
  const cat = new THREE.Group(), fur = new THREE.MeshStandardMaterial({ color: '#d8792c', roughness: 1 }), dark = new THREE.MeshStandardMaterial({ color: '#a8541a', roughness: 1 }), cream = new THREE.MeshStandardMaterial({ color: '#f5dcb8', roughness: 1 });
  const lump = (m, x, y, z, a, c, d) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), m); o.position.set(x, y, z); o.scale.set(a, c, d); o.castShadow = o.receiveShadow = true; cat.add(o); return o; };
  const belly = lump(fur, 0, .085, 0, .19, .1, .135); lump(fur, .15, .085, .07, .075, .065, .07); lump(cream, .2, .07, .105, .035, .028, .035);
  for (const e of [-.035, .035]) { const o = new THREE.Mesh(new THREE.ConeGeometry(.024, .05, 6), dark); o.position.set(.14 + e, .15, .06 - e * .6); cat.add(o); }
  for (let i = -2; i < 3; i++) lump(dark, i * .06 - .03, .1, 0, .013, .088, .125);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-.16, .05, -.03], [-.2, .04, .08], [-.1, .035, .17], [.04, .035, .19]].map((p) => new THREE.Vector3(...p))), 16, .024, 8), dark); tail.castShadow = true; cat.add(tail);
  cat.position.set(-.1, 0, -15.0); cat.rotation.y = .5; scene.add(cat); spots.kucing = { x: -.1, z: -15.0 };

  // ---- skyline: another Jakarta just behind the roofs --------------------------------------
  // Fasadnya digambar terang, lalu kabut kota menelannya dari bawah: pucuk paling jelas, kaki hampir hilang.
  const [tc, tg] = makeCanvas(256, 512), [ec, eg] = makeCanvas(256, 512); tg.fillStyle = '#b9b6ae'; tg.fillRect(0, 0, 256, 512); eg.fillStyle = '#000'; eg.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 16) for (let x = 0; x < 256; x += 16) { const v = acak(92, 140); tg.fillStyle = `rgb(${v * .86},${v},${v * 1.1})`; tg.fillRect(x + 2, y + 4, 13, 10); if (acak() < .34) { eg.fillStyle = ['#ffdf9a', '#fff1c9', '#bcd8ff'][Math.floor(acak(3))]; eg.fillRect(x + 2, y + 4, 13, 10); } }
  const kabut = { value: new THREE.Color() }, terang = { value: new THREE.Color() }, malamGedung = { value: 0 };
  const glass = new THREE.ShaderMaterial({ fog: false, uniforms: { peta: { value: texture(tc, true) }, nyala: { value: texture(ec, true) }, kabut, terang, malam: malamGedung }, vertexShader: 'varying vec2 u;varying float t;attribute vec3 rona_;varying vec3 rona;varying vec3 n;void main(){u=uv;t=position.y;n=normal;rona=rona_;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D peta;uniform sampler2D nyala;uniform vec3 kabut;uniform vec3 terang;uniform float malam;varying vec2 u;varying float t;varying vec3 n;varying vec3 rona;void main(){vec3 c=texture2D(peta,u).rgb*rona*terang*(.62+.3*n.x+.22*abs(n.z)+.25*n.y);c+=texture2D(nyala,u).rgb*malam*.8;gl_FragColor=vec4(mix(c,kabut,1.-.6*smoothstep(2.,64.,t)),1.);\n#include <colorspace_fragment>\n}' });
  const RONA = [[1, .97, .9], [.62, .78, .92], [.9, .74, .62], [.55, .62, .68], [.98, .98, 1]], menara = [], kotakMenara = (x, z, w, d, y0, y1) => { const g = new THREE.BoxGeometry(w, y1 - y0, d), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(w / 24)), uv.getY(i) * (y1 - y0) / 62); const r = RONA[Math.abs(Math.round(x + z)) % RONA.length]; g.setAttribute('rona_', new THREE.Float32BufferAttribute(Array.from({ length: uv.count }, () => r).flat(), 3)); menara.push(g.translate(x, (y0 + y1) / 2, z)); };
  const letakMenara = [[-150, -205, 22, 90], [-105, -230, 26, 130], [-52, -215, 20, 105], [-8, -240, 30, 150], [40, -212, 20, 96], [86, -228, 26, 138], [138, -206, 22, 84], [205, -120, 24, 110], [225, -60, 26, 140], [208, 0, 20, 92], [230, 62, 28, 126], [204, 118, 22, 88], [-204, -108, 22, 96], [-226, -48, 26, 128], [-206, 22, 22, 90], [-228, 84, 26, 118], [-130, 160, 24, 84], [-70, 178, 28, 112], [-14, 160, 22, 78], [44, 182, 26, 120], [104, 164, 22, 92], [160, 176, 26, 104]];
  letakMenara.forEach(([x, z, w, h], i) => {
    if (i === 4) return;      // di sana sekarang berdiri menara-kaca dari aset, lihat gedung-data.js
    const t = h * .55; if (i % 3 === 0) { kotakMenara(x, z, w, w, -1, t * .78); kotakMenara(x, z, w * .68, w * .68, t * .78, t); kotakMenara(x, z, .7, .7, t, t + 9); } else if (i % 3 === 1) { kotakMenara(x - w * .2, z, w * .58, w * .8, -1, t); kotakMenara(x + w * .26, z + 2, w * .5, w * .7, -1, t * .84); } else { kotakMenara(x, z, w, w * .7, -1, t); kotakMenara(x, z, w * .35, w * .35, t, t + 3); }
  });
  const menaraLama = new THREE.Mesh(mergeGeometries(menara), glass); menaraLama.frustumCulled = false; scene.add(menaraLama);
  // barisan pohon jauh di belakang rumah tepi, satu gambar yang diulang
  { const [c, g] = makeCanvas(2048, 256), daun = (x, y, r, v) => { for (const d of [-2048, 0, 2048]) { g.fillStyle = `rgb(${74 * v},${96 * v},${58 * v})`; g.beginPath(); g.ellipse(x + d, y, r, r * acak(.6, .95), acak(3), 0, 7); g.fill(); } };
    // tiap pohon: rumpun daun bertumpuk, gelap di bawah dan terang di atas; di sela-selanya kelapa
    for (let lapis = 0; lapis < 3; lapis++) for (let i = 0; i < 34; i++) { const x = acak(2048), t = acak(60, 150) - lapis * 34, l = acak(26, 62), kaki = 256; for (let k = 0; k < 90; k++) { const a = acak(6.3), q = Math.sqrt(acak()), u = Math.cos(a) * q, h = Math.sin(a) * q; daun(x + u * l, kaki - t + h * t * .42, acak(4, 12), (.62 + lapis * .1) * (1 - h * .38) * acak(.85, 1.15)); } for (let k = 0; k < 40; k++) daun(x + acak(-l, l), acak(kaki - t * .7, kaki), acak(8, 18), .55 + lapis * .1); }
    for (let i = 0; i < 9; i++) { const x = 90 + i * 228 + acak(-60, 60), y = acak(28, 84); g.strokeStyle = 'rgb(86,82,66)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x + 10, 150, x + 4, y); g.stroke(); for (let k = 0; k < 11; k++) { const a = -Math.PI * k / 10, r = acak(26, 38), v = acak(.6, .95); g.strokeStyle = `rgb(${72 * v},${96 * v},${56 * v})`; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 4, y); g.quadraticCurveTo(x + 4 + Math.cos(a) * r * .7, y + Math.sin(a) * r * .6 - 6, x + 4 + Math.cos(a) * r, y + Math.sin(a) * r * .3 + 14); g.stroke(); } }
    const lembar = [[-180, 118, 180, 118], [180, -150, -180, -150], [-172, 118, -172, -150], [172, -150, 172, 118]].map(([x0, z0, x1, z1]) => { const l = Math.hypot(x1 - x0, z1 - z0), q = new THREE.PlaneGeometry(l, 17); for (let i = 0; i < 4; i++) q.attributes.uv.setX(i, q.attributes.uv.getX(i) * Math.round(l / 90)); return q.rotateY(-Math.atan2(z1 - z0, x1 - x0)).translate((x0 + x1) / 2, 8, (z0 + z1) / 2); });
    const pohon = new THREE.Mesh(mergeGeometries(lembar), new THREE.ShaderMaterial({ fog: false, side: THREE.DoubleSide, uniforms: { peta: { value: texture(c, true) }, kabut, terang }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D peta;uniform vec3 kabut;uniform vec3 terang;varying vec2 u;void main(){vec4 c=texture2D(peta,u);if(c.a<.5)discard;gl_FragColor=vec4(mix(c.rgb*terang,kabut,.42),1.);\n#include <colorspace_fragment>\n}' })); pohon.frustumCulled = false; scene.add(pohon); }
  // rumah lampu: [x, y, z, jangkauan, warna, kuat]. Hanya yang terdekat yang benar-benar menyala.
  const suasana = { muka: { x: 0, z: 0 }, raya: 0, padam: false, dalam: false, air: 0, mendung: 0 }, GANG = 6;      // padam: listrik gang mati; air: tinggi banjir dalam meter
  const air = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#8a6a3c', roughness: .3, transparent: true, opacity: .88 }); for (const [x0, x1, z0, z1] of [[-1.72, 1.72, -36, .1], [1.7, 14, -18.4, -16], [9.6, 14, -21, -18.4], [-4.75, -1.7, -26.9, -24.3]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), m); p.rotation.x = -Math.PI / 2; p.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); p.receiveShadow = true; air.add(p); } air.visible = false; scene.add(air); }
  const lampu = [[2.9, 2.3, -3.2, 9, '#ffd9a0'], [-.2, 3.0, -12.5, 7, '#ffcf8a'], [-.9, 2.4, -25.0, 7, '#ffcf8a'], [11, 2.5, -17.4, 7, '#ffd9a0'], [-5, 2.1, 1.6, 8, '#fff0d0'], [-3.2, 2.1, -25.6, 5, '#ffe2b0']];
  const bola = new THREE.MeshBasicMaterial();
  for (const [x, y, z] of lampu) { const m = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), bola); m.position.set(x, y, z); scene.add(m); }
  benihkan(BENIH_KOTA);      // letak rumah, pohon, dan toko tetap sama walau gambar di atasnya berubah
  const kota = buildTown(scene, props, { inti: b, solid, lamps: lampu, adaDeret }); w.finish(warungLama, b); kota.cadangan.add(warungLama);
  rukoLama.finish(rukoGrup, b); kota.deret.lama.add(rukoGrup); kota.deret.letak.push(...rukoBaru); rumahLama.finish(rumahGrup, b); scene.add(rumahGrup); tukar.finish(tukarGrup, b); scene.add(tukarGrup); kota.tanaman.susulLama.push(tukarGrup, ...cloths.filter((c) => c !== ghost)); kota.tanaman.benda.push(...benda); const hiasan = hiasGang(scene, b, { doors, pot: potGang }); kota.tanaman.rimbun = [...hiasan.rimbun, ...hiasKota(scene, b, { solid, pohon: kota.tanaman.mangga, pot: kota.tanaman.pot, kecuali: (x, z) => diGang([x, z]) && z < 0 }).rimbun]; for (const p of hiasan.pohon) { kota.tanaman.mangga.push(p); block(p[0] - .3, p[0] + .3, p[2] - .3, p[2] + .3, 3); }
  const iklanMalam = pasangIklan(scene, block);
  b.finish(scene);
  // bekas kotor dan teduh di kaki bangunan; kendaraan parkir bisa pindah, jadi tidak ikut
  { const pindah = new Set(kota.parkir.map((p) => p.kotak)); const kaki = new Map(); for (const o of solid.filter((o) => !pindah.has(o) && !o.lapak && o.x1 - o.x0 < 60 && o.z1 - o.z0 < 60 && o.x1 - o.x0 > .25 && o.z1 - o.z0 > .1) ) { const petak = `${Math.floor(o.x0 / 40)},${Math.floor(o.z0 / 40)}`, besar = Math.min(o.x1 - o.x0, o.z1 - o.z0) > 1.5 && (o.h ?? 3) > 2; if (!kaki.has(petak)) kaki.set(petak, []); kaki.get(petak).push([o.x0, o.x1, o.z0, o.z1, besar ? .85 : .35, besar ? .55 : .32, !besar]); }
    const lembar = HP ? [...kaki.values()] : [[...kaki.values()].flat()]; for (const l of lembar) { const m = kakiDinding(l); if (HP) m.userData.jarak = [0, 105]; scene.add(m); } }      // di HP per petak, supaya yang jauh tidak ikut digambar. Di laptop satu lembar: segitiganya sedikit, dan puluhan kali gambar jauh lebih mahal

  const markas = buatRuangMarkas(scene, b, solid, lampu), rumah = buatRuangRumah(scene, solid, lampu); rumah.papan = papanJual(scene, [136.2, -17.4], Math.PI / 2); solid.push({ x0: 136.1, x1: 136.25, z0: -17.46, z1: -17.34, h: 2.3 });

  // ---- lights -------------------------------------------------------------------------------
  const hemi = new THREE.HemisphereLight('#dfeaf2', '#8b8068', 1), sun = new THREE.DirectionalLight('#fff', 2);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(HP ? 1024 : 2048); sun.shadow.normalBias = .02; sun.shadow.bias = -.00018; sun.shadow.radius = 4.5;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 100 }); sun.shadow.camera.layers.enable(LAPIS_BAYANGAN);
  sun.target.name = 'sasaran-cahaya'; scene.add(hemi, sun, sun.target);
  const DEKAT_LAMPU = 1.5;
  // lampu titik untuk seluruh kota: beberapa mengikuti lampu terdekat, yang terakhir untuk lampu motor. Tiap lampu dihitung di setiap titik gambar, jadi di HP hanya dua yang terdekat
  const IKUT = HP ? 2 : 4, titik = Array.from({ length: IKUT + 1 }, () => { const l = new THREE.PointLight('#fff', 0, 10, 1.6); scene.add(l); return l; }), sorot = titik[IKUT];
  const dome = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { photo: { value: photo }, siang: { value: 1 }, arah: { value: new THREE.Vector3(0, 1, 0) }, silau: { value: new THREE.Color(0, 0, 0) }, a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, awan: { value: 0 }, bintik: { value: gambarBintik() }, cahayaAwan: { value: new THREE.Color() } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D photo;uniform float siang;uniform vec3 arah;uniform vec3 silau;uniform vec3 a;uniform vec3 b;uniform float awan;uniform vec3 cahayaAwan;uniform sampler2D bintik;varying vec3 p;void main(){vec3 d=normalize(p);vec3 dusk=mix(b,a,smoothstep(0.,mix(.55,.42,awan),d.y));if(awan>.001&&d.y>.01){vec2 q=d.xz/(d.y+.16);vec2 g=q+(vec2(texture2D(bintik,q*.09).r,texture2D(bintik,q.yx*.09+.4).r)-.5)*.9;float t=texture2D(bintik,g*.055+.13).r*.6+texture2D(bintik,g*vec2(.16,.11)).r*.28+texture2D(bintik,g*.41).r*.12,l=smoothstep(.47,.78,t)*smoothstep(.02,.2,d.y),s=max(0.,dot(d,arah));dusk=mix(dusk,mix(cahayaAwan,dusk,.25)*mix(1.05,.8,smoothstep(.6,.85,t)*(1.-s)),l*.72*awan);}vec2 uv=vec2(atan(d.z,d.x)*.15915494+.5,asin(mix(.42,1.,clamp(d.y,0.,1.)))*.31830989+.5);vec3 c=min(texture2D(photo,uv).rgb,vec3(3.))*.88;float g=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(1.,.97,.9)*g,smoothstep(.8,2.5,g));gl_FragColor=vec4(mix(dusk,mix(c,vec3(.62,.72,.8),.05),siang*(1.-awan)*smoothstep(.02,.34,d.y)),1.);float q=max(0.,dot(d,arah));gl_FragColor.rgb+=silau*(pow(q,1400.)*9.+pow(q,60.)*.55+pow(q,7.)*.18);\n#include <colorspace_fragment>\n}' }));
  dome.renderOrder = -1; scene.add(dome);
  scene.fog = new THREE.Fog('#cfe3ee', 35, 235);

  //          jam   atas       cakrawala  matahari   kuat hemi env  lampu
  const SKY = [[5, '#2b3a63', '#e89a70', '#ffb27a', .5, .35, .45, 1], [6.3, '#6f9fcb', '#f7cfa0', '#ffd0a0', 1.9, .65, 1.35, .25], [8, '#5793cf', '#e3e0d6', '#ffe6c8', 3.0, .42, 1.45, 0], [12, '#4585c9', '#d3dbdc', '#fff0dc', 3.4, .5, 1.6, 0], [15.5, '#5490c8', '#ecd6b4', '#ffdfb4', 3.1, .45, 1.45, 0],
    [17.4, '#5a6fa8', '#f5a45f', '#ff9a4d', 2.0, .8, 1.1, .35], [18.3, '#2a2f5c', '#c4604f', '#ff7a4a', .5, .75, .6, .9], [19.2, '#0e1432', '#2b3157', '#8fa8e0', .45, .75, .55, 1], [24, '#080c20', '#1a2040', '#8fa8e0', .4, .6, .4, 1]];
  const abu = new THREE.Color(), langit = { get atas() { return dome.material.uniforms.a.value; }, get bawah() { return dome.material.uniforms.b.value; }, get siang() { return dome.material.uniforms.siang.value; }, matahari: sun, hemi, udara: { kabut: 0, sinar: 0, warna: new THREE.Color(), hangat: new THREE.Color(), matahari: sun } }; let sasaranUdara = null, udaraAda = false;
  const C = (i, k) => (SKY[i].c ??= {})[k] ??= new THREE.Color(SKY[i][k]);
  const R = (i, k) => (LANGIT_RAYA[i].c ??= {})[k] ??= new THREE.Color(LANGIT_RAYA[i][k]), WR = new THREE.Color(), KE = new THREE.Vector3(), KANAN = new THREE.Vector3(), NAIK = new THREE.Vector3(), LUAS = [17, HP ? 25 : 36]; const TAHAN = { l: 0, ke: new THREE.Vector3(), T: new THREE.Vector3(), p: new THREE.Vector3() };
  /** Bayangan di Jalan Raya sampai lebih jauh, dan pusatnya di depan kamera. Pusatnya bergeser per titik peta, supaya tepi bayangan tidak bergetar waktu berkendara. */
  function luasBayangan(r) {
    r = Math.round(r * 8) / 8; const c = sun.shadow.camera, l = LUAS[0] + (LUAS[1] - LUAS[0]) * r; if (Math.abs(c.right - l) > .01) { Object.assign(c, { left: -l, right: l, top: l, bottom: -l, far: 100 + 120 * r }); c.updateProjectionMatrix(); sun.shadow.bias = -.0178 / (c.far - c.near); sun.shadow.radius = 4.5 - 2 * r; }
    const T = sun.target.position, jauh = r ? 41 + 62 * r : sun.position.distanceTo(T); KE.copy(sun.position).sub(T).normalize(); T.x += suasana.muka.x * (l - LUAS[0]) * .85; T.z += suasana.muka.z * (l - LUAS[0]) * .85; KANAN.set(0, 1, 0).cross(KE).normalize(); NAIK.copy(KE).cross(KANAN); const titik = 2 * l / sun.shadow.mapSize.x;
    for (const v of [KANAN, NAIK]) { const p = T.dot(v); T.addScaledVector(v, Math.round(p / titik) * titik - p); } sun.position.copy(T).addScaledVector(KE, jauh);
    // Ditahan sampai bergeser cukup jauh, supaya bayangan benda diam tidak terus digambar ulang (bayangan-diam.js). Arahnya sampai 0,08 derajat, pusatnya sampai sekitar sepersebelas luasnya
    if (TAHAN.l === l && KE.dot(TAHAN.ke) > 1 - 1e-6 && T.distanceToSquared(TAHAN.T) < (l * .09) ** 2) { T.copy(TAHAN.T); sun.position.copy(TAHAN.p); } else { TAHAN.l = l; TAHAN.ke.copy(KE); TAHAN.T.copy(T); TAHAN.p.copy(sun.position); }
  }
  const semuaLampu = (v) => { for (const l of titik) l.visible = v; };
  function light(hour, focus, motor = null, main = true) {
    if (rinci.bayangan && sun.shadow.mapSize.x !== rinci.bayangan) { sun.shadow.mapSize.setScalar(rinci.bayangan); sun.shadow.map?.depthTexture?.dispose(); sun.shadow.map?.dispose(); sun.shadow.map = null; }      // tingkat grafiknya diganti
    let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] < hour) i++;
    const A = SKY[i], Z = SKY[i + 1], t = THREE.MathUtils.clamp((hour - A[0]) / (Z[0] - A[0]), 0, 1), mix = (k) => A[k] + (Z[k] - A[k]) * t;
    dome.material.uniforms.a.value.lerpColors(C(i, 1), C(i + 1, 1), t); dome.material.uniforms.b.value.lerpColors(C(i, 2), C(i + 1, 2), t); scene.fog.color.copy(dome.material.uniforms.b.value);
    sun.color.lerpColors(C(i, 3), C(i + 1, 3), t); sun.intensity = mix(4); hemi.intensity = mix(5); hemi.groundColor.set('#8b8068'); hemi.color.lerpColors(C(i, 1), C(i + 1, 2), .6); scene.environmentIntensity = mix(6);
    const raya = suasana.raya = suasana.dalam ? 0 : diRaya(focus.x, focus.z), campur = (k) => LANGIT_RAYA[i][k] + (LANGIT_RAYA[i + 1][k] - LANGIT_RAYA[i][k]) * t; dome.material.uniforms.awan.value = raya * THREE.MathUtils.smoothstep(hour, 5.6, 6.6) * (1 - THREE.MathUtils.smoothstep(hour, 17.9, 18.8));
    if (raya) { const U = dome.material.uniforms; U.a.value.lerp(WR.lerpColors(R(i, 1), R(i + 1, 1), t), raya); U.b.value.lerp(WR.lerpColors(R(i, 2), R(i + 1, 2), t), raya); scene.fog.color.copy(U.b.value); hemi.color.lerp(WR.copy(U.a.value).lerp(U.b.value, .35), raya); sun.color.lerp(WR.lerpColors(R(i, 3), R(i + 1, 3), t), raya); sun.intensity += (campur(4) - sun.intensity) * raya; hemi.intensity += (campur(5) - hemi.intensity) * raya; scene.environmentIntensity += (campur(6) - scene.environmentIntensity) * raya; U.cahayaAwan.value.copy(sun.color).lerp(PUTIH, .4).multiplyScalar(Math.min(1.05, .32 + sun.intensity * .19)); }
    const m = suasana.mendung; if (m > 0) { const U = dome.material.uniforms, k = 1 - mix(7) * .75; abu.set('#8d99a3').multiplyScalar(k); U.a.value.lerp(abu, m * .85); abu.set('#b4bcc1').multiplyScalar(k); U.b.value.lerp(abu, m * .85); scene.fog.color.copy(U.b.value); sun.intensity *= 1 - .82 * m; hemi.intensity *= 1 + .5 * m; } scene.fog.near = 35 - 22 * m; scene.fog.far = 235 - 95 * m;
    // arah matahari dan kabutnya di cahaya-gang.js
    const k = dalamGang(focus.x, focus.z), rendah = miring(hour), kamar = suasana.dalam || diMarkas(focus.x) || (focus.x < -1.7 && focus.x > -4.8 && focus.z < -24 && focus.z > -27); sun.position.fromArray(letakMatahari(hour, k)).add(focus); sun.target.position.copy(focus); sun.intensity *= 1 + .55 * rendah * (1 - raya * .7); hemi.intensity *= 1 + .25 * rendah * (1 - raya);
    { const U = dome.material.uniforms, L = langit.udara; U.arah.value.copy(sun.position).sub(focus).normalize(); U.silau.value.copy(sun.color).lerp(PUTIH, .3).multiplyScalar(rendah * (1 - m) * Math.min(1, sun.intensity * .5)); sasaranUdara = udaraGang(hour, m, k); sasaranUdara.kabut += raya * (.0026 + .0018 * rendah) * (1 - THREE.MathUtils.smoothstep(hour, 18, 19)); const f = kamar ? 0 : 1; sasaranUdara.kabut *= f; sasaranUdara.sinar *= f; if (!udaraAda) { udaraAda = true; Object.assign(L, sasaranUdara); }
      L.kalem = raya; L.warna.copy(U.b.value).lerp(U.a.value, .35).multiplyScalar(.62 + .16 * raya); L.hangat.copy(sun.color).lerp(PUTIH, .5 - .2 * k).multiplyScalar(Math.min(1.1 - .15 * raya, sun.intensity * .3)); luasBayangan(raya); }
    dome.material.uniforms.siang.value = THREE.MathUtils.smoothstep(hour, 5.8, 7.5) * (1 - THREE.MathUtils.smoothstep(hour, 16, 17.8)) * (1 - m);
    const n = mix(7), dekat = lampu.map((l, k) => [Math.hypot(l[0] - focus.x, l[2] - focus.z), l, k]).sort((p, q) => p[0] - q[0]);
    for (let i = 0; i < IKUT; i++) { const [d, l, k] = dekat[i], t = titik[i], on = k === 5 || l[6] ? Math.max(n, .55) : n; t.position.set(l[0], l[1], l[2]); t.distance = l[3]; t.color.set(l[4]); t.intensity = suasana.padam && k < GANG ? 0 : on * 14 * (l[5] ?? 1) * Math.min(1, (dekat[IKUT][0] - d) / 2.5) * (k === 1 ? .8 + .2 * (Math.sin(hour * 900) > -.92) : 1) * Math.min(1, (Math.hypot(l[0] - focus.x, l[1] - 1.6, l[2] - focus.z) / DEKAT_LAMPU) ** 1.6); }      // tepat di bawah lampu tidak makin terang, supaya kulit tidak menyala di tepinya
    if (diMarkas(focus.x)) { sun.intensity = 0; hemi.intensity = .75; hemi.color.set('#f1f3f0'); hemi.groundColor.set('#d5d0c4'); scene.environmentIntensity = .75; if (ruangDi(focus.x, focus.z)) { const s = terangJam(hour); hemi.intensity = .34 + .5 * s; scene.environmentIntensity = .32 + .4 * s; hemi.color.set('#fff1dc'); } }      // di dalam: hanya lampu ruangan, dan cahaya siang dari jendela rumah
    semuaLampu(n > .02 || diMarkas(focus.x) || (main && focus.x < -1.7 && focus.x > -4.7 && focus.z > -26.9 && focus.z < -24.3));
    bola.color.set(n > .2 && !suasana.padam ? '#fff3d6' : '#b9b4a6'); dome.position.set(focus.x, 0, focus.z); kota.malam(n); iklanMalam(n);
    b.material('window').emissiveIntensity = suasana.padam ? 0 : n * .75; b.material('lamp').emissiveIntensity = suasana.padam ? 0 : n; malamGedung.value = n; kabut.value.copy(scene.fog.color); terang.value.copy(sun.color).multiplyScalar(Math.min(1.15, sun.intensity * .4 + .06));
    sorot.intensity = motor && n > .05 ? 26 * n : 0; if (motor) { sorot.position.set(motor.x + Math.sin(motor.h) * 3.2, 1.3, motor.z + Math.cos(motor.h) * 3.2); sorot.distance = 14; sorot.color.set('#fff3d6'); }
    if (motor?.senter) { sorot.intensity = 7 * n; sorot.position.set(motor.x + Math.sin(motor.h) * 1.3, motor.y + 1.25, motor.z + Math.cos(motor.h) * 1.3); sorot.distance = 9; sorot.color.set('#eaf1ff'); }
    return n;
  }

  let clock = 0;
  function update(dt) {
    if (sasaranUdara) for (const q of ['kabut', 'sinar']) langit.udara[q] += (sasaranUdara[q] - langit.udara[q]) * (1 - Math.exp(-dt * 1.5));      // keluar masuk kamar tidak tersentak
    clock += dt; air.visible = suasana.air > .01; air.position.y = suasana.air + Math.sin(clock * 1.1) * .006;
    belly.scale.y = .1 + Math.sin(clock * 1.8) * .004;
    cloths.forEach((c, i) => { c.rotation.x = Math.sin(clock * 1.3 + i) * .05; });
    ghost.position.z = -19.2 + Math.sin(clock * .9) * .04;
  }
  // tabrakan dicari per petak 8 meter, bukan ke seluruh kota
  solid.push(...petiTanah()); siapkanAtap(solid);
  const petak = new Map(), kosong = [];
  for (const o of solid) for (let i = Math.floor((o.x0 - 1) / 8); i <= Math.floor((o.x1 + 1) / 8); i++) for (let j = Math.floor((o.z0 - 1) / 8); j <= Math.floor((o.z1 + 1) / 8); j++) { const k = i * 1000 + j; if (!petak.has(k)) petak.set(k, []); petak.get(k).push(o); }
  /** Halangan yang datang dan pergi, misalnya truk yang parkir sehari. */
  const halang = (o, ya) => { for (let i = Math.floor((o.x0 - 1) / 8); i <= Math.floor((o.x1 + 1) / 8); i++) for (let j = Math.floor((o.z0 - 1) / 8); j <= Math.floor((o.z1 + 1) / 8); j++) { const k = i * 1000 + j, l = petak.get(k) ?? []; petak.set(k, ya ? [...l, o] : l.filter((q) => q !== o)); } };
  const dekat = (x, z) => petak.get(Math.floor(x / 8) * 1000 + Math.floor(z / 8)) ?? kosong;
  /** Tingkat Ultra: menara jauh dan tembok samping ruko memakai bentuk rincinya, dibuat waktu pertama kali diminta. */
  let rinciUltra = null; const nyatakan = async (ya, siap) => { if (ya && !rinciUltra) { rinciUltra = [buatMenara(letakMenara.filter((_, i) => i !== 4).map(([x, z, w, h]) => [x, z, w, h * .55]), { kabut, terang, malam: malamGedung }), buatTembokRinci(b)]; await siap(rinciUltra); for (const o of rinciUltra) scene.add(o); ya = rinci.nyata; } menaraLama.visible = !ya; for (const o of rinciUltra ?? []) o.visible = ya; };
  return { nyatakan, rumahLama: rumahGrup, suasana, langit, lampu, markas, tanaman: kota.tanaman, cadangan: kota.cadangan, deret: kota.deret, konter: { papan: papanKonter, rumah: rukoBaru[1] }, pintuJalan: kota.pintu, hariKe, solid, dekat, halang, parkir: kota.parkir, doors, seats, spots, front, ghost, cat, light, rumah, semuaLampu, get lampuNyala() { return titik[0].visible; }, update, room: { x0: kx1, x1: kx0 - .12, z0: kz0, z1: kz1, door: { x: kx0, z: dz } }, gallon: () => single(props.water_gallon), bag: () => single(props.delivery_bag, (m) => { const c = m.clone(); if (c.color.g > c.color.r * 1.5) c.color.set('#f07a13'); return c; }) };
}
