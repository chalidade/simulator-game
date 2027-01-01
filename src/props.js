import * as THREE from 'three';
import { ambilGlb } from './loader.js';
import { makeCanvas, tembusCahaya, texture } from './bahan.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Everyday Indonesian props from "Asia 3D Assets" by PandhuWibowo (CC BY 4.0), pictures reduced.
export const NAMES = ['angkot', 'pickup_truck', 'bakso_cart_printed', 'utility_pole', 'small_mosque', 'plastic_stool', 'plastic_chair', 'delivery_bag',
  'goods_sack', 'market_umbrella', 'gas_cylinder', 'water_gallon', 'coffee_sachets', 'instant_noodle_pack', 'instant_noodle_cup', 'tea_bottle', 'chili_sauce', 'energy_drink', 'condensed_milk',
  'fuel_station', 'market_stall', 'traffic_light', 'banana_plant', 'coconut_palm', 'mango_tree', 'city_bus', 'angkot_jauh'];
// Kendaraan buatan sendiri dari proyek character-3d, disederhanakan oleh tools/ambil-kendaraan.mjs.
const KENDARAAN = ['motor-matic', 'motor-trail', 'becak', 'mobil-hatchback', 'mobil-keluarga'].flatMap((n) => [n, `${n}_jauh`]);

// Bahan polos (tanpa gambar) digabung jadi tiga saja, warnanya dipindah ke titik. Satu motor tadinya butuh 19 kali gambar.
// `cat` putih, diwarnai per kendaraan.
const POLOS = { logam: { metalness: .75, roughness: .32 }, licin: { metalness: 0, roughness: .3 }, kasar: { metalness: 0, roughness: .8 }, cat: { metalness: .22, roughness: .2 }, pelat: { metalness: 0, roughness: .5 }, kaca: { metalness: 0, roughness: .03, transparent: true, opacity: .72, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false } };
for (const k in POLOS) POLOS[k] = Object.assign(new THREE.MeshStandardMaterial({ ...POLOS[k], vertexColors: true }), { name: k });

