import * as THREE from 'three';
import { aset } from './aset-adegan.js';
import { GAMBAR, gantung, isiKos, lemari, ranjang } from './isi-ruang.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bahanFoto } from './bahan.js';
import { jinjing } from './adegan-tangan.js';
import { bungkuk, pegangPipih, pose } from './people.js';
import { rasakan } from './peran.js';

// Adegan penutup tiap ending, diputar sebelum posternya. Alatnya sama dengan adegan lompatan waktu di kegiatan.js.
const { sin, cos, PI, max, min, floor } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Kalimatnya tulisan saja, tanpa suara: satu untuk tiap potongan. */
export const KATA_AKHIR = {
  naik: ['Kamar barumu ada di atas kios. Jendelanya bisa dibuka.', 'Sewa sudah dibayar, dan uangnya masih ada.', 'Kamu meninggalkan Gang Sempit dengan uang tabungan.'],
  utuh: ['Uangmu hampir habis. Semuanya dipakai untuk mengobati Ibu.', 'Ibu mengirim foto. Dia dan Sari sedang makan bersama.', 'Kamu meninggalkan Gang Sempit, dan semua orang mengantarmu.'],
  pas: ['Uangnya kamu hitung dua kali. Jumlahnya tetap sama.', 'Cukup untuk makan dan sewa. Tidak ada yang bisa ditabung.', 'Kamu meninggalkan Gang Sempit. Besok kamu kerja lagi.'],
  berutang: ['Kamu sudah pindah, tapi pesan tagihan tetap datang.', 'Penagihnya sudah tahu nomor barumu.', 'Kamu meninggalkan Gang Sempit. Utangmu ikut pindah.'],
  terusir: ['Kamarmu sudah dikunci. Kamu pergi membawa kopermu.', 'Malam ini kamu tidur di bangku terminal.', 'Isi kopermu tinggal baju dan satu foto keluarga.'],
  tangan: ['Kamar ini dibayar dari uang tetangga yang kamu tagih.', 'Ibu menelepon. Kamu tidak berani mengangkat.', 'Waktu kamu lewat, warga gang tidak ada yang menyapa.'],
  buronan: ['Kamu tidak berani menyalakan lampu kamar.', 'Tiap ada langkah di luar, kamu berhenti bernapas.', 'Kamu pergi sebelum ada yang bangun.'],
  kabur: ['Kamu naik bus malam. Tidak ada yang mengantarmu.', 'Ibu menelepon. Kamu mematikan ponselnya, supaya tidak dilacak.', 'Uangmu banyak, tapi kamu tidak bisa pulang.'],
  'tangan-sepi': ['Kamar ini dibayar dari uang tetangga yang kamu tagih.', 'Nomor Ibu masih kamu simpan. Tidak ada yang mengangkat.', 'Waktu kamu lewat, warga gang tidak ada yang menyapa.'],
  'kabur-sepi': ['Kamu naik bus malam. Tidak ada yang mengantarmu.', 'Biasanya Ibu menelepon jam segini.', 'Uangmu banyak, tapi tidak ada lagi rumah untuk pulang.'],
  penguasa: ['Sekarang kursi dan buku kecil itu milikmu.', 'Semua nama di buku itu takut kepadamu.', 'Orang-orang menunduk waktu kamu lewat.'],
  sel: ['Malam ini kamu tidur di sel polisi.', 'Kamu punya waktu semalam untuk memikirkan semuanya.'],
};
/** Adegan mana yang diputar waktu hari berakhir, atau null. */
export const adeganAkhir = (s) => { const id = s.tanda.kabur ? 'kabur' : s.ending ?? (s.tanda.sel || s.tanda.serah ? 'sel' : null); return s.gelap?.ibu?.tahap === 'tiada' && KATA_AKHIR[`${id}-sepi`] ? `${id}-sepi` : id; };

