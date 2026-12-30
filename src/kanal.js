import * as THREE from 'three';
import { pembuatBayangan, bisaDigabung } from './bayangan.js';
import { ambilGlb } from './loader.js';
import { rinci as mutu } from './mutu.js';
import { HP } from './perangkat.js';
import { padatkan } from './padat.js';

// Kedua tepi kali disusun dari potongan kanal character-3d. Potongannya sama, jadi digambar beramai-ramai: yang rinci hanya di sekitar pemain,
// sisanya bentuk jauhnya. Potongan rinci baru diunduh waktu pemain mendekati kali, bentuk jauhnya sesudah kotanya siap.

/** Angka di berkasnya bilangan bulat yang diperkecil, jadi diubah dulu ke pecahan sebelum dipindah; kalau tidak, bentuknya membulat ke meter. */
function pindahkan(g, M) {
  for (const [nama, a] of Object.entries(g.attributes)) { const f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) f[i * a.itemSize + k] = a.getComponent(i, k); g.setAttribute(nama, new THREE.BufferAttribute(f, a.itemSize)); }
  g.applyMatrix4(M);
}

/** Permukaan air kali. */
export const AIR_KALI = -1.37;
const TURUN = -2.985, U = Math.PI, X0 = -152, X1 = 152;      // jalan di potongannya 3 m di atas alas
/** Lebar tiap potongan: [x kiri, x kanan] di berkasnya. */
const LEBAR = { lurus: [-4, 4], outlet: [-4, 4], dok: [-3, 3], tangga: [-4, 1.55], 'pintu-air': [-1.2, 3] }, TEPI = { dok: 1.05, tangga: .4, 'pintu-air': -1 };
const SEBERANG = ['lurus', 'outlet', 'lurus', 'dok', 'outlet', 'lurus', 'tangga', 'outlet', 'lurus', 'pintu-air', 'lurus'], SINI = ['lurus', 'outlet', 'lurus', 'lurus'];
const RINCI = HP ? 16 : 30, DEKAT_KALI = -84, TAMPAK = -25;      // lebih ke selatan dari TAMPAK, kalinya tertutup rumah dan tidak digambar

/** Letak semua potongan dan tiang beton di sambungannya. */
export function susunKanal() {
  const potongan = [], tiang = [];
  for (const [urutan, z, h] of [[SEBERANG, -132.3, 0], [SINI, -119.46, U]]) {
    let x = X0, lalu = 'lurus'; for (let i = 0; x < X1; i++) {
      const nama = urutan[i % urutan.length], [a, b] = LEBAR[nama], maju = Math.max(TEPI[lalu] ?? -9, TEPI[nama] ?? -9); if (maju > -9 && lalu !== nama) tiang.push([x, z, maju]);
      potongan.push({ nama, x: h ? x + b : x - a, z, h, tengah: x + (b - a) / 2 }); x += b - a; lalu = nama;
    }
  }
  return { potongan, tiang };
}

