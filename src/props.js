import * as THREE from 'three';
import { glbLoader, tertanam } from './loader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Everyday Indonesian props from "Asia 3D Assets" by PandhuWibowo (CC BY 4.0), pictures reduced.
export const NAMES = ['angkot', 'pickup_truck', 'underbone_motorcycle', 'bakso_cart_printed', 'utility_pole', 'small_mosque', 'plastic_stool', 'plastic_chair', 'delivery_bag',
  'goods_sack', 'market_umbrella', 'gas_cylinder', 'water_gallon', 'coffee_sachets', 'instant_noodle_pack', 'instant_noodle_cup', 'tea_bottle', 'chili_sauce', 'energy_drink', 'condensed_milk',
  'fuel_station', 'market_stall', 'traffic_light', 'banana_plant', 'coconut_palm', 'mango_tree', 'city_bus', 'becak', 'angkot_jauh', 'underbone_motorcycle_jauh'];

// Bahan polos (tanpa gambar) digabung jadi tiga saja, warnanya dipindah ke titik. Satu motor tadinya butuh 19 kali gambar.
const POLOS = { logam: { metalness: .75, roughness: .32 }, licin: { metalness: 0, roughness: .3 }, kasar: { metalness: 0, roughness: .8 } };
for (const k in POLOS) POLOS[k] = Object.assign(new THREE.MeshStandardMaterial({ ...POLOS[k], vertexColors: true }), { name: k });

/** Load every prop as one geometry per material, so many copies stay cheap to draw. */
export async function loadProps() {
  const loader = glbLoader(), out = {};
  await Promise.all(NAMES.map(async (name) => {
    const isi = await tertanam(`glb-${name}`), gltf = isi ? await loader.parseAsync(isi, '') : await loader.loadAsync(new URL(`../vendor/asia-3d-assets/${name}.glb`, import.meta.url).href);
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
  for (const name of NAMES) for (const p of out[name]) p.geometry.name = name;
  return out;
}

/** Put copies of a prop in the scene. at: [x, y, z, turn, scale] */
export function place(parent, prop, at, shadow = true) {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (const { geometry, material } of prop) {
    const mesh = new THREE.InstancedMesh(geometry, material, at.length);
    at.forEach(([x, y, z, turn = 0, s = 1], i) => mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, turn), new THREE.Vector3(s, s, s))));
    mesh.castShadow = shadow && !material.transparent; mesh.receiveShadow = true;
    parent.add(mesh);
  }
}

/** One movable copy. */
export function single(prop, tint) {
  const g = new THREE.Group();
  for (const { geometry, material } of prop) { const m = new THREE.Mesh(geometry, tint ? tint(material) : material); m.castShadow = !material.transparent; m.receiveShadow = true; g.add(m); }
  return g;
}