export function buatAkhir({ L, salin, letak, duduk, ruang, lapangan, taruh, kotak, cat, alat, ke, hero, warga, scene }) {
  const layarHp = () => new THREE.MeshBasicMaterial({ color: '#cfe4ff' }), ponsel = (nyala) => { const g = new THREE.Group(); kotak(g, .072, .15, .009, cat('#15171c', { roughness: .3 }), 0, 0, 0); const l = new THREE.Mesh(new THREE.PlaneGeometry(.064, .135), nyala); l.position.z = .006; g.add(l); return g; };
  const koper = (g, x, y, z, h) => { const k = new THREE.Group(); kotak(k, .46, .32, .17, cat('#7a4a2e', { roughness: .6 }), 0, .16, 0); for (const a of [-.13, .13]) kotak(k, .035, .325, .175, cat('#4a2b1a'), a, .16, 0); kotak(k, .13, .025, .03, cat('#2c1a10'), 0, .345, 0); k.position.set(x, y, z); k.rotation.y = h; g.add(k); return k; };
  const uang = () => { const g = new THREE.Group(); ['#6fa3c8', '#c98a8a', '#7fb08a', '#6fa3c8'].forEach((w, i) => { const l = taruh(g, new THREE.PlaneGeometry(.14, .065), cat(w, { side: THREE.DoubleSide }), i * .006, 0, i * .002); l.rotation.z = (i - 1.5) * .12; }); return g; };
  const buku = () => { const g = new THREE.Group(); kotak(g, .115, .165, .02, cat('#17181d', { roughness: .6 }), 0, 0, 0); kotak(g, .012, .168, .022, cat('#a81d30'), .035, 0, 0); return g; };
  /** Duduk di pinggir kasur, memegang uang atau ponsel. */
  function diKamar(T, { dinding, lantai = '#cfc8ba', jam, rasa, lalu, benda, gelap, sprei = '#3f6d8f', penuh, kursi }) {
    const [s, g] = ruang(3.4, 3.4, dinding, lantai, .7, penuh ? 'rumah' : 'kos'); if (penuh) { if (!aset(g, 'rumah.hiasan', -1.68, -.2, -.55, PI / 2)) gantung(g, 'foto', .5, .37, -1.69, 1.7, -.5, PI / 2, GAMBAR.foto); lemari(g, 1.44, .35, -PI / 2, { l: 1, t: 1.9 }); } else isiKos(g, 3.4, 3.4); L().gelapkan = gelap; L().jam = jam; const kulit = cat(sprei, { roughness: .45 }), empuk = (l, t, d, x, y, z, r = .06) => taruh(g, new RoundedBoxGeometry(l, t, d, 4, r), kulit, x, y, z);
    if (kursi && aset(g, 'rumah.kursi-jati', -.92, 0, -.5, PI / 2, 1.05)) { /* kursinya dari aset */ } else if (kursi) { empuk(.72, .24, .74, -.92, .32, -.5); empuk(.18, .86, .8, -1.27, .72, -.5, .08); for (const z of [-.95, -.05]) empuk(.74, .5, .14, -.92, .42, z); for (const x of [-1.2, -.64]) for (const z of [-.9, -.1]) kotak(g, .06, .2, .06, bahanFoto('wood', '#3d2718'), x, .1, z); }
    else { ranjang(g, -1.1, -.6, { sprei: [sprei, '#e9eef2'], selimut: penuh ? '#d9c7a4' : '#8c4a3a' }); koper(g, .1, 0, -1.4, .3); }
    if (penuh) { const lampu = new THREE.PointLight('#ffd9a8', 3.2, 5, 1.6); lampu.position.set(.9, 1.7, .5); s.add(lampu); if (aset(g, 'rumah.bufet', .95, 0, -1.42)) aset(g, 'rumah.tv', .95, .53, -1.45, 0, .75); else { kotak(g, .9, .05, .42, bahanFoto('wood', '#5b3b22'), .95, .5, -1.35); kotak(g, .9, .5, .4, bahanFoto('wood', '#6d4729'), .95, .25, -1.35); kotak(g, .78, .46, .05, cat('#0f1116', { roughness: .2 }), .95, .78, -1.42); } }
    const p = salin(hero, s); duduk(p, -.5, -.5, PI / 2); const nyala = layarHp(), b = benda === 'uang' ? uang() : benda === 'buku' ? buku() : ponsel(nyala), cahaya = new THREE.PointLight('#a9c8ff', 0, 1.6, 2); p.object.add(b, cahaya); cahaya.position.set(0, .95, .45); let t = 0;
    L().gerak = (dt) => { t += dt; p.update(dt); if (!benda) { const n = (floor(t * 1.7) % 3 !== 2); nyala.color.set(n ? '#dcebff' : '#0c0e13'); cahaya.intensity = n ? .7 : .05; } };
    L().pasca = () => { pose(p, 'ponsel'); pegangPipih(p, 'Right', b, .02, .06); if (benda === 'uang') b.children.forEach((l, i) => { l.rotation.z = (i - 1.5) * (.12 + .05 * sin(t * 5)); }); };
    return [{ lama: 4, teks: [null, T[0]], hitam: .7, dari: [1.35, 1.5, .9], ke: [1.05, 1.4, .65], lihat: [-.45, .85, -.55], fov: [48, 44], rasa: () => [[p, rasa, .9, null]] },
      { lama: 4, teks: [null, T[1]], wajah: [p, [-.34, .03, .98], [-.24, .02, .8]], rasa: () => [[p, rasa, 1, V(.2, .8, -.4)]], saat: [[1.8, () => rasakan(p, lalu, 1)]], pudar: .5 }];
  }
  /** Meninggalkan gang sambil menarik koper, dilihat dari belakang. */
  function pergi(T, jam, rasa, siapa = [], tunduk = false) {
    const l = L(); l.asal.set(.1, 0, -7.5); l.hadap = 0; const p = salin(hero, scene), k = koper(p.object, -.3, .4, 0, PI / 2); letak(p, .1, -7.5, 0); const DI = [[1.2, -4.2, -.55], [-1.05, -2.2, .6], [-1.1, -3.7, .58], [1.2, -2.6, -.6], [-1.1, -.7, .66]], orang = siapa.filter((id) => warga[id]?.clips).map((id, i) => { l.sembunyi.push(warga[id].object); return letak(salin(warga[id], scene), DI[i][0], DI[i][1], PI * DI[i][2]); }); const ada = () => p.position.z;
    const gerak = (dt) => { ke(p, .1, 6, dt, .62); p.update(dt); p.position.y = 0; for (const o of orang) { o.move(0, 0); o.update(dt); } };
    return [{ lama: 4.6, teks: [null, T], luar: true, jam, mulai() { l.gerak = gerak; l.pasca = () => { jinjing(p, k); if (tunduk) for (const o of orang) bungkuk(o, .3); }; }, hitam: .5, dari: () => [-.55, 1.35, ada() - 3.6], lihat: () => [.02, .92, ada() + .6], fov: [48, 43], pudar: 1, rasa: () => [[p, rasa, 1, null]] }];
  }
  /** Bangku bus malam: lampu jalan lewat di kaca. */
  function diBus(T) {
    const [s, g] = ruang(2.5, 4.4, '#4a5560', '#3b4048', 5); L().gelapkan = true; L().jam = 23.5; const kain = cat('#2f4f8a', { roughness: 1 }), putih = cat('#e9e6dc', { roughness: 1 }), bulat = (l, t, d, m, x, y, z, r) => taruh(g, new RoundedBoxGeometry(l, t, d, 4, r), m, x, y, z), kursi = (x, z) => { bulat(.5, .16, .52, kain, x, .42, z, .06); bulat(.5, .84, .14, kain, x, .84, z - .3, .06); bulat(.4, .26, .15, putih, x, 1.16, z - .3, .05); kotak(g, .06, .36, .44, cat('#23262d'), x - .02, .18, z); }; for (const z of [-1.4, -.4, .6, 1.6]) for (const x of [-.85, .85]) kursi(x, z);
    const malam = new THREE.MeshBasicMaterial({ color: '#0b1026' }), kaca = new THREE.Mesh(new THREE.PlaneGeometry(3.9, .8).rotateY(PI / 2), malam); kaca.position.set(-1.235, 1.35, 0); g.add(kaca); for (const z of [-1.9, -.65, .65, 1.9]) kotak(g, .05, .9, .09, cat('#23262d'), -1.21, 1.35, z); for (const y of [.93, 1.77]) kotak(g, .05, .05, 4.2, cat('#23262d'), -1.21, y, 0); taruh(g, new THREE.CylinderGeometry(.016, .016, 4.2, 12).rotateX(PI / 2), cat('#c9ced2', { metalness: .8, roughness: .25 }), .35, 2.0, 0); const titik = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.03 + (i % 3) * .015, 12).rotateY(PI / 2), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffb45a' : '#ffe2a8' })); m.position.set(-1.228, 1.2 + (i * 37 % 50) / 100, 0); g.add(m); return m; }), lewat = new THREE.PointLight('#ffb45a', 0, 4, 1.4); lewat.position.set(-1.05, 1.7, 1); s.add(lewat);
    const p = salin(hero, s); duduk(p, -.85, -.08, 0); const nyala = layarHp(), hp = ponsel(nyala), sinar = new THREE.PointLight('#a9c8ff', .7, 1.5, 2); p.object.add(hp, sinar); sinar.position.set(0, .95, .45); let t = 0, mati = 1e9;
    L().gerak = (dt) => { t += dt; p.update(dt); p.position.y += sin(t * 9) * .0008; titik.forEach((m, i) => { m.position.z = 1.9 - ((t * (1.6 + i * .13) + i * .61) % 3.8); }); const k = (t % 1.7) / 1.7; lewat.position.z = 2 - k * 4; lewat.intensity = max(0, sin(k * PI)) * 2.6; const on = t < mati && floor(t * 1.7) % 3 !== 2; nyala.color.set(on ? '#dcebff' : '#0c0e13'); sinar.intensity = on ? .7 : 0; };
    L().pasca = () => { if (t < mati + 1) { pose(p, 'ponsel'); pegangPipih(p, 'Right', hp, .02, .06); } else hp.visible = false; };
    return [{ lama: 4, teks: [null, T[0]], hitam: .7, dari: [.75, 1.6, 1.6], ke: [.55, 1.5, 1.35], lihat: [-.8, 1.05, -.3], fov: [50, 46], rasa: () => [[p, 'cemas', .8, null]] }, { lama: 4.4, teks: [null, T[1]], wajah: [p, [.82, .1, .42], [.7, .08, .4]], rasa: () => [[p, 'sedih', 1, V(-.8, .85, .3)]], saat: [[2.6, () => { mati = t; rasakan(p, 'tahan', 1); }]] }, { lama: 4.2, teks: [null, T[2]], dari: [.5, 1.35, .75], ke: [.3, 1.3, .6], lihat: [-.85, 1.2, -.35], fov: [40, 36], pudar: 1, rasa: () => [[p, 'sedih', 1, V(-3, 1.2, .6)]] }];
  }
  function diSel(T) {
    const [s, g] = ruang(3, 3, '#aeb4a8', '#8e8a82', .5, 'sel'); L().gelapkan = true; L().jam = 22; const besi = cat('#2b2f36', { metalness: .6, roughness: .4 }); for (let i = 0; i < 13; i++) taruh(g, new THREE.CylinderGeometry(.018, .018, 2.6, 10), besi, -1.4 + i * .233, 1.3, .95); for (const y of [.9, 1.9]) kotak(g, 3, .05, .05, besi, 0, y, .95); kotak(g, 1.9, .08, .5, bahanFoto('wood', '#7d6040'), -.2, .42, -1.1); const p = salin(hero, s); duduk(p, -.2, -.82, 0); L().gerak = (dt) => p.update(dt);
    L().pasca = () => pose(p, 'dorong', .85); return [{ lama: 4, teks: [null, T[0]], hitam: .7, dari: [.9, 1.55, 1.44], ke: [.6, 1.5, 1.42], lihat: [-.15, .85, -.8], fov: [56, 52], rasa: () => [[p, 'sedih', 1, null]] }, { lama: 4.2, teks: [null, T[1]], wajah: [p, [.3, .03, 1], [.22, .02, .84]], pudar: 1, rasa: () => [[p, 'tahan', 1, null]] }];
  }
  /** Gerak dan sikapnya dipasang waktu potongannya mulai, karena potongan sebelumnya (menarik koper) memasang miliknya sendiri. */
  function tidurDiBangku() { const l = L(), q = l.emper(), { gerak, pasca } = l; return q.map((p) => ({ ...p, mulai() { l.gerak = gerak; l.pasca = pasca; } })); }
  const K = KATA_AKHIR, pagi = 6.3;
  return {
    'akhir-naik': () => [...diKamar(K.naik, { dinding: '#d9d2bd', jam: 8.5, rasa: 'senyum', lalu: 'haru', benda: 'uang' }), ...pergi(K.naik[2], pagi, 'senyum')],
    'akhir-utuh': () => [...diKamar(K.utuh, { dinding: '#d3c9a6', jam: 8, rasa: 'biasa', lalu: 'haru' }), ...pergi(K.utuh[2], pagi, 'haru', ['tini', 'yanto', 'sum', 'dodi', 'kakek'])],
    'akhir-pas': () => [...diKamar(K.pas, { dinding: '#b9c4b4', jam: 20, rasa: 'biasa', lalu: 'tahan', benda: 'uang' }), ...pergi(K.pas[2], pagi, 'biasa')],
    'akhir-berutang': () => [...diKamar(K.berutang, { dinding: '#a9b0b8', jam: 23, rasa: 'cemas', lalu: 'tahan', gelap: true }), ...pergi(K.berutang[2], pagi, 'cemas')],
    'akhir-terusir': () => [...pergi(K.terusir[0], 18.2, 'sedih'), ...tidurDiBangku().map((q, i) => ({ ...q, lama: 4, teks: [null, K.terusir[i + 1]], pudar: i ? 1 : 0 }))],
    'akhir-tangan': () => [...diKamar(K.tangan, { dinding: '#cbb58a', lantai: '#8d5c3a', jam: 21, rasa: 'kecut', lalu: 'sedih', sprei: '#7a1f2c', penuh: true }), ...pergi(K.tangan[2], pagi, 'tahan', ['tini', 'yanto'])],
    'akhir-buronan': () => [...diKamar(K.buronan, { dinding: '#8f9a9a', jam: 3.5, rasa: 'cemas', lalu: 'kaget', gelap: true }), ...pergi(K.buronan[2], 4.8, 'cemas')],
    'akhir-tangan-sepi': () => [...diKamar(K['tangan-sepi'], { dinding: '#cbb58a', lantai: '#8d5c3a', jam: 21, rasa: 'kecut', lalu: 'sedih', sprei: '#7a1f2c', penuh: true }), ...pergi(K['tangan-sepi'][2], pagi, 'tahan', ['tini', 'yanto'])],
    'akhir-penguasa': () => [...diKamar(K.penguasa, { dinding: '#5d3a34', lantai: '#5a3a28', jam: 22, rasa: 'kecut', lalu: 'tahan', sprei: '#23262b', benda: 'buku', penuh: true, gelap: true, kursi: true }), ...pergi(K.penguasa[2], 18.4, 'tahan', ['tini', 'yanto', 'sum'], true)],
    'akhir-kabur-sepi': () => diBus(K['kabur-sepi']), 'akhir-kabur': () => diBus(K.kabur), 'akhir-sel': () => diSel(K.sel),
  };
}
