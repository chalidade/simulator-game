import * as THREE from 'three';
import { ambilGlb } from './loader.js';
import { NAMA_DERET } from './deret-data.js';
import { rinci as mutu } from './mutu.js';
import { HP } from './perangkat.js';
import { pembuatBayangan } from './bayangan.js';
import { CUACA_KOTA, kusamkanKota } from './bahan.js';
import { padatkanCuaca } from './padat.js';
import { unggah } from './unggah.js';

// Deretan rumah dan ruko di pinggir jalan. Bentuk jauh semuanya digambar sekali jalan; yang dekat pemain
// diganti bentuk rincinya, yang baru diunduh saat didekati.

const DEKAT = HP ? 22 : 34, SISA = 4, MUAT = HP ? 14 : 40;      // jarak bentuk rinci, kelonggaran supaya tidak bolak-balik, dan terbanyak sekaligus

/** Geometri lepas dari letak simpulnya. Angkanya dibuat seragam supaya bisa digabung. */
function polos(o) {
  const g = new THREE.BufferGeometry(), a = o.geometry.attributes, n = a.position.count, p = new Float32Array(n * 3), v = new THREE.Vector3(), no = new Float32Array(n * 3), w = new Float32Array(n * 3), N = new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(o.matrixWorld).toArray(p, i * 3); v.fromBufferAttribute(a.normal, i).applyMatrix3(N).normalize().toArray(no, i * 3); v.fromBufferAttribute(a.color, i).toArray(w, i * 3); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(no, 3)); g.setAttribute('color', new THREE.BufferAttribute(w, 3)); g.setIndex(o.geometry.index); return g;
}

const isiBerkas = async (f) => { const { scene: isi } = await ambilGlb(`deret/${f}.glb`), l = []; isi.updateMatrixWorld(true); isi.traverse((o) => { if (o.isMesh) l.push(o); }); return l; };
/** Semua bentuk jauh: berkasnya kecil, jadi diunduh sebelum kota disusun. null kalau tidak bisa, dan kota memakai rumah kotaknya. */
export async function unduhJauh() {
  if (!location.protocol.startsWith('http') || navigator.connection?.saveData) return null;
  try { return await Promise.all(NAMA_DERET.map(async (n) => [n, await isiBerkas(`${n}_jauh`)])); } catch (e) { console.warn('rumah lama dipakai:', e); return null; }
}

/**
 * @param jauhnya hasil unduhJauh()
 * @param letak { nama, x, z, putar, skala, cat }[] dari deret-data.js
 * @param tampak (kotak) => boolean: salah kalau kotaknya tertutup rumah lain; bentuk jauhnya cukup untuk itu
 * @param lama rumah kotak yang disembunyikan sesudah penggantinya ada
 */
