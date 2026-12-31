import * as THREE from 'three';
import { makeCanvas, texture, FONT } from './bahan.js';
import { luarJendela } from './dapur.js';
import { urutkan } from './gedung.js';
import { langitJam } from './langit-jam.js';
import { ambilGlb } from './loader.js';
import { genggam, pangku, pegangPipih, raih } from './people.js';

// Adegan `surat`: menunggu nomor dipanggil, di dalam bangunan yang sama dengan yang ada di kota.
const { sin, PI, floor } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), LANTAI = .48;
/** Letaknya memakai denah aset: pintunya di +z, meja petugasnya di -z. papan: [x, y, z, lebar, tinggi] nomor antrean; kursi: [x, z] punya pemain, lalu orang lain. */
const TEMPAT = {
  puskesmas: { papan: [.25, 2.925, -4.825, 1.66, .55], huruf: 'A', kursi: [[2.62, -1.55], [3.15, -1.55], [3.68, -2.75], [2.62, -2.75], [-1.22, -1]], petugas: [[-1, -5.7], [1.2, -5.7]], depan: [.2, -4.15], sisi: 1 },
  'kantor-lurah': { papan: [.2, 3.13, -4.77, 1.5, .5], huruf: 'B', kursi: [[-2.07, -1.35], [-2.6, -1.35], [-3.13, -2.6], [-2.07, -2.6], [2.37, -1.35]], petugas: [[-2, -5.75, 1], [.2, -5.75, 1]], depan: [.2, -4.05], sisi: -1 },
};
export const gedungAntre = (teks = '') => (/obat|periksa|puskesmas|sakit|berobat/i.test(teks) ? 'puskesmas' : 'kantor-lurah');

/** Isi bangunannya, siap dipasang di panggung. Gambar-gambarnya dihapus lagi lewat `buang` sesudah adegannya. */
export async function muatAntre(nama) {
  const { scene } = await ambilGlb(`gedung/${nama}.glb`), l = []; scene.traverse((o) => { if (o.isMesh) l.push(o); });
  urutkan(l); for (const o of l) { o.userData.pinjam = true; o.castShadow = !o.material.transparent; o.receiveShadow = true; o.material.envMapIntensity = .9; if (o.material.map) o.material.map.anisotropy = 4; if (/^(Antre|L\d)$/.test(o.material.name)) o.material.emissiveIntensity = 1; }
  return { nama, isi: scene, buang() { for (const o of l) { o.geometry.dispose(); for (const t of [o.material.map, o.material.emissiveMap, o.material.normalMap]) t?.dispose(); o.material.dispose(); } } };
}

