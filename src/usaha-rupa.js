import * as THREE from 'three';
import { FONT, board } from './bahan.js';
import { bisaDigabung, pembuatBayangan } from './bayangan.js';
import { ambilGlb } from './loader.js';
import { HP } from './perangkat.js';

// Bentuk usaha pemain di mulut gang: gerobak, kios, lalu ruko, dari aset character-3d. Yang diunduh hanya yang sedang dimiliki.

/**
 * s: ukuran; di: [x, z] kios dan ruko (gerobak mengikuti lapaknya); papan: [lebar, tinggi, y, z] papan nama; jaga: [x, z] penjaga; antre: z pembeli pertama;
 * depan: tempat pemain berdiri untuk mengurusnya; tutup: [y, z] papan TUTUP. Semua diukur dari titik tengahnya, menghadap jalan.
 */
export const RUPA = {
  1: { kopi: { nama: 'gerobak-warkop', s: 1, papan: [1.5, .3, 2.42, .3] }, es: { nama: 'gerobak-es', s: .95, papan: [1.5, .3, 2.3, .3] }, gorengan: { nama: 'gerobak-gorengan', s: 1, papan: [1.5, .3, 2.2, .3] }, semua: { jaga: [1.15, -.2], antre: 1.05, depan: .9, tutup: [1.05, .42] } },
  2: { kopi: { nama: 'kios-kopi', s: .9 }, es: { nama: 'kios-es', s: .85, papan: [1.8, .34, 2.2, .97] }, gorengan: { nama: 'kios-gorengan', s: .9, papan: [2.2, .42, 2.5, .8] }, semua: { di: [13.3, 1.05], papan: [2.2, .42, 2.62, 1.14], jaga: [0, -.2], antre: 1.5, depan: 1.75, tutup: [1.35, 1.2] } },
  3: { kopi: { nama: 'kafe-ruko', s: .83 }, es: { nama: 'kafe-ruko', s: .83 }, gorengan: { nama: 'kafe-ruko', s: .83 }, semua: { di: [13.31, -2.86], papan: [4.2, .6, 2.98, 3.72], jaga: [-1.6, 3.6], antre: 4, depan: 4.3, tutup: [1.5, 2.95] } },
};
/** Banyaknya pembeli yang antre, mengikuti langganannya. */
export const banyakAntre = (u) => (u.jenis && (u.buka === 'titip' || u.buka === 'sendiri') ? Math.min(HP ? 4 : 6, u.tingkat + Math.floor(u.langganan / 22)) : 0);

const tulisan = (g, w, h, teks, latar, tinta, garis) => { g.fillStyle = latar; g.fillRect(0, 0, w, h); g.strokeStyle = garis; g.lineWidth = h * .05; g.strokeRect(h * .05, h * .05, w - h * .1, h * .9); g.fillStyle = tinta; g.font = `${h * .56}px ${FONT}`; g.fillText(teks, w / 2, h * .54, w * .92); };
const buang = (m) => { m.removeFromParent(); m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); };

/** @param alat { grup, hangatkan(benda), konter: { papan, sembunyi(ya) } } konter: ruko lama yang ditempati ruko pemain */
export function buatRupa({ scene, grup, hangatkan, konter }) {
  let kini = '', tugas = null, isi = [], papan = null, tulis = '', nomor = 0, diminta = ''; const tutup = board(.9, .3, (g, w, h) => tulisan(g, w, h, 'TUTUP', '#a81d30', '#fff', '#fff')); tutup.visible = false; grup.add(tutup);
  // saingan di seberang jalan, tampil sesudah Mas Yanto mengabarkannya
  let saingan = null; const pasangSaingan = (nama) => { if (saingan || !nama) return; saingan = new THREE.Group(); const a = board(3.4, .62, (g, w, h) => tulisan(g, w, h, nama.toUpperCase(), '#d7263d', '#fff', '#ffd9d2')), b = board(3.4, .34, (g, w, h) => tulisan(g, w, h, 'SEPARUH HARGA', '#ffc917', '#23262b', '#23262b')); b.position.y = -.5; saingan.add(a, b); saingan.position.set(11.45, 3.1, 13.72); saingan.rotation.y = Math.PI; scene.add(saingan); };
  function kosongkan() { for (const m of isi) { m.removeFromParent(); if (m.name !== 'bayangan') for (const t of [m.material.map, m.material.emissiveMap]) t?.dispose(); m.geometry.dispose(); m.material.dispose?.(); } isi = []; if (kini.startsWith('kafe')) konter?.sembunyi(false); kini = ''; }
  async function muat(R, siap) {
    const ini = ++nomor; if (!location.protocol.startsWith('http')) return; const { scene: s } = await ambilGlb(`gedung/${R.nama}.glb`), bagian = []; if (ini !== nomor) return; s.updateMatrixWorld(true);
    s.traverse((o) => { if (o.isMesh) { o.material.envMapIntensity = .9; bagian.push({ geometry: o.geometry, material: o.material, matrix: o.matrixWorld.clone() }); } });
    const baru = bagian.map((b, i) => { const m = new THREE.Mesh(b.geometry, b.material); m.matrixAutoUpdate = false; m.matrix.copy(b.matrix); m.castShadow = !b.material.transparent && !bisaDigabung(b.material); m.receiveShadow = true; if (i) Object.assign(b.material, { polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -4 * i }); return m; });
    baru.push(...pembuatBayangan(bagian.filter((q) => bisaDigabung(q.material)))); const wadah = new THREE.Group(); wadah.visible = false; wadah.add(...baru); await hangatkan([wadah]); if (ini !== nomor) return;
    kosongkan(); kini = R.nama; for (const m of baru) { m.scale.setScalar(1); m.matrix.premultiply(new THREE.Matrix4().makeScale(R.s, R.s, R.s)); m.matrixAutoUpdate = false; grup.add(m); } isi = baru; if (R.nama === 'kafe-ruko') konter?.sembunyi(true); siap();
  }
  return {
    /** Samakan bentuk, papan nama, dan tanda tutup. siap() dipanggil waktu bentuk barunya sudah tampil. */
    atur(u, saingannya, siap) {
      pasangSaingan(saingannya); if (saingan) saingan.visible = !!saingannya; const S = RUPA[u.tingkat]?.semua; if (!u.jenis) { nomor++; diminta = ''; if (kini) kosongkan(); if (papan) { buang(papan); papan = null; tulis = ''; } return; }
      const R = RUPA[u.tingkat][u.jenis], P = R.papan ?? S.papan, nama = u.merek ?? '', kunci = `${nama}|${R.nama}`; if (kini !== R.nama && diminta !== R.nama) { diminta = R.nama; tugas = muat(R, siap).catch((e) => { console.warn(R.nama, e); }).finally(() => { diminta = ''; }); }
      if (tulis !== kunci) { if (papan) buang(papan); papan = nama ? board(P[0], P[1], (g, w, h) => tulisan(g, w, h, nama.toUpperCase(), '#ffc917', '#23262b', '#23262b')) : null; if (papan) { papan.position.set(0, P[2], P[3]); papan.receiveShadow = true; grup.add(papan); } tulis = kunci; }
      tutup.visible = !u.buka || u.buka === 'tutup'; tutup.position.set(0, ...S.tutup); tutup.scale.setScalar(u.tingkat === 1 ? .7 : 1);
    },
    get termuat() { return kini; }, get papan() { return tulis; },
    /** Menunggu bentuk barunya, paling lama enam detik. */
    siap: () => Promise.race([Promise.resolve(tugas), new Promise((r) => { setTimeout(r, 6000); })]),
  };
}
