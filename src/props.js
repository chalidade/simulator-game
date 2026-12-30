import * as THREE from 'three';
import { ambilGlb } from './loader.js';
import { tembusCahaya } from './bahan.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Everyday Indonesian props from "Asia 3D Assets" by PandhuWibowo (CC BY 4.0), pictures reduced.
export const NAMES = ['angkot', 'pickup_truck', 'bakso_cart_printed', 'utility_pole', 'small_mosque', 'plastic_stool', 'plastic_chair', 'delivery_bag',
  'goods_sack', 'market_umbrella', 'gas_cylinder', 'water_gallon', 'coffee_sachets', 'instant_noodle_pack', 'instant_noodle_cup', 'tea_bottle', 'chili_sauce', 'energy_drink', 'condensed_milk',
  'fuel_station', 'market_stall', 'traffic_light', 'banana_plant', 'coconut_palm', 'mango_tree', 'city_bus', 'angkot_jauh'];
// Kendaraan buatan sendiri dari proyek character-3d, disederhanakan oleh tools/ambil-kendaraan.mjs.
const KENDARAAN = ['motor-matic', 'motor-trail', 'becak', 'mobil-hatchback', 'mobil-keluarga'].flatMap((n) => [n, `${n}_jauh`]);

// Bahan polos (tanpa gambar) digabung jadi tiga saja, warnanya dipindah ke titik. Satu motor tadinya butuh 19 kali gambar.
// `cat` putih, diwarnai per kendaraan.
const POLOS = { logam: { metalness: .75, roughness: .32 }, licin: { metalness: 0, roughness: .3 }, kasar: { metalness: 0, roughness: .8 }, cat: { metalness: .15, roughness: .34 }, kaca: { metalness: 0, roughness: .05, transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false } };
for (const k in POLOS) POLOS[k] = Object.assign(new THREE.MeshStandardMaterial({ ...POLOS[k], vertexColors: true }), { name: k });

/** Load every prop as one geometry per material, so many copies stay cheap to draw. */
/** @param selesai dipanggil tiap satu benda sampai, dengan bagian yang sudah selesai 0..1 */
export async function loadProps(selesai) {
  const out = {}, semua = [...NAMES, ...KENDARAAN]; let n = 0;
  await Promise.all(semua.map(async (name) => {
    const gltf = await ambilGlb(`vendor/${KENDARAAN.includes(name) ? 'kendaraan' : 'asia-3d-assets'}/${name}.glb`); selesai?.(++n / semua.length);
    if (KENDARAAN.includes(name)) return kendaraan(out, name, gltf.scene);
    const by = new Map();
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      const clean = new THREE.BufferGeometry(), n = g.attributes.position.count;
      const plain = (a, size) => { const f = new Float32Array(n * size); if (a) for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) f[i * size + k] = a.getComponent(i, k); return new THREE.BufferAttribute(f, size); };
      clean.setAttribute('position', plain(g.attributes.position, 3)); clean.setAttribute('normal', plain(g.attributes.normal, 3)); clean.setAttribute('uv', plain(g.attributes.uv, 2));
      clean.applyMatrix4(o.matrixWorld);
      let m = o.material;
      if (!m.map && !m.transparent && name !== 'delivery_bag') { // the bag is recoloured later, by material
        const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) m.color.toArray(c, i * 3);
        clean.setAttribute('color', new THREE.BufferAttribute(c, 3)); m = m.metalness > .5 ? POLOS.logam : m.roughness < .45 ? POLOS.licin : POLOS.kasar;
      }
      if (!by.has(m)) by.set(m, []);
      by.get(m).push(clean);
    });
    out[name] = [...by].map(([material, list]) => ({ material, geometry: mergeGeometries(list) }));
  }));
  // the far copies come without pictures: borrow them from the detailed ones
  for (const name of NAMES) if (name.endsWith('_jauh')) for (const p of out[name]) if (p.material.map) p.material = out[name.slice(0, -5)].find((q) => q.material.name === p.material.name)?.material ?? p.material;
  for (const name of NAMES) for (const p of out[name]) { p.geometry.name = name; if (/^(leaf|umbrella|cloth)_/.test(p.material.name)) tembusCahaya(p.material, /^leaf/.test(p.material.name) ? .9 : .45); }
  return out;
}