export function buatAntre({ L, salin, letak, duduk, bawah, taruh, kotak, cat, hero, warga, lingkungan, gedung, lama }) {
  function mengantre() {
    const G = gedung(); if (!G) return lama(); const T = TEMPAT[G.nama], s = new THREE.Scene(), g = new THREE.Group(); s.add(g); g.add(G.isi); s.environment = lingkungan(); s.environmentIntensity = .3;
    // di luar pintu: halaman dan rumah di seberangnya
    const luar = new THREE.Mesh(new THREE.PlaneGeometry(44, 15), new THREE.MeshBasicMaterial({ map: luarJendela() })); luar.position.set(0, 4.6, 17); luar.rotation.y = PI; g.add(luar); taruh(g, new THREE.PlaneGeometry(44, 30).rotateX(-PI / 2), cat('#a8a294', { roughness: 1 }), 0, 0, 3);
    const siang = new THREE.DirectionalLight('#fff', 1), langit = new THREE.HemisphereLight('#e6eefb', '#a39a88', 1), lampu = [-3, 3].map((x) => { const q = new THREE.PointLight('#fff3dc', 6, 11, 1.4); q.position.set(x, 3.2, -2.9); return q; }); siang.position.set(-4, 7, 9); siang.target.position.set(0, .5, -2); siang.castShadow = true; siang.shadow.mapSize.set(1024, 1024); siang.shadow.normalBias = .03; for (const k of ['left', 'bottom']) siang.shadow.camera[k] = -8; for (const k of ['right', 'top']) siang.shadow.camera[k] = 8; s.add(siang, siang.target, langit, ...lampu);
    L().latar = { scene: s, orang: {}, malam: .2, update() {}, sesudah() {} }; L().cahaya = (j) => { langitJam(j, luar.material.color); const c = luar.material.color, t = THREE.MathUtils.smoothstep(c.r + c.g + c.b, .5, 1.9); siang.color.copy(c).lerp(new THREE.Color('#fff'), .5); siang.intensity = .1 + t * 2.4; siang.position.x = -4 + (j % 24 - 10) * .8; langit.intensity = .35 + t * .55; L().latar.malam = .55 - t * .45; };
    // papan nomornya hidup: angkanya bertambah selagi menunggu
    const [c, x] = makeCanvas(498, 165), angka = texture(c), tulis = (n) => { x.fillStyle = '#0d0f12'; x.fillRect(0, 0, 498, 165); x.fillStyle = '#ff5a3c'; x.textAlign = 'center'; x.font = `34px ${FONT}`; x.fillText('NOMOR ANTREAN', 249, 42); x.font = `96px ${FONT}`; x.fillText(`${T.huruf} ${String(n).padStart(3, '0')}`, 249, 140); angka.needsUpdate = true; }; tulis(27); const [px, py, pz, pl, pt] = T.papan;
    kotak(g, pl + .06, pt + .06, .05, cat('#1b1d21', { roughness: .4 }), px, py, pz - .015); const muka = new THREE.Mesh(new THREE.PlaneGeometry(pl, pt), new THREE.MeshBasicMaterial({ map: angka })); muka.position.set(px, py, pz + .012); g.add(muka); if (G.nama !== 'puskesmas') for (const e of [-.5, .5]) kotak(g, .015, .3, .015, cat('#6b7076'), px + e, py + pt / 2 + .15, pz);
    /** Duduk tepat di kursi asetnya. */
    const diKursi = (o, [a, b], h = PI) => { duduk(o, a, b, h); const [m, n] = bawah(o); o.position.x += a - m; o.position.z += b - n; o.position.y += LANTAI; return o; };
    const petugas = T.petugas.map(([a, b, kursi], i) => { const o = salin((i ? warga.sinta : warga.kantoran) ?? warga.sinta, s); return kursi ? diKursi(o, [a, b], 0) : letak(o, a, b, 0, LANTAI); }), lain = ['wati', 'slamet', 'raka', 'rini', 'udin', 'heru', 'lastri', 'pelamar'].filter((id) => warga[id]?.clips).slice(0, 5).map((id) => salin(warga[id], s)), p = salin(hero, s), maju = lain.pop(); diKursi(p, T.kursi[0]); lain.forEach((o, i) => diKursi(o, T.kursi[i + 1])); if (maju) letak(maju, T.depan[0], T.depan[1], PI, LANTAI);
    // pemain memegang nomornya, bukan duduk dengan tangan kosong
    const nomor = kotak(p.object, .075, .11, .003, cat('#fbfaf4'), 0, 0, 0); let t = 0, n = 27;
    L().gerak = (dt) => { t += dt; for (const o of [...petugas, p, ...lain, maju]) { if (!o) continue; if (o.state === 'free') o.move(0, 0); o.update(dt); } const k = 27 + floor(t / 1.9); if (k !== n) tulis(n = k); };
    L().pasca = () => {
      for (const o of [p, ...lain]) { pangku(o, 'Left'); if (o !== p) pangku(o, 'Right'); }
      p.object.updateMatrixWorld(true); const paha = p.object.worldToLocal(p.bones.RightLeg.getWorldPosition(V())); raih(p, 'Right', [-.1, paha.y + .27 + .006 * sin(t * 1.6), paha.z - .16]); genggam(p, 'Right', [.3, .5, .9], [.35, .5, -.8], [.35, .5, .45, .25]); pegangPipih(p, 'Right', nomor, .012, .1);
    };
    const e = T.sisi, [hx, hz] = T.kursi[0], y = LANTAI;
    return [{ lama: 3.2, dari: [hx - e * 2.5, y + 1.8, hz + .8], ke: [hx - e * 2.2, y + 1.72, hz + .6], lihat: [hx - e * .75, y + 1.25, hz - 2.2], fov: [62, 57], rasa: () => [[p, 'tahan', .8, V(px, py, pz)]] }, { lama: 2.4, wajah: [p, [e * .42, .03, 1.1], [e * .32, .02, .92]], rasa: () => [[p, 'tahan', 1, V(px, py, pz)]] }, { lama: 1.8, dari: [px + e * .5, y + 1.75, pz + 3], ke: [px + e * .35, y + 1.8, pz + 2.6], lihat: [px, py - .35, pz], fov: [40, 36] }];
  }
  return { surat: mengantre };
}
