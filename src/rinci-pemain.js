import { Skeleton, SkinnedMesh } from 'three';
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

export async function muatRinci(hero) { const { scene } = await ambilGlb('pemain/pemuda-detail.glb'); refineMaterials(scene); return Object.assign(pasangRinci(hero, scene), { scene }); }
