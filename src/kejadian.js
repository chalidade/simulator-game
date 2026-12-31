import * as THREE from 'three';
import { buahCatur, pagarPendek, tasIbu } from './benda-kejadian.js';
import { jendelaKeJalan } from './api-dapur.js';
import { ATUR } from './data.js';
import { MOMEN, TINGKAT, alatBentuk, cariMomen } from './momen.js';
import { KEJADIAN_JALAN } from './kejadian-jalan.js';
import { KEJADIAN_LORE } from './kejadian-lore.js';
import { cariRantai, rantaiTerbuka, rantaiUsai } from './rantai.js';
import { KEJADIAN_WNI } from './kejadian-wni.js';
import { DATAR, TEGAK, keJalan, lokasi, tinggi } from './peta.js';

/**
 * Kejadian acak di jalan, dari rancangan "Kota yang hidup". tempat: kunci di peta.js atau nama jalan; jam: [dari, sampai].
 * orang: rupa orang yang tampak di sana, [rupa, geser, arah hadap]; benda: yang digambar bersama mereka, lihat main.js.
 * akibat: { menit, lelah, uang, baik, nama, jejak, makan, sehat, level, utang: [kepada, n], untung: [peluang, uang], kata: [untung, tidak], ketahuan: [peluang, nama] }.
 * Tiap kejadian hanya sekali dalam satu permainan. rutin: boleh datang lagi di hari lain, tanpa adegannya.
 * main: tantangan yang dimainkan dulu (tantangan-data.js). gagal: { jawab, akibat } kalau kalah; tanpa itu akibatnya sama dan cuma kartu hasilnya yang berbeda.
 * baik dihitung setengah: dua kali menolong baru menjadi Nama baik +1. sebut: lanjutannya, muncul di akhir hari.
 */
