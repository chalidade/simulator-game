import * as THREE from 'three';
import { bahanFoto, FONT, makeCanvas, texture } from './bahan.js';

// Quest jejak `arsip`: meja Pak Heru di halaman Layanan warga, dengan dua map “Kamar 3” dan kardus arsip yang mau dibuang. Map yang dipilih pemain dibuka di atas meja.
export const MEJA = { x: -87.2, z: 15.4, tinggi: .76, lebar: 1.3, dalam: .62 };
const { PI, hypot } = Math, bahan = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });

function lembar(w, h, gambar) { const [c, g] = makeCanvas(w, h); gambar(g); return new THREE.MeshStandardMaterial({ map: texture(c), roughness: .9 }); }
const muka = (warna, isi) => lembar(256, 340, (g) => { g.fillStyle = warna; g.fillRect(0, 0, 256, 340); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 4; g.strokeRect(6, 6, 244, 328); g.fillStyle = '#f7f4e8'; g.fillRect(28, 60, 200, 130); g.fillStyle = '#1c1d22'; g.textAlign = 'center'; g.font = `bold 46px ${FONT}`; g.fillText('KAMAR 3', 128, 118); g.font = `bold 30px ${FONT}`; g.fillText(isi, 128, 166); });
const surat = (judul, baris, kaki) => lembar(420, 560, (g) => { g.fillStyle = '#f3ecd8'; g.fillRect(0, 0, 420, 560); g.fillStyle = '#23242a'; g.textAlign = 'center'; g.font = `bold 34px ${FONT}`; g.fillText(judul, 210, 66); g.fillRect(40, 84, 340, 3); g.textAlign = 'left'; g.font = `25px ${FONT}`; baris.forEach((b, i) => g.fillText(b, 42, 136 + i * 46)); g.fillStyle = '#2b4f9e'; g.font = `italic bold 30px ${FONT}`; kaki.forEach((b, i) => g.fillText(b, 42, 440 + i * 44)); });

