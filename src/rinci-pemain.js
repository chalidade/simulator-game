import { Group, Skeleton, SkinnedMesh } from 'three';
import { refineMaterials } from '../vendor/character-3d/materials.js';
import { ambilGlb } from './loader.js';

// Pemain untuk dilihat dari dekat: pori kulit, alis dan rambut helai demi helai, jahitan baju (pemuda-detail.glb dari character-3d).
// Orangnya sama. Yang ditukar hanya isi tiap bagian tubuhnya, di tempat, jadi baju, jaket, toga, dan salinannya di adegan tidak perlu tahu.
// Dipakai terus di tingkat Ultra, dan di tingkat lain hanya selama adegan. Di HP hanya di Ultra, dengan gambar setengah ukuran.

const ISI = ['geometry', 'material', 'skeleton', 'bindMatrix', 'bindMatrixInverse', 'morphTargetDictionary', 'morphTargetInfluences'], INDUK = { Basah: 'Eyes', Kancing: 'Clothes' };

/** Tukar isi bagian tubuh `hero` dengan yang ada di `scene`. Mengembalikan { pakai(ya), bahan }. */
export function pasangRinci(hero, scene) {
  const tulang = {}, punya = {}, baru = []; hero.object.traverse((o) => { if (o.isBone) tulang[o.name] = o; else if (o.isSkinnedMesh) punya[o.name] ??= o; }); scene.traverse((o) => { if (o.isSkinnedMesh) baru.push(o); });
  const kurang = Object.keys(punya).filter((n) => n in BAGIAN && !baru.some((b) => b.name === n)); if (kurang.length) throw new Error(`bagian tidak ada: ${kurang.join(', ')}`);
  const tukar = [], tambahan = [], bahan = {};
  for (const b of baru) {
    const rangka = new Skeleton(b.skeleton.bones.map((t) => tulang[t.name]), b.skeleton.boneInverses), isi = { geometry: b.geometry, material: b.material, skeleton: rangka, bindMatrix: b.bindMatrix.clone(), bindMatrixInverse: b.bindMatrixInverse.clone(), morphTargetDictionary: b.morphTargetDictionary, morphTargetInfluences: b.morphTargetInfluences?.slice() };
    bahan[b.material.name] = b.material; const m = punya[b.name];
    if (m) { tukar.push({ m, rinci: isi, asal: Object.fromEntries(ISI.map((k) => [k, m[k]])) }); continue; }
    const q = new SkinnedMesh(b.geometry, b.material); Object.assign(q, isi); q.name = b.name; q.visible = false; q.receiveShadow = true; q.frustumCulled = false; punya[INDUK[b.name]].add(q); tambahan.push(q);      // anak bagian yang ditempelinya: ikut hilang kalau bajunya diganti jaket
  }
  let kini = false;
  return {
    bahan, get kini() { return kini; },
    pakai(ya) {
      if (ya === kini) return false; kini = ya;
      for (const { m, rinci, asal } of tukar) {
        const ke = ya ? rinci : asal, dari = m.morphTargetDictionary, w = m.morphTargetInfluences; Object.assign(m, ke);
        for (const n in ke.morphTargetDictionary ?? {}) ke.morphTargetInfluences[ke.morphTargetDictionary[n]] = dari?.[n] === undefined ? 0 : w[dari[n]];      // wajahnya tidak berkedip waktu ditukar
      }
      for (const q of tambahan) q.visible = ya;
      hero.faces = hero.faces.filter((m) => !tambahan.includes(m) && m.morphTargetInfluences); for (const m of [...tukar.map((t) => t.m), ...ya ? tambahan : []]) if (m.morphTargetInfluences && !hero.faces.includes(m)) hero.faces.push(m);
      for (const m of hero.faces) for (const n in m.morphTargetDictionary) hero.face[n] ??= 0;
      return true;
    },
    /** Kosongkan memori kartu grafisnya. Terisi lagi sendiri kalau dipakai lagi. */
    lepas() { for (const b of baru) { b.geometry.dispose(); for (const k of ['map', 'normalMap', 'roughnessMap']) b.material[k]?.dispose(); } },
  };
}
const BAGIAN = { Body: 1, Eyes: 1, Teeth: 1, Tongue: 1, Lashes: 1, Hair: 1, HairCap: 1, Clothes: 1, Cuff0: 1, Cuff1: 1, Belt: 1, Buckle: 1, Shoes: 1 };

/**
 * Tokoh yang wajahnya sering dilihat dari dekat, di laptop saja. Badan ringannya satu potong, jadi badan rincinya dipasang di sebelahnya,
 * di tulang yang sama, dan yang terlihat hanya salah satu. Mengembalikan { pakai(ya), scene }.
 */
export const TOKOH_RINCI = { tini: 'bu-tini', rompal: 'bang-rompal' };
export function pasangTokoh(p, scene) {
  const tulang = {}, biasa = [], baru = [], punya = new Set(), wadah = new Group(); p.object.traverse((o) => { if (o.isBone) tulang[o.name] = o; else if (o.isSkinnedMesh) { biasa.push(o); punya.add(o.name); } }); scene.traverse((o) => { if (o.isSkinnedMesh) baru.push(o); });
  const hilang = new Set(baru.flatMap((b) => b.skeleton.bones.map((t) => t.name)).filter((n) => !tulang[n])); if (hilang.size || !biasa.length) throw new Error(`tulang tidak ada: ${[...hilang]}`);
  for (const b of baru) {
    if (b.name.startsWith('Prop_')) { b.removeFromParent(); continue; }      // sapu dan uang tetap milik badan ringannya
    b.bind(new Skeleton(b.skeleton.bones.map((t) => tulang[t.name]), b.skeleton.boneInverses), b.bindMatrix); b.receiveShadow = true; b.castShadow = !/Teeth|Lash|Eye/.test(b.name); b.frustumCulled = false; wadah.add(b);
    if (b.morphTargetDictionary) { p.faces.push(b); for (const n in b.morphTargetDictionary) p.face[n] ??= 0; }
  }
  wadah.name = 'Rinci'; wadah.visible = false; biasa[0].parent.add(wadah); p.halusnya = undefined; p.bayang = undefined; let kini = false;      // dihitung ulang, supaya giginya ikut
  return { scene: wadah, get kini() { return kini; }, pakai(ya) { if (ya === kini) return; kini = ya; wadah.visible = ya; for (const m of biasa) m.visible = !ya; } };
}
export async function muatTokoh(p, id) { const { scene } = await ambilGlb(`dekat/${TOKOH_RINCI[id]}.glb`); refineMaterials(scene); return pasangTokoh(p, scene); }

export async function muatRinci(hero) { const { scene } = await ambilGlb('pemain/pemuda-detail.glb'); refineMaterials(scene); return Object.assign(pasangRinci(hero, scene), { scene }); }
