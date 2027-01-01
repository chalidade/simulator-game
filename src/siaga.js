import * as THREE from 'three';
import { sela } from './sela.js';

// Kartu grafis harus menyiapkan tiap bahan satu kali sebelum bisa menggambarnya, dan sekali lagi waktu lampu kota menyala atau padam.
// Kalau itu terjadi di tengah jalan, gambarnya berhenti sebentar. Di sini semuanya disiapkan lebih dulu, sedikit demi sedikit.

const jeda = (ms) => new Promise((r) => { setTimeout(r, ms); });
/** Dua benda dengan tanda yang sama memakai program yang sama untuk bahan itu. */
const tanda = (o, m) => [m.uuid, o.isInstancedMesh ? 1 : 0, o.instanceColor ? 1 : 0, o.isBatchedMesh ? 1 : 0, o._colorsTexture ? 1 : 0, o.isSkinnedMesh ? 1 : 0, o.receiveShadow ? 1 : 0, Object.keys(o.geometry.attributes).join(), Object.keys(o.geometry.morphAttributes).join(), Object.values(o.geometry.morphAttributes)[0]?.length ?? 0].join('/');
/** Benda yang bahannya perlu disiapkan, satu untuk tiap macam. */
export function pilihBenda(akar) {
  const l = new Map(); for (const a of akar) a.traverse((o) => { if (!(o.isMesh || o.isPoints || o.isLine) || o.name === 'bayangan' || !o.material || !o.geometry) return; for (const m of [o.material].flat()) { const t = tanda(o, m); if (!l.has(t)) l.set(t, [o, m]); } });
  return [...l.values()].map(([o, m]) => Object.create(o, { material: { value: m }, children: { value: [] } }));
}

/**
 * @param lampu { nyala, atur(ya) } lampu titik kota: jumlahnya ikut menentukan program tiap bahan
 * @param tingkatnya() nama tingkat grafik yang sedang dipakai
 * @param kanvas(kerja, tingkat) menjalankan kerja dengan sasaran gambar yang dipakai waktu bermain, atau yang dipakai tingkat lensa itu
 */