/** Bis diunduh belakangan dari folder bis/. Mengembalikan { info, dekat, jauh }, masing-masing siap digambar beramai-ramai. */
export async function muatBis(nama) {
  const out = {}; let info;
  for (const n of [nama, `${nama}_jauh`]) {
    const { scene } = await ambilGlb(`bis/${n}.glb`);
    info ??= scene.getObjectByName('Vehicle').userData; kendaraan(out, n, scene);
    for (const { material: m } of out[n]) if (/^stiker-(?!Canvas|Box)/.test(m.name)) Object.assign(m, { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  }
  return { info, dekat: out[nama], jauh: out[`${nama}_jauh`] };
}

export const MOTOR_BARU = ['motor-ojek-paket', 'motor-bebek-harian', 'motor-matic-ramping', 'motor-bebek-standar', 'motor-bebek-pedagang', 'motor-anti-banjir'];
/** Motor yang menyusul, diunduh belakangan dari folder motor/ ke daftar benda yang sudah ada. */
const dimuat = {}, sekaliSaja = (nama, isi) => (dimuat[nama] ??= isi().catch((e) => { delete dimuat[nama]; throw e; }));
export const muatMotor = (out, nama) => sekaliSaja(nama, async () => { for (const n of [nama, `${nama}_jauh`]) kendaraan(out, n, (await ambilGlb(`motor/${n}.glb`)).scene); });
/** Kendaraan yang dimiliki pemain: dari folder dijual/, folder motor/, atau yang memang sudah ada. */
export const muatMilik = (out, nama) => (out.rakitan[nama] ? Promise.resolve() : MOTOR_BARU.includes(nama) ? muatMotor(out, nama) : sekaliSaja(nama, async () => kendaraan(out, nama, (await ambilGlb(`dijual/${nama}.glb`)).scene)));

/** Kendaraan: bahannya diganti dengan yang dipakai bersama. Yang bisa bergerak disimpan utuh di out.rakitan. */
function kendaraan(out, name, scene) {
  scene.traverse((o) => { if (o.isMesh && POLOS[o.material.name]) o.material = POLOS[o.material.name]; if (o.isMesh) { o.castShadow = o.material !== POLOS.kaca; o.receiveShadow = true; } });
  const datar = () => { const by = new Map(); scene.updateMatrixWorld(true); scene.traverse((o) => { if (!o.isMesh) return; const g = polosin(o.geometry).applyMatrix4(o.matrixWorld); if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g); }); return [...by].map(([material, l]) => ({ material, geometry: Object.assign(mergeGeometries(l), { name }) })); };
  out[name] = datar(); if (!scene.getObjectByName('Crank') && !scene.getObjectByName('SteerL') && !scene.getObjectByName('Stand')) return;
  (out.rakitan ??= {})[name] = scene; if (!scene.getObjectByName('Stand')) return; standar(scene, true); out[`${name}_parkir`] = datar(); standar(scene, false);
}
/** Ubah angka ringkas di berkas menjadi angka biasa supaya bisa dipindah dan digabung. */
function polosin(g) {
  const b = new THREE.BufferGeometry(), n = g.attributes.position.count; b.setIndex(g.index.clone());
  for (const [k, u] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) { const a = g.attributes[k], f = new Float32Array(n * u); if (k === 'uv' && !a) continue; for (let i = 0; i < n; i++) for (let q = 0; q < u; q++) f[i * u + q] = a.getComponent(i, q); b.setAttribute(k, new THREE.BufferAttribute(f, u)); }
  return b;
}
/** Turunkan atau lipat standar motor. Standar samping membuat motornya sedikit miring. */
export function standar(motor, turun) {
  const s = motor.getObjectByName('Stand'); if (!s) return; const a = motor.getObjectByName('Vehicle').userData.standAngle; s.rotation.x = turun ? a : 0;
  motor.getObjectByName('Vehicle').rotation.z = turun && Math.abs(s.position.x) > .02 ? -.13 : 0;
}

/** Put copies of a prop in the scene. at: [x, y, z, turn, scale] */
export function place(parent, prop, at, shadow = true, warna = null) {
  const hasil = [];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (const { geometry, material } of prop) {
    const mesh = new THREE.InstancedMesh(geometry, material, at.length);
    at.forEach(([x, y, z, turn = 0, s = 1], i) => mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, turn), new THREE.Vector3(s, s, s))));
    if (warna && material === POLOS.cat) at.forEach((_, i) => mesh.setColorAt(i, WARNA.set(warna[i % warna.length])));
    mesh.castShadow = shadow && !material.transparent; mesh.receiveShadow = true;
    parent.add(mesh); hasil.push(mesh);
  }
  return hasil;
}

/** Pajangan yang diam: rinci dari dekat, ringan dari jauh. Pergantiannya diatur Hemat di pandangan.js. */
export function placeDua(parent, dekat, jauh, at, warna = null) {
  for (const m of place(parent, dekat, [at], true, warna)) m.userData.jarak = [0, 15]; for (const m of place(parent, jauh, [at], true, warna)) m.userData.jarak = [15, 1e9];
}

const WARNA = new THREE.Color();
export const bisaDicat = (material) => material === POLOS.cat;
/** Kendaraan yang rodanya berputar dan setangnya berbelok. */
export function rakit(props, name, warna) {
  const g = props.rakitan[name].clone(true), cat = POLOS.cat.clone(); cat.color.set(warna); g.traverse((o) => { if (o.isMesh && bisaDicat(o.material)) o.material = cat; }); return { g, cat };
}

/** One movable copy. */
export function single(prop, tint) {
  const g = new THREE.Group();
  for (const { geometry, material } of prop) { const m = new THREE.Mesh(geometry, tint ? tint(material) : material); m.castShadow = !material.transparent; m.receiveShadow = true; g.add(m); }
  return g;
}