export function buatDeret(scene, renderer, letak, lama, jauhnya, hangatkan = async () => {}, tampak = () => true) {
  const putih = new THREE.Color('#ffffff'), semua = letak.map((l) => ({ ...l, cat: new THREE.Color(l.cat), M: new THREE.Matrix4().compose(new THREE.Vector3(l.x, l.y ?? 0, l.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), l.putar), new THREE.Vector3(...l.skala)), nomor: [], rinci: false }));
  const rinci = new Map(), kaca = []; let jauh = null, kacaJauh = null, malam = -1, tunggu = 0, sibuk = false;

  function pasangJauh() {
    const per = new Map(jauhnya.map(([n, l]) => [n, l.map((o) => [o.material.name, polos(o)])])), g = [...per.values()].flat(), dinding = g.filter(([k]) => k !== 'Kaca').map((x) => x[1]), jendela = g.filter(([k]) => k === 'Kaca').map((x) => x[1]);
    const buat = (l, bahan, n) => { const m = new THREE.BatchedMesh(n, l.reduce((a, q) => a + q.attributes.position.count, 0), l.reduce((a, q) => a + q.index.count, 0), bahan); m.sortObjects = false; m.receiveShadow = true; m.matrixAutoUpdate = false; for (const q of l) q.userData.nomor = m.addGeometry(q); return m; };
    jauh = buat(dinding, kusamkanKota(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide, envMapIntensity: .9 }), true), semua.length * 2);
    kacaJauh = buat(jendela, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, emissive: '#ffc98a', emissiveIntensity: 0 }), semua.length);
    for (const s of semua) for (const [k, q] of per.get(s.nama)) { const m = k === 'Kaca' ? kacaJauh : jauh, i = m.addInstance(q.userData.nomor); m.setMatrixAt(i, s.M); m.setColorAt(i, k === 'Cat' ? s.cat : putih); s.nomor.push([m, i]); }
    for (const s of semua) { s.kotak = new THREE.Box3(); for (const [, q] of per.get(s.nama)) { if (!q.boundingBox) q.computeBoundingBox(); s.kotak.union(new THREE.Box3().copy(q.boundingBox).applyMatrix4(s.M)); } }
    scene.add(jauh, kacaJauh); lama.visible = false; malam = -1;
  }
  async function muatRinci(nama) {
    const bagian = (await isiBerkas(nama)).filter((o) => o.material.name !== 'Papan');
    const bayang = pembuatBayangan(bagian.filter((o) => /^(Cat|Zinc|Tiles|Atap|Wood)$/.test(o.material.name)).map((o) => ({ geometry: o.geometry, material: o.material, matrix: o.matrixWorld })), MUAT); for (const m of bayang) { m.count = 0; m.userData = { asal: new THREE.Matrix4() }; m.matrixAutoUpdate = false; m.visible = false; scene.add(m); }
    // bagian yang bekas cuacanya sama jadi satu benda: satu jenis rumah cukup tiga atau empat kali gambar, bukan sembilan
    const isinya = bagian.map((o) => { const cat = { Cat: 1, 'Cat bawah': .62 }[o.material.name] ?? 0; if (cat) o.material.color.set('#ffffff'); return { geometry: o.geometry, material: o.material, matrix: o.matrixWorld.clone(), cat }; }), jadi = await padatkanCuaca(renderer, isinya, CUACA_KOTA, 256);
    for (const { material: m } of jadi) for (const t of [m.map, m.emissiveMap]) if (t) { t.anisotropy = 4; await unggah(renderer, [t]); }
    const benda = jadi.map((b) => {
      const m = new THREE.InstancedMesh(b.geometry, b.material, MUAT); m.count = 0; m.userData = { asal: b.matrix, cat: b.padat ? 1 : b.cat }; m.material.envMapIntensity = .9;      // yang disatukan tahu sendiri bagian mana yang bercat
      if (b.material.name === 'Kaca') { kaca.push(m.material); m.material.emissive.set('#ffffff'); m.material.emissiveIntensity = Math.max(0, malam); }
      m.setColorAt(0, putih); m.receiveShadow = true; m.matrixAutoUpdate = false; m.visible = false; scene.add(m); return m;
    }); await hangatkan(benda); rinci.set(nama, { isi: [], benda: [...bayang, ...benda] });
  }
  const T = new THREE.Matrix4(), C = new THREE.Color();
  function susun(x, z) {
    const pilih = semua.filter((s) => rinci.has(s.nama) && !s.sembunyi).map((s) => [Math.hypot(s.x - x, s.z - z) - (s.rinci ? SISA : 0), s]).filter(([d]) => d < DEKAT * mutu.jarak).sort((a, b) => a[0] - b[0]).slice(0, Math.min(MUAT, Math.round((HP ? 7 : 18) * mutu.jarak ** 1.3))).map((q) => q[1]).filter((s) => tampak(s.kotak));
    for (const [nama, r] of rinci) {
      const isi = pilih.filter((s) => s.nama === nama);
      if (isi.length === r.isi.length && isi.every((s) => s.rinci)) continue;
      for (const s of r.isi) if (!isi.includes(s)) { s.rinci = false; for (const [m, i] of s.nomor) m.setVisibleAt(i, !s.sembunyi); } for (const s of isi) if (!s.rinci) { s.rinci = true; for (const [m, i] of s.nomor) m.setVisibleAt(i, false); }
      r.isi = isi; for (const m of r.benda) { m.count = isi.length; m.visible = isi.length > 0; isi.forEach((s, i) => { m.setMatrixAt(i, T.multiplyMatrices(s.M, m.userData.asal)); if (m.name !== 'bayangan') m.setColorAt(i, m.userData.cat ? C.copy(s.cat).multiplyScalar(m.userData.cat) : putih); }); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); }
    }
  }
  if (jauhnya) pasangJauh();
  return {
    malam(n) { if (Math.abs(n - malam) < .004) return; malam = n; for (const m of kaca) m.emissiveIntensity = n; if (kacaJauh) kacaJauh.material.emissiveIntensity = n * .55; },
    update(dt, x, z) {
      if (!jauh || (tunggu -= dt) > 0) return; tunggu = .4; susun(x, z); if (sibuk) return;
      let nama = null, d = DEKAT * mutu.jarak + 12; for (const s of semua) if (!rinci.has(s.nama)) { const j = Math.hypot(s.x - x, s.z - z); if (j < d) { d = j; nama = s.nama; } }
      if (nama) { sibuk = true; muatRinci(nama).catch((e) => { console.warn(nama, e); tunggu = 20; }).finally(() => { sibuk = false; }); }
    },
    /** Satu rumah diganti bangunan lain. rumah: yang ada di daftar letaknya. */
    sembunyi(rumah, ya) { const s = semua.find((q) => q.x === rumah.x && q.z === rumah.z); if (!s) return; s.sembunyi = ya; if (!s.rinci) for (const [m, i] of s.nomor) m.setVisibleAt(i, !ya); tunggu = 0; },
    get siap() { return !!jauh; }, get lama() { return lama; }, get rinci() { return [...rinci.keys()]; }, semua,
  };
}
