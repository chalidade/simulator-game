import * as THREE from 'three';
import { GEDUNG, perluDetail } from './gedung-data.js';
import { ambil as ambilBerkas, glbLoader } from './loader.js';
import { sela, selaDepan } from './sela.js';
import { bisaDigabung, pembuatBayangan } from './bayangan.js';
import { lepasPadat, padatkan } from './padat.js';
import { unggah } from './unggah.js';

// Bangunan dari aset character-3d. Bentuk jauhnya kecil dan selalu ada; yang detail diunduh saat pemain mendekat
// dan dihapus dari memori, beserta gambarnya, saat pemain sudah jauh.

const SEGERA = 26;      // meter; lebih dekat dari ini didahulukan dari semua unduhan lain

/** Lapisan yang menempel di bidang yang sama (keramik, kaca, papan di atas tembok) berkedip. Yang luasnya lebih kecil digambar paling atas. */
export function urutkan(bagian) {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), luas = bagian.map(({ geometry: { index, attributes: { position: p } } }) => { let n = 0; for (let k = 0; k < (index?.count ?? p.count); k += 3) { const [x, y, z] = [0, 1, 2].map((q) => (index ? index.getX(k + q) : k + q)); a.fromBufferAttribute(p, x); b.fromBufferAttribute(p, y).sub(a); c.fromBufferAttribute(p, z).sub(a); n += b.cross(c).length(); } return n; });
  [...bagian.keys()].sort((x, y) => luas[y] - luas[x]).forEach((i, urutan) => { if (urutan) Object.assign(bagian[i].material, { polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -8 * urutan }); });
}