export function buatSiaga({ renderer, scene, camera, lampu, kanvas, tingkatnya = () => '' }) {
  // yang sudah disiapkan untuk tiap tingkat grafik, supaya pindah tingkat hanya mengerjakan sisanya. Gambarnya ikut dihitung karena gantiIsi bisa menambahnya
  const siap = new Map(), kartu = (o) => { const m = o.material; return `${tanda(o, m)}/${[m.map, m.normalMap, m.roughnessMap, m.aoMap].map((t) => +!!t)}`; }, untuk = (n) => siap.get(n) ?? siap.set(n, new Set()).get(n);
  const sudah = new WeakSet(), g = new THREE.Group(), versi = new Map();      // versi: bahan yang sudah disiapkan dan belum berubah sejak itu
  // bayangan digambar dengan bahan kedalaman milik three.js. Yang bertulang dan yang wajahnya bergerak butuh programnya sendiri
  const dalam = new Map(), pernah = new Set(), SISI = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide }, layarBayang = new THREE.WebGLRenderTarget(1, 1);
  function bayangannya(o) {
    const m = o.material; if (!o.castShadow || m.alphaTest > 0 || m.alphaMap) return null; const s = m.shadowSide ?? SISI[m.side], k = [s, ...tanda(o, m).split('/').slice(1)].join('/'); if (pernah.has(k)) return null; pernah.add(k); if (!dalam.has(s)) dalam.set(s, new THREE.MeshDepthMaterial({ side: s }));
    return Object.create(o, { material: { value: dalam.get(s) } });
  }
  function susunBayangan(isi) { const l = isi.map(bayangannya).filter(Boolean); if (!l.length) return; const kini = lampu.nyala, lama = renderer.getRenderTarget(); g.children = l; try { renderer.setRenderTarget(layarBayang); for (const v of [!kini, kini]) { lampu.atur(v); renderer.compile(g, camera, scene); } } finally { renderer.setRenderTarget(lama); lampu.atur(kini); g.children = []; } }
  function susun(isi, tingkat) { const kini = lampu.nyala; g.children = isi; kanvas(() => { try { for (const v of [!kini, kini]) { lampu.atur(v); renderer.compile(g, camera, scene); } } finally { lampu.atur(kini); g.children = []; } }, tingkat); }
  /** Sentuh program yang sudah jadi, satu per satu, supaya daftar isiannya tidak dibaca di tengah gambar. Programnya juga ditahan (usedTimes): orang datang dan pergi, tapi tidak perlu disusun ulang tiap kali. */
  async function tuntaskan(batas = 4000, giliran = sela) {
    const akhir = performance.now() + batas;
    for (;;) { const sisa = renderer.info.programs.filter((q) => !sudah.has(q)); if (!sisa.length || performance.now() > akhir) return; let maju = false; for (const q of sisa) { if (!renderer.info.programs.includes(q) || !q.isReady()) continue; sudah.add(q); q.usedTimes++; q.getUniforms(); q.getAttributes(); maju = true; await giliran(); } if (!maju) await jeda(40); }
  }
  /** Siapkan bahan benda-benda ini untuk siang dan malam. */
  async function hangatkan(benda, sekaligus = 1, giliran = sela) { const s = untuk(tingkatnya()), l = pilihBenda(benda).filter((o) => { const m = o.material, k = kartu(o); if (versi.get(k) === m.version) { s.add(k); return false; } return true; }); for (let i = 0; i < l.length; i += sekaligus) { await giliran(); const k = l.slice(i, i + sekaligus); susun(k); susunBayangan(k); for (const o of k) { s.add(kartu(o)); versi.set(kartu(o), o.material.version); } } await tuntaskan(4000, giliran); }
  /** Ganti isi bahan yang sedang dipakai tanpa tersendat: salinannya disiapkan dulu dengan isi yang baru. */
  async function gantiIsi(bahan, isi) {
    const salinan = [], benda = []; for (const o of pilihBenda([scene])) if (bahan.includes(o.material)) { const m = o.material, k = Object.assign(m.clone(), isi(m), { onBeforeCompile: m.onBeforeCompile, customProgramCacheKey: m.customProgramCacheKey, defines: m.defines && { ...m.defines } }); salinan.push(k); benda.push(Object.create(o, { material: { value: k } })); }
    for (const o of benda) { await sela(); susun([o]); } await tuntaskan();
    for (const m of bahan) { Object.assign(m, isi(m)); m.needsUpdate = true; } for (const o of pilihBenda([scene])) if (bahan.includes(o.material)) untuk(tingkatnya()).add(kartu(o)); setTimeout(() => { for (const k of salinan) k.dispose(); }, 8000);
  }
  /**
   * Siapkan seluruh kota untuk tingkat grafik lain selagi tingkat yang sekarang masih dipakai. Satu bahan setiap kali, dan yang berikutnya menunggu yang ini jadi.
   * @param andai(bahan, kerja) menjalankan kerja seolah-olah bahannya sudah di tingkat itu. @returns false kalau kartu grafisnya terlalu lama
   */
  async function siapkanTingkat({ nama, lensa, tingkat, andai, batas = 180000, sekaligus = 1, batal = () => false }) {
    const akhir = performance.now() + batas, beres = untuk(nama), [dalam, luar] = lensa.olahan(tingkat), kecil = async () => { await tuntaskan(Math.max(0, akhir - performance.now())); await sela(); return performance.now() < akhir && !batal(); };
    for (const [l, t] of [[dalam, tingkat], [luar, 0]]) for (const o of l) { kanvas(() => renderer.compile(o, lensa.kamera, lensa.panggung), t); if (!await kecil()) return false; }
    for (let putaran = 0; putaran < 4; putaran++) {      // yang datang selagi menyiapkan ikut di putaran berikutnya
      const l = pilihBenda([scene]).filter((o) => !beres.has(kartu(o))); if (!l.length) break;
      for (const [i, o] of l.entries()) { await sela(); beres.add(kartu(o)); andai([o.material], () => susun([o], tingkat)); if ((i % sekaligus === sekaligus - 1 || i === l.length - 1) && !await kecil()) return false; }
    }
    return true;
  }
  return { hangatkan, gantiIsi, siapkanTingkat };
}