export const KEJADIAN_ACAK = [
  { id: 'mogok', nama: 'Motor mogok', tempat: 'Jalan Melati', jam: [7, 19], orang: [[2, 0, 0]], benda: 'motor', buka: 'Seorang bapak mendorong motor. Anaknya duduk di jok, menikmati.', pilih: [
    { main: 'dorongMotor', t: 'Bantu dorong ke SPBU', akibat: { menit: 25, lelah: 10, baik: 1 }, jawab: 'Terima kasih banyak, Mas. (ke anaknya) Bilang makasih sama Masnya.', sebut: 'Bapak yang motornya mogok menyimpan nomormu dengan nama “Mas Dorong”.' },
    { t: 'Beri uang bensin', akibat: { uang: -10, baik: 1 }, jawab: 'Sepuluh ribu? Ini cukup sampai rumah. Kalau turunannya banyak.', sebut: 'Bapak yang motornya mogok sampai rumah berkat uang bensinmu.' }] },
  { id: 'copet', nama: 'Tangan di tas orang', tempat: 'halte', jam: [7, 20], orang: [[1, -.5, 0], [3, .5, 0]], bangun: tasIbu, buka: 'Tangan seorang pemuda masuk ke tas ibu di depanmu.', pilih: [
    { main: 'kejarCopet', t: 'Teriak', akibat: { baik: 1 }, gagal: { akibat: { baik: 1, menit: 5 }, jawab: 'Copetnya lolos, tapi tas ibu itu terjatuh waktu dia lari. Uangnya masih ada.' }, jawab: 'Copet! Mana copet? (semua orang memegang dompetnya sendiri) Dia lari!', sebut: 'Seorang copet sekarang hafal wajahmu.' },
    { t: 'Senggol ibunya pelan', akibat: { baik: 1 }, jawab: '(ibunya menarik tasnya) Eh, maaf, Mas. Saya yang salah berdiri.', sebut: 'Tas seorang ibu selamat dari copet, dan dia tidak sadar kamu yang menolong.' }],
    lewat: 'Dompet ibu itu hilang dicopet. Kamu tadi melihatnya, tapi diam saja.' },
  { id: 'hajatan', nama: 'Hajatan', tempat: 'Jalan Kenanga', jam: [9, 22], orang: [[1, -1.4, 0], [0, .2, .4], [2, 1.5, -.4]], benda: 'tenda', buka: 'Tenda biru di pinggir jalan. Organ tunggal sedang cek suara, sudah dua jam.', pilih: [
    { t: 'Mampir, isi amplop', akibat: { menit: 30, uang: -20, makan: 38, baik: 1 }, jawab: 'Silakan, silakan! Teman pengantin pria? Oh, wanita? Oh, bukan dua-duanya? Silakan!', sebut: 'Kamu ikut difoto di hajatan orang yang tidak kamu kenal.' },
    { t: 'Mampir, amplopnya kosong', akibat: { menit: 30, makan: 38, ketahuan: [.4, -1], jejak: 1 }, jawab: 'Silakan! (amplopmu ditimbang dengan dua jari)', sebut: 'Yang punya hajatan tahu amplopmu kosong.' }] },
  { id: 'razia', rutin: true, nama: 'Razia surat', tempat: 'Jalan Raya', jam: [8, 17], berkendara: true, orang: [['polisi', -.8, 0]], benda: 'kerucut', siapa: 'polisi', buka: 'Polisi memberi tanda berhenti dengan sangat sopan.', pilih: [
    { t: 'Tunjukkan surat', akibat: { surat: true, menit: 5 }, jawab: 'Suratnya lengkap. Silakan jalan lagi, Mas.' },
    { t: 'Damai di tempat', akibat: { uang: -50, jejak: 1 }, jawab: 'Lho, kok tahu? Hati-hati di jalan. Besok saya di sini juga.', sebut: 'Kamu menyuap polisi waktu razia. Besok dia bisa minta lagi.' },
    { t: 'Putar balik', akibat: { level: 2, kejar: true }, jawab: '(meniup peluit, lalu mencari motornya)' }] },
  { id: 'kucing', nama: 'Pak Lurah hilang', tempat: 'gang', jam: [6, 21], orang: [[1, -.4, 1.2]], buka: 'Warga gang mencari kucing oranye yang hilang. Namanya Pak Lurah.', pilih: [
    { t: 'Ikut cari', akibat: { menit: 25, lelah: 4, baik: 1 }, jawab: 'Ketemu! Di atap! Turunnya bagaimana? Dia yang tahu, kita tunggu saja.', sebut: 'Pak Lurah tidur di depan kamarmu.' },
    { t: 'Bilang sudah ketemu', akibat: { jejak: 1 }, jawab: 'Alhamdulillah! Bubar, bubar! (tidak ada yang bertanya di mana)', sebut: 'Kucing Pak Lurah pulang sendiri. Warga tahu kamu berbohong waktu bilang sudah ketemu.' }] },
  { id: 'dompet', nama: 'Dompet jatuh', tempat: 'Jalan Raya', jam: [6, 22], orang: [], benda: 'dompet', siapa: 'layar', buka: 'Dompet tebal. Isinya Rp180 ribu dan 14 kartu diskon.', pilih: [
    { t: 'Antar ke alamat di KTP', akibat: { menit: 35, lelah: 4, uang: 20, baik: 1 }, jawab: 'Pemiliknya menghitung kartu diskonnya dulu. Lengkap. Kamu diberi dua puluh ribu.', sebut: 'Kamu mengembalikan dompet orang, dan dia berterima kasih.' },
    { t: 'Ambil uangnya', akibat: { uang: 180, jejak: 1 }, jawab: 'Uangnya kamu ambil. Dompet dan kartunya kamu tinggal di trotoar.', sebut: 'Pemilik dompet itu mencari uangnya di warung. Kamu duduk di sebelahnya.' },
    { t: 'Titip ke pos ronda', akibat: { menit: 10 }, jawab: 'Dompetnya kamu titipkan ke hansip. Dia berjanji mencari pemiliknya.', sebut: 'Dompet itu sampai ke pemiliknya, tapi uangnya tinggal separuh. Hansip pura-pura tidak tahu.' }] },
  { id: 'jatuh', nama: 'Kakek tersandung', tempat: 'puskesmas', jam: [8, 12], orang: [[2, 0, 0]], bangun: pagarPendek, buka: 'Seorang kakek jatuh di depan puskesmas. Dia berpegangan pada pagar sambil menahan sakit lututnya.', pilih: [
    { t: 'Antar masuk', akibat: { menit: 20, baik: 1 }, jawab: 'Saya enggak jatuh, ya. Saya duduknya mendadak.', sebut: 'Kakek yang jatuh sudah diobati, dan menanyakan namamu.' },
    { t: 'Panggil petugas', akibat: { menit: 5 }, jawab: 'Petugasnya datang. Setelah istirahat. Kakeknya sudah di dalam sendiri.' }] },
  { id: 'sales', nama: 'Sales alat pijat', tempat: 'terminal', jam: [10, 20], orang: [[3, 0, 0]], benda: 'meja', buka: '“Coba dulu, Mas. Gratis.” Tanganmu sudah dipegang.', pilih: [
    { t: 'Coba', akibat: { menit: 15, sehat: 1, uang: -35 }, jawab: 'Enak, kan? Pijatnya gratis. Yang bayar berhentinya, tiga puluh lima ribu.' },
    { main: 'lariSales', t: 'Lari', akibat: { lelah: 5 }, gagal: { akibat: { lelah: 5, uang: -35 }, jawab: 'Salesnya mengalungkan alat pijat itu ke lehermu. Kamu membayar Rp35 ribu supaya dia pergi.' }, jawab: 'Mas! Mas! Garansinya seumur hidup, Mas! Seumur hidup alatnya!', sebut: 'Seorang sales masih ingat wajahmu.' }] },
  { id: 'taruhan', nama: 'Catur hansip', tempat: 'gang', jam: [20, 23.5], orang: [['hansip', -.7, 1.57], ['hansip', .7, -1.57]], siapa: 'hansip', benda: 'papan', bangun: buahCatur, buka: 'Dua hansip bermain catur. Yang kalah keliling.', pilih: [
    { t: 'Main, taruhan sepuluh ribu', akibat: { menit: 30, uang: -10, untung: [.45, 20], hansip: true }, jawab: 'Menang kalah biasa. Yang penting ada yang keliling, dan bukan saya.', sebut: 'Hansip menyapamu dengan nama.' },
    { t: 'Menonton', akibat: { menit: 20 }, jawab: 'Bang Rompal selalu lewat jam segini. Buku utangnya dia setor ke bosnya sebelum jam dua belas malam. Eh, kudanya mana?', sebut: 'Kata hansip, Bang Rompal menyetor buku utangnya ke bosnya sebelum tengah malam.' }] },
  { id: 'hujan', nama: 'Hujan, neduh dulu', tempat: 'Jalan Raya', jam: [12, 20], orang: [[0, -1, 0], [2, .1, .2], [3, 1.1, -.2]], benda: 'terpal', buka: 'Hujan. Semua orang berteduh di satu terpal, termasuk yang punya payung.', pilih: [
    { t: 'Ikut neduh', akibat: { menit: 20 }, jawab: 'Katanya loket di Layanan warga itu buka, Mas. Tapi petugasnya jarang ada.' },
    { t: 'Terobos', akibat: { sehat: -1, basah: true }, jawab: 'Yang sakit nanti jangan nyalahin hujannya, ya!' }] },
  { id: 'syuting', nama: 'Bikin konten', tempat: 'pasar', jam: [10, 17], orang: [[3, -.8, .5], [0, .8, -.7]], benda: 'kamera', buka: 'Seorang pembuat video memberi pemulung seratus ribu, lalu memintanya lagi karena kameranya belum menyala.', pilih: [
    { t: 'Suruh ulang, uangnya jangan diambil lagi', akibat: { menit: 15, baik: 1 }, jawab: 'Oke, oke. Tapi Masnya minggir, ya. Mukanya kurang haru.', sebut: 'Videonya viral. Wajahmu diburamkan.' },
    { t: 'Ikut jadi pemulung', akibat: { menit: 30, uang: 30, jejak: 1 }, jawab: 'Nah, pas. Nunduk dikit. Jangan senyum, ini konten sedih.', sebut: 'Kamu jadi pemulung bohongan di video orang. Ibu menontonnya, dan mengira itu sungguhan.' }] },
  { id: 'survei', nama: 'Survei kebahagiaan', tempat: 'layanan', jam: [9, 14], orang: [[0, 0, 0]], benda: 'meja', buka: '“Dari satu sampai lima, seberapa puas Bapak? Yang bisa dipencet cuma empat dan lima.”', pilih: [
    { t: '“Lima.”', akibat: { menit: 5 }, jawab: 'Terima kasih! Ini hadiahnya, pulpen.', sebut: 'Tingkat kepuasan warga tercatat seratus persen.' },
    { t: '“Gunanya apa?”', akibat: { menit: 10, baik: 1 }, jawab: '(diam, lalu mencatat namamu) Baru kali ini ada yang tanya. Nanti saya sampaikan ke atasan.', sebut: 'Kamu berani bertanya soal survei di Layanan warga. Orang lain jadi ikut bertanya.' }] },
  { id: 'polisi_tidur', nama: 'Patungan polisi tidur', tempat: 'Jalan Tikus', jam: [16, 20], orang: [[2, -.6, .3], [1, .6, -.3]], benda: 'kaleng', buka: 'Warga mengumpulkan uang untuk polisi tidur. Sudah ada sebelas di jalan ini.', pilih: [
    { t: 'Patungan', akibat: { uang: -10, baik: 1 }, jawab: 'Terima kasih. Yang kesebelas itu dibuat karena yang kesepuluh kurang terasa.', sebut: 'Sekarang ada dua belas polisi tidur di Jalan Tikus.' },
    { t: 'Tolak', akibat: {}, jawab: 'Enggak apa-apa, Mas. Lewat sini tiap hari, kan? Hati-hati, ya.', sebut: 'Polisi tidur yang baru dibuat tepat di jalan yang sering kamu lewati.' }] },
  { id: 'nyasar', nama: 'Pendatang baru', tempat: 'terminal', jam: [6, 22], orang: [[3, 0, 0]], benda: 'koper', buka: 'Seorang pemuda dengan koper menunjukkan pesan lowongan. Ada logo bibir tersenyum.', pilih: [
    { t: 'Peringatkan dia', akibat: { menit: 15, baik: 1 }, jawab: 'Penipuan? Padahal saya sudah kasih fotokopi KTP. (diam) Untung saya belum bayar. Makasih, Bang.', sebut: 'Pemuda yang kamu peringatkan selamat dari penipuan. Sekarang dia kerja di pasar.' },
    { t: 'Tunjukkan jalannya', akibat: {}, jawab: 'Makasih, Bang! Doakan, ya!', sebut: 'Pemuda yang kamu tunjukkan jalannya kena tipu, sama seperti kamu dulu.' },
    { t: 'Antar, minta ongkos', akibat: { menit: 25, uang: 20, jejak: 1 }, jawab: 'Dua puluh ribu? Boleh. Kan sebentar lagi saya gajian.', sebut: 'Pemuda yang kamu antar kena tipu. Dia masih mengira kamu orang baik.' }] },
  ...KEJADIAN_WNI, ...KEJADIAN_JALAN, ...KEJADIAN_LORE,
];
export const cariKejadian = (id) => KEJADIAN_ACAK.find((k) => k.id === id) ?? cariRantai(id) ?? cariMomen(id);

