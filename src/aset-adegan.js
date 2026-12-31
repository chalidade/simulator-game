import * as THREE from 'three';
import { ambilGlb } from './loader.js';

// Perabot dan ruangan asli dari character-3d untuk panggung adegan: perabot/adegan-<berkas>.glb, dibuat tools/ambil-adegan.mjs.
// Satu berkas berisi banyak benda; nama bahannya nama bendanya. Diunduh waktu adegannya diputar, dan memori kartu grafisnya dilepas sesudahnya.
const simpan = new Map(), unduhan = new Map();
/** Berkas yang dibutuhkan tiap jenis adegan (lihat jenisKegiatan). */
const KAMAR = ['tidur', 'kisah-slot', 'kisah-slot-temani', 'kisah-dodi-kosong', 'kisah-bocor', 'kisah-tas-foto', 'kisah-banjir-sendiri', 'kisah-beban-kabar', 'kisah-bansos-jatah'];
const BERKAS = { ...Object.fromEntries(KAMAR.map((j) => [j, 'kamar'])), mandi: 'mandi', galon: 'dapur', makan: 'dapur warung', lipat: 'cuci', gunting: 'cuci', tempel: 'cuci', kantor: 'kantor', 'kisah-karier-kantor': 'kantor', 'kisah-gelap-dalam': 'kantor', 'kisah-gelap-rumahsakit': 'kantor', 'kisah-beban-jenguk': 'kantor', 'kisah-rapat': 'rumah', 'main-gosok': 'dapur', 'main-tampung': 'warung dapur', 'main-tahan': 'kamar', 'main-tuang': 'warung', 'main-periksa': 'kantor', 'main-loket': 'kantor', barangBanjir: 'kamar', temaniDodi: 'kamar', lembur: 'kantor' };
export const berkasAdegan = (jenis, teks = '') => (jenis === 'cuci' ? [/piring|gelas/i.test(teks) ? 'dapur' : 'cuci'] : /^kisah-data-/.test(jenis) ? ['kantor'] : /^akhir-(tangan|penguasa)/.test(jenis) ? ['kamar', 'rumah'] : /^akhir-(?!kabur|sel)/.test(jenis) ? ['kamar'] : BERKAS[jenis]?.split(' ') ?? []);

/** Unduh satu berkas sekali saja. Kalau gagal, adegannya memakai bentuk buatan kode. */
export const muatAset = (berkas) => { if (!unduhan.has(berkas)) unduhan.set(berkas, ambilGlb(`perabot/adegan-${berkas}.glb`).then(({ scene }) => {
  const isi = new Map(); scene.updateMatrixWorld(true); scene.traverse((o) => { if (!o.isMesh) return; const n = o.material.name; if (!isi.has(n)) isi.set(n, []); o.material.envMapIntensity = .9; if (o.material.map) o.material.map.anisotropy = 8; isi.get(n).push({ geometry: o.geometry, material: o.material, matrix: o.matrixWorld.clone(), tembus: o.material.transparent }); }); simpan.set(berkas, isi);
}).catch((e) => { unduhan.delete(berkas); console.warn('aset adegan:', berkas, e); })); return unduhan.get(berkas); };
export const asetAda = (berkas) => simpan.has(berkas);
/** Taruh satu benda. kunci: "berkas.nama". s: satu angka atau [x, y, z]. Mengembalikan null kalau berkasnya belum ada. */
export function aset(g, kunci, x = 0, y = 0, z = 0, ry = 0, s = 1) {
  const [berkas, nama] = kunci.split('.'), isi = simpan.get(berkas)?.get(nama); if (!isi) return null; const n = new THREE.Group(); n.position.set(x, y, z); n.rotation.y = ry; if (Array.isArray(s)) n.scale.set(...s); else n.scale.setScalar(s);
  for (const b of isi) { const m = new THREE.Mesh(b.geometry, b.material); m.matrixAutoUpdate = false; m.matrix.copy(b.matrix); m.castShadow = !b.tembus; m.receiveShadow = true; m.userData.pinjam = true; n.add(m); } g.add(n); return n;
}
/** Bahan dari satu benda, untuk bentuk yang dibuat sendiri dengan kain atau kayu yang sama. pilih: urutan bahannya. */
export const bahanAset = (kunci, pilih = 0) => { const [berkas, nama] = kunci.split('.'); return simpan.get(berkas)?.get(nama)?.[pilih]?.material ?? null; };
/** Kosongkan memori kartu grafisnya. Isinya tetap ada, jadi tidak diunduh lagi. */
export function lepasAset() { for (const isi of simpan.values()) for (const l of isi.values()) for (const b of l) { b.geometry.dispose(); b.material.map?.dispose(); b.material.dispose(); } }
