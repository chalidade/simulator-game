import { catatanBola } from './bola-data.js';
import * as THREE from 'three';
import { bahanFoto } from './bahan.js';
import { rp } from './data.js';

// Jalur ke atap: tumpukan peti di depan toko, kanopinya, lalu atap-atap yang bisa dilompati.
// Lantai atap disimpan terpisah dari tabrakan kota, jadi orang dan kendaraan di bawahnya tidak terpengaruh.

/** Lantai yang bisa dipijak: [x0, x1, z0, z1, tinggi di z0, tinggi di z1]. */
const LANTAI = [
  // seberang mulut gang: toko, ruko, lalu tiga teras atap
  [-12.42, -7.4, 14.25, 18.85, 3.8], [-12.42, -7.38, 18.85, 24.55, 4.38], [-7.38, -1.85, 15, 23.2, 6.45, 5.9], [-1.1, 4.4, 14.9, 22.6, 3.35], [-2.12, 3.9, 24.57, 32.4, 6.26], [-2.52, -2.12, 24.57, 32.4, 7.19], [-9.68, -2.52, 24.57, 32.4, 5.87],
  // toko di Jalan Raya sebelah barat, dan yang dekat terminal
  [-49.75, -43.75, -3.45, 1.85, 4.37], [-49.75, -43.75, -6.4, -3.45, 4.88], [115.05, 120.6, -3.25, 1.7, 4.05], [115.05, 120.6, -6.4, -3.25, 4.68],
];
/** Yang menghalangi di atas atap: gudang tangga dan toren. [x0, x1, z0, z1] */
const HALANG = [[-1.95, .4, 21.2, 24.57], [4.2, 5.3, 20.3, 21.9], [2.15, 3.9, 24.57, 27.8], [-2.1, -1.2, 27.6, 28.5], [-5.25, -2.9, 24.57, 27.6], [-9, -7.8, 27.5, 28.5]];
/** Tumpukan peti kayu: [x, z, sisi, alas, tinggi]. */
export const PETI = [
  [-12.2, 13.8, .95, 0, 1.25], [-11.15, 13.8, .95, 0, 2.5], [-7.9, 20.6, .9, 4.38, .9],
  [-43.9, 2.36, .95, 0, 1.45], [-44.95, 2.36, .95, 0, 2.9],
  [120.1, 2.2, .95, 0, 1.35], [119.05, 2.2, .95, 0, 2.7],
];
const kotak = ([x0, x1, z0, z1, a, b = a]) => ({ x0, x1, z0, z1, h: a, atap: a, atap2: b, apung: true });
export const ATAP = [...LANTAI.map(kotak), ...HALANG.map(([x0, x1, z0, z1]) => ({ x0, x1, z0, z1, h: 9, tinggi: true })), ...PETI.filter((p) => p[3]).map(([x, z, s, y, t]) => ({ x0: x - s / 2, x1: x + s / 2, z0: z - s / 2, z1: z + s / 2, h: y + t, atap: y + t, atap2: y + t, apung: true, peti: true }))];
/** Tabrakan peti yang berdiri di tanah, untuk kota. */
export const petiTanah = () => PETI.filter((p) => !p[3]).map(([x, z, s, , t]) => ({ x0: x - s / 2, x1: x + s / 2, z0: z - s / 2, z1: z + s / 2, h: t, buta: false }));
const diDekat = (b, x, z) => x > b.x0 - 3 && x < b.x1 + 3 && z > b.z0 - 3 && z < b.z1 + 3;
/** Bangunan di bawah lantai atap tidak menghalangi orang yang sudah di atasnya. */
export function siapkanAtap(solid) { for (const o of solid) for (const [x0, x1, z0, z1, a, b = a] of LANTAI) if (o.x1 > x0 + .1 && o.x0 < x1 - .1 && o.z1 > z0 + .1 && o.z0 < z1 - .1 && o.h < 9) o.dasar = Math.min(o.dasar ?? 99, a, b); }
export const atapDekat = (x, z) => (x > -53 && x < 9 && z > -10 && z < 36 || x > 111 && x < 125 && z > -10 && z < 6 ? ATAP.filter((b) => diDekat(b, x, z)) : []);

