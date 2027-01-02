import * as THREE from 'three';
import { DINAS_PARKIR } from './data.js';
import { ambilGlb } from './loader.js';
import { bahanBersama } from './props.js';

const JARAK = [60, 85];      // diunduh di bawah jarak pertama, dihapus lagi di atas yang kedua

/** Bahan kendaraan dinas: stiker menempel di bodi, lampu sirene bisa dinyalakan sendiri-sendiri. Mengembalikan bahan lampunya. */
export function bahanDinas(g) {
  const lampu = []; bahanBersama(g);
  g.traverse((o) => {
    if (!o.isMesh) return; const m = o.material;
    if (/^Strobe/.test(m.name)) { o.material = new THREE.MeshBasicMaterial({ color: m.name === 'StrobeBiru' ? '#3f86ff' : '#ff3626' }); o.castShadow = false; lampu.push(o.material); }
    else if (/^stiker-/.test(m.name)) Object.assign(m, { roughness: .5, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  });
  return lampu;
}

/** Ambulans di puskesmas dan mobil polisi di layanan warga. */
export function buatDinas(scene, hangatkan) {
  const semua = DINAS_PARKIR.map((d) => ({ ...d, g: null, sibuk: false, tunda: 0 }));
  async function muat(d) {
    const { scene: g } = await ambilGlb(`mobil/${d.nama}.glb`); for (const m of bahanDinas(g)) m.color.multiplyScalar(.3);      // sedang parkir, jadi sirenenya mati
    g.position.set(d.di[0], 0, d.di[1]); g.rotation.y = d.di[2]; g.visible = false; scene.add(g); await hangatkan([g]); g.visible = true; d.g = g;
  }
  function lepas(d) { d.g.removeFromParent(); d.g.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose(); if (/^stiker-/.test(o.material.name)) { o.material.map?.dispose(); o.material.dispose(); } }); d.g = null; }
  return {
    /** Yang sedang tergambar: [{ nama, di, g }]. */
    get tampak() { return semua.filter((d) => d.g?.visible); },
    get termuat() { return semua.filter((d) => d.g).map((d) => d.nama); },
    update(dt, x, z) {
      for (const d of semua) {
        if (d.sibuk || (d.tunda -= dt) > 0) continue; d.tunda = .5; const r = Math.hypot(d.di[0] - x, d.di[1] - z);
        if (d.g) { if (r > JARAK[1]) lepas(d); } else if (r < JARAK[0]) { d.sibuk = true; muat(d).catch((e) => { console.warn(d.nama, e); d.tunda = 20; }).finally(() => { d.sibuk = false; }); }
      }
    },
  };
}
