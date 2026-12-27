import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Everyday Indonesian props from "Asia 3D Assets" by PandhuWibowo (CC BY 4.0), pictures reduced.
export const NAMES = ['angkot', 'pickup_truck', 'underbone_motorcycle', 'bakso_cart_printed', 'utility_pole', 'small_mosque', 'plastic_stool', 'plastic_chair', 'delivery_bag',
  'goods_sack', 'market_umbrella', 'gas_cylinder', 'water_gallon', 'coffee_sachets', 'instant_noodle_pack', 'instant_noodle_cup', 'tea_bottle', 'chili_sauce', 'energy_drink', 'condensed_milk'];

/** Load every prop as one geometry per material, so many copies stay cheap to draw. */
export async function loadProps() {
  const loader = new GLTFLoader(), out = {};
  await Promise.all(NAMES.map(async (name) => {
    const inline = document.getElementById(`glb-${name}`);
    const gltf = inline ? await loader.parseAsync(Uint8Array.from(atob(inline.textContent.trim()), (c) => c.charCodeAt(0)).buffer, '')
      : await loader.loadAsync(new URL(`../vendor/asia-3d-assets/${name}.glb`, import.meta.url).href);
    const by = new Map();
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      const clean = new THREE.BufferGeometry(), n = g.attributes.position.count;
      const plain = (a, size) => { const f = new Float32Array(n * size); if (a) for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) f[i * size + k] = a.getComponent(i, k); return new THREE.BufferAttribute(f, size); };
      clean.setAttribute('position', plain(g.attributes.position, 3)); clean.setAttribute('normal', plain(g.attributes.normal, 3)); clean.setAttribute('uv', plain(g.attributes.uv, 2));
      clean.applyMatrix4(o.matrixWorld);
      if (!by.has(o.material)) by.set(o.material, []);
      by.get(o.material).push(clean);
    });
    out[name] = [...by].map(([material, list]) => ({ material, geometry: mergeGeometries(list) }));
  }));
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