/** Tempat hinggap burung Kakek, berurutan. Yang terakhir tempat menangkapnya. */
export const HINGGAP = [[-9.9, 4.38, 22.6], [-4.4, 6.18, 18.6], [3.1, 3.35, 18.8], [1.4, 6.26, 30.6]];
const layar = (t) => ['layar', t];
/** Barang di atap. di: [x, tinggi, z]. Tiap barang hanya sekali, kecuali `tiapHari`. */
export const HARTA = [
  { id: 'dompet', di: [-11.4, 4.38, 23.6], aksi: 'Lihat dompet itu', node: (g, ambil) => ({ baris: [layar('Sebuah dompet tergeletak di atap toko. Isinya Rp180 ribu dan KTP milik tukang yang memperbaiki atap ini.')], pilihan: [
    { t: 'Kembalikan ke pemiliknya', kegiatan: 'jalan', aksi: () => { ambil(); g.lewat(15); g.dapat(40, 'Hadiah dari tukang atap'); g.namaBaik(1); return { baris: [layar('Tukang itu bekerja di toko bawah. Dia sudah mencari dompetnya dua hari, dan memberimu Rp40 ribu.')] }; } },
    { t: 'Ambil uangnya, Rp180 ribu', aksi: () => { ambil(); g.dapat(180, 'Uang dari dompet orang'); g.s.jejakKotor++; if (g.acak() < .4) g.namaBaik(-1); return { baris: [layar('Kamu mengambil uangnya dan meninggalkan dompetnya. Pemiliknya harus mengurus KTP baru.')] }; } }, { t: 'Biarkan saja' }] }) },
  { id: 'kaleng', di: [-8.9, 5.87, 31.4], aksi: 'Buka kaleng biskuit', node: (g, ambil) => ({ baris: [layar('Di ujung atap ada kaleng biskuit yang ditutup plastik. Di dalamnya ada uang Rp120 ribu dan secarik kertas.'), layar('Tulisannya: “Buat siapa pun yang berani melompat sampai ke sini.”')], selesai: () => { ambil(); g.dapat(120, 'Kaleng di atap'); } }) },
  { id: 'bola', di: [-48.6, 4.88, -5.4], aksi: 'Ambil bola itu', node: (g, ambil) => ({ baris: [layar('Bola plastik milik anak-anak lapangan. Pantas mereka sekarang main pakai botol.')], pilihan: [
    { t: 'Lempar ke bawah', aksi: () => { ambil(); catatanBola(g).asal = 'lempar'; g.namaBaik(1); return { baris: [layar('Bolanya memantul di trotoar. Seorang ibu memungutnya dan berjanji membawanya ke lapangan.')] }; } },
    { t: 'Bawa, lalu jual Rp15 ribu', aksi: () => { ambil(); catatanBola(g).asal = 'jual'; g.dapat(15, 'Jual bola bekas'); g.s.jejakKotor++; return { baris: [layar('Bolanya laku Rp15 ribu di pasar. Anak-anak tetap main pakai botol.')] }; } }] }) },
  { id: 'paket', di: [116.4, 4.68, -5.5], aksi: 'Periksa paket itu', node: (g, ambil) => ({ baris: [layar('Ada paket yang belum dibuka. Kurirnya pasti melempar terlalu kuat. Alamatnya di dekat sini.')], pilihan: [
    { t: 'Antar ke alamatnya (20 menit)', aksi: () => { ambil(); g.lewat(20); g.dapat(40, 'Antar paket dari atap'); g.namaBaik(1); return { baris: [layar('Penerimanya sudah menunggu paket itu sebulan. Kamu diberi Rp40 ribu.')] }; } },
    { t: 'Buka dan jual isinya, Rp90 ribu', aksi: () => { ambil(); g.dapat(90, 'Jual isi paket orang'); g.s.jejakKotor++; g.namaBaik(-1); return { baris: [layar('Isinya blender baru. Penerimanya menuduh kurir yang mencurinya.')] }; } }, { t: 'Biarkan saja' }] }) },
  { id: 'kota', di: [2.7, 3.35, 17.5], tiapHari: true, aksi: 'Duduk melihat kota', node: (g, ambil) => ({ baris: [layar('Dari atas sini, kota kelihatan lebih pelan. Angin membuatmu merasa ringan.')], pilihan: [
    { t: 'Istirahat setengah jam', aksi: () => { ambil(); g.lewat(30); g.istirahat(18); return null; } }, { t: 'Nanti saja' }] }) },
];

