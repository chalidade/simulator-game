import * as THREE from 'three';
import { bahanFoto, makeCanvas, papanFoto, texture } from './bahan.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ambilGlb } from './loader.js';
import { padatkanPetak } from './padat.js';
import { RUMAH_ORANG, tabrakOrang } from './rumah-orang-data.js';

// Rumah orang yang dimasuki diam-diam: ruangan aset character-3d, ditambah dinding, kusen, dan langit di balik jendelanya.
// Susunannya di rumah-orang-data.js. Berkasnya dibuat tools/ambil-bangunan.mjs dan baru diunduh waktu pemain membuka kuncinya.
const T = 2.98, simpan = new Map(), foto = (jenis, warna) => { const k = `${jenis}|${warna}`; if (!simpan.has(k)) simpan.set(k, bahanFoto(jenis, warna)); return simpan.get(k); };
const kertas = () => { const [c, g] = makeCanvas(210, 280); g.fillStyle = '#f4efdf'; g.fillRect(0, 0, 210, 280); g.strokeStyle = '#3b4048'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(24, 52 + i * 30); for (let x = 24; x < 186 - (i % 3) * 34; x += 7) g.lineTo(x, 52 + i * 30 + Math.sin(x * 1.3 + i) * 4); g.stroke(); } g.fillStyle = 'rgba(214,190,120,.8)'; g.fillRect(74, 0, 62, 20); return texture(c); };

/** Pisahkan segitiga yang titik tengahnya memenuhi `pilih` ke bentuk lain yang memakai data titik yang sama. */
function belah(geo, pilih) {
  const p = geo.attributes.position, idx = geo.index.array, ya = [], tidak = [], v = new THREE.Vector3(), a = new THREE.Vector3();
  for (let k = 0; k < idx.length; k += 3) { v.set(0, 0, 0); for (let q = 0; q < 3; q++) v.add(a.fromBufferAttribute(p, idx[k + q])); v.divideScalar(3); (pilih(v) ? ya : tidak).push(idx[k], idx[k + 1], idx[k + 2]); }
  if (!ya.length) return [null, geo]; const buat = (l) => { const g = new THREE.BufferGeometry(); Object.assign(g.attributes, geo.attributes); g.setIndex(l); return g; }; return [buat(ya), tidak.length ? buat(tidak) : null];
}

/** Papan dinding, lis, dan kusen dengan bahan yang sama digambar sekali saja. */
export function satukanPapan(grup) {
  const per = new Map(); for (const o of grup.children) if (o.isMesh && o.material.isMeshStandardMaterial) { const k = `${o.material.uuid}|${Object.keys(o.geometry.attributes).sort()}|${!!o.geometry.index}`; if (!per.has(k)) per.set(k, []); per.get(k).push(o); }
  for (const l of per.values()) { if (l.length < 2) continue; const bahan = l[0].material; const jadi = mergeGeometries(l.map((o) => { o.updateMatrix(); return o.geometry.clone().applyMatrix4(o.matrix); })); if (!jadi) continue; for (const o of l) { o.removeFromParent(); o.geometry.dispose(); } const m = new THREE.Mesh(jadi, bahan); m.receiveShadow = true; grup.add(m); }
}