export function buatKanal(scene, renderer, hangatkan = async () => {}) {
  const { potongan, tiang } = susunKanal(), jenis = Object.keys(LEBAR), rinci = new Map(), jauh = new Map(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3();
  const grup = new THREE.Group(); grup.name = 'kanal'; grup.visible = false; scene.add(grup); let siap = false, sibuk = false, tunggu = 0, malam = 0, terakhir = '';
  for (const p of potongan) p.letak = new THREE.Matrix4().compose(P.set(p.x, TURUN, p.z), Q.setFromAxisAngle(Y, p.h), S);
  async function bagian(berkas) { const { scene: isi } = await ambilGlb(`gedung/${berkas}.glb`), l = []; isi.updateMatrixWorld(true); isi.traverse((o) => { if (!o.isMesh) return; o.material.envMapIntensity = .9; if (o.material.transparent) o.material.depthWrite = false; pindahkan(o.geometry, o.matrixWorld); l.push({ geometry: o.geometry, material: o.material }); }); return l; }
  function kawanan(l, n) { return l.map((b) => { const m = new THREE.InstancedMesh(b.geometry, b.material, n); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; grup.add(m); return m; }); }
  const nyala = () => { for (const l of rinci.values()) for (const { material: m } of l) if (m.userData.malam) m.emissiveIntensity = m.userData.malam * malam; };
  async function muat(nama) {
    const asli = await bagian(`kanal-${nama}`), n = potongan.filter((p) => p.nama === nama).length;
    for (const { material: m } of asli) if (!m.transparent) m.side = THREE.DoubleSide; const l = await padatkan(renderer, asli, HP ? 256 : 512), jadi = kawanan(l, n);
    if (!HP) for (const b of pembuatBayangan(asli.filter((q) => bisaDigabung(q.material)))) { const m = new THREE.InstancedMesh(b.geometry, b.material, n); m.count = 0; m.frustumCulled = false; m.castShadow = true; m.layers.mask = b.layers.mask; grup.add(m); jadi.push(m); }
    for (const b of asli) if (!l.includes(b)) { b.geometry.dispose(); b.material.map?.dispose(); b.material.dispose(); }
    jadi.forEach((m) => { m.setMatrixAt(0, potongan[0].letak); m.count = 1; m.visible = false; }); await hangatkan(jadi); for (const m of jadi) { m.count = 0; m.visible = true; } rinci.set(nama, jadi); terakhir = ''; tunggu = 0; nyala();
  }
  function isi(x, z) {
    // tingkat Low: bentuk jauhnya saja, dan hanya yang di sekitar pemain, supaya laptop dan HP yang lemah tetap lancar
    const ringan = mutu.jarak < 1, dekat = !ringan && z < DEKAT_KALI + 12, batas = ringan ? 60 : HP ? 75 : 120, kunci = `${Math.round(x / 6)},${dekat},${batas},${rinci.size}`; if (kunci === terakhir) return; terakhir = kunci;
    for (const nama of jenis) {
      const r = rinci.get(nama) ?? [], j = jauh.get(nama); let a = 0, b = 0; for (const p of potongan) if (p.nama === nama) { if (r.length && dekat && Math.abs(p.tengah - x) < RINCI) { for (const m of r) m.setMatrixAt(a, p.letak); a++; } else if (Math.abs(p.tengah - x) < batas) { for (const m of j) m.setMatrixAt(b, p.letak); b++; } }
      for (const [l, n] of [[r, a], [j, b]]) for (const m of l) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; }
    }
  }
  const mulai = (async () => {
    if (!location.protocol.startsWith('http')) return; await Promise.all(jenis.map(async (n) => { jauh.set(n, kawanan(await bagian(`kanal-${n}_jauh`), potongan.filter((p) => p.nama === n).length)); }));
    const beton = new THREE.InstancedMesh(new THREE.BoxGeometry(.34, 2.6, 1).translate(0, -1.3, 0), new THREE.MeshStandardMaterial({ color: '#97938a', roughness: .95 }), tiang.length); tiang.forEach(([x, z, maju], i) => beton.setMatrixAt(i, M.compose(P.set(x, .075, z + (maju - 1.78) / 2), Q.identity(), new THREE.Vector3(1, 1, maju + 1.78)))); beton.frustumCulled = false; beton.receiveShadow = true; grup.add(beton);
    isi(0, 0); siap = true;
  })().catch((e) => { console.warn('kanal tidak ada:', e); grup.visible = false; });
  return {
    mulai, get termuat() { return [...rinci.keys()]; },
    malam(n) { if (Math.abs(n - malam) < .004) return; malam = n; nyala(); },
    update(dt, x, z) {
      if (!siap || (tunggu -= dt) > 0) return; tunggu = .3; grup.visible = z < TAMPAK && x < 200; if (!grup.visible) return; isi(x, z); if (sibuk || mutu.jarak < 1 || z > DEKAT_KALI || x > 200 || navigator.connection?.saveData) return;
      const nama = jenis.find((n) => !rinci.has(n)); if (!nama) return; sibuk = true; muat(nama).catch((e) => { console.warn('kanal', nama, e); tunggu = 20; }).finally(() => { sibuk = false; });
    },
  };
}
