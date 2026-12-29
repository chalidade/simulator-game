import * as THREE from 'three';
import { ambilGlb } from './loader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { tembusCahaya } from './bahan.js';
import { pembuatBayangan } from './bayangan.js';
import { HP } from './perangkat.js';
import { letakkan } from './rumah-gang.js';

// Pohon, pot tanaman, dan tiang listrik dari aset character-3d (salinan ringannya dibuat tools/ambil-tanaman.mjs).
// Sampai berkasnya terunduh, bentuk lamanya yang tampil.

const POT = ['lidah-mertua', 'paku-hias', 'bougenville', 'sirih-gading'];
/** Jarak ganti dari bentuk rinci ke bentuk jauh, dalam meter. Pot tidak punya bentuk jauh: dari sana sudah tidak kelihatan. */
const GANTI = { 'pohon-mangga': 26, 'pohon-pisang': 24, 'tiang-listrik': 22, pot: 32 };

/** Sirih gading punya tiang sendiri; di gang ia tergantung di kanopi, jadi tiangnya ditinggal. */
const tiangGantung = ({ geometry: g, matrix }) => { g.computeBoundingBox(); return g.boundingBox.clone().applyMatrix4(matrix).min.y < .1; };

/** Dahan yang menjulur ke jalan bergoyang pelan; batangnya diam. */
const angin = { value: 0 };
function goyang(m) {
  tembusCahaya(m, .9); const lama = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { lama(s, r); s.uniforms.angin = angin; s.vertexShader = `uniform float angin;\n${s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec3 q = (modelMatrix * vec4(position, 1.)).xyz; float k = smoothstep(.3, 3., q.y) * .035; transformed.x += sin(angin * 1.3 + q.x * .9 + q.y * 1.7) * k / length(modelMatrix[0].xyz); transformed.z += cos(angin * 1.1 + q.z * 1.1 + q.y) * k / length(modelMatrix[2].xyz); }`)}`; };
  m.customProgramCacheKey = () => 'daun-goyang'; return m;
}

/** Perabot lama yang diganti aset kita begitu terunduh: [nama aset, jarak terlihat]. Payungnya bergantian. */
const GANTI_PERABOT = { plastic_chair: [['kursi-plastik'], 24], plastic_stool: [['bangku-bakso'], 24], market_umbrella: [['payung-pelangi', 'payung-lusuh', 'payung-kotak'], 60] };

/**
 * @param letak { mangga, pisang: [x, y, z, putar, s, tinggi?][], benda: [nama, [x, y, z, putar, s, tinggi?], jarak][], susulLama: bentuk sementara keduanya, pot: [x, z][], tiang: [x, z, putar][], lama: THREE.Object3D[] }
 * @param daftarkan (mesh) => void, supaya penghemat gambar ikut mengaturnya
 */
export async function muatTanaman(scene, letak, daftarkan) {
  if (!location.protocol.startsWith('http')) return null;
  const ambil = async (n) => {
    const { scene: isi } = await ambilGlb(`tanaman/${n}.glb`), l = []; isi.updateMatrixWorld(true);
    isi.traverse((o) => { if (!o.isMesh) return; const m = o.material; m.envMapIntensity = .9; if (m.map) m.map.anisotropy = 4; if (m.name === 'Daun') goyang(m); l.push({ geometry: o.geometry, material: m, matrix: o.matrixWorld.clone() }); }); return l;
  };
  const nama = ['pohon-mangga', 'pohon-mangga_jauh', 'tiang-listrik', 'tiang-listrik_jauh', ...POT], isi = Object.fromEntries((await Promise.all(nama.map(ambil))).map((v, i) => [nama[i], v]));
  const akar = new THREE.Group(), T = new THREE.Matrix4(), q = new THREE.Quaternion(), atas = new THREE.Vector3(0, 1, 0); akar.name = 'tanaman'; akar.matrixAutoUpdate = false;
  const tanam = (n, [x, y, z, putar, s = 1, tinggi = s], jarak, bayang) => { T.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(atas, putar), new THREE.Vector3(s, tinggi, s)); for (const b of isi[n]) { const m = new THREE.Mesh(b.geometry, b.material); m.matrixAutoUpdate = false; m.matrix.multiplyMatrices(T, b.matrix); m.matrixWorld.copy(m.matrix); m.castShadow = bayang && !b.material.transparent; m.receiveShadow = true; m.userData.jarak = jarak; akar.add(m); } };
  const dua = (n, di) => { const g = GANTI[n]; tanam(n, di, [0, g], true); tanam(`${n}_jauh`, di, [g, 1e9], false); };
  for (const p of letak.mangga) dua('pohon-mangga', p); for (const [x, z, putar] of letak.tiang) dua('tiang-listrik', [x, 0, z, putar]);
  letak.pot.forEach(([x, z], i) => tanam(POT[Math.abs(Math.round(x * 7 + z * 13) + i) % 3], [x, 0, z, x + z, 1.05], [0, GANTI.pot], true));
  // pot di Gang Sempit rapat, jadi digabung menurut bahannya: puluhan pot cukup digambar belasan kali
  { const per = new Map(), putih = new THREE.Color('#ffffff');
    for (const [n, x, y, z, putar, s] of letak.rimbun ?? []) { T.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(atas, putar), new THREE.Vector3(s, s, s)); for (const b of isi[n]) { if (n === 'sirih-gading' && tiangGantung(b)) continue; if (!per.has(b.material)) per.set(b.material, []); per.get(b.material).push(letakkan({ geometry: b.geometry, matrixWorld: b.matrix }, T, putih)); } }
    const l = [...per].map(([m, g]) => { const o = new THREE.Mesh(mergeGeometries(g), m); o.receiveShadow = true; o.userData.jarak = [0, 46]; return o; }); if (l.length) akar.add(...l, ...(HP ? [] : pembuatBayangan(l))); }
  const terdaftar = new Set(), pajang = (lama) => { akar.traverse((o) => { if (o.isMesh && !terdaftar.has(o)) { terdaftar.add(o); daftarkan(o); } }); for (const o of lama) o.visible = false; };
  scene.add(akar); akar.updateMatrixWorld(true); pajang(letak.lama);
  return {
    /** Pohon pisang dan perabot kecil. Diunduh sesudah game bisa dimainkan. */
    async susul() {
      const n = ['pohon-pisang', 'pohon-pisang_jauh', ...new Set([...letak.benda.map(([q]) => q), ...Object.values(GANTI_PERABOT).flatMap((g) => g[0])])]; for (const q of n) isi[q] = await ambil(q);
      for (const p of letak.pisang) dua('pohon-pisang', p); for (const [q, di, jarak] of letak.benda) tanam(q, di, [0, jarak], true);
      const lama = [], M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler(), sudah = new Set(); let u = 0;
      scene.traverse((o) => { if (o.isInstancedMesh && GANTI_PERABOT[o.geometry.name]) lama.push(o); });
      for (const o of lama) for (let k = 0; k < o.count; k++) {      // satu perabot lama terdiri dari beberapa bahan di tempat yang sama
        const [aset, jarak] = GANTI_PERABOT[o.geometry.name]; o.getMatrixAt(k, M); M.decompose(P, q, S); const di = `${o.geometry.name}|${P.toArray().map((v) => v.toFixed(2))}`; if (sudah.has(di)) continue; sudah.add(di);
        E.setFromQuaternion(q, 'YXZ'); tanam(aset[u++ % aset.length], [P.x, P.y, P.z, E.y, S.x], [0, jarak], true);
      }
      pajang([...letak.susulLama, ...lama]);
    }, update(t) { angin.value = t; } };
}