export function ruangOrang(id) {
  const D = RUMAH_ORANG[id], g = new THREE.Group(), tamu = new THREE.Group(), dapur = new THREE.Group(), kaca = []; g.add(tamu, dapur);
  const pasang = (n, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.receiveShadow = true; n.add(o); return o; };
  // alas di bawah semua ruangan, dan teras di depan pintu
  pasang(g, papanFoto('tile', D.l + .3, .1, D.d + 3.8), foto('tile', '#cfc8b8'), D.l / 2, -.062, D.d / 2 + 1.8);
  const atap = foto('plaster', '#f1eee6'); pasang(g, papanFoto('plaster', D.l + .3, .1, D.d + .3), atap, D.l / 2, T + .05, D.d / 2);
  const luar = new THREE.Mesh(new THREE.BoxGeometry(D.l + 40, 30, D.d + 40), new THREE.MeshBasicMaterial({ color: '#0d0c0e', side: THREE.BackSide, fog: false })); luar.position.set(D.l / 2, 5, D.d / 2); g.add(luar);
  const kayu = foto('wood', '#8a5f3c'), lis = foto('wood', '#6b4a34');
  for (const [x0, x1, z0, z1, barat, timur, pintu, ikut] of D.sekat) {
    const n = ikut ? tamu : g, w = (x1 - x0) / 2; let z = z0;
    const petak = (a, b, y0, y1) => { if (b - a < .02) return; for (const [x, warna] of [[x0 + w / 2, barat], [x0 + w * 1.5, timur]]) pasang(n, papanFoto('plaster', w, y1 - y0, b - a), foto('plaster', warna), x, (y0 + y1) / 2, (a + b) / 2); if (!y0) pasang(n, papanFoto('wood', x1 - x0 + .024, .09, b - a), lis, (x0 + x1) / 2, .045, (a + b) / 2); };
    for (const [a, b] of pintu) { petak(z, a, 0, T); petak(a, b, 2.1, T); for (const q of [a + .03, b - .03]) pasang(n, papanFoto('wood', .17, 2.1, .06), kayu, (x0 + x1) / 2, 1.05, q); pasang(n, papanFoto('wood', .17, .06, b - a), kayu, (x0 + x1) / 2, 2.07, (a + b) / 2); pasang(n, papanFoto('wood', .16, .02, b - a), lis, (x0 + x1) / 2, .002, (a + b) / 2); z = b; } petak(z, z1, 0, T);
  }
  // dinding barat diteruskan ke teras, supaya kamera di belakang pemain tidak melihat ujungnya
  pasang(g, papanFoto('plaster', .12, T, 3.7), foto('plaster', D.sekat[0][4]), -.06, T / 2, D.d + 1.8); pasang(g, papanFoto('plaster', .12, T, D.d + 3.8), foto('plaster', D.sekat.at(-1)[5]), D.l + .1, T / 2, D.d / 2 + 1.8);
  for (const [x0, x1, z0, z1, ikut] of D.langit) { const n = new THREE.Group(); n.add(new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, T, z1 - z0), new THREE.MeshBasicMaterial({ color: '#dfeaf0' }))); n.position.set((x0 + x1) / 2, T / 2, (z0 + z1) / 2); (ikut ? tamu : g).add(n); kaca.push(n); }
  { const [x, z] = D.kertas ?? [D.sekat[0][0], D.d - 1.4], k = pasang(g, new THREE.PlaneGeometry(.21, .28), new THREE.MeshStandardMaterial({ map: kertas(), roughness: .9 }), x - .008, 1.52, z); k.rotation.y = -Math.PI / 2; }

  satukanPapan(g); satukanPapan(tamu); satukanPapan(dapur);

  /** Unduh ruangannya, lalu satukan bahannya supaya satu rumah cukup beberapa kali gambar. Yang gagal dilewati: dinding dan lantainya tetap ada. */
  async function muat(renderer) {
    const isinya = new Map([[g, []], [tamu, []], [dapur, []]]);
    if (!location.protocol.startsWith('http')) return;
    await Promise.all(D.ruang.map(async ([nama, x, z, putar], n) => { try {
      const { scene: isi } = await ambilGlb(`gedung/${nama}.glb`), M = new THREE.Matrix4(); isi.updateMatrixWorld(true);
      const belakang = -(nama === 'ruang-tamu-kampung' ? 1.9 : 2) + .6;
      const wadah = new THREE.Group(); wadah.position.set(x, 0, z); wadah.rotation.y = putar; wadah.updateMatrixWorld(true); const meshes = []; isi.traverse((o) => { if (o.isMesh) meshes.push(o); });
      for (const o of meshes) {
        M.multiplyMatrices(wadah.matrixWorld, o.matrixWorld); if (o.material.isMeshStandardMaterial) o.material.envMapIntensity = .9;
        const taruh = (geo, ke) => { if (!geo) return; isinya.get(ke).push({ geometry: geo, material: o.material, matrix: M.clone() }); }, W = o.matrixWorld;
        if (!n) { const [a, b] = belah(o.geometry, (v) => (v.applyMatrix4(W), v.z < belakang && v.y > .02)); taruh(a, tamu); taruh(b, g); }
        else if (D.dapur && nama === 'ruang-keluarga-dapur') { const [a, b] = belah(o.geometry, (v) => (v.applyMatrix4(W), v.x > .5 && v.z < 1.1 && v.y > .02)); taruh(a, dapur); taruh(b, g); }
        else taruh(o.geometry, g);
      }
    } catch (e) { console.warn('ruangan rumah orang:', nama, e); } }));
    const petak = [...isinya.values()], jadi = renderer ? await padatkanPetak(renderer, petak) : petak;
    [...isinya.keys()].forEach((ke, i) => { for (const b of jadi[i]) { const m = new THREE.Mesh(b.geometry, b.material); if (b.matrix) { m.matrixAutoUpdate = false; m.matrix.copy(b.matrix); } m.receiveShadow = true; ke.add(m); } });
  }
  const lepas = [{ z: D.tamu, grup: tamu }]; if (D.dapur) lepas.push({ z: D.dapur, grup: dapur });
  return { g, kaca, lepas, aset: [], tabrak: tabrakOrang(id), muat };
}