/** Percakapan Kakek Darmo soal burungnya, atau null kalau tidak ada yang perlu dibicarakan. */
export function burungKakek(g) {
  const s = g.s, b = s.burung; if (s.tanda.galon === 'bawa') return null;
  if (!b && s.hari >= 2 && !s.tanda.burungNanti) return { baris: [['kakek', 'Nak, burung perkutut saya lepas. Dia terbang ke atap toko di seberang gang.'], ['kakek', 'Saya sudah tidak kuat memanjat. Kamu bisa tolong ambilkan?']], pilihan: [
    { t: 'Saya ambilkan, Kek', aksi: () => ({ baris: [['kakek', 'Naiknya lewat tumpukan peti di depan toko Butut. Jangan lari di dekat burungnya, nanti dia terbang.']], selesai: () => { s.burung = 'cari'; } }) },
    { t: 'Maaf, saya sibuk', aksi: () => { s.tanda.burungNanti = true; return { baris: [['kakek', 'Tidak apa-apa. Sangkarnya saya biarkan terbuka, siapa tahu dia pulang sendiri.']] }; } }] };
  if (b === 'dapat') return { baris: [['kamu', 'Ini burungnya, Kek.'], ['kakek', 'Alhamdulillah. Burung ini pemberian anak saya, sebelum dia pergi merantau.'], ['kakek', 'Ini buat kamu. Jangan ditolak, ya.']], selesai: () => { s.burung = 'pulang'; g.dapat(60, 'Upah dari Kakek Darmo'); g.dekat('kakek', 2); g.namaBaik(1); } };
  if (b === 'jual' && !s.tanda.burungTanya) return { baris: [['kakek', 'Burungnya tidak ketemu, ya? Ya sudah.'], ['kakek', 'Sangkarnya saya biarkan terbuka. Siapa tahu dia pulang.'], layar('Kamu tidak berani melihat sangkar kosong itu.')], selesai: () => { s.tanda.burungTanya = true; } };
  return null;
}
export const tangkapBurung = (g) => ({ adegan: 'atap-tangkap', baris: [layar('Burungnya diam di tanganmu. Di kakinya ada cincin bertuliskan nama Kakek Darmo.')], pilihan: [
  { t: 'Bawa pulang ke Kakek', aksi: () => { g.s.burung = 'dapat'; g.kabar('Antar burungnya ke Kakek Darmo, di gang samping', 'baik'); return null; } },
  { t: 'Jual ke penjual burung, Rp250 ribu', kegiatan: 'jalan', aksi: () => { g.s.burung = 'jual'; g.lewat(40); g.dapat(250, 'Jual burung Kakek Darmo'); g.s.jejakKotor++; g.dekat('kakek', -2); g.namaBaik(-1); return { baris: [layar(`Burungnya laku ${rp(250)}. Penjualnya bertanya siapa Darmo. Kamu bilang tidak kenal.`)] }; } }] });
/** Untuk daftar quest dan peta. */
export function questAtap(g, kakek) {
  const s = g.s; if (s.burung === 'cari') return { nama: 'Tangkap burung Kakek', ket: 'Lompat ke tumpukan peti di depan toko Butut, seberang gang. Lalu terus ke atap.', di: [-12.2, 12.9] };
  if (s.burung === 'dapat') return { nama: 'Antar burung ke Kakek', ket: 'Kakek Darmo menunggu di gang samping.', di: kakek };
  if (!s.burung && s.hari >= 2 && !s.tanda.burungNanti && !s.buron) return { nama: 'Burung Kakek Darmo lepas', ket: 'Kakek Darmo butuh orang yang bisa melompat.', di: kakek };
  return null;
}