/** Titik di trotoar tempat kejadian berlangsung, atau null kalau di situ tidak bisa. hero: [x, z] */
export function titikKejadian(k, hero, bebas, acak, letak = []) {
  if (k.titik) return { x: k.titik[0], z: k.titik[1], h: k.titik[2] };
  if (k.jendela) {      // di depan jendela rumah sungguhan; yang dipilih tidak terlalu dekat supaya pemain sempat melihat asapnya dari jauh
    const semua = jendelaKeJalan(letak, TEGAK.find((d) => d.nama === k.tempat)).filter((t) => [-1.8, -.9, 0, .9, 1.8].every((d) => bebas(t.x, t.z + d))), pas = semua.filter((t) => { const d = Math.hypot(t.x - hero[0], t.z - hero[1]); return d > 26 && d < 72; }), l = pas.length ? pas : semua; return l[Math.floor(acak() * l.length)] ?? null;
  }
  if (k.tempat === 'gang') { for (let z = -8; z > -34; z -= 1.3) if (Math.abs(z - hero[1]) > 9 && [-1.3, 0, 1.3].every((d) => bebas(-.62, z + d))) return { x: -.62, z, h: Math.PI / 2 }; return null; }
  const jalan = !k.di && [...DATAR.map((d) => ({ ...d, tegak: false })), ...TEGAK.map((d) => ({ ...d, tegak: true }))].find((j) => j.nama === k.tempat); let tegak, garis, e, s;
  if (jalan) { const maju = (acak() < .5 ? -1 : 1) * (32 + acak() * 24); tegak = jalan.tegak; e = k.luas ? -1 : acak() < .5 ? -1 : 1; garis = jalan;      // luas: butuh tempat lapang di sisi yang kena matahari
    s = tegak ? Math.max(-100, Math.min(78, hero[1] + maju)) : Math.max(-134, Math.min(134, hero[0] + maju)); }
  else { const p = k.di ?? lokasi(k.tempat).di, j = keJalan(p); tegak = j.tegak; garis = (tegak ? TEGAK : DATAR)[j.i]; e = Math.sign(p[tegak ? 0 : 1] - garis.p) || 1; s = p[tegak ? 1 : 0] + (k.tempat === 'halte' ? -5 : 5); }      // halte: trotoar tepat di sebelah baratnya
  // putaran pertama mencari tempat yang bebas tiang sampai tepi trotoar, supaya tiangnya tidak berdiri di tengah adegan
  for (const lapang of k.tempat === 'halte' ? [false] : [true, false]) for (let i = 0; i < (jalan && lapang ? 30 : 16); i++) { const a = s + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 1.6, t = garis.p + e * (garis.l / 2 + 1.5), [x, z] = tegak ? [t, a] : [a, t], [dx, dz] = tegak ? [0, 1.3] : [1.3, 0]; if ((tegak ? DATAR : TEGAK).some((q) => Math.abs(q.p - a) < q.l / 2 + 4)) continue; if (bebas(x, z) && bebas(x + dx, z + dz) && bebas(x - dx, z - dz) && (!lapang || [-1.8, -1.2, -.6, 0, .6, 1.2, 1.8].every((q) => bebas(tegak ? x - e * .95 : x + q, tegak ? z + q : z - e * .95))) && (!k.luas || [-1, -.75, -.5, -.25, .25, .5, .75, 1].every((q) => [0, .9, 1.6].every((m) => bebas(tegak ? x - e * m : x + q * k.luas, tegak ? z + q * k.luas : z - e * m))))) return { x, z, h: tegak ? -e * Math.PI / 2 : e > 0 ? Math.PI : 0 }; }
  return null;
}