/** Lampu kendaraan. Bagian yang menyala ditandai kanal alfa warna titiknya (tools/ambil-kendaraan.mjs), jadi tidak butuh bahan sendiri. Kuatnya per kendaraan dari instanceColor.r, atau dari NYALA bahannya untuk kendaraan pemain: 0 mati, 1.4 menyala, REM waktu mengerem. Waktu mengerem hanya yang merah yang bertambah terang; lampu depannya tetap. */
export const lampuJalan = { value: 1 }, REM = 6;
const sisip = (m, kunci, olah) => { m.onBeforeCompile = olah; m.customProgramCacheKey = () => kunci; };
const lampui = (bahan, kuat) => sisip(bahan, 'licin-lampu', (s) => {
  s.uniforms.lampuJalan = lampuJalan; s.uniforms.kuatLampu = kuat; s.vertexShader = 'varying float vNyala;varying float vRem;uniform float kuatLampu;\n' + s.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
    vNyala = 0.; vRem = 0.;
    #ifdef USE_COLOR_ALPHA
      vNyala = 1. - color.a; vColor = vec4(color.rgb, 1.);
      float kuat = kuatLampu;
      #ifdef USE_INSTANCING_COLOR
        kuat = instanceColor.r;
      #endif
      float merah = step(max(color.g, color.b) * 5., color.r); vRem = vNyala * merah * step(3., kuat);      // merah hanya ada di belakang
      vNyala *= min(kuat, 1.4) * mix(1., .4, merah);
    #endif`);
  s.fragmentShader = 'varying float vNyala;varying float vRem;uniform float lampuJalan;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vNyala * lampuJalan + vec3(3.6, .16, .07) * vRem * (.7 + .3 * lampuJalan);');
}); lampui(POLOS.licin, { value: 1 });
// debu jalanan di bagian bawah badan mobil dan motor
sisip(POLOS.cat, 'cat-debu', (s) => {
  s.vertexShader = 'varying vec3 vBadan;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBadan = position;');
  s.fragmentShader = 'varying vec3 vBadan;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat debu = smoothstep(.75, .2, vBadan.y + sin(vBadan.z * 7.) * sin(vBadan.z * 17. + 1.) * .05) * .5; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.2, .18, .15), debu);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .75, debu);');
});
// 32 pelat nomor di satu gambar; nomor kotaknya dari instanceColor.r. Angkanya sengaja diawali nol, supaya tidak ada yang sama dengan pelat sungguhan
export const PELAT = 32;
function gambarPelat() {
  if (POLOS.pelat.map) return; const [c, g] = makeCanvas(1024, 768), huruf = 'BCDEFGHJKLMNPRSTUVWXYZ'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < PELAT; i++) { const x = i % 4 * 256, y = Math.floor(i / 4) * 96, hitam = i % 5 === 3, acak = (n) => { const v = Math.sin(i * 57.3 + n * 131.7) * 43758.5; return v - Math.floor(v); }, H = (n) => huruf[Math.floor(acak(n) * huruf.length)];
    g.fillStyle = hitam ? '#121214' : '#e9e8e2'; g.fillRect(x, y, 256, 96); g.strokeStyle = g.fillStyle = hitam ? '#e4e4e0' : '#141416'; g.lineWidth = 3; g.strokeRect(x + 5, y + 5, 246, 86); g.font = 'bold 50px "DejaVu Sans Condensed", "Arial Narrow", Arial, sans-serif'; g.fillText(`B 0${100 + Math.floor(acak(1) * 899)} ${H(2)}${H(3)}${i % 3 ? H(4) : ''}`, x + 128, y + 42, 232); g.font = 'bold 18px Arial, sans-serif'; g.fillText(`${String(1 + Math.floor(acak(5) * 12)).padStart(2, '0')} · ${27 + Math.floor(acak(6) * 5)}`, x + 128, y + 78); }
  POLOS.pelat.map = texture(c); POLOS.pelat.vertexColors = false;
}
sisip(POLOS.pelat, 'pelat', (s) => { s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
  { float n = 9.;
  #ifdef USE_INSTANCING_COLOR
    n = floor(instanceColor.r * 32. + .5);
  #endif
  vMapUv = (vec2(mod(n, 4.), 7. - floor(n / 4.)) + uv) / vec2(4., 8.); }`).replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor = vec4(1.);\n#endif'); });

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
export const muatMotor = (out, nama) => sekaliSaja(nama, async () => { for (const n of [nama, `${nama}_jauh`]) kendaraan(out, n, (await ambilGlb(`motor/${n}.glb`)).scene); for (const { material: m } of out[nama]) if (/^stiker-/.test(m.name)) Object.assign(m, { roughness: .5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); });
/** Kendaraan yang dimiliki pemain: dari folder dijual/, motor/, mobil/, atau yang memang sudah ada. */
export const muatMilik = (out, nama) => (out.rakitan[nama] ? Promise.resolve() : MOTOR_BARU.includes(nama) ? muatMotor(out, nama) : MOBIL_BARU.includes(nama) ? muatMobil(out, nama) : sekaliSaja(nama, async () => kendaraan(out, nama, (await ambilGlb(`dijual/${nama}.glb`)).scene)));

export const MOBIL_BARU = ['mobil-mpv-besar', 'mobil-lcgc', 'mobil-suv', 'mobil-boks'];
/** Mobil yang menyusul, dari folder mobil/, untuk lalu lintas. Sebagian juga bisa dibeli pemain. */
export const muatMobil = (out, nama) => sekaliSaja(nama, async () => { for (const n of [nama, `${nama}_jauh`]) kendaraan(out, n, (await ambilGlb(`mobil/${n}.glb`)).scene); });

/** Pelat depan dan belakang yang ada di satu benda: tulisannya dibaca dari luar, jadi arah gambarnya berlawanan. */
function pelatTerbaca({ geometry: g, scale }) {
  const p = g.attributes.position, uv = g.attributes.uv; if (!uv || g.userData.terbaca) return; g.userData.terbaca = true; let z0 = 1e9, z1 = -1e9; for (let i = 0; i < p.count; i++) { z0 = Math.min(z0, p.getZ(i)); z1 = Math.max(z1, p.getZ(i)); } if ((z1 - z0) * scale.z < 1) return;
  const tengah = (z0 + z1) / 2, batas = [[1e9, -1e9], [1e9, -1e9]], sisi = (i) => +(p.getZ(i) > tengah); for (let i = 0; i < p.count; i++) { const b = batas[sisi(i)], x = p.getX(i); b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); }
  for (let i = 0; i < p.count; i++) { const [a, b] = batas[sisi(i)], u = (p.getX(i) - a) / (b - a || 1); uv.setX(i, sisi(i) ? u : 1 - u); }
}

/** Kelompok bahan di berkas kendaraan (logam, licin, kasar, kaca) diganti dengan bahan yang dipakai bersama. */
export function bahanBersama(scene) {
  scene.traverse((o) => { if (o.isMesh && o.material.name === 'pelat') pelatTerbaca(o); });
  scene.traverse((o) => { if (o.isMesh && POLOS[o.material.name]) o.material = POLOS[o.material.name]; if (o.isMesh) { o.castShadow = o.material !== POLOS.kaca; o.receiveShadow = true; } });
}

/** Kendaraan: bahannya diganti dengan yang dipakai bersama. Yang bisa bergerak disimpan utuh di out.rakitan. */
function kendaraan(out, name, scene) {
  gambarPelat();
  bahanBersama(scene);
  const datar = () => { const by = new Map(); scene.updateMatrixWorld(true); scene.traverse((o) => { if (!o.isMesh) return; const g = polosin(o.geometry).applyMatrix4(o.matrixWorld); if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g); }); return [...by].map(([material, l]) => ({ material, geometry: Object.assign(mergeGeometries(l), { name }) })); };
  out[name] = datar(); if (!scene.getObjectByName('Crank') && !scene.getObjectByName('SteerL') && !scene.getObjectByName('Stand')) return;
  (out.rakitan ??= {})[name] = scene; if (!scene.getObjectByName('Stand')) return; standar(scene, true); out[`${name}_parkir`] = datar(); standar(scene, false);
}
/** Ubah angka ringkas di berkas menjadi angka biasa supaya bisa dipindah dan digabung. */
function polosin(g) {
  const b = new THREE.BufferGeometry(), n = g.attributes.position.count; b.setIndex(g.index.clone());
  for (const [k, u] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 4]]) { const a = g.attributes[k], f = new Float32Array(n * u); if (k === 'uv' && !a) continue; for (let i = 0; i < n; i++) for (let q = 0; q < u; q++) f[i * u + q] = q < a.itemSize ? a.getComponent(i, q) : 1; b.setAttribute(k, new THREE.BufferAttribute(f, u)); }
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
// Kendaraan di jalan digambar beramai-ramai per bahan. Empat bahan tanpa gambar disatukan lagi jadi satu, jadi satu model cukup sekali gambar, bukan empat kali.
// Tiap titik membawa kelogaman, kekasaran, dan jenisnya: 0 biasa, 1 licin (bisa menyala), 2 cat. Kuat lampunya dititipkan di instanceColor.r, lihat titipLampu.
const JENIS_POLOS = { logam: 0, kasar: 0, licin: 1, cat: 2 }, KUAT = [0, 1, 1.4, REM];
const SATU = Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: 1 }), { name: 'badan' });
sisip(SATU, 'badan-kendaraan', (s) => {
  s.uniforms.lampuJalan = lampuJalan;
  s.vertexShader = 'attribute vec3 sifat;varying vec3 vSifat;varying float vNyala;varying float vRem;varying vec3 vBadan;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBadan = position; vSifat = sifat;').replace('#include <color_vertex>', `vNyala = 0.; vRem = 0.; vColor = vec4(color.rgb, 1.);
    #ifdef USE_INSTANCING_COLOR
      { float kode = floor(instanceColor.r * .5 + 1e-3), kuat = kode < .5 ? ${KUAT[0].toFixed(1)} : kode < 1.5 ? ${KUAT[1].toFixed(1)} : kode < 2.5 ? ${KUAT[2].toFixed(1)} : ${KUAT[3].toFixed(1)};
        if (sifat.z > 1.5) vColor.rgb *= vec3(instanceColor.r - kode * 2., instanceColor.gb);
        else if (sifat.z > .5) { vNyala = 1. - color.a; float merah = step(max(color.g, color.b) * 5., color.r); vRem = vNyala * merah * step(3., kuat); vNyala *= min(kuat, 1.4) * mix(1., .4, merah); } }
    #endif`);
  s.fragmentShader = 'varying vec3 vSifat;varying float vNyala;varying float vRem;varying vec3 vBadan;uniform float lampuJalan;\n' + s.fragmentShader
    .replace('#include <color_fragment>', '#include <color_fragment>\nfloat debu = vSifat.z > 1.5 ? smoothstep(.75, .2, vBadan.y + sin(vBadan.z * 7.) * sin(vBadan.z * 17. + 1.) * .05) * .5 : 0.; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.2, .18, .15), debu);')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(vSifat.y, .75, debu);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vSifat.x;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vNyala * lampuJalan + vec3(3.6, .16, .07) * vRem * (.7 + .3 * lampuJalan);');
});
/** Warna cat dan kuat lampu dalam satu warna. */
export const titipLampu = (c, cat, rem) => { c.copy(cat); c.r = Math.min(1, c.r) + 2 * (rem > 3 ? 3 : rem > 1.2 ? 2 : rem > 0 ? 1 : 0); return c; };
/** Bagian-bagian kendaraan dengan yang polos sudah jadi satu. Bagian aslinya tidak diubah. */
export function satukanPolos(bagian) {
  const nama = ({ material: m }) => Object.keys(JENIS_POLOS).find((k) => POLOS[k] === m), l = bagian.filter(nama); if (l.length < 2) return bagian;
  const g = mergeGeometries(l.map((b) => {
    const { geometry: a } = b, n = a.attributes.position.count, q = new THREE.BufferGeometry(), P = POLOS[nama(b)], sifat = new Float32Array(n * 3), warna = new Float32Array(n * 4).fill(1), c = a.attributes.color;
    for (let i = 0; i < n; i++) { sifat[i * 3] = P.metalness; sifat[i * 3 + 1] = P.roughness; sifat[i * 3 + 2] = JENIS_POLOS[nama(b)]; if (c) { warna[i * 4] = c.getX(i); warna[i * 4 + 1] = c.getY(i); warna[i * 4 + 2] = c.getZ(i); if (c.itemSize > 3) warna[i * 4 + 3] = c.getW(i); } }
    q.setAttribute('position', a.attributes.position); q.setAttribute('normal', a.attributes.normal); q.setAttribute('color', new THREE.BufferAttribute(warna, 4)); q.setAttribute('sifat', new THREE.BufferAttribute(sifat, 3)); q.setIndex(a.index ?? [...Array(n).keys()]); return q;
  })); g.name = l[0].geometry.name; return [{ geometry: g, material: SATU }, ...bagian.filter((b) => !l.includes(b))];
}
export const bisaDicat = (material) => material === POLOS.cat;
/** Bahan yang isinya berbeda tiap kendaraan: 'badan' (cat dan lampu sekaligus), 'cat', 'lampu', 'pelat', atau undefined. */
export const isian = (material) => (material === SATU ? 'badan' : ({ cat: 'cat', licin: 'lampu', pelat: 'pelat' })[Object.keys(POLOS).find((k) => POLOS[k] === material)]);
/** Kendaraan yang rodanya berputar dan setangnya berbelok. */
export function rakit(props, name, warna) {
  const g = props.rakitan[name].clone(true), cat = POLOS.cat.clone(), licin = POLOS.licin.clone(), nyala = { value: 0 }; cat.color.set(warna); lampui(licin, nyala); g.traverse((o) => { if (o.isMesh && bisaDicat(o.material)) o.material = cat; else if (o.isMesh && o.material === POLOS.licin) o.material = licin; }); return { g, cat, licin, nyala };
}

/** One movable copy. */
export function single(prop, tint) {
  const g = new THREE.Group();
  for (const { geometry, material } of prop) { const m = new THREE.Mesh(geometry, tint ? tint(material) : material); m.castShadow = !material.transparent; m.receiveShadow = true; g.add(m); }
  return g;
}
