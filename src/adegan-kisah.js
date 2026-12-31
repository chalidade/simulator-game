import { GAMBAR, gantung, isiKos, lemari, ranjang } from './isi-ruang.js';
import { isiLorong, taruhPerabot } from './kamar-kos.js';
import * as THREE from 'three';
import { buatBansos } from './adegan-bansos.js';
import { KATA_ADEGAN_GELAP, buatGelap } from './adegan-gelap.js';
import { buatJenjang } from './adegan-jenjang.js';
import { buatMini, KATA_ADEGAN_MINI } from './adegan-mini.js';
import { mainkanData } from './adegan-data.js';
import { bahanFoto } from './bahan.js';
import { bungkuk, condongkan, genggam, pegangPipih, pose, raih } from './people.js';
import { jinjing, merekam, perlihatkan } from './adegan-tangan.js';
import { TABRAKAN, TOILET, tinggi } from './peta.js';
import { gerobakKosong } from './usaha.js';

// Adegan untuk kejadian yang tadinya cuma tulisan: ditangkap, diusir dari kamar, ketemu hantu, dan kegiatan di dalam quest.
// Dipanggil lewat `adegan` atau `sesudah` di percakapan dengan nama `kisah-...`. Alatnya sama dengan kegiatan.js.
const { sin, cos, PI, max, min, floor, abs } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Kalimatnya tulisan saja, tanpa suara: satu untuk tiap potongan. */
export const KATA_KISAH = {
  'data-salin': ['Ruang pengawas kosong. Kamu duduk dan membuka laptopnya.', 'Sandinya benar. Semua nama peminjam ada di sini.', 'Kamu memasang flashdisk.', 'Pengawas lewat di balik kaca. Datanya belum selesai disalin.', 'Selesai! Kamu mencabut flashdisknya, lalu alarm menyala.'],
  'data-hapus': ['Ruang pengawas kosong. Kamu duduk dan membuka laptopnya.', 'Sandinya benar. Semua nama peminjam ada di sini.', 'Kamu memilih semua nama, lalu menekan hapus.', 'Pengawas lewat di balik kaca. Namanya hilang satu per satu.', 'Selesai! Tidak lama kemudian alarm menyala.'],
  'data-jual': ['Ruang pengawas kosong. Kamu duduk dan membuka laptopnya.', 'Sandinya benar. Semua nama peminjam ada di sini.', 'Ada orang yang mau membeli data ini. Kamu mengirimkannya.', 'Pengawas lewat di balik kaca. Datanya masih dikirim.', 'Uangnya masuk. Tidak lama kemudian alarm menyala.'],
  borgol: ['Tidak ada jalan keluar lagi. Kamu mengangkat tangan.', 'Polisi memborgol tanganmu di belakang.', 'Kamu dibawa ke kantor polisi.'],
  kepung: ['Warga mengepungmu dari segala arah.', 'Kamu melindungi kepalamu.', 'Seorang warga menahan yang lain supaya kamu tidak dipukuli.'],
  ronda: ['Kamu disuruh duduk, dan tidak boleh pulang dulu.', 'Mereka bergantian menasihatimu.'],
  gerebek: ['Dua orang itu memperlihatkan kartu polisi.', 'Kamu harus lari sekarang.'],
  usir: ['Kuncimu tidak bisa dipakai. Gemboknya sudah diganti.', 'Semua barangmu sudah ditaruh di luar.', 'Kamu mengangkat kopermu. Malam ini kamu belum tahu tidur di mana.'],
  kunti: ['Malam-malam begini masih ada jemuran.', 'Tapi yang satu itu bukan jemuran.', 'Waktu kamu berkedip, dia sudah tidak ada.'],
  ketuk: ['Malam-malam, ada yang mengetuk pintumu.', 'Bang Rompal. Dia membawa buku catatan kecil.'],
  rusak: ['Malam itu ada yang mendobrak pintumu.', 'Kuncinya rusak. Pintumu tidak bisa ditutup lagi.'],
  banjir: ['Jam dua pagi, air masuk ke gang.', 'Kakek Darmo tidak kuat berjalan sendiri.', 'Kamu harus cepat memutuskan.'],
  'banjir-bantu': ['Kamu menggendong Kakek Darmo melewati air.', 'Tangannya memegang bahumu erat-erat.'],
  'banjir-sendiri': ['Kamu mengangkat barangmu satu per satu.', 'Di luar, ada yang memanggil namamu.'],
  'banjir-gerobak': ['Kamu mendorong gerobak, dan warga berjalan di sampingnya.', 'Tiap orang yang ikut harus membayar kepadamu.'],
  slot: ['Lampu kamar Dodi mati. Yang menyala cuma ponselnya.', 'Dia tidak sadar kamu sudah di dalam.'],
  'slot-temani': ['Kamu duduk di sebelah Dodi sampai pagi.', 'Dia berhenti bicara, dan mulai menangis.'],
  'dodi-kosong': ['Pintu kamar Dodi terbuka. Tidak ada orang di dalam.', 'Dia cuma meninggalkan selembar kertas di dinding.'],
  'dodi-terminal': ['Seseorang duduk sendirian di depan toilet terminal.', 'Itu Dodi.'],
  bocor: ['Hujan turun deras, dan atapnya bocor.', 'Kamu menaruh ember, tapi airnya cepat penuh.'],
  setoran: ['Kamu mengikuti Bang Rompal di bawah hujan.', 'Dia menyerahkan tas uang ke orang di dalam mobil.', 'Kamu merekam semuanya dari balik drum.'],
  stoples: ['Bang Rompal menggeser stoples ke pinggir meja.', 'Bu Tini cuma bisa melihat.'],
  pecah: ['Kamu berjalan terus.', 'Di belakangmu, stoplesnya pecah.'],
  rapat: ['Warga berkumpul dalam gelap. Cuma ada satu lilin.', 'Semua orang takut, tapi semua orang datang.'],
  penagihan: ['Lampu gang mati semua.', 'Bang Rompal datang bersama anak buahnya, membawa gerobak.', 'Kamu berdiri di tengah gang.'],
  'tagih-bongkar': ['Kamu naik ke bangku, dan membacakan semua bukti.', 'Satu per satu, warga berdiri di belakangmu.', 'Bang Rompal mundur.'],
  'tagih-ikut': ['Kamu ikut mendorong gerobak berisi barang tetangga.', 'Warga melihatmu dari pintu rumah mereka.'],
  'tagih-pergi': ['Kamu pergi lewat jalan belakang, sebelum ada yang mencari.'],
  bansos: ['Truk bantuan berhenti di mulut gang. Petugas menurunkan kardusnya satu per satu.', 'Warga sudah antre dari pagi.', 'Pak RT menghitung kardusnya. Harusnya empat puluh, yang datang cuma dua puluh enam.'],
  'bansos-rata': ['Semua kardus dibuka di depan warga, lalu isinya dihitung.', 'Kakek Darmo menerima beras bagiannya.', 'Semua rumah pulang membawa bantuan.'],
  'bansos-jual': ['Kamu membawa lima kardus bantuan ke mobil pembelinya.', 'Dia membayarmu. Lima rumah tidak jadi dapat bantuan.'],
  'bansos-jatah': ['Di kamar, kamu membuka kardus jatahmu. Isinya beras dua kilo.', 'Sisanya cuma stiker bergambar wajah pejabat.'],
  saksi: ['Tadi pagi, Mas Yanto sedang berhenti di pinggir jalan.', 'Sebuah mobil menabraknya dari belakang.', 'Kamu melihat semuanya.'],
  'karier-motor': ['Motor ini milikmu sendiri.', 'Tidak ada lagi uang sewa yang harus disetor ke Mas Yanto.', 'Mas Yanto melambaikan tangan. Dia ikut senang.'],
  'karier-andalan': ['Ada tanda baru di aplikasimu: Driver Andalan.', 'Mas Yanto sudah lama narik, tapi belum pernah dapat tanda itu.', 'Orang-orang di pangkalan bertepuk tangan untukmu.'],
  'karier-mobil': ['Dulu kamu menyewa motor. Sekarang kamu narik mobil.', 'Penumpang pertamamu datang. Dia senang tidak akan kehujanan.', 'Kamu mengantar penumpangmu sampai tujuan.'],
  'karier-simpang': ['Mbak Sinta sudah menunggumu di halte.', 'Izin usahanya keluar sesudah berminggu-minggu antre.', 'Sekarang dia menawarimu tiga jalan. Kamu cuma boleh pilih satu.'],
  'karier-kantor': ['Kantor Mbak Sinta kecil, tapi raknya penuh paket.', 'Dia menunjukkan mejamu. Dari sini kamu mengatur para driver.'],
  'karier-modal': ['Mbak Sinta menyerahkan amplop berisi uang modal.', 'Baru kali ini ada orang yang percaya kamu bisa punya usaha.'],
  'karier-juragan': ['Tiga motor itu sekarang kamu yang mengurus.', 'Dulu Mas Yanto yang menyerahkan kunci kepadamu. Sekarang kamu yang menyerahkannya.', 'Raka menerima kuncinya. Dia berjanji menjaga motornya.'],
  'karier-bebas': ['Kamu menolak uang setoran dari Raka malam itu.', 'Uangnya bisa dia kirim ke rumah.'],
  'karier-tagih': ['Raka menyerahkan semua uang yang dia punya.', 'Dia pulang jalan kaki, tanpa uang makan.'],
  ...KATA_ADEGAN_GELAP, ...KATA_ADEGAN_MINI,
  'tas-foto': ['Kamu membuka tasnya pelan-pelan, lalu memotret isinya.', 'Kamu berhenti waktu mendengar langkah di luar.'],
};

