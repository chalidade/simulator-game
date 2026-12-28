import * as THREE from 'three';
import { glbLoader } from './loader.js';
import { tembusCahaya } from './bahan.js';

// Pohon, pot tanaman, dan tiang listrik dari aset character-3d (salinan ringannya dibuat tools/ambil-tanaman.mjs).
// Sampai berkasnya terunduh, bentuk lamanya yang tampil.

const POT = ['lidah-mertua', 'paku-hias', 'bougenville', 'sirih-gading'];
/** Jarak ganti dari bentuk rinci ke bentuk jauh, dalam meter. Pot tidak punya bentuk jauh: dari sana sudah tidak kelihatan. */
const GANTI = { 'pohon-mangga': 26, 'tiang-listrik': 22, pot: 32 };

/** Dahan yang menjulur ke jalan bergoyang pelan; batangnya diam. */
const angin = { value: 0 };
function goyang(m) {
  tembusCahaya(m, .9); const lama = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { lama(s, r); s.uniforms.angin = angin; s.vertexShader = `uniform float angin;\n${s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec3 q = (modelMatrix * vec4(position, 1.)).xyz; float k = smoothstep(.3, 3., q.y) * .035; transformed.x += sin(angin * 1.3 + q.x * .9 + q.y * 1.7) * k / length(modelMatrix[0].xyz); transformed.z += cos(angin * 1.1 + q.z * 1.1 + q.y) * k / length(modelMatrix[2].xyz); }`)}`; };
  m.customProgramCacheKey = () => 'daun-goyang'; return m;
}

/**
 * @param letak { mangga: [x, y, z, putar, s, tinggi?][], pot: [x, z][], tiang: [x, z, putar][], lama: THREE.Object3D[] }
 * @param daftarkan (mesh) => void, supaya penghemat gambar ikut mengaturnya
 */
export async function muatTanaman(scene, letak, daftarkan) {
  if (!location.protocol.startsWith('http')) return null;
  const ambil = async (n) => {
    const r = await fetch(`./tanaman/${n}.glb`); if (!r.ok) throw new Error(`${n}: ${r.status}`); const { scene: isi } = await glbLoader().parseAsync(await r.arrayBuffer(), ''), l = []; isi.updateMatrixWorld(true);
    isi.traverse((o) => { if (!o.isMesh) return; const m = o.material; m.envMapIntensity = .9; if (m.map) m.map.anisotropy = 4; if (m.name === 'Daun') goyang(m); l.push({ geometry: o.geometry, material: m, matrix: o.matrixWorld.clone() }); }); return l;
  };
  const nama = ['pohon-mangga', 'pohon-mangga_jauh', 'tiang-listrik', 'tiang-listrik_jauh', ...POT], isi = Object.fromEntries((await Promise.all(nama.map(ambil))).map((v, i) => [nama[i], v]));
  const akar = new THREE.Group(), T = new THREE.Matrix4(), q = new THREE.Quaternion(), atas = new THREE.Vector3(0, 1, 0); akar.name = 'tanaman'; akar.matrixAutoUpdate = false;
  const tanam = (n, [x, y, z, putar, s = 1, tinggi = s], jarak, bayang) => { T.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(atas, putar), new THREE.Vector3(s, tinggi, s)); for (const b of isi[n]) { const m = new THREE.Mesh(b.geometry, b.material); m.matrixAutoUpdate = false; m.matrix.multiplyMatrices(T, b.matrix); m.matrixWorld.copy(m.matrix); m.castShadow = bayang && !b.material.transparent; m.receiveShadow = true; m.userData.jarak = jarak; akar.add(m); } };
  const dua = (n, di) => { const g = GANTI[n]; tanam(n, di, [0, g], true); tanam(`${n}_jauh`, di, [g, 1e9], false); };
  for (const p of letak.mangga) dua('pohon-mangga', p); for (const [x, z, putar] of letak.tiang) dua('tiang-listrik', [x, 0, z, putar]);
  letak.pot.forEach(([x, z], i) => tanam(POT[Math.abs(Math.round(x * 7 + z * 13) + i) % 3], [x, 0, z, x + z, 1.05], [0, GANTI.pot], true));
  scene.add(akar); akar.updateMatrixWorld(true); akar.traverse((o) => { if (o.isMesh) daftarkan(o); }); for (const o of letak.lama) o.visible = false;
  return { update(t) { angin.value = t; } };
}
