import * as THREE from 'three';
import { ambilGlb } from './loader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { tembusCahaya } from './bahan.js';
import { LAPIS_BAYANGAN, bisaDigabung, pembuatBayangan } from './bayangan.js';
import { padatkanPetak } from './padat.js';
import { HP } from './perangkat.js';
import { letakkan } from './rumah-gang.js';
import { sela } from './sela.js';
import { unggahBenda } from './unggah.js';

// Pohon, pot tanaman, dan tiang listrik dari aset character-3d (salinan ringannya dibuat tools/ambil-tanaman.mjs).
// Sampai berkasnya terunduh, bentuk lamanya yang tampil.

const POT = ['lidah-mertua', 'paku-hias', 'bougenville', 'sirih-gading'];
/** Jarak ganti dari bentuk rinci ke bentuk jauh, dalam meter. */
const GANTI = { 'pohon-mangga': 26, 'ketapang-kencana': 26, 'pohon-pisang': 24, 'tiang-listrik': 22 };

/** Sirih gading punya tiang sendiri; di gang ia tergantung di kanopi, jadi tiangnya ditinggal. */
const tiangGantung = ({ geometry: g, matrix }) => { g.computeBoundingBox(); return g.boundingBox.clone().applyMatrix4(matrix).min.y < .1; };

/** Dahan yang menjulur ke jalan bergoyang pelan; batangnya diam. */
const angin = { value: 0 };
function goyang(m) {
  tembusCahaya(m, .9); m.envMapIntensity = .6; const lama = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { lama(s, r); s.uniforms.angin = angin; s.vertexShader = `uniform float angin;\n${s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { 
      #ifdef USE_BATCHING
        mat4 M = modelMatrix * batchingMatrix;
      #else
        mat4 M = modelMatrix;
      #endif
      vec3 q = (M * vec4(position, 1.)).xyz; float k = smoothstep(.3, 3., q.y) * .035; transformed.x += sin(angin * 1.3 + q.x * .9 + q.y * 1.7) * k / length(M[0].xyz); transformed.z += cos(angin * 1.1 + q.z * 1.1 + q.y) * k / length(M[2].xyz); }`)}`; };
  // hijau daun asli lebih redup dari gambarnya, dan tiap rumpun sedikit berbeda
  const lagi = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { lagi(s, r); s.vertexShader = s.vertexShader.replace('uniform float angin;', 'uniform float angin;varying float vRumpun;').replace('vec3 q = (M * vec4(position, 1.)).xyz;', 'vec3 q = (M * vec4(position, 1.)).xyz; vRumpun = sin(q.x * 2.1 + q.y * 1.3) * sin(q.z * 1.9 - q.y * 1.7);'); s.fragmentShader = `varying float vRumpun;\n${s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  { float l = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722)); diffuseColor.rgb = mix(vec3(l), diffuseColor.rgb, .85) * vec3(.92, .95, .82) * (1. + .22 * vRumpun); }')}`; };
  m.customProgramCacheKey = () => 'daun-goyang'; return m;
}

/** Perabot lama yang diganti aset kita begitu terunduh: [nama aset, jarak terlihat]. Payungnya bergantian. */
const GANTI_PERABOT = { plastic_chair: [['kursi-plastik'], 24], plastic_stool: [['bangku-bakso'], 24], market_umbrella: [['payung-pelangi', 'payung-lusuh', 'payung-kotak'], 60] };

/**
 * @param letak { mangga, ketapang, pisang: [x, y, z, putar, s, tinggi?][], benda: [nama, [x, y, z, putar, s, tinggi?], jarak][], susulLama: bentuk sementara keduanya, rimbun: pot, [nama, x, y, z, putar, s][], tiang: [x, z, putar][], lama: THREE.Object3D[] }
 * @param hemat penghemat gambar di pandangan.js, yang menyalakan dan mematikan tiap benda menurut jaraknya
 */