/** Tempat asli di kota untuk adegan yang tidak terjadi di tempat pemain berdiri: [x, z]. Titiknya lapang, dan punggungnya (arah -z) enak dilihat. */
const SUDUT = { jalan: [30, -55.9], mulut: [0, .3], pangkalan: [-3.9, 2.4], ruko: [75, 2.3], trotoar: [12, 2.2], halte: [36, 1.05, .45], terminal: [104, 76], pasar: [-38, 15.2], kali: [-98, -115], makam: [112, -88], warteg: [-22, 83.2], sekolah: [-106, -55.9], spbu: [-84, 1.2], warung: [2.85, -3.4] };
/** Untuk adegan yang terjadi di dekat pemain: sudut mana yang paling dekat dengannya. */
const DEKAT = ['jalan', 'ruko', 'trotoar', 'terminal', 'pasar', 'warteg', 'sekolah', 'spbu'], sudutDekat = (p) => DEKAT.reduce((a, b) => (Math.hypot(SUDUT[b][0] - p.x, SUDUT[b][1] - p.z) < Math.hypot(SUDUT[a][0] - p.x, SUDUT[a][1] - p.z) ? b : a));

export function buatKisah({ L, salin, letak, duduk, ruang, lapangan, isiGrup, taruh, kotak, cat, alat, kursi, bawah, ke, belokKe, tamu, hero, warga, scene, ambilHantu, props, truk, naikkan, milikKu, keluarga, lawanBicara, senjataku, gedung, potongan }) {
  const K = KATA_KISAH, kayu = (w = '#8a6238') => bahanFoto('wood', w), T = (nama, i) => [null, K[nama][i]];
  /** Salinan warga bernama. Orang aslinya disembunyikan selama adegannya di kota, supaya tidak ada yang kembar. */
  const orang = (id, induk = scene) => { const w = [id].flat().map((i) => warga[i]).find((o) => o?.clips); if (!w) return null; if (induk === scene || L().geser) L().sembunyi.push(w.object); return salin(w, induk); };
  const semua = (l, dt) => { for (const o of l) if (o) { o.update(dt); } }, diam = (l, dt) => { for (const o of l) if (o) { o.move(0, 0); o.update(dt); } }, rasa = (...l) => () => l.filter(([o]) => o);
  const napak = (o) => { o.position.y = tinggi(o.position.x, o.position.z); };
  const kertas = (l = .21, t = .29, warna = '#fbfaf4') => new THREE.Mesh(new THREE.PlaneGeometry(l, t), cat(warna, { side: THREE.DoubleSide }));
  const ponsel = () => { const g = new THREE.Group(); kotak(g, .072, .15, .009, cat('#15171c', { roughness: .3 }), 0, 0, 0); const l = new THREE.Mesh(new THREE.PlaneGeometry(.064, .135), new THREE.MeshBasicMaterial({ color: '#cfe4ff' })); l.position.z = .006; g.add(l); g.layar = l.material; return g; };
  const koper = (g, x, y, z, h = 0) => { const k = new THREE.Group(); kotak(k, .46, .32, .17, cat('#7a4a2e', { roughness: .6 }), 0, .16, 0); for (const a of [-.13, .13]) kotak(k, .035, .325, .175, cat('#4a2b1a'), a, .16, 0); kotak(k, .13, .025, .03, cat('#2c1a10'), 0, .345, 0); k.position.set(x, y, z); k.rotation.y = h; g.add(k); return k; };
  const stoples = (g, x, y, z, w = '#c98a3a') => { const s = new THREE.Group(); taruh(s, new THREE.CylinderGeometry(.075, .075, .2, 24), cat('#e6f1f4', { transparent: true, opacity: .35, roughness: .08 }), 0, .1, 0); taruh(s, new THREE.CylinderGeometry(.066, .066, .13, 20), cat(w), 0, .07, 0); taruh(s, new THREE.CylinderGeometry(.079, .079, .03, 24), cat('#c8332b', { roughness: .4 }), 0, .215, 0); s.position.set(x, y, z); g.add(s); return s; };
  const dus = (g, x, y, z, h = 0) => { const d = new THREE.Group(); kotak(d, .4, .28, .32, cat('#b98a55'), 0, .14, 0); kotak(d, .06, .284, .324, cat('#d8bd8d'), 0, .14, 0); d.position.set(x, y, z); d.rotation.y = h; g.add(d); return d; };
  /** Garis hujan di dalam kotak l x t x d. */
  function hujan(induk, n, l, t, d, x = 0, y = 0, z = 0) {
    const a = new Float32Array(n * 6), P = Array.from({ length: n }, (_, i) => [((i * 73) % 997 / 997 - .5) * l, (i * 41) % 991 / 991 * t, ((i * 29) % 983 / 983 - .5) * d]), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(a, 3)); const m = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#c8d8ea', transparent: true, opacity: .4 })); m.frustumCulled = false; m.position.set(x, y, z); induk.add(m);
    return (dt) => { P.forEach((p, i) => { p[1] -= dt * 9; if (p[1] < 0) p[1] += t; a.set([p[0], p[1], p[2], p[0] + .012, p[1] + .22, p[2]], i * 6); }); geo.attributes.position.needsUpdate = true; };
  }
  /** Genangan di gang, dan riaknya. */
  function air(g, y) { const m = taruh(g, new THREE.PlaneGeometry(2.7, 34, 6, 60).rotateX(-PI / 2), cat('#4c4430', { roughness: .06, metalness: .35, transparent: true, opacity: .86 }), 0, y, -16); m.castShadow = false; const p = m.geometry.attributes.position; let t = 0; return (dt) => { t += dt; for (let i = 0; i < p.count; i++) p.setY(i, sin(p.getX(i) * 3 + t * 2.4) * .012 + sin(p.getZ(i) * 2.1 - t * 1.7) * .02); p.needsUpdate = true; m.geometry.computeVertexNormals(); }; }
  /** Lorong di depan sebuah pintu kamar. buka: seberapa terbuka pintunya, dalam radian. */
  function depanPintu({ buka = 0 } = {}) { const l = 4.2, d = 3.4, [s, g] = ruang(l, d, '#d9d2c0', '#a7a196', -6), daun = isiLorong(g, l, d); daun.rotation.y = buka; s.traverse((o) => { if (o.isPointLight) o.decay = 1.0; }); return [s, g, daun]; }
  /**
   * Panggung di tempat asli di kota, untuk adegan yang tempatnya jauh dari pemain. Titik (0, 0) adegannya ada di SUDUT[tempat],
   * dan semua kameranya digeser sejauh itu oleh kegiatan.js. Arahnya tidak pernah diputar: jalannya selalu searah x, dan latarnya di -z.
   */
  function jalanan(jam, tempat = 'jalan') {
    const l = L(), [x, z, y = tinggi(x, z)] = SUDUT[tempat === 'dekat' ? sudutDekat(l.asal) : tempat], s = new THREE.Group(); s.position.set(x, y, z); scene.add(s); s.updateMatrixWorld(true); l.grup.push(s); l.jam = jam; l.geser = s.position.toArray(); l.pusat = [x, 0, z]; return [s, s];
  }

  // ---- ditangkap ---------------------------------------------------------------------------------------
  function borgol() {
    const F = lapangan(3.2), p = salin(hero, scene), l = [orang('polisi'), orang('polisi')].filter(Boolean), [x, , z] = F.w(0); letak(p, x, z, F.D, L().alas); l.forEach((o, i) => { const [a, , b] = F.w(F.l, i ? .8 : -.8); letak(o, a, b, F.D + PI, L().alas); }); let t = 0; const bawa = 6.6;
    L().gerak = (dt) => { t += dt; if (t < bawa) { p.move(0, 0); l.forEach((o, i) => { const [a, , b] = t < 1.1 ? F.w(max(.7, F.l * .55), i ? .7 : -.7) : F.w(-.12, i ? .5 : -.5); if (ke(o, a, b, dt, .95) < .15) belokKe(o, F.D + (i ? -.9 : .9), dt); }); } else [p, ...l].forEach((o, i) => { const s = [0, -.55, .55][i], [a, , b] = F.w(F.l + 1.5, s); ke(o, a, b, dt, .5); }); semua([p, ...l], dt); for (const o of [p, ...l]) napak(o); };
    L().pasca = () => { if (t < 3.2) pose(p, 'angkatTangan'); else pose(p, 'borgol'); l.forEach((o) => { if (t > 3.2 && t < bawa) pose(o, 'ulur', .8); }); };
    return [{ lama: 3.2, teks: T('borgol', 0), dari: F.w(2.3, 1.0, 1.7), ke: F.w(1.9, .75, 1.62), lihat: F.w(0, 0, 1.3), fov: [54, 50], rasa: rasa([p, 'cemas', 1, l[0] ?? null]) }, { lama: 3.2, teks: T('borgol', 1), wajah: [p, [.36, .03, 1.15], [.26, .02, .95]], rasa: rasa([p, 'tahan', 1, null]) }, { lama: 3.2, teks: T('borgol', 2), dari: F.w(-2.3, .9, 1.7), ke: F.w(-1.7, .7, 1.6), lihat: F.w(1.4, 0, 1.05), fov: [48, 44], pudar: .9 }];
  }
  function kepung() {
    const F = lapangan(2.6), p = salin(hero, scene), l = [orang(['tini', 'sum']), ...tamu(4, scene)].filter(Boolean), [x, , z] = F.w(0); letak(p, x, z, F.D, L().alas); const mulai = l.map((_, i) => F.D + (i - (l.length - 1) / 2) * .72); l.forEach((o, i) => { const a = mulai[i], r = max(1.7, F.l); letak(o, x + sin(a) * r, z + cos(a) * r, a + PI, L().alas); }); let t = 0;
    L().gerak = (dt) => { t += dt; p.move(0, 0); l.forEach((o, i) => { const a = i ? mulai[i] : F.D, r = i ? 1.15 : t > 5.2 ? .62 : 1.5; if (ke(o, x + sin(a) * r, z + cos(a) * r, dt, .85) < .15) belokKe(o, a + (i || t < 5.4 ? PI : 0), dt); if (i && floor(t * 1.4) % l.length === i) o.talk(.5); }); semua([p, ...l], dt); for (const o of [p, ...l]) napak(o); };
    L().pasca = () => { bungkuk(p, .22); pose(p, 'lindung', min(1, t * 1.4)); l.forEach((o, i) => { if (!i && t > 5.4) pose(o, 'angkatTangan'); else if (i && t < 5.6) pose(o, i % 2 ? 'ulur' : 'rekam', .8); }); };
    return [{ lama: 3, teks: T('kepung', 0), dari: F.w(-1.6, 1.5, 2.1), ke: F.w(-1.2, 1.2, 1.9), lihat: F.w(.5, 0, 1.05), fov: [54, 50], rasa: rasa(...l.map((o) => [o, 'kecut', 1, p])) }, { lama: 2.4, teks: T('kepung', 1), dari: F.w(1.1, .8, 1.5), ke: F.w(.95, .6, 1.45), lihat: F.w(0, 0, 1.25), fov: [42, 38], rasa: rasa([p, 'cemas', 1, null]) }, { lama: 3, teks: T('kepung', 2), dari: F.w(-1.3, 1.1, 1.6), ke: F.w(-1.1, .9, 1.55), lihat: F.w(.7, 0, 1.15), fov: [48, 45], rasa: rasa([l[0], 'tahan', 1, l[2] ?? null]) }];
  }
  /** Kentongan bambu yang tergantung di pos ronda. */
  function kentongan(g, x, y, z) { const b = taruh(g, new THREE.CylinderGeometry(.055, .06, .46, 22), kayu('#b88f4e'), x, y, z); taruh(b, new THREE.BoxGeometry(.018, .3, .02), cat('#1d150c'), 0, 0, .053); for (const e of [-.23, .23]) taruh(b, new THREE.TorusGeometry(.057, .007, 8, 24).rotateX(PI / 2), cat('#7d5a2c'), 0, e, 0); taruh(g, new THREE.CylinderGeometry(.004, .004, .3, 6), cat('#e8e4da'), x, y + .37, z); taruh(g, new THREE.CylinderGeometry(.012, .016, .3, 12), kayu('#7d5636'), x + .11, y - .05, z).rotation.z = .12; }
  function ronda() {
    const [s, g] = ruang(3.8, 3.2, '#cdbb92', '#8f8a7e', 1.15, 'pos'); gantung(g, 'ronda', .72, .62, -.62, 1.72, -1.59, 0, GAMBAR.ronda, '#5b3f28'); kentongan(g, .22, 1.72, -1.5); L().jam = max(19, (L().menit ?? 0) / 60); L().gelapkan = true; kotak(g, 1.9, .08, .5, kayu('#9c7a4e'), 0, .42, -1.05); const p = salin(hero, s); duduk(p, 0, -.8, 0); const h = orang('hansip', s), l = tamu(2, s); if (h) letak(h, .9, -.05, -PI * .72); l.forEach((o, i) => letak(o, i ? .15 : -.95, i ? .75 : .1, i ? PI : PI * .72)); const d = [h, ...l].filter(Boolean); kotak(g, .5, .04, .4, kayu('#7d6040'), -.75, .5, -.95); taruh(g, new THREE.CylinderGeometry(.04, .034, .09, 18), cat('#5b3b22', { roughness: .2 }), -.75, .565, -.95); let t = 0, n = -1;
    L().gerak = (dt) => { t += dt; p.update(dt); const k = floor(t / 1.5) % d.length; if (k !== n) { n = k; d[k].talk(1.4); } diam(d, dt); }; L().pasca = () => { d.forEach((o, i) => { if (i === n) pose(o, 'ulur', .5 + sin(t * 4) * .4); }); pose(p, 'dorong', .8); };
    return [{ lama: 3.2, teks: T('ronda', 0), hitam: .5, dari: [-1.6, 1.7, 1.35], ke: [-1.3, 1.6, 1.15], lihat: [.15, .95, -.5], fov: [56, 52], rasa: rasa([p, 'tahan', 1, null], ...d.map((o) => [o, 'kecut', .7, p])) }, { lama: 3, teks: T('ronda', 1), wajah: [p, [.3, .06, .95], [.22, .05, .82]], pudar: .7, rasa: rasa([p, 'sedih', .8, d[0] ?? null]) }];
  }
  function gerebek() {
    const F = lapangan(3), p = salin(hero, scene), l = [orang(['heru', 'kantoran']), orang(['raka', 'pelamar'])].filter(Boolean), [x, , z] = F.w(0); letak(p, x, z, F.D, L().alas); const kartu = l.map((o, i) => { const [a, , b] = F.w(F.l, i ? .7 : -.7); letak(o, a, b, F.D, L().alas); const k = new THREE.Group(); taruh(k, new THREE.BoxGeometry(.085, .125, .006), cat('#1d2f57'), 0, 0, 0); taruh(k, new THREE.PlaneGeometry(.07, .105), cat('#f3f0e6'), 0, 0, .004); taruh(k, new THREE.PlaneGeometry(.03, .036), cat('#a8283a'), 0, .026, .005); for (let q = 0; q < 3; q++) taruh(k, new THREE.PlaneGeometry(.05, .006), cat('#3a4a66'), 0, -.008 - q * .014, .005); o.object.add(k); return k; }); let t = 0;
    L().gerak = (dt) => { t += dt; p.move(0, 0); l.forEach((o, i) => { const [a, , b] = F.w(max(1.1, F.l * .55), i ? .55 : -.55); if (t > .5 && t < 3.4) ke(o, a, b, dt, .55); else o.move(0, 0); if (t > .3) belokKe(o, F.D + PI, dt); }); semua([p, ...l], dt); for (const o of [p, ...l]) napak(o); };
    L().pasca = () => l.forEach((o, i) => { const ya = t > 1.2; kartu[i].visible = ya; if (ya) perlihatkan(o, kartu[i], min(1, (t - 1.2) * 2.5)); });
    return [{ lama: 3, teks: T('gerebek', 0), dari: F.w(-1.4, 1, 1.65), ke: F.w(-1.0, .8, 1.6), lihat: F.w(F.l * .6, 0, 1.15), fov: [48, 42] }, { lama: 2.2, teks: T('gerebek', 1), wajah: [p, [.34, .03, 1.1], [.22, .02, .8]], rasa: rasa([p, 'kaget', 1, l[0] ?? null]) }];
  }

  // ---- diusir ------------------------------------------------------------------------------------------
  function usir() {
    const [s, g, daun] = depanPintu(); L().jam = 6; const besi = cat('#c9a23a', { metalness: .7, roughness: .3 }), gembok = new THREE.Group(); kotak(gembok, .09, .08, .035, besi, 0, 0, 0); taruh(gembok, new THREE.TorusGeometry(.03, .009, 10, 20, PI), cat('#b9bec4', { metalness: .8, roughness: .25 }), 0, .04, 0); gembok.position.set(.76, 1.12, .07); daun.add(gembok);
    const k = koper(g, .95, 0, -1.2, -.3), d = dus(g, 1.42, 0, -1.3, .2), surat = kertas(.2, .26); surat.position.set(.95, .3, -1.1); surat.rotation.set(-.12, -.3, 0); g.add(surat); taruh(g, new THREE.CylinderGeometry(.1, .1, .5, 18).rotateZ(PI / 2), cat('#3f6d8f', { roughness: 1 }), 1.42, .38, -1.3); void d; const p = salin(hero, s); letak(p, .28, .9, PI); let t = 0;
    L().gerak = (dt) => { t += dt; if (t < 4) { if (ke(p, .28, -1.05, dt, .6) < .15) belokKe(p, PI, dt); } else if (t < 7.2) { p.move(0, 0); belokKe(p, PI * .62, dt); } else { if (k.parent !== p.object) { p.object.add(k); surat.visible = false; } ke(p, -1.9, .9, dt, .45); } p.update(dt); gembok.rotation.z = t > 2 && t < 4 ? sin(t * 14) * .12 : 0; };
    L().pasca = () => { if (t > 1.9 && t < 4) pose(p, 'ulur', .9 + sin(t * 9) * .1); if (k.parent === p.object) jinjing(p, k); };
    return [{ lama: 4, teks: T('usir', 0), hitam: .6, dari: [-1.35, 1.65, .6], ke: [-1.0, 1.5, .1], lihat: [.4, 1.0, -1.4], fov: [52, 46], rasa: rasa([p, 'cemas', 1, null]) }, { lama: 3.2, teks: T('usir', 1), dari: [-.25, 1.1, .45], ke: [.0, 1.0, .2], lihat: [1.1, .3, -1.2], fov: [46, 40], rasa: rasa([p, 'sedih', 1, V(1, .3, -1.2)]) }, { lama: 4, teks: T('usir', 2), dari: [-1.9, 1.5, -1.35], ke: [-1.95, 1.5, -1.35], lihat: [.1, 1.02, -.35], lihatKe: [-.4, 1.02, .2], fov: [54, 52], pudar: 1, rasa: rasa([p, 'sedih', 1, null]) }];
  }

  // ---- hantu di jemuran --------------------------------------------------------------------------------
  function kunti() {
    const asli = ambilHantu?.(); if (!asli) return []; const p = salin(hero, scene), o = salin(asli, scene); L().sembunyi.push(asli.object); const q = asli.position, a = Math.atan2(L().asal.x - q.x, L().asal.z - q.z), j = min(3.4, max(2.2, Math.hypot(L().asal.x - q.x, L().asal.z - q.z))), px = q.x + sin(a) * j, pz = q.z + cos(a) * j; letak(p, px, pz, a + PI, tinggi(px, pz)); letak(o, q.x, q.z, a + PI); o.float(); const w = (m, s, y) => [q.x + sin(a) * m + cos(a) * s, y, q.z + cos(a) * m - sin(a) * s]; let t = 0, hilang = false;
    L().gerak = (dt) => { t += dt; p.move(0, 0); p.update(dt); if (t > 3.6) belokKe(o, a, dt * .35); o.update(dt); if (t > 8) { o.position.y += dt * 2.2; hilang ||= t > 9.2; } o.object.visible = !hilang; };
    return [{ lama: 3.2, teks: T('kunti', 0), dari: w(j + 1.7, .75, 1.7), ke: w(j + 1.2, .6, 1.62), lihat: w(0, 0, 1.45), fov: [46, 40], cahaya: 1.8 }, { lama: 3.2, teks: T('kunti', 1), dari: w(1.7, .5, 1.55), ke: w(1.15, .25, 1.6), lihat: w(0, 0, 1.6), fov: [42, 36], cahaya: 2 }, { lama: 1.8, cahaya: 2, wajah: [p, [.3, .02, 1.0], [.2, .02, .75]], rasa: rasa([p, 'kaget', 1, null]) }, { lama: 3, teks: T('kunti', 2), dari: w(j + 1.4, -.7, 1.7), ke: w(j + 1.7, -.8, 1.75), lihat: w(0, 0, 1.4), fov: [46, 48], cahaya: 1.8, pudar: .5 }];
  }

  // ---- Bang Rompal di pintu ----------------------------------------------------------------------------
  function ketuk() {
    const [s, g] = depanPintu(); L().jam = 22.5; L().gelapkan = true; void g; const r = orang('rompal', s); if (!r) return []; letak(r, .1, -.95, PI); const buku = new THREE.Group(); kotak(buku, .11, .16, .018, cat('#17181d', { roughness: .6 }), 0, 0, 0); r.object.add(buku); let t = 0;
    L().gerak = (dt) => { t += dt; r.move(0, 0); if (t > 3.2) belokKe(r, PI * .12, dt * .7); r.update(dt); }; L().pasca = () => { pose(r, 'buku'); pegangPipih(r, 'Left', buku, .02, .07); if (t < 3) pose(r, 'rekam', .72 + max(0, sin(t * 13)) * .2 * (floor(t) % 2 ? 0 : 1)); };
    return [{ lama: 3, teks: T('ketuk', 0), hitam: .6, dari: [1.5, 1.6, .5], ke: [1.2, 1.5, .25], lihat: [.05, 1.2, -1.3], fov: [50, 45] }, { lama: 3, teks: T('ketuk', 1), dari: [.95, 1.5, .5], ke: [.8, 1.45, .25], lihat: [.12, 1.4, -.9], fov: [46, 42], rasa: rasa([r, 'jail', 1, null]) }];
  }
  function rusak() {
    const [s, g, daun] = depanPintu({ buka: .1 }); L().jam = 23.5; L().gelapkan = true; const l = [orang(['codet', 'gondrong'], s), orang(['gondrong', 'codet'], s)].filter(Boolean), p = salin(hero, s), serpih = Array.from({ length: 9 }, (_, i) => kotak(g, .05 + i % 3 * .03, .015, .03, kayu('#b98a56'), .1 + (i * 37 % 10) / 14, .01, -1.45 + (i * 53 % 10) / 16, i)); l.forEach((o, i) => letak(o, i ? .55 : -.1, -.7 + i * .25, PI)); letak(p, -1.7, 1.2, PI * .7); p.object.visible = false; let t = 0;
    L().gerak = (dt) => { t += dt; const d = min(1, max(0, t - .9) * 6); daun.rotation.y = .02 + d * .85; daun.rotation.z = -d * .06; serpih.forEach((b) => { b.visible = t > 1; }); l.forEach((o) => { if (t > 2.1) ke(o, 2, 1.4, dt, .8); else o.move(0, 0); }); semua(l, dt); if (t > 3) { l.forEach((o) => { o.object.visible = false; }); p.object.visible = true; if (ke(p, -.1, -.6, dt, .7) < .15) belokKe(p, PI, dt); p.update(dt); } };
    L().pasca = () => { if (l[0] && t < 1.2) pose(l[0], 'dorong', min(1, t * 2)); if (t > 4.6) pose(p, 'ulur', .7); };
    return [{ lama: 3, teks: T('rusak', 0), hitam: .5, dari: [-1.5, 1.6, .9], ke: [-1.3, 1.55, .7], lihat: [.2, 1.0, -1.3], fov: [54, 50] }, { lama: 3.4, teks: T('rusak', 1), dari: [1.5, 1.6, .5], ke: [1.35, 1.55, .3], lihat: [-.05, 1.2, -1.1], fov: [54, 50], rasa: rasa([p, 'sedih', 1, null]) }];
  }

  // ---- banjir ------------------------------------------------------------------------------------------
  const diGang = (z) => { const l = L(); l.asal.set(0, 0, z); l.hadap = 0; l.pusat = [0, 0, z]; }, luar = { luar: true, jam: 2.2, cahaya: 1.5 };
  function banjir() {
    diGang(-14); const g = isiGrup(), riak = air(g, .24), rintik = hujan(g, 220, 3.4, 4, 14, 0, 0, -14), p = salin(hero, scene), kakek = orang('kakek'), l = [orang('sum'), orang('rt'), orang('dodi')].filter(Boolean); letak(p, .2, -19, 0); if (kakek) { duduk(kakek, -.5, -11.4, PI * .8); kursi(g, ...bawah(kakek), 0); } l.forEach((o, i) => letak(o, [.6, -.45, .35][i], [-9, -6.6, -4.4][i], 0)); let t = 0;
    L().gerak = (dt) => { t += dt; riak(dt); rintik(dt); l.forEach((o, i) => ke(o, [.6, -.45, .35][i], 2, dt, .62)); if (ke(p, .55, -13.7, dt, 1) < .2) belokKe(p, -.6, dt); semua([p, kakek, ...l], dt); }; L().pasca = () => l.forEach((o) => pose(o, 'bawa'));
    return [{ ...luar, lama: 3.4, teks: T('banjir', 0), hitam: .6, dari: [.1, 1.5, -16.8], ke: [.05, 1.6, -15.6], lihat: [0, .55, -8], fov: [56, 52] }, { ...luar, lama: 3, teks: T('banjir', 1), dari: [.3, 1.3, -13.0], ke: [.15, 1.25, -12.75], lihat: [-.5, .85, -11.4], fov: [46, 41], rasa: rasa([kakek, 'cemas', 1, null]) }, { ...luar, lama: 2.6, teks: T('banjir', 2), wajah: [p, [.3, .03, 1.1], [.2, .02, .9]], rasa: rasa([p, 'cemas', 1, null]) }];
  }
  function menggendong() {
    diGang(-14); const g = isiGrup(), riak = air(g, .26), rintik = hujan(g, 220, 3.4, 4, 14, 0, 0, -11), p = salin(hero, scene), kakek = orang('kakek'); letak(p, 0, -16, 0); if (kakek) { kakek.object.traverse((o) => { if (/tongkat|cane|stick/i.test(o.name) || /tongkat|cane|stick/i.test(o.material?.name ?? '')) o.visible = false; }); kakek.ride(p.object, 'RidePillion'); kakek.object.position.set(0, .14, -.2); kakek.object.rotation.set(.3, 0, 0); }
    L().gerak = (dt) => { riak(dt); rintik(dt); ke(p, 0, -2, dt, .5); p.update(dt); if (kakek) { kakek.update(dt); kakek.object.position.set(0, .14, -.2); kakek.object.rotation.set(.3, 0, 0); } }; L().pasca = () => { bungkuk(p, .1); for (const [sisi, a] of [['Right', -1], ['Left', 1]]) { raih(p, sisi, [a * .23, .98, -.08], [a * .5, -.6, -1]); genggam(p, sisi, [-a * .8, .1, -.6], [0, 1, 0], [.5, .6, .5, .3]); } if (kakek) { p.object.updateMatrixWorld(true); kakek.object.updateMatrixWorld(true); const di = (x, y, z) => kakek.object.worldToLocal(p.object.localToWorld(V(x, y, z))).toArray(); raih(kakek, 'Right', di(-.15, 1.32, .12), [-1, -.4, -.2]); genggam(kakek, 'Right', [.3, -.75, .6], [0, -.4, -1], [.4, .5, .4, .2]); /* tongkatnya menyatu dengan tangan kiri: tegak di samping */ raih(kakek, 'Left', di(.42, 1.1, .02), [1, -.6, -.3]); genggam(kakek, 'Left', [0, -.2, 1], [-1, 0, 0], [1.1, 1.2, 1.1, .6], .5); } };
    const z = () => p.position.z; return [{ ...luar, lama: 3.6, teks: T('banjir-bantu', 0), dari: () => [1.0, 1.65, z() + 2.7], lihat: () => [0, 1.15, z()], fov: [48, 44], rasa: rasa([p, 'tahan', 1, null], [kakek, 'cemas', .8, null]) }, { ...luar, lama: 3, teks: T('banjir-bantu', 1), dari: () => [.95, 1.75, z() + 1.45], lihat: () => [0, 1.6, z() - .1], fov: [46, 42], pudar: .6, rasa: rasa([p, 'tahan', 1, null], [kakek, 'haru', 1, null]) }];
  }
  function selamatkan() {
    const [s, g] = ruang(3.2, 3.2, '#d9d2c0', '#a9a296', .8, 'kos'); L().gelapkan = true; L().jam = 2.3; lemari(g, -.75, -1.3, 0); isiKos(g, 3.2, 3.2, { tanpa: 'kipas galon' }); taruhPerabot(g, 'kipas-berdiri', 1.28, .005, -1.28, -.5, .95); const a = taruh(g, new THREE.PlaneGeometry(3.2, 3.2).rotateX(-PI / 2), cat('#5d5a48', { roughness: .06, transparent: true, opacity: .8 }), 0, .1, 0), p = salin(hero, s), isi = [koper(g, .3, .1, .75), dus(g, .95, .1, .2)]; letak(p, .7, .2, 0); let t = 0;
    L().gerak = (dt) => { t += dt; a.position.y = .1 + min(.08, t * .012) + sin(t * 2) * .004; const n = t < 3.4 ? 0 : 1, u = n ? t - 3.4 : t; if (u < .9) { ke(p, .45, .3, dt, .7); } else if (ke(p, -.7, -.72, dt, .7) < .15) belokKe(p, PI, dt); const d = isi[n]; if (u > .7 && u < 2.8 && d.parent !== p.object) { p.object.add(d); d.position.set(0, .9, .38); d.rotation.set(0, 0, 0); } if (u >= 2.6 && d.parent === p.object) { g.add(d); d.position.set(-1 + n * .5, 1.51, -1.25); d.rotation.set(0, 0, 0); } p.update(dt); };
    L().pasca = () => { if (isi.some((d) => d.parent === p.object)) pose(p, 'bawa'); }; return [{ lama: 3.4, teks: T('banjir-sendiri', 0), hitam: .4, dari: [1.35, 1.8, 1.4], ke: [1.15, 1.7, 1.2], lihat: [-.2, .85, -.6], fov: [58, 54], rasa: rasa([p, 'cemas', .9, null]) }, { lama: 3, teks: T('banjir-sendiri', 1), dari: [.35, 1.65, -1.35], ke: [.3, 1.6, -1.2], lihat: [-.35, 1.25, -.2], fov: [58, 54], pudar: .6, rasa: rasa([p, 'cemas', 1, V(3, 1.4, 1)]) }];
  }
  function gerobakBanjir(nama = 'banjir-gerobak') {
    const banjirnya = nama === 'banjir-gerobak'; diGang(-14); const g = isiGrup(), gerak = banjirnya ? [air(g, .24), hujan(g, 220, 3.4, 4, 14, 0, 0, -11)] : [], G = gerobakKosong(); G.visible = true; G.scale.setScalar(.72); g.add(G); const p = salin(hero, scene), l = banjirnya ? [orang('sum'), orang('lastri')].filter(Boolean) : [orang('rompal'), orang('codet')].filter(Boolean), warganya = banjirnya ? [] : [orang('sum'), orang('kakek'), orang('tini')].filter(Boolean); letak(p, 0, -16, 0);
    for (const [x, z] of [[-.3, -.5], [.25, -.1], [-.15, .45]]) dus(G, x, .68, z, x * 3); if (!banjirnya) { taruh(G, new THREE.CylinderGeometry(.16, .16, .55, 20), cat('#4f8f4a'), .35, .95, .5); kotak(G, .7, .44, .09, cat('#14171c', { roughness: .25 }), -.05, 1.15, -.3); } l.forEach((o, i) => letak(o, i ? -.85 : .85, -14.4 + i * .5, 0)); warganya.forEach((o, i) => letak(o, i % 2 ? 1 : -1, -13.4 + i * 1.5, i % 2 ? -PI / 2 : PI / 2));
    L().gerak = (dt) => { for (const f of gerak) f(dt); ke(p, 0, -3, dt, .42); l.forEach((o, i) => ke(o, i ? -.85 : .85, -2, dt, .42)); semua([p, ...l], dt); warganya.forEach((o) => { o.move(0, 0); belokKe(o, Math.atan2(p.position.x - o.position.x, p.position.z - o.position.z), dt); o.update(dt); }); G.position.set(0, 0, p.position.z + 1.55); G.rotation.y = PI; }; L().pasca = () => pose(p, 'dorong'); const z = () => p.position.z, q = banjirnya ? luar : { ...luar, jam: 20.5 };
    return [{ ...q, lama: 3.6, teks: T(nama, 0), dari: () => [.7, 1.75, z() + 4.4], lihat: () => [0, .85, z() + .7], fov: [50, 46], rasa: rasa([p, 'tahan', 1, null], ...l.map((o) => [o, banjirnya ? 'sedih' : 'jail', 1, null])) }, { ...q, lama: 3, teks: T(nama, 1), ...(warganya.length ? { wajah: [warganya[1] ?? warganya[0], [.36, .03, 1.1], [.28, .02, .95]] } : { dari: () => [.55, 1.7, z() + 1.7], lihat: () => [0, 1.45, z()], fov: [40, 36] }), pudar: .6, rasa: rasa([p, 'tahan', 1, null], ...warganya.map((o) => [o, 'sedih', 1, p])) }];
  }

  // ---- Dodi --------------------------------------------------------------------------------------------
  /** Kamar Dodi: kasur di lantai, poster, baju berserakan, gelas mi, dan rokok. kosong: barangnya sudah habis, tinggal kasur dan bekasnya. */
  function kamarDodi(jam, kosong = false) {
    const [s, g] = ruang(3.2, 3.2, '#c3cbd0', '#a59d90', .92, 'dodi'); L().jam = jam; L().gelapkan = true; ranjang(g, -1, -.5, { atas: .18, l: 1, kepala: false, sprei: ['#5d6f86', '#d7dde4'], selimut: kosong ? null : '#5a3f63' }); kotak(g, .6, .025, .42, kayu('#a87b4c'), .3, .3875, -1.3); for (const a of [-.27, .27]) kotak(g, .03, .375, .38, kayu('#8f6840'), .3 + a, .1875, -1.3); kotak(g, .54, .02, .36, kayu('#8f6840'), .3, .13, -1.3);
    if (kosong) { for (const [z, l, t] of [[-.75, .42, .56], [.35, .5, .36]]) taruh(g, new THREE.PlaneGeometry(l, t).rotateY(PI / 2), cat('#d6dbdc', { roughness: 1 }), -1.591, 1.6, z).castShadow = false; for (const z of [-.05, .75]) taruh(g, new THREE.CylinderGeometry(.004, .004, .05, 8).rotateZ(PI / 2), cat('#6a6f74'), -1.575, 1.8, z); for (let i = 0; i < 3; i++) { const k = taruh(g, new THREE.IcosahedronGeometry(.035, 1), cat('#efece2'), -.2 + i * .37, .03, .1 + (i * 7 % 3) * .28); k.scale.set(1, .8, 1.1); } return [s, g]; }
    gantung(g, 'band', .42, .56, -1.592, 1.6, -.75, PI / 2, GAMBAR.band, null); gantung(g, 'bola', .34, .44, -.55, 1.62, -1.592, 0, GAMBAR.bola, null); isiKos(g, 3.2, 3.2, { tanpa: 'gambar' });
    for (const [x, z, w] of [[-.18, -1.1, '#d8c04a'], [.42, -1.34, '#c8473a'], [.5, -1.2, '#c8473a']]) { const atas = x > 0, y = atas ? .4 : .01; taruh(g, new THREE.CylinderGeometry(.045, .034, .1, 22), cat('#f4f1e8', { roughness: .5 }), x, y + .05, z); taruh(g, new THREE.CylinderGeometry(.0462, .038, .05, 22), cat(w, { roughness: .5 }), x, y + .055, z); }
    taruh(g, new THREE.CylinderGeometry(.05, .04, .025, 22), cat('#6f7f86', { roughness: .3 }), .06, .4125, -1.2); for (let i = 0; i < 4; i++) { const r = taruh(g, new THREE.CylinderGeometry(.004, .004, .035, 8).rotateZ(PI / 2), cat('#f1ede2'), .05 + cos(i * 2) * .02, .43, -1.2 + sin(i * 2) * .02); r.rotation.y = i * 1.3; }
    for (const [x, z, w, h] of [[.15, -.35, '#3f5a78', .4], [.62, -.75, '#8a4a3a', 1.4]]) { const geo = new THREE.PlaneGeometry(.46, .4, 14, 12).rotateX(-PI / 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .018 + max(0, sin(p.getX(i) * 13 + z * 9) * cos(p.getZ(i) * 11)) * .055 * (1 - (p.getX(i) / .23) ** 2) * (1 - (p.getZ(i) / .2) ** 2)); geo.computeVertexNormals(); taruh(g, geo, cat(w, { roughness: 1, side: THREE.DoubleSide }), x, 0, z).rotation.y = h; }
    return [s, g];
  }
  function slot() {
    const [s, g] = kamarDodi(1); L().redup = .35; const d = orang('dodi', s), p = salin(hero, s); if (!d) return []; duduk(d, -.78, -.35, PI / 2); d.position.y -= .22; const hp = ponsel(), sinar = new THREE.PointLight('#ffb43a', 1.3, 2.6, 1.6); d.object.add(hp, sinar); sinar.position.set(0, .95, .5); kotak(g, .07, .035, .07, cat('#8a1f33', { roughness: .4 }), .25, .42, -1.2); const tutup = kotak(g, .07, .035, .012, cat('#8a1f33', { roughness: .4 }), .25, .45, -1.24); tutup.rotation.x = -.5; letak(p, 1.2, 1.2, -PI * .75); let t = 0; const W = ['#ffb43a', '#ff4a5e', '#4ae0ff', '#ffe95a', '#b05cff'];
    L().gerak = (dt) => { t += dt; const c = W[floor(t * 6) % 5]; hp.layar.color.set(c); sinar.color.set(c); d.update(dt); p.move(0, 0); p.update(dt); }; L().pasca = () => { pose(d, 'ponsel'); pegangPipih(d, 'Right', hp, .02, .06); };
    return [{ lama: 3.2, teks: T('slot', 0), hitam: .6, dari: [1.35, 1.7, .5], ke: [1.0, 1.5, .3], lihat: [-.6, .75, -.45], fov: [54, 48], rasa: rasa([d, 'cemas', .7, null]) }, { lama: 3, teks: T('slot', 1), wajah: [d, [.34, .0, .95], [.24, .0, .8]], rasa: rasa([d, 'kecut', 1, V(-.1, .7, -.35)]) }];
  }
  function slotTemani() {
    const [s] = kamarDodi(1); const d = orang('dodi', s), p = salin(hero, s); if (!d) return []; duduk(d, -.78, -.7, PI / 2); duduk(p, -.78, .1, PI / 2); d.position.y -= .22; p.position.y -= .22; let t = 0; L().gerak = (dt) => { t += dt; L().jam = 1 + min(1, t / 6.4) * 4.6; d.update(dt); p.update(dt); }; L().pasca = () => { bungkuk(d, min(.3, max(0, t - 3) * .15)); pose(d, 'dorong', .8); };
    return [{ lama: 3.4, teks: T('slot-temani', 0), hitam: .5, dari: [1.4, 1.35, .3], ke: [1.1, 1.25, .1], lihat: [-.7, .7, -.3], fov: [52, 47], rasa: rasa([d, 'kecut', 1, null], [p, 'biasa', 1, d]) }, { lama: 3.2, teks: T('slot-temani', 1), dari: [.75, 1.1, -.9], ke: [.55, 1.05, -.8], lihat: [-.7, .8, -.45], fov: [44, 40], pudar: .8, rasa: rasa([d, 'sedih', 1, null], [p, 'tahan', .8, d]) }];
  }
  function dodiKosong() {
    const [s, g] = kamarDodi(8, true), p = salin(hero, s), t0 = orang('tini', s), k = kertas(.24, .3); L().gelapkan = false; k.position.set(-.1, 1.5, -1.585); k.rotation.z = -.05; g.add(k); for (let i = 0; i < 5; i++) { const b = kotak(g, .13, .004, .006, cat('#33384a'), -.1, 1.58 - i * .035, -1.58); b.rotation.z = -.05; } const daun = kotak(g, .85, 2, .045, cat('#3f7f6a', { roughness: .5 }), 1.42, 1, -.05, PI * .42); void daun; letak(p, .75, 1.1, PI); if (t0) letak(t0, 1.3, 1.5, PI); let t = 0;
    L().gerak = (dt) => { t += dt; if (ke(p, t < 3.6 ? .55 : -.7, t < 3.6 ? .1 : -.4, dt, .5) < .15) belokKe(p, PI, dt); p.update(dt); if (t0) { t0.move(0, 0); t0.update(dt); } }; L().pasca = () => { if (t > 4) pose(p, 'ulur', min(1, t - 4)); };
    return [{ lama: 3.2, teks: T('dodi-kosong', 0), hitam: .5, dari: [.1, 1.85, 1.5], ke: [0, 1.75, 1.4], lihat: [-.1, .55, -.9], fov: [68, 64], rasa: rasa([p, 'cemas', 1, null], [t0, 'cemas', 1, null]) }, { lama: 3.2, teks: T('dodi-kosong', 1), dari: [.75, 1.6, .15], ke: [.55, 1.58, -.1], lihat: [-.1, 1.48, -1.58], fov: [44, 38] }];
  }
  /** Di depan toilet umum terminal yang sebenarnya, di bangku tempat Dodi menunggu pemain. */
  function dodiTerminal() {
    const [x, z] = TOILET.bangku, d = orang('dodi'), p = salin(hero, scene), pusat = [x, 0, z + 2]; if (!d) return []; L().asal.set(x, 0, z + 2); duduk(d, x, z, 0); letak(p, x + 3.6, z + 4.6, -PI * .75); let t = 0;
    L().gerak = (dt) => { t += dt; condongkan(d, 0); d.update(dt); if (ke(p, x + .55, z + 1.35, dt, .6) < .15) belokKe(p, Math.atan2(-.55, -1.35), dt); p.update(dt); }; L().pasca = () => { condongkan(d, .3); for (const [sisi, x] of [['Right', -1], ['Left', 1]]) { raih(d, sisi, [x * .05, .62, .47], [x, -.5, -.2]); genggam(d, sisi, [-x * .5, -.35, 1], [-x, -.2, -.3], [.6, .7, .5, .2]); } };
    return [{ lama: 4, teks: T('dodi-terminal', 0), hitam: .5, pusat, cahaya: 1.1, dari: [x - 2.1, 1.65, z + 4.6], ke: [x - 1.5, 1.55, z + 3.9], lihat: [x + 1.0, 1.15, z], fov: [56, 50], rasa: rasa([d, 'sedih', 1, null], [p, 'cemas', 1, d]) }, { lama: 3, teks: T('dodi-terminal', 1), pusat, cahaya: 1.2, wajah: [d, [-.32, .02, 1], [-.22, .02, .82]], rasa: rasa([d, 'sedih', 1, null]) }];
  }

  // ---- atap bocor, setoran, dan warung -----------------------------------------------------------------
  function bocor() {
    const [s, g] = ruang(3.2, 3.2, '#e0d7c0', '#c9b9a4', .8, 'kos'); L().jam = 20.5; L().gelapkan = true; ranjang(g, -.95, -.5, { atas: .36, l: 1 }); isiKos(g, 3.2, 3.2); const tetes = Array.from({ length: 14 }, () => taruh(g, new THREE.SphereGeometry(.013, 8, 6).scale(1, 2.2, 1), cat('#cfe6f2', { roughness: .05 }), 0, 0, 0)), noda = taruh(g, new THREE.CircleGeometry(.3, 24).rotateX(PI / 2), cat('#8d8468', { transparent: true, opacity: .6 }), -.8, 2.795, -.3); noda.castShadow = false;
    const ember = new THREE.Group(); taruh(ember, new THREE.CylinderGeometry(.16, .12, .26, 24, 1, true), cat('#c8332b', { side: THREE.DoubleSide, roughness: .4 }), 0, .13, 0); taruh(ember, new THREE.CylinderGeometry(.12, .12, .01, 20), cat('#c8332b'), 0, .01, 0); const isi = taruh(ember, new THREE.CircleGeometry(.14, 24).rotateX(-PI / 2), cat('#a9cbd8', { roughness: .05 }), 0, .06, 0); g.add(ember); const p = salin(hero, s); letak(p, .9, .9, -PI * .6); let t = 0;
    L().gerak = (dt) => { t += dt; const taruhnya = t > 2.4; if (!taruhnya) { if (ember.parent !== p.object) { p.object.add(ember); ember.position.set(0, .82, .34); } } else if (ember.parent !== g) { g.add(ember); ember.position.set(-.8, .36, -.3); } isi.position.y = taruhnya ? .06 + min(.16, (t - 2.4) * .04) : .06; if (ke(p, -.12, -.2, dt, .6) < .15) belokKe(p, -PI / 2, dt); p.update(dt); tetes.forEach((b, i) => { const u = (t * 1.5 + i / 14) % 1; b.position.set(-.8 + sin(i * 9) * .07, 2.75 - u * u * 2.35, -.3 + cos(i * 7) * .07); }); };
    L().pasca = () => { if (t < 2.5) pose(p, 'bawa'); }; return [{ lama: 3.2, teks: T('bocor', 0), hitam: .5, dari: [1.4, 1.5, 1.35], ke: [1.2, 1.45, 1.15], lihat: [-.6, 1.05, -.4], fov: [60, 55], rasa: rasa([p, 'cemas', 1, null]) }, { lama: 3, teks: T('bocor', 1), dari: [.4, 1.3, .75], ke: [.2, 1.2, .55], lihat: [-.75, .6, -.3], fov: [48, 43], rasa: rasa([p, 'tahan', 1, V(-.8, 2.7, -.3)]) }];
  }
  function setoran() {
    const [s, g] = jalanan(23), rintik = hujan(s, 420, 11, 5, 9), mobil = alat('mobil-keluarga'); if (!mobil.children.length) kotak(mobil, 1.7, 1.4, 4.2, cat('#23262d'), 0, .7, 0); mobil.position.set(.4, 0, -1.7); mobil.rotation.y = PI / 2; g.add(mobil); const r = orang('rompal', s), p = salin(hero, s); if (!r) return []; for (const [x, z] of [[-3.65, -1.0], [-3.6, -1.68]]) { taruh(g, new THREE.CylinderGeometry(.29, .29, .88, 28), cat('#2f5f8d', { roughness: .5 }), x, .44, z); for (const y of [.28, .6]) taruh(g, new THREE.TorusGeometry(.292, .012, 8, 28).rotateX(PI / 2), cat('#274f76'), x, y, z); }
    const tas = new THREE.Group(); kotak(tas, .4, .26, .2, cat('#22252b', { roughness: .9 }), 0, 0, 0); kotak(tas, .18, .02, .03, cat('#111'), 0, .15, 0); const hp = ponsel(); hp.layar.color.set('#c8443a'); p.object.add(hp); letak(r, 3.4, .5, -PI / 2); letak(p, -4.3, -1.0, PI * .46); let t = 0;
    L().gerak = (dt) => { t += dt; rintik(dt); if (ke(r, .55, -.35, dt, .75) < .16) belokKe(r, PI, dt); r.update(dt); const kasih = t > 5.4; if (!kasih) { if (tas.parent !== r.object) { r.object.add(tas); tas.position.set(-.3, .72, .1); } } else if (tas.parent === r.object) { g.add(tas); tas.position.set(.55, 1.08, -.62); } if (kasih) tas.position.z = max(-1.5, tas.position.z - dt * .35); p.move(0, 0); p.update(dt); };
    L().pasca = () => { bungkuk(p, .1); merekam(p, hp, 1.4); if (t > 4.4 && t < 6.4) pose(r, 'ulur'); bungkuk(r, t > 4.4 ? .15 : 0); };
    return [{ lama: 3.4, teks: T('setoran', 0), hitam: .6, dari: [-6.3, 1.8, -.1], ke: [-6.0, 1.7, -.2], lihat: [1.2, .85, -.5], fov: [50, 46] }, { lama: 3.4, teks: T('setoran', 1), dari: [-1.7, 1.6, .75], ke: [-1.35, 1.55, .6], lihat: [.7, 1.1, -.65], fov: [48, 42], rasa: rasa([r, 'senyum', .7, null]) }, { lama: 3, teks: T('setoran', 2), dari: [-2.0, 1.45, -.1], ke: [-2.2, 1.42, -.2], lihat: [-4.2, 1.1, -1.05], fov: [46, 42], pudar: .6, rasa: rasa([p, 'cemas', 1, r]) }];
  }
  /** Di warung Bu Tini yang asli: dia di belakang mejanya, Bang Rompal di depannya. Tepi mejanya di x -.24, lantainya .09, dan mejanya setinggi .9. */
  function warung(jatuh) {
    const [s, g] = jalanan(11, 'warung'), Y = .09, M = .9, TEPI = -.2, Z = -1.86; for (const [x, z, w] of [[-.02, -2.2, '#e0c26a'], [.13, -2.05, '#a3492c'], [.14, -2.27, '#d9a86a']]) stoples(g, x, M, z, w); const S = stoples(g, .06, M, Z), ti = orang('tini', s), r = orang('rompal', s), p = salin(hero, s); if (!ti || !r) return [];
    letak(ti, .68, -2.02, -PI / 2, Y); letak(r, -.6, Z - .16, PI / 2, Y); letak(p, -2.0, -.6, -.21); p.object.visible = jatuh; let t = 0; const pecahan = Array.from({ length: 22 }, (_, i) => { const b = kotak(g, .03 + i % 4 * .012, .004, .025 + i % 3 * .014, cat('#dcebf0', { transparent: true, opacity: .75, roughness: .05 }), 0, 0, 0, i * 2.3); b.visible = false; return b; }), remah = Array.from({ length: 26 }, (_, i) => { const b = taruh(g, new THREE.SphereGeometry(.014, 8, 6), cat('#c98a3a'), 0, 0, 0); b.scale.set(1.3, .6, 1); b.visible = false; b.rotation.y = i; return b; });
    const JATUH = 3.7, geser = () => (jatuh ? .02 + (TEPI - .02) * THREE.MathUtils.smoothstep(t, 2.6, JATUH) - max(0, t - JATUH) * .55 : .06 + (TEPI - .06) * THREE.MathUtils.smoothstep(t, .7, 2.7)), di = V();
    L().gerak = (dt) => {
      t += dt; ti.move(0, 0); r.move(0, 0); semua([ti, r], dt); const u = jatuh ? max(0, t - JATUH) : 0; S.position.x = geser();
      if (u) { S.position.y = max(Y, M - u * u * 4.9); S.rotation.z = u * 4; if (S.position.y <= Y + .02) { S.visible = false; [...pecahan, ...remah].forEach((b, i) => { b.visible = true; const a = i * 2.4, j = .04 + (i * 7 % 23) * .014; b.position.set(-.4 + sin(a) * j, Y + (i < 22 ? .006 : .01), Z + cos(a) * j); }); } }
      if (jatuh) { ke(p, -3.0, 4, dt, .55); napak(p); p.position.y -= s.position.y; } else p.move(0, 0); p.update(dt);
    };
    L().pasca = () => {      // telapaknya menempel di badan stoplesnya selama didorong, jadi stoplesnya memang bergerak karena tangannya
      bungkuk(r, .12); if (S.visible && S.rotation.z < .3) { r.object.updateMatrixWorld(true); S.getWorldPosition(di).add(V(jatuh ? .1 : .085, .13, .0)); r.object.worldToLocal(di); raih(r, 'Right', [di.x - .02, di.y, di.z - .06], [-1, -.5, -.2]); genggam(r, 'Right', [.75, .1, .5], [.2, 0, -1], [.25, .35, .3, .2]); }
      pose(ti, 'dada', jatuh ? 1 : min(1, t * .8));
    }; const n = jatuh ? 'pecah' : 'stoples', T0 = () => V(S.position.x, S.position.y + .1, S.position.z).add(s.position);
    return jatuh ? [{ lama: 2.4, teks: T(n, 0), dari: () => [p.position.x + .35, 1.62, p.position.z + 1.75], ke: () => [p.position.x + .3, 1.58, p.position.z + 1.5], lihat: () => [p.position.x + .28, 1.42, p.position.z], fov: [44, 41], rasa: rasa([p, 'tahan', 1, null]) }, { lama: 3.2, teks: T(n, 1), dari: [-1.75, 1.75, -.75], ke: [-1.6, 1.7, -.9], lihat: [-.3, .72, -1.9], fov: [62, 58], pudar: .6, rasa: () => [[ti, 'sedih', 1, T0()], [r, 'jail', 1, ti]] }]
      : [{ lama: 3.4, teks: T(n, 0), dari: [-1.25, 1.55, -.35], ke: [-1.1, 1.5, -.52], lihat: [-.02, 1.27, -1.95], fov: [55, 50], rasa: () => [[r, 'jail', 1, ti], [ti, 'cemas', 1, T0()]] }, { lama: 2.8, teks: T(n, 1), wajah: [ti, [-.32, .03, 1.05], [-.24, .02, .9]], rasa: () => [[ti, 'sedih', 1, r]] }];
  }

  // ---- rapat dan malam penagihan -----------------------------------------------------------------------
  function rapat() {
    const [s, g] = ruang(4.4, 4, '#d3c7a8', '#9f978a', 1.2, 'rumah'); lemari(g, -1.1, -1.72, 0, { l: 1.1, t: 1.6 }); gantung(g, 'foto', .62, .46, -.02, 1.8, -1.99, 0, GAMBAR.foto); gantung(g, 'kalender', .34, .48, -2.19, 1.7, .2, PI / 2, GAMBAR.kalender, null); taruhPerabot(g, 'lidah-mertua', 1.85, 0, -1.65, .4, 1); L().jam = 21; L().gelapkan = true; L().redup = .12; const l = ['rt', 'tini', 'sum', 'yanto', 'lastri'].map((id) => orang(id, s)).filter(Boolean), p = salin(hero, s), semuanya = [p, ...l]; semuanya.forEach((o, i) => { const a = i / semuanya.length * PI * 2; duduk(o, sin(a) * 1.0, cos(a) * 1.0, a + PI); kursi(g, ...bawah(o)); }); taruh(g, new THREE.CylinderGeometry(.14, .16, .4, 20), kayu('#8a6238'), 0, .2, 0); taruh(g, new THREE.CylinderGeometry(.022, .024, .12, 14), cat('#f4efe0'), 0, .46, 0);
    const api = new THREE.Mesh(new THREE.SphereGeometry(.014, 10, 10).scale(1, 2.1, 1), new THREE.MeshBasicMaterial({ color: '#ffd27a' })), sinar = new THREE.PointLight('#ff9e42', 2.6, 6, 1.3); api.position.set(0, .55, 0); sinar.position.set(0, .8, 0); sinar.castShadow = true; g.add(api, sinar); let t = 0, n = -1;
    L().gerak = (dt) => { t += dt; sinar.intensity = 2.5 + sin(t * 11) * .18 + sin(t * 23) * .1; api.scale.y = 1 + sin(t * 13) * .12; const k = 1 + floor(t / 1.6) % l.length; if (k !== n) { n = k; semuanya[k]?.talk(1.2); } semua(semuanya, dt); }; const w = l[1] ?? p;
    return [{ lama: 3.6, teks: T('rapat', 0), hitam: .7, dari: [1.6, 1.95, 1.4], ke: [1.35, 1.75, 1.2], lihat: [0, .75, 0], fov: [58, 52], rasa: rasa(...semuanya.map((o) => [o, 'cemas', .9, V(0, .55, 0)])) }, { lama: 2.8, teks: T('rapat', 1), wajah: [w, [.3, .02, .9], [.22, .02, .76]], rasa: rasa([w, 'sedih', 1, p]) }, { lama: 2.4, wajah: [p, [-.3, .02, .95], [-.22, .02, .8]], rasa: rasa([p, 'tahan', 1, null]) }];
  }
  const rombongan = (g, z0) => { const r = orang('rompal'), b = [orang(['codet', 'gondrong']), orang(['gondrong', 'codet']), orang('copet')].filter(Boolean), G = gerobakKosong(); G.visible = true; G.scale.setScalar(.8); g.add(G); if (r) letak(r, 0, z0, PI); b.forEach((o, i) => letak(o, [-.75, .75, 0][i], z0 + [.7, .8, 1.3][i], PI)); G.position.set(0, 0, z0 + 2.9); return { r, b, G }; };
  function penagihan() {
    diGang(-6); const g = isiGrup(), { r, b, G } = rombongan(g, 1.2), p = salin(hero, scene); if (!r) return []; letak(p, 0, -7.6, 0); const l = new THREE.PointLight('#ffb877', 5, 8, 1.2); l.position.set(0, 1.9, 3); g.add(l);
    L().gerak = (dt) => { const z = r.position.z; for (const [o, x, d] of [[r, 0, 0], [b[0], -.75, .7], [b[1], .75, .8], [b[2], 0, 1.3]]) if (o) { if (ke(o, x, max(-3.4, z - 1) + d, dt, .42) < .3) o.move(0, 0); o.update(dt); } G.position.z = r.position.z + 2.9; l.position.z = r.position.z + 1.9; p.move(0, 0); p.update(dt); }; const q = { ...luar, jam: 20.5, cahaya: 1.35 };
    return [{ ...q, lama: 3, teks: T('penagihan', 0), hitam: .7, dari: [.35, 1.6, -10.4], ke: [.25, 1.55, -9.8], lihat: [0, 1.1, 0], fov: [50, 46] }, { ...q, lama: 3.4, teks: T('penagihan', 1), dari: () => [.5, .75, r.position.z - 2.7], lihat: () => [0, 1.15, r.position.z], fov: [52, 47], rasa: rasa([r, 'jail', 1, null], ...b.map((o) => [o, 'kecut', 1, null])) }, { ...q, lama: 3, teks: T('penagihan', 2), wajah: [p, [.32, .03, 1.1], [.22, .02, .86]], rasa: rasa([p, 'cemas', 1, r]) }];
  }
  function bongkar() {
    diGang(-6); const g = isiGrup(), { r, b } = rombongan(g, -2.6), p = salin(hero, scene), l = ['tini', 'sum', 'rt', 'yanto', 'lastri'].map((id) => orang(id)).filter(Boolean), bk = kursi(g, 0, -5.4); if (!r) return []; void bk; letak(p, 0, -5.4, 0, .45); const k = kertas(); p.object.add(k); l.forEach((o, i) => letak(o, i % 2 ? 1 : -1, -9 - i * .9, 0)); const lampu = new THREE.PointLight('#ffe2b0', 6, 9, 1.2); lampu.position.set(.6, 2.3, -4.2); g.add(lampu); let t = 0;
    L().gerak = (dt) => { t += dt; p.move(0, 0); p.update(dt); p.position.y = .45; if (floor(t / 1.4) !== floor((t - dt) / 1.4)) p.talk(1.1); l.forEach((o, i) => { if (t > 1.2 + i * .5) { if (ke(o, [-.72, .72, -.35, .38, .95][i], [-5.9, -5.8, -6.6, -6.7, -6.6][i], dt, .7) < .16) belokKe(o, 0, dt); } o.update(dt); }); [r, ...b].forEach((o, i) => { if (t > 6.6) { o.position.z += dt * .45; o.position.z = min(o.position.z, .2 + i * .4); } o.move(0, 0); o.update(dt); }); };
    L().pasca = () => { pose(p, 'buku'); pegangPipih(p, 'Left', k, .02, .08); }; const q = { ...luar, jam: 20.5, cahaya: 1.35 };
    return [{ ...q, lama: 3.2, teks: T('tagih-bongkar', 0), dari: [.75, 1.3, -3.3], ke: [.6, 1.35, -3.6], lihat: [0, 1.55, -5.4], fov: [48, 44], rasa: rasa([p, 'tahan', 1, null]) }, { ...q, lama: 3.4, teks: T('tagih-bongkar', 1), dari: [-.2, 2.05, -2.7], ke: [0, 2.0, -2.9], lihat: [0, 1.15, -6.2], fov: [54, 50], rasa: rasa(...l.map((o) => [o, 'tahan', 1, null])) }, { ...q, lama: 3, teks: T('tagih-bongkar', 2), wajah: [r, [.3, .03, 1.1], [.36, .03, 1.3]], pudar: .6, rasa: rasa([r, 'cemas', 1, null]) }];
  }
  function pergiSubuh() { diGang(-20); const p = salin(hero, scene), k = koper(p.object, -.3, .4, 0, PI / 2); letak(p, .1, -16, PI); L().gerak = (dt) => { ke(p, .1, -32, dt, .7); p.update(dt); }; L().pasca = () => jinjing(p, k); const z = () => p.position.z; return [{ ...luar, jam: 4.4, lama: 4.4, teks: T('tagih-pergi', 0), hitam: .5, dari: () => [-.5, 1.4, z() + 3.5], lihat: () => [0, .72, z() - .6], fov: [48, 44], pudar: 1, rasa: rasa([p, 'sedih', 1, null]) }]; }

  // ---- saksi dan titipan -------------------------------------------------------------------------------
  /** Di tepi Jalan Raya yang sebenarnya: motor Mas Yanto berhenti, ditabrak dari belakang, dan pemain melihatnya dari trotoar. */
  function saksi() {
    const X = TABRAKAN[0], Z = TABRAKAN[1], pusat = [X, 0, Z], g = isiGrup(), mobil = alat('mobil-keluarga'), motor = alat('motor-matic'), y = orang('yanto'), p = salin(hero, scene); if (!y) return []; L().asal.set(X, 0, Z); L().jam = 8;
    if (!mobil.children.length) kotak(mobil, 1.7, 1.4, 4.2, cat('#e9ebee'), 0, .7, 0); mobil.rotation.y = motor.rotation.y = PI / 2; g.add(mobil, motor); letak(y, X + .9, Z + .6, PI / 2); letak(p, X + 3.4, Z - 2.1, -PI * .3); let t = 0, jatuh = false; const maju = (u) => X - 9 + min(1, u / 1.1) ** .9 * 6.9;
    L().gerak = (dt) => { t += dt; const u = max(0, t - 3.2); mobil.position.set(maju(u) + min(.25, max(0, u - 1.1)), 0, Z); motor.position.set(X + .9, 0, Z); if (u > 1.05) { if (!jatuh) { jatuh = true; y.fall(); } motor.rotation.x = min(1.15, (u - 1.05) * 4); motor.position.x += min(.7, (u - 1.05) * 2); y.position.x = min(X + 1.7, y.position.x + dt * 1.2); y.position.z = min(Z + 1.4, y.position.z + dt * 1.6); } else y.move(0, 0); y.update(dt); p.move(0, 0); p.update(dt); for (const o of [y, p]) napak(o); };
    return [{ lama: 3, teks: T('saksi', 0), hitam: .5, pusat, dari: [X + 3.3, 1.5, Z + 3.5], ke: [X + 3.0, 1.45, Z + 3.2], lihat: [X + .4, .9, Z + .3], fov: [50, 46], rasa: rasa([y, 'biasa', 1, null]) }, { lama: 3, teks: T('saksi', 1), pusat, dari: [X + 3.0, 1.9, Z + 4.9], ke: [X + 2.8, 1.8, Z + 4.6], lihat: [X - .2, .7, Z + .2], fov: [56, 52] }, { lama: 2.6, teks: T('saksi', 2), pusat, wajah: [p, [.34, .03, 1.15], [.24, .02, .9]], rasa: rasa([p, 'kaget', 1, V(X + 1, .5, Z)]) }];
  }
  function tasFoto() {
    const [s, g] = ruang(3, 3, '#e0d7c0', '#c9b9a4', .82, 'kos'); isiKos(g, 3, 3, { tanpa: 'galon' }); L().jam = 21.5; L().gelapkan = true; const tas = new THREE.Group(), kain = cat('#2a3342', { roughness: .95 }); kotak(tas, .62, .03, .34, kain, 0, .015, 0); for (const [x, z, w, d] of [[0, .16, .62, .03], [0, -.16, .62, .03], [.3, 0, .03, .34], [-.3, 0, .03, .34]]) kotak(tas, w, .24, d, kain, x, .13, z); for (let i = 0; i < 12; i++) { const k = kertas(.15, .22, i % 3 ? '#fbfaf4' : '#f3d9dc'); k.rotation.set(-PI / 2 + .08 * (i % 4 - 1.5), 0, i * .5); k.position.set(-.16 + (i % 4) * .11, .16 + i * .008, -.03 + (i % 3) * .03); tas.add(k); } kotak(g, .94, .035, .58, kayu('#a87a4a'), 0, .4825, -.75); for (const x of [-.42, .42]) for (const z of [-.98, -.52]) kotak(g, .05, .465, .05, kayu('#8f6840'), x, .2325, z); kotak(g, .84, .06, .02, kayu('#8f6840'), 0, .43, -.5); tas.position.set(0, .5, -.75); g.add(tas);
    const p = salin(hero, s), hp = ponsel(), kilat = new THREE.PointLight('#fff', 0, 3, 1.4); p.object.add(hp); kilat.position.set(0, 1.25, -.4); s.add(kilat); letak(p, 0, -.12, PI); let t = 0; L().gerak = (dt) => { t += dt; p.move(0, 0); p.update(dt); kilat.intensity = t < 3.6 && t % 1.1 < .1 ? 7 : 0; }; L().pasca = () => { bungkuk(p, t < 3.8 ? .3 : .1); merekam(p, hp, 1.26); };
    return [{ lama: 3.6, teks: T('tas-foto', 0), hitam: .4, dari: [1.25, 1.85, .7], ke: [1.05, 1.75, .5], lihat: [0, 1.02, -.5], fov: [56, 50], rasa: rasa([p, 'cemas', .7, V(0, .7, -.75)]) }, { lama: 2.6, teks: T('tas-foto', 1), dari: [-.65, 1.5, -1.25], ke: [-.5, 1.48, -1.1], lihat: [0, 1.4, -.1], fov: [42, 38], rasa: rasa([p, 'kaget', .9, V(2, 1.4, 1)]) }];
  }
  const data = (pilihan) => mainkanData(pilihan, { L, salin, letak, duduk, ruang, taruh, kotak, cat, hero, warga, rasa, T: (n) => T(`data-${pilihan}`, n) });
  const jenjang = buatJenjang({ L, T, salin, letak, duduk, ruang, taruh, kotak, cat, kursi, bawah, ke, belokKe, hero, props, orang, jalanan, naikkan, milikKu, tamu, potongan });
  const bansos = buatBansos({ L, T, salin, letak, duduk, ruang, isiGrup, taruh, kotak, cat, kursi, bawah, ke, belokKe, hero, scene, props, orang, jalanan, truk });
  /** Orang yang sedang ditemui pemain di titik cerita. */
  const lawan = (s) => orang([lawanBicara?.(), 'pelamar', 'raka', 'gino'].filter(Boolean), s);
  /** Anak buah: laki-laki dewasa dari cetakan preman, tidak pernah warga biasa. */
  const geng = (n, s) => ['codet', 'gondrong', 'cepat', 'udin'].map((id) => orang(id, s)).filter(Boolean).slice(0, n);
  const mini = buatMini({ L, T, salin, letak, isiGrup, taruh, cat, hero, scene, props, orang });
  const gelap = buatGelap({ L, T, salin, letak, duduk, ruang, taruh, kotak, cat, kursi, bawah, ke, belokKe, hero, orang, jalanan, tamu, geng, keluarga, lawan, senjataku, gedung });
  const isi = {
    'gelap-ajak': gelap.ajak, 'gelap-balok': gelap.balok, 'gelap-pistol': gelap.pistol, 'gelap-buang': gelap.buang, 'gelap-pulang': gelap.pulang, 'gelap-tagih': gelap.tagih, 'gelap-ancam': gelap.ancam, 'gelap-korban': gelap.korban, 'gelap-setoran': gelap.setoran, 'gelap-wilayah': gelap.wilayah, 'gelap-anak': gelap.anak, 'gelap-khianat': gelap.khianat, 'gelap-pasar': gelap.pasar, 'gelap-dalam': gelap.dalam, 'gelap-atas': gelap.atas, 'gelap-jual': gelap.jualGang, 'gelap-rebut': gelap.rebut,
    'gelap-sandal': gelap.sandal, 'gelap-saripulang': gelap.sariPulang, 'gelap-rumahsakit': gelap.rumahSakit, 'gelap-pusara': gelap.pusara, 'beban-kabar': gelap.kabar, 'beban-jenguk': gelap.jenguk, 'beban-tawaran': gelap.tawaran, 'beban-warga': gelap.patungan, 'beban-datang': gelap.datang,
    'mini-jambret': mini.jambret, 'mini-begal': mini.begal,
    'karier-motor': jenjang.motorSendiri, 'karier-andalan': jenjang.andalan, 'karier-mobil': jenjang.mobil, 'karier-simpang': jenjang.simpang, 'karier-kantor': jenjang.kantor, 'karier-modal': jenjang.modal, 'karier-juragan': jenjang.juragan, 'karier-bebas': jenjang.bebas, 'karier-tagih': jenjang.tagih,
    bansos: bansos.datang, 'bansos-rata': bansos.rata, 'bansos-jual': bansos.jual, 'bansos-jatah': bansos.jatah,
    borgol, kepung, ronda, gerebek, usir, kunti, ketuk, rusak, banjir, 'banjir-bantu': menggendong, 'banjir-sendiri': selamatkan, 'banjir-gerobak': () => gerobakBanjir(), slot, 'slot-temani': slotTemani, 'dodi-kosong': dodiKosong, 'dodi-terminal': dodiTerminal,
    bocor, setoran, stoples: () => warung(false), pecah: () => warung(true), rapat, penagihan, 'tagih-bongkar': bongkar, 'tagih-ikut': () => gerobakBanjir('tagih-ikut'), 'tagih-pergi': pergiSubuh, saksi, 'tas-foto': tasFoto, 'data-salin': () => data('salin'), 'data-hapus': () => data('hapus'), 'data-jual': () => data('jual'),
  };
  return Object.fromEntries(Object.entries(isi).map(([k, f]) => [`kisah-${k}`, () => f().map((q) => ({ ...(L().latar ? L().gelapkan : L().menit < 330 || L().menit > 1100) && !q.luar && { cahaya: 1.6 }, ...q }))]));
}