/** Percakapannya. selesai(kejar) dipanggil sesudah pemain memilih. */
export function dialogKejadian(g, k, selesai) {
  const siapa = k.siapa ?? 'warga';
  return { baris: [['layar', k.buka]], pilihan: [
    ...k.pilih.map((p, i) => ({ t: p.t, main: p.main, jalur: p.jalur, harga: p.akibat.uang < 0 ? -p.akibat.uang : undefined, pokok: p.akibat.makan > 0, kunci: p.akibat.lelah && g.s.tenaga < p.akibat.lelah && 'Kamu terlalu capek', aksi: () => { const gagal = !!(p.gagal && g.coba && !g.coba.menang), { baris, kejar, ganti } = g.kejadianAcak(k, i); return { gagal, baris: ganti ? baris : [gagal ? ['layar', p.gagal.jawab] : [p.siapa ?? siapa, p.jawab], ...baris], selesai: () => selesai(kejar) }; } })),
    !k.berkendara && !k.wajibPilih && { t: 'Lewat saja', aksi: () => { g.lewatiKejadian(k); selesai(false); return k.lewat ? { baris: [['layar', k.lewat]] } : null; } }] };
}

// ---- benda di sekitar kejadian: [lebar, tinggi, dalam, x, y, z, warna]; +z menghadap jalan
const kaki = (x, z, t, w = '#6f6a62') => [.05, t, .05, x, t / 2, z, w];
const BENDA = {
  tenda: [[4.4, .06, 2.6, 0, 2.5, -.1, '#2d62b8'], [4.4, .3, .04, 0, 2.36, 1.2, '#f2c230'], ...[-2.1, 2.1].flatMap((x) => [kaki(x, 1.1, 2.5), kaki(x, -1.3, 2.5)]), [.7, .9, .4, -.6, .45, .75, '#22242a'], [.5, .7, .4, 2.3, .35, .8, '#22242a']],
  terpal: [[3.6, .05, 2, 0, 2.3, 0, '#d9762b'], ...[-1.7, 1.7].flatMap((x) => [kaki(x, .9, 2.3), kaki(x, -.9, 2.3)])],
  meja: [[.8, .05, .55, 0, .72, .45, '#8a5a34'], kaki(-.35, .25, .7), kaki(.35, .25, .7), kaki(-.35, .65, .7), kaki(.35, .65, .7), [.34, .03, .34, 0, .765, .45, '#e8dcc0']],
  papan: [[.6, .05, .5, 0, .62, 0, '#8a5a34'], kaki(0, 0, .6), [.36, .03, .36, 0, .66, 0, '#e8dcc0']],
  kaleng: [[.5, .5, .4, 0, .25, .6, '#8a5a34'], [.2, .26, .2, 0, .63, .6, '#c9302c']],
  koper: [[.42, .6, .24, .55, .34, .15, '#7a4a2b'], [.2, .12, .03, .55, .7, .15, '#22242a']],
  kamera: [kaki(.1, .9, 1.3, '#22242a'), kaki(-.1, .9, 1.3, '#22242a'), [.26, .18, .2, 0, 1.38, .9, '#15161a']],
  kerucut: [-1.6, 0, 1.6].flatMap((x) => [[.36, .04, .36, x, .02, .9, '#22242a'], [.2, .5, .2, x, .28, .9, '#e8541e'], [.21, .1, .21, x, .34, .9, '#f4f4f1']]),
  dompet: [[.2, .05, .14, 0, .03, .3, '#5b3420']],
};