export async function muatTanaman(scene, letak, hemat, renderer, hangatkan = async () => {}) {
  if (!location.protocol.startsWith('http')) return null;
  const ambil = async (n) => {
    const { scene: isi } = await ambilGlb(`tanaman/${n}.glb`), l = []; isi.updateMatrixWorld(true);
    isi.traverse((o) => { if (!o.isMesh) return; const m = o.material; m.envMapIntensity = .9; if (m.map) m.map.anisotropy = 4; if (m.name === 'Daun') goyang(m); l.push({ geometry: o.geometry, material: m, matrix: o.matrixWorld.clone() }); }); return l;
  };
  const nama = ['pohon-mangga', 'pohon-mangga_jauh', 'ketapang-kencana', 'ketapang-kencana_jauh', 'tiang-listrik', 'tiang-listrik_jauh', ...POT], isi = Object.fromEntries((await Promise.all(nama.map(ambil))).map((v, i) => [nama[i], v]));
  /** Bagian semua aset ini yang bahannya biasa memakai satu bahan bersama, jadi sekota cukup satu dua kali gambar. Pot punya caranya sendiri di bawah. */
  const satukan = async (daftar) => { const l = daftar.filter((n) => !POT.includes(n)); for (const [i, b] of (await padatkanPetak(renderer, l.map((n) => isi[n]), HP ? 128 : 256)).entries()) isi[l[i]] = b.map((p) => ({ ...p, matrix: p.matrix ?? new THREE.Matrix4() })); };
  await satukan(nama);
  const akar = new THREE.Group(), T = new THREE.Matrix4(), q = new THREE.Quaternion(), atas = new THREE.Vector3(0, 1, 0); akar.name = 'tanaman'; akar.matrixAutoUpdate = false;
  // semua pohon, tiang, dan perabot sejenis berbagi bahan: satu bahan satu kali gambar, seberapa pun banyaknya
  let antre = new Map(); const pembayang = {};      // bayangan satu benda dari semua bahannya, jadi seluruh kota cukup satu dua kali gambar
  const tanam = (n, [x, y, z, putar, s = 1, tinggi = s], jarak, bayang) => { T.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(atas, putar), new THREE.Vector3(s, tinggi, s)); const masuk = (m, jenis, g, M, j) => { const k = `${m.uuid}${jenis}`; if (!antre.has(k)) antre.set(k, { m, jenis, isi: [] }); antre.get(k).isi.push({ g, M, jarak: j }); };
    for (const b of isi[n]) masuk(b.material, bayang && !b.material.transparent && !bisaDigabung(b.material) ? 'sendiri' : '', b.geometry, T.clone().multiply(b.matrix), jarak);
    if (bayang) for (const b of (pembayang[n] ??= pembuatBayangan(isi[n].filter((q) => bisaDigabung(q.material))))) masuk(b.material, 'bayangan', b.geometry, T.clone(), [jarak[0], Math.min(jarak[1], 45)]); };
  const bola = new THREE.Sphere(), gabung = async () => {
    const isinya = [...antre.values()], wadah = new THREE.Group(); antre = new Map(); wadah.matrixAutoUpdate = wadah.visible = false; akar.add(wadah);      // baru kelihatan sesudah semuanya siap
    for (const { m, jenis, isi: l } of isinya) {
      await sela();
      const bentuk = [...new Set(l.map((o) => o.g))], b = new THREE.BatchedMesh(l.length, bentuk.reduce((a, g) => a + g.attributes.position.count, 0), bentuk.reduce((a, g) => a + (g.index?.count ?? 0), 0), m), nomor = new Map(bentuk.map((g) => [g, b.addGeometry(g)]));
      b.sortObjects = b.perObjectFrustumCulled = false; b.matrixAutoUpdate = false; b.castShadow = jenis !== ''; b.receiveShadow = true;      // disaring per benda berarti daftarnya dikirim ulang ke kartu grafis tiap gambar, dan itu lebih mahal daripada segitiganya
      if (jenis === 'bayangan') { b.name = 'bayangan'; b.layers.set(LAPIS_BAYANGAN); }
      for (const o of l) { const i = b.addInstance(nomor.get(o.g)); b.setMatrixAt(i, o.M); if (!o.g.boundingSphere) o.g.computeBoundingSphere(); hemat.titip(b, i, bola.copy(o.g.boundingSphere).applyMatrix4(o.M), o.jarak); } wadah.add(b);
    }
    await unggahBenda(renderer, akar); await hangatkan([akar]); return wadah;
  };
  const dua = (n, di) => { const g = GANTI[n]; tanam(n, di, [0, g], true); tanam(`${n}_jauh`, di, [g, 1e9], false); };
  for (const p of letak.mangga) dua('pohon-mangga', p); for (const p of letak.ketapang) dua('ketapang-kencana', p); for (const [x, z, putar] of letak.tiang) dua('tiang-listrik', [x, 0, z, putar]);
  // pot digabung menurut bahannya tiap petak 40 meter: puluhan pot cukup digambar belasan kali. Gang Sempit utuh di satu petak
  const petakPot = new Map(), potnya = []; for (const p of letak.rimbun ?? []) { const k = `${Math.floor((p[1] + 20) / 40)},${Math.floor((p[3] + 38) / 40)}`; if (!petakPot.has(k)) petakPot.set(k, []); petakPot.get(k).push(p); }
  const daftarPetak = []; for (const isinya of petakPot.values()) { const per = new Map(), putih = new THREE.Color('#ffffff');
    for (const [n, x, y, z, putar, s] of isinya) { T.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(atas, putar), new THREE.Vector3(s, s, s)); for (const b of isi[n]) { if (n === 'sirih-gading' && tiangGantung(b)) continue; if (!per.has(b.material)) per.set(b.material, []); per.get(b.material).push(letakkan({ geometry: b.geometry, matrixWorld: b.matrix }, T, putih)); } }
    daftarPetak.push([...per].map(([material, g]) => ({ geometry: mergeGeometries(g), material }))); }
  for (const bagian of await padatkanPetak(renderer, daftarPetak)) { const l = bagian.map(({ geometry, material }) => { const o = new THREE.Mesh(geometry, material); o.receiveShadow = true; o.userData.jarak = [0, 46]; return o; }); if (l.length) { const bayang = HP ? [] : pembuatBayangan(l); for (const m of bayang) m.userData.jarak = [0, 40]; akar.add(...l, ...bayang); potnya.push(...l, ...bayang); } }
  const terdaftar = new Set(), pajang = async (lama) => { const wadah = await gabung(); wadah.visible = true; akar.traverse((o) => { if (o.isMesh && !terdaftar.has(o)) { terdaftar.add(o); hemat.tambah(o); } }); for (const o of lama) o.visible = false; };
  akar.visible = false; scene.add(akar); akar.updateMatrixWorld(true); await pajang(letak.lama); akar.visible = true;
  return {
    /** Pot yang sudah digabung, untuk rumah yang terbakar (api.js). */
    pot: potnya,
    /** Pohon pisang dan perabot kecil. Diunduh sesudah game bisa dimainkan. */
    async susul() {
      const n = ['pohon-pisang', 'pohon-pisang_jauh', ...new Set([...letak.benda.map(([q]) => q), ...Object.values(GANTI_PERABOT).flatMap((g) => g[0])])]; for (const q of n) isi[q] = await ambil(q); await satukan(n);
      for (const p of letak.pisang) dua('pohon-pisang', p); for (const [q, di, jarak] of letak.benda) tanam(q, di, [0, jarak], true);
      const lama = [], M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler(), sudah = new Set(); let u = 0;
      scene.traverse((o) => { if (o.isInstancedMesh && GANTI_PERABOT[o.geometry.name]) lama.push(o); });
      for (const o of lama) for (let k = 0; k < o.count; k++) {      // satu perabot lama terdiri dari beberapa bahan di tempat yang sama
        const [aset, jarak] = GANTI_PERABOT[o.geometry.name]; o.getMatrixAt(k, M); M.decompose(P, q, S); const di = `${o.geometry.name}|${P.toArray().map((v) => v.toFixed(2))}`; if (sudah.has(di)) continue; sudah.add(di);
        E.setFromQuaternion(q, 'YXZ'); tanam(aset[u++ % aset.length], [P.x, P.y, P.z, E.y, S.x], [0, jarak], true);
      }
      await pajang([...letak.susulLama, ...lama]);
    }, update(t) { angin.value = t; } };
}