/** @param cadangan benda yang tampil sampai bangunannya terunduh, atau seterusnya kalau tidak bisa mengunduh */
export function buatGedung(scene, renderer, cadangan, hangatkan = async () => {}, hemat = null) {
  const ada = new Map(), jauh = new Map(), semua = GEDUNG.map((g) => { const tempat = new THREE.Group(); tempat.position.set(g.x, 0, g.z); tempat.rotation.y = g.putar; tempat.scale.setScalar(g.s); tempat.updateMatrixWorld(true); scene.add(tempat); return { ...g, tempat }; });
  let malam = 0, sedang = '', sibuk = false, siap = false, tunggu = 0;
  const nyalakan = (bahan) => { for (const m of bahan) if (m.userData.malam) m.emissiveIntensity = m.userData.malam * malam; };
  const unduhan = new Map();      // yang akan segera dibutuhkan diunduh selagi yang sebelumnya masih disiapkan
  const siapkan = (nama) => { if (unduhan.has(nama)) return; const p = ambilBerkas(`gedung/${nama}.glb`); p.catch(() => unduhan.delete(nama)); unduhan.set(nama, p); };
  async function ambil(berkas) {
    const data = unduhan.get(berkas) ?? ambilBerkas(`gedung/${berkas}.glb`); unduhan.delete(berkas); const { scene: isi } = await glbLoader().parseAsync(await data, ''), bagian = [];
    isi.updateMatrixWorld(true); isi.traverse((o) => { if (o.isMesh) { o.material.envMapIntensity = .9; bagian.push({ geometry: o.geometry, material: o.material, matrix: o.matrixWorld.clone() }); } }); return bagian;
  }
  /** @param bayangan bagian yang membuat bayangannya, kalau yang digambar sudah disatukan */
  function pasang(nama, bagian, bayang, bayangan = bagian) {
    const l = []; for (const g of semua) if (g.nama === nama) for (const b of bagian) { const m = new THREE.Mesh(b.geometry, b.material); m.matrixAutoUpdate = false; m.matrix.copy(b.matrix); m.castShadow = bayang && !b.material.transparent && !bisaDigabung(b.material); m.receiveShadow = true; g.tempat.add(m); m.updateMatrixWorld(true); l.push(m); }
    if (bayang) for (const b of pembuatBayangan(bayangan.filter((q) => bisaDigabung(q.material)))) for (const g of semua) if (g.nama === nama) { const m = b.clone(); g.tempat.add(m); m.updateMatrixWorld(true); l.push(m); }
    return l;
  }
  const buang = (b) => { if (b.padat) return lepasPadat(b); b.geometry.dispose(); for (const t of [b.material.map, b.material.emissiveMap]) t?.dispose(); b.material.dispose(); };
  function lepas(nama) {
    const p = ada.get(nama); ada.delete(nama); for (const m of p.benda) { m.removeFromParent(); if (m.name === 'bayangan') m.geometry.dispose(); } for (const m of jauh.get(nama) ?? []) m.visible = true;
    p.bagian.forEach(buang);
  }
  async function muat(nama, giliran) {
    const asli = await ambil(nama); urutkan(asli); const bagian = await padatkan(renderer, asli, 0, giliran); for (const { material: m } of bagian) for (const t of [m.map, m.emissiveMap]) if (t) { t.anisotropy = 4; await unggah(renderer, [t], giliran); }
    const benda = pasang(nama, bagian, true, asli); for (const b of asli) if (!bagian.includes(b)) buang(b); for (const m of benda) m.visible = false; await hangatkan(benda, giliran); for (const m of benda) m.visible = true; ada.set(nama, { bagian, benda }); nyalakan(bagian.map((b) => b.material)); for (const m of jauh.get(nama) ?? []) m.visible = false;
  }
  /** Bentuk jauh semua bangunan. Setelah lengkap, rumah kotaknya disembunyikan. */
  async function mulai() {
    if (!location.protocol.startsWith('http')) return;
    try { await Promise.all([...new Set(GEDUNG.map((g) => g.nama))].map(async (nama) => { const bagian = await ambil(`${nama}_jauh`), l = pasang(nama, bagian, false); for (const m of l) m.visible = false; jauh.set(nama, l); jauh.get(nama).bahan = bagian.map((b) => b.material); })); } catch (e) { console.warn('bangunan lama dipakai:', e); for (const l of jauh.values()) for (const m of l) m.removeFromParent(); return; }
    cadangan.visible = false; for (const l of jauh.values()) { for (const m of l) m.visible = true; nyalakan(l.bahan); } siap = true;
    if (hemat) for (const g of semua) hemat.titipBesar(new THREE.Box3().setFromObject(g.tempat), g.tempat.children);
  }
  return {
    mulai: mulai(),
    malam(n) { if (Math.abs(n - malam) < .004) return; malam = n; for (const { bagian } of ada.values()) nyalakan(bagian.map((b) => b.material)); for (const l of jauh.values()) nyalakan(l.bahan ?? []); },
    /** Dipanggil tiap gambar dengan letak pemain. Satu unduhan pada satu waktu. */
    update(dt, x, z) {
      if (!siap || navigator.connection?.saveData || (tunggu -= dt) > 0) return; tunggu = .4; const perlu = perluDetail(x, z, ada); for (const nama of [...ada.keys()]) if (!perlu.includes(nama)) lepas(nama);
      const kurang = perlu.filter((n) => !ada.has(n)); for (const n of [...unduhan.keys()]) if (!perlu.includes(n)) unduhan.delete(n); if (sibuk) { for (const n of kurang.slice(0, 3)) if (n !== sedang) siapkan(n); return; }
      const [nama] = kurang; if (!nama) return; sibuk = true; sedang = nama; const dekat = semua.some((g) => g.nama === nama && Math.hypot(g.x - x, g.z - z) < SEGERA); muat(nama, dekat ? selaDepan : sela).catch((e) => { console.warn(nama, e); tunggu = 20; }).finally(() => { sibuk = false; });
    },
    /** Untuk mengukur beratnya. */
    semuaTampil(ya) { for (const g of semua) g.tempat.visible = ya; },
    get termuat() { return [...ada.keys()]; },
  };
}