/**
 * Menaruh kejadian di sekitar pemain, paling banyak ATUR.acak.maks sehari.
 * @param alat { scene, props, ramai, hari(), hero, bebas(x, z), boleh(berkendara), menyetir(), berhenti(), ajak, kabar, kejar(), rupa(nama), cetakan, acak }
 */
export function buatKejadian({ scene, props, ramai, hari, hero, bebas, boleh, menyetir, berhenti, ajak, kabar, kejar, rupa, cetakan, adeganGaib = () => null, panggung = null, lalu = () => null, kenangan = () => null, siapTampil = () => false, rumah = [], hangatkan = null, siapkan = () => {}, acak = Math.random }) {
  const bahan = new Map(), kubus = new THREE.BoxGeometry(1, 1, 1), warna = (c) => { if (!bahan.has(c)) bahan.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: .85 })); return bahan.get(c); };
  let kini = null, tik = 0;      // kini: { k, x, z, h, orang, grup, lihat, usai }
  const hujan = { visible: false };      // digambar oleh partikel.js

  function mulai(k, p) {
    const c = Math.cos(p.h), s = Math.sin(p.h), grup = new THREE.Group(); grup.position.set(p.x, tinggi(p.x, p.z), p.z); grup.rotation.y = p.h;
    if (k.benda === 'motor') for (const { geometry, material } of props['motor-matic']) { const m = new THREE.Mesh(geometry, material); m.position.set(.2, 0, .75); m.rotation.y = Math.PI / 2; m.castShadow = true; grup.add(m); }
    for (const [l, t, d, x, y, z, w] of BENDA[k.benda] ?? []) { const m = new THREE.Mesh(kubus, warna(w)); m.scale.set(l, t, d); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; grup.add(m); }
    const bentuk = k.bangun?.(alatBentuk(grup, { props, cetakan }), p); scene.add(grup); if (k.jendela) siapkan(k.id); if (k.jendela && hangatkan) { grup.visible = false; hangatkan([grup]).catch(() => {}).then(() => { grup.visible = true; }); }
    const orang = k.orang.map(([r, g, a, m = 0, gaya = 8]) => ({ diam: true, tetap: true, gaya, x: p.x + c * g + s * m, z: p.z - s * g + c * m, h: p.h + a, rupa: typeof r === 'string' ? rupa(r) : r, skala: 1, fase: 0 })); ramai.orang.push(...orang);
    kini = { k, ...p, orang, grup, bentuk, lihat: false, usai: false, tampil: false }; panggung?.mulai(k, p, grup); ikut();
  }
  /** Yang diperankan orang utuh tidak digambar lagi dari cetakannya. Tempatnya mengikuti pemerannya, supaya tetap bisa disenggol. */
  function ikut() {
    if (!panggung?.kini) return; const P = panggung.orang; for (const [i, o] of kini.orang.entries()) { const p = P.find((q) => q.n === i); o.peran = p ?? true; if (p && !o.ambil) { o.x = p.x; o.z = p.z; o.h = p.heading; const r = rupa(p.id); if (r >= 0) o.rupa = r; } }
  }
  function bubar() { if (!kini) return; panggung?.bubar(); for (const o of kini.orang) { const i = ramai.orang.indexOf(o); if (i >= 0) ramai.orang.splice(i, 1); } scene.remove(kini.grup); kini = null; hujan.visible = false; }
  const jarak = () => Math.hypot(kini.x - hero.position.x, kini.z - hero.position.z);
  /** Sesudah dipilih, orangnya tetap di sana sampai pemain menjauh. */
  const node = () => {
    const q = kini, gaib = q.k.langka === 'gaib', n = dialogKejadian(hari(), q.k, (akibat) => { q.usai = true; if (q.k.benda === 'dompet') q.grup.visible = false; if (akibat === 'gerebek') hari().digerebek(); else if (akibat) kejar(); });
    q.tampil = true; if (!panggung?.kini || q.k.rutin && hari().s.sudah.includes(q.k.id)) return n;
    // pembukanya sudah ditonton: percakapannya cukup mengulang kalimat terakhirnya, supaya pilihannya jelas
    if (!gaib && !q.dibuka) { q.dibuka = true; n.adegan = async () => { if (q.k.ingat) await kenangan({ teks: [q.k.ingat] }, q); if (await panggung.buka()) n.baris = [['layar', panggung.kalimatAkhir(q.k.buka)]]; }; }
    for (const [i, o] of n.pilihan.slice(0, q.k.pilih.length).entries()) { const { aksi } = o; o.aksi = () => { const m = aksi(); return m?.gagal ? m : m && { ...m, adegan: async () => { if (q.k.padam === i) q.bentuk?.padam(); await panggung.hasil(i); const l = panggung.kini?.naskah.lalu?.[i]; if (l) await lalu(l); if (q.k.pilih[i].ingatan) await kenangan(q.k.pilih[i].ingatan, q); } }; }; }
    return n;
  };

  /** Sekali sehari paling banyak, dan tiap momen sekali saja. Yang gaib ikut pengaturan hantu. */
  function cariMomenBaru() {
    const g = hari(), s = g.s, jam = g.jam(); if (s.momen.hari === s.hari || !boleh() || acak() > .4) return;
    let daftar = MOMEN.filter((k) => !(k.id in s.momen.temu) && !s.sudah.includes(k.id) && jam >= k.jam[0] && jam < k.jam[1] && (k.langka !== 'gaib' || s.hantu) && (!k.syarat || k.syarat(s)) && (!k.butuh || cetakan[k.butuh]));
    while (daftar.length) { let r = acak() * daftar.reduce((a, k) => a + TINGKAT[k.langka][2], 0); const k = daftar.find((q) => (r -= TINGKAT[q.langka][2]) <= 0) ?? daftar[0]; daftar = daftar.filter((q) => q !== k); const p = titikKejadian(k, [hero.position.x, hero.position.z], bebas, acak, rumah), d = p && Math.hypot(p.x - hero.position.x, p.z - hero.position.z); if (p && d < 80 && (k.dekat ? d < 6 : d > 22)) { mulai(k, p); return true; } }
  }
  /** Sambungan cerita yang sudah terbuka selalu ada di tempatnya, tidak diundi. */
  function cariRantaiBaru() {
    const g = hari(), jam = g.jam(); if (!boleh()) return; for (const k of rantaiTerbuka(g)) { if (k.id in g.s.acak.hasil || jam < k.jam[0] || jam >= k.jam[1]) continue; const p = titikKejadian(k, [hero.position.x, hero.position.z], bebas, acak, rumah), d = p && Math.hypot(p.x - hero.position.x, p.z - hero.position.z); if (p && d < 70 && d > (k.tempat === 'gang' ? 7 : 11)) { mulai(k, p); return true; } }
  }
  function cari() {
    if (cariRantaiBaru()) return;
    if (cariMomenBaru()) return; const g = hari(), s = g.s, jam = g.jam(), naik = menyetir(); if (s.acak.muncul >= ATUR.acak.maks || s.menit < s.acak.buka || !boleh() || acak() > .3) return;
    const bisa = KEJADIAN_ACAK.filter((k) => !(k.id in s.acak.hasil) && !rantaiUsai(g, k.id) && (k.rutin || !s.sudah.includes(k.id)) && !!k.berkendara === naik && jam >= k.jam[0] && jam < k.jam[1] && s.hari >= (k.hari ?? 1)), lore = bisa.filter((k) => k.lore), daftar = lore.length && acak() < .4 ? lore : bisa;
    while (daftar.length) { const [k] = daftar.splice(Math.floor(acak() * daftar.length), 1), p = titikKejadian(k, [hero.position.x, hero.position.z], bebas, acak, rumah), d = p && Math.hypot(p.x - hero.position.x, p.z - hero.position.z); if (p && d < 75 && d > (k.tempat === 'gang' ? 9 : 24)) return mulai(k, p); }
  }
  function update(dt) {
    if (kini) ikut(); else { if ((tik -= dt) < 0) { tik = 5; cari(); } return; }
    const s = hari().s, d = jarak(), k = kini.k;
    if (!kini.lihat && d < 14) { kini.lihat = true; if (k.langka) { s.momen.hari = s.hari; kabar(`Momen ${TINGKAT[k.langka][0].toLowerCase()}! Foto sebelum bubar.`, 'baik'); } else { s.acak.muncul++; s.acak.buka = s.menit + ATUR.acak.jeda; } if (k.id === 'hujan') { hujan.visible = true; kabar('Hujan turun', 'biasa'); } }
    if (kini.orang.some((o) => o.ambil)) { hari().lewatiKejadian(k); return bubar(); }       // salah satunya tertabrak
    if (d > (kini.usai || kini.lihat ? 45 : 110)) { if (kini.lihat && !kini.usai && !k.langka) { hari().lewatiKejadian(k, !kini.tampil && !k.lewat); if (k.lewat) kabar(k.lewat, 'buruk'); } return bubar(); }
    if (!kini.usai && !kini.tampil && !k.berkendara && k.langka !== 'gaib' && d < 4.6 + (k.luas ?? 0) * .5 && panggung?.kini && panggung.lengkap && siapTampil()) { ajak(node(), 'warga'); return; }      // lewat di dekatnya: adegannya mulai sendiri, sekali saja
    if (k.berkendara && !kini.usai && menyetir() && d < 8.5) { berhenti(); kini.usai = true; ajak(node(), 'polisi'); }
  }
  return { panggung, get hujan() { return !!kini && hujan.visible; }, update, bubar, momen: () => (kini?.k.langka && kini.lihat && jarak() < 16 ? { k: kini.k, x: kini.x, z: kini.z, h: kini.h, y: kini.grup.position.y } : null), mulai, uji: (id, dekat) => { const k = cariKejadian(id); return { k, t: titikKejadian(k, dekat, bebas, acak, rumah) }; }, get kini() { return kini; }, pilihan: { r: 3.8, berat: -.9, di: () => (kini && !kini.usai && !kini.k.berkendara ? kini.grup.position : null), aksi: () => (kini ? kini.k.nama : ''), siapa: 'warga', quest: () => ({ quest: `acara-${kini.k.id}`, sekali: true }), node, adegan: () => (kini?.k.langka === 'gaib' ? adeganGaib(kini) : null) }, tanda: () => (kini && kini.lihat && !kini.usai && !kini.k.berkendara ? [kini.k.nama, kini.grup.position, kini.k.benda === 'tenda' ? 2.9 : kini.k.langka ? 3.4 : 2] : null) };
}