/** @param alat { scene, halang(kotak, ya), hangatkan([benda]) } */
export function buatMejaArsip({ scene, halang, hangatkan }) {
  const grup = new THREE.Group(), batas = { x0: MEJA.x - .66, x1: MEJA.x + .66, z0: MEJA.z - .32, z1: MEJA.z + .32, h: .8 }, batasKardus = { x0: MEJA.x + .78, x1: MEJA.x + 1.28, z0: MEJA.z - .2, z1: MEJA.z + .2, h: .5 }; let map = null; grup.visible = false; grup.position.set(MEJA.x, 0, MEJA.z); scene.add(grup);
  const kotak = (w, t, d, m, x, y, z, ke = grup) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; ke.add(o); return o; };
  /** Map terbaring di meja, tulisannya terbaca dari sisi pemain (z kecil). isinya lembar surat yang terlihat sesudah sampulnya dibuka. */
  function buatMap(x, warna, tulisan, isi) {
    const g = new THREE.Group(), polos = bahan(warna), sampul = new THREE.Group(), l = .23, p = .31; g.position.set(x, MEJA.tinggi + .004, -.06); g.rotation.y = PI + (x < 0 ? .08 : -.1); kotak(l, .004, p, polos, 0, 0, 0, g); const kertas = new THREE.Mesh(new THREE.PlaneGeometry(l * .92, p * .93).rotateX(-PI / 2), isi); kertas.position.y = .0045; g.add(kertas);
    sampul.position.set(-l / 2, .006, 0); kotak(l, .003, p, polos, l / 2, 0, 0, sampul); const depan = new THREE.Mesh(new THREE.PlaneGeometry(l, p).rotateX(-PI / 2), muka(warna, tulisan)); depan.position.set(l / 2, .002, 0); sampul.add(depan); g.add(sampul); grup.add(g); return { g, sampul };
  }
  function siapkan() {
    const kayu = bahanFoto('wood', '#a87a4a'), kaki = bahan('#4b4f55', { metalness: .5, roughness: .5 }), dus = bahan('#b98a55'); kotak(MEJA.lebar, .035, MEJA.dalam, kayu, 0, MEJA.tinggi - .0175, 0); for (const x of [-.58, .58]) for (const z of [-.25, .25]) kotak(.035, MEJA.tinggi - .035, .035, kaki, x, (MEJA.tinggi - .035) / 2, z);
    map = [buatMap(.2, '#5f8f6b', 'LAPORAN', surat('LAPORAN WARGA', ['Tanggal 30', 'Penagihan paksa di', 'Gang Sempit. Nama', 'penagih, jam, dan', 'jumlah uangnya: ada.'], ['Harap datang lagi', 'tanggal 32.'])), buatMap(-.2, '#c98a4a', 'BUKTI UANG', surat('TANDA TERIMA', ['Tanggal 31', 'Sudah terima uang', 'dari Senyum Rakyat.', 'Alasan:'], ['untuk pulang']))];
    // kardus arsip di samping meja, penuh map lama
    const X = 1.03; for (const [w, d, x, z] of [[.48, .012, X, -.17], [.48, .012, X, .17], [.012, .34, X - .24, 0], [.012, .34, X + .24, 0]]) kotak(w, .32, d, dus, x, .16, z); kotak(.48, .01, .34, dus, X, .01, 0); const warna = ['#d9c8a0', '#8fa5b8', '#c98a4a', '#5f8f6b', '#e6dfcc', '#b9574a'].map((c) => bahan(c)); for (let i = 0; i < 14; i++) { const o = kotak(.018 + i % 3 * .006, .3, .27, warna[i % 6], X - .2 + i * .0305, .2 + i % 4 * .012, 0); o.rotation.z = (i % 5 - 2) * .035; }
    hangatkan?.([grup]);
  }
  const di = (x, y, z) => [MEJA.x + x, y, MEJA.z + z], teks = (t) => ['layar', t];
  const pembuka = (sisih) => [{ lama: 3.2, tiap: sisih, pusat: [MEJA.x, 0, MEJA.z], dari: di(2.3, 1.75, -1.5), ke: di(1.8, 1.65, -1.2), lihat: di(-.1, 1.02, .25), fov: [50, 46], teks: teks('Pak Heru menunggu di meja, di depan kantor Layanan warga.') }, { lama: 2.8, pusat: [MEJA.x, 0, MEJA.z], dari: di(.02, 1.55, -.75), ke: di(0, 1.42, -.5), lihat: di(0, MEJA.tinggi, -.03), fov: [40, 36], teks: teks('Dua map lama. Di dua-duanya tertulis: Kamar 3.') }];
  /** Map ke-i dibuka: sampulnya diangkat, lalu kameranya turun membaca isinya. */
  const buka = (i) => { const x = i ? -.2 : .2; return [{ lama: 3.8, pusat: [MEJA.x, 0, MEJA.z], dari: di(x * 1.1, 1.5, -.62), ke: di(x, 1.24, -.3), lihat: di(x, MEJA.tinggi, -.055), fov: [38, 34], tiap(t) { const k = Math.min(1, Math.max(0, (t - .3) / .9)); map[i].sampul.rotation.z = (k * k * (3 - 2 * k)) * (PI - .06); }, akhir() { map[i].sampul.rotation.z = PI - .06; } }]; };
  return {
    grup, get ada() { return grup.visible; }, jarak: (x, z) => hypot(x - MEJA.x, z - MEJA.z),
    tampil(ya) { if (ya === grup.visible) return; if (ya && !map) siapkan(); if (ya) for (const m of map) m.sampul.rotation.z = 0; grup.visible = ya; halang(batas, ya); halang(batasKardus, ya); },
    /** Percakapan questnya, ditambah adegan pembuka dan adegan membuka map. main(daftar) memutar adegan; sisih() menyembunyikan orang lewat yang menutupi mejanya. */
    hias: (n, main, sisih) => ({ ...n, adegan: () => main(pembuka(sisih)), pilihan: n.pilihan.map((p, i) => (i < 2 ? { ...p, aksi: (g) => ({ ...p.aksi(g), adegan: () => main(buka(i)) }) } : p)) }),
  };
}