/**
 * Peti, barang, dan burungnya.
 * @param alat { scene, hero, hari(), muat(nama) => Promise<Character>, play }
 */
export function buatAtap({ scene, hero, hari, muat, play }) {
  const grup = new THREE.Group(), kayu = bahanFoto('wood', '#a47a4c'), tua = bahanFoto('wood', '#33241a'), G = new THREE.BoxGeometry(1, 1, 1); grup.name = 'atap'; scene.add(grup);
  const papan = [], gelap = [], M = new THREE.Matrix4(), tulis = (l, w, h, d, x, y, z) => l.push(M.clone().makeScale(w, h, d).setPosition(x, y, z));
  for (const [X, Z, S, y, t] of PETI) for (let i = 0, n = Math.max(1, Math.round(t / 1.3)), k = t / n; i < n; i++) {
    const a = y + i * k, s = i ? S - .1 : S, r = s / 2, x = X + (i ? .04 : 0), z = Z - (i ? .03 : 0), bilah = (k - .16) / 5; tulis(gelap, s - .1, k - .03, s - .1, x, a + k / 2 - .01, z);
    for (const e of [-1, 1]) { for (let q = 0; q < 5; q++) { const v = a + .08 + bilah * (q + .5); tulis(papan, s - .04, bilah - .035, .03, x, v, z + e * (r - .035)); tulis(papan, .03, bilah - .035, s - .04, x + e * (r - .035), v, z); }
      for (const f of [-1, 1]) { tulis(papan, .09, k - .02, .09, x + e * (r - .045), a + k / 2 - .01, z + f * (r - .045)); }
      for (const v of [a + .04, a + k - .06]) { tulis(papan, s, .08, .06, x, v, z + e * (r - .03)); tulis(papan, .06, .08, s, x + e * (r - .03), v, z); } }
    for (let q = 0; q < 5; q++) tulis(papan, s - .02, .025, s / 5 - .02, x, a + k - .013, z - r + s / 10 + q * s / 5);
  }
  for (const [l, m] of [[papan, kayu], [gelap, tua]]) { const o = new THREE.InstancedMesh(G, m, l.length); l.forEach((a, i) => o.setMatrixAt(i, a)); o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); grup.add(o); }
  const cat = (c, r = .6) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), taruh = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const bentuk = {
    dompet(g) { taruh(g, new THREE.BoxGeometry(.2, .035, .13), cat('#5a3420'), 0, .02, 0).rotation.y = .5; taruh(g, new THREE.BoxGeometry(.15, .004, .07), cat('#6fa3c8'), .05, .042, .02).rotation.y = .7; },
    kaleng(g) { taruh(g, new THREE.CylinderGeometry(.14, .14, .13, 28), cat('#b3202c', .3), 0, .065, 0); taruh(g, new THREE.CylinderGeometry(.146, .146, .03, 28), cat('#d9b24a', .3), 0, .14, 0); },
    bola(g) { taruh(g, new THREE.SphereGeometry(.12, 24, 16), cat('#e4572e', .4), 0, .12, 0); taruh(g, new THREE.TorusGeometry(.12, .006, 6, 32), cat('#fff'), 0, .12, 0); },
    paket(g) { taruh(g, new THREE.BoxGeometry(.36, .24, .28), cat('#b98d5a', .9), 0, .12, 0).rotation.y = .3; taruh(g, new THREE.BoxGeometry(.365, .245, .05), cat('#e8dcc0', .4), 0, .12, 0).rotation.y = .3; },
    kota(g) { taruh(g, new THREE.BoxGeometry(1.2, .06, .34), kayu, 0, .42, 0); for (const e of [-.5, .5]) taruh(g, new THREE.BoxGeometry(.08, .4, .3), kayu, e, .2, 0); },
  };
  const barang = HARTA.map((h) => { const g = new THREE.Group(); bentuk[h.id](g); g.position.set(...h.di); grup.add(g); return g; });
  const ada = (h) => (h.tiapHari ? hari().s.tanda[`atap_${h.id}`] !== true : !hari().s.atap.includes(h.id)), ambil = (h) => { if (h.tiapHari) hari().s.tanda[`atap_${h.id}`] = true; else hari().s.atap.push(h.id); play.koin?.(); };
  let burung = null, memuat = false, n = 0, terbang = null, kaget = 0; const A = new THREE.Vector3(), B = new THREE.Vector3(), jarak = (x, z) => Math.hypot(hero.position.x - x, hero.position.z - z);
  function pindah(ke) { n = ke; A.copy(burung.position); B.set(...HINGGAP[n]); terbang = 0; burung.heading = Math.atan2(B.x - A.x, B.z - A.z); burung.float(true); play.kepak?.(); }
  return {
    grup,
    get burung() { return burung; }, get hinggap() { return n; },
    /** Yang bisa dilakukan di atas atap, atau null. */
    pilihan() {
      const p = hero.position; if (p.y < 2.4) return null;
      if (burung?.object.visible && terbang === null && n === HINGGAP.length - 1 && jarak(burung.position.x, burung.position.z) < 1.5 && Math.abs(p.y - burung.position.y) < .6) return { quest: 'atap-burung', aksi: 'Tangkap burungnya', node: () => tangkapBurung(hari()), beres: () => { if (burung) burung.object.visible = false; } };
      const h = HARTA.find((q) => Math.abs(q.di[1] - p.y) < .8 && jarak(q.di[0], q.di[2]) < 1.25 && ada(q)); return h ? { quest: h.tiapHari ? null : `atap-${h.id}`, barang: h.tiapHari ? null : h.di, aksi: h.aksi, node: () => h.node(hari(), () => ambil(h)) } : null;
    },
    update(dt) {
      const dekat = jarak(-2, 22) < 75 || jarak(-46, 0) < 60 || jarak(118, 0) < 60; grup.visible = dekat; if (!dekat) return; HARTA.forEach((h, i) => { barang[i].visible = h.tiapHari || ada(h); });
      const cari = hari().s.burung === 'cari'; if (!cari) { if (burung && hari().s.burung !== 'dapat') burung.object.visible = false; if (burung && !cari) burung.object.visible = false; return; }
      if (!burung) { if (!memuat && jarak(-4, 20) < 45) { memuat = true; muat('burung-perkutut').then((p) => { burung = p; p.position.set(...HINGGAP[0]); p.heading = 1; scene.add(p.object); }, () => { memuat = false; }); } return; }
      burung.object.visible = true; if (!dt) return; const d = Math.hypot(jarak(burung.position.x, burung.position.z), hero.position.y - burung.position.y);
      if (terbang !== null) { terbang = Math.min(1, terbang + dt / 1.9); const u = terbang * terbang * (3 - 2 * terbang); burung.move(Math.sin(burung.heading), Math.cos(burung.heading)); burung.update(dt); burung.position.lerpVectors(A, B, u); burung.position.y += Math.sin(u * Math.PI) * 1.9; if (terbang === 1) { terbang = null; burung.float(false); burung.move(0, 0); kaget = 1; } return; }
      const y = burung.position.y; burung.move(0, 0); burung.update(dt); burung.position.y = y; kaget -= dt; if (kaget > 0) return; const lari = hero.speed > 2.2;
      if (n < HINGGAP.length - 1) { if (d < 2.6) pindah(n + 1); else if (Math.random() < dt * .25) burung.eat?.(); } else if (lari && d < 4.2) { hari().kabar('Burungnya kaget karena kamu lari. Dia terbang ke atap sebelah', 'buruk'); pindah(n - 1); }
    },
    sembunyi() { if (burung) burung.object.visible = false; },
  };
}
