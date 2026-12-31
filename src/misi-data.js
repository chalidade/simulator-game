import { rp } from './data.js';
import { dapatBukti, dodiPergi } from './babak.js';
import { balapTerbuka, ingatBalap, questBalap } from './balap-data.js';
import { ingatMarkas, markasTerbuka, questMarkas } from './markas-data.js';
import { ingatAngker } from './angker-data.js';
import { ingatMakam } from './makam-data.js';
import { ingatKebakaran, kebakaranTerbuka, questKebakaran } from './kebakaran-data.js';
import { TEMPAT } from './peta.js';

// Misi seru: isi, syarat, dan akibatnya. Gerak orang-orangnya di misi.js. Tidak tahu apa-apa soal tampilan.
// s.misi.bukan: null | copet (sudah lepas dari polisi, copetnya belum) | serah | lepas | bagi
// s.misi.markas: lihat markas-data.js; s.misi.balap: lihat balap-data.js; s.misi.makam: lihat makam-data.js; s.misi.angker: lihat angker-data.js; s.misi.kebakaran: lihat kebakaran-data.js
// s.misi.kabur: jelas | lolos | tertangkap | damai. s.misi.dodi: null | bebas | tebus | biar
export const MISI = {
  uang: { imbalan: 40, bagi: 90, damai: 50, tebus: 150 }, periksa: 120, percaya: 4,
  bukan: { nama: 'Bukan Aku', jam: [7.5, 17], di: [-38, 13.4] },
  dodi: { nama: 'Jemput Dodi', jam: [18, 22.5], di: [1.2, -3.3], hari: 2, kursi: [-21.6, 44.6, Math.PI], masuk: [-38, 14.5], pulang: [.6, -2.6] },
  // tempat copet itu bersembunyi, dan ke mana dia lari
  copet: [[[57.8, 44], [-22, 82.6]], [[-14, -57.4], [62.2, -32]]],
  // lapak yang pancinya bisa dijatuhkan untuk memancing penjaga
  panci: [[-49.6, 27], [-38, 34], [-32.2, 23.5]],
};
const M = MISI, layar = (t) => ['layar', t];
export const awalMisi = () => ({ bukan: null, kabur: null, dodi: null, markas: null, markasLagi: 0, balap: null, balapLagi: 0, makam: null, makamLagi: 0, angker: null, angkerLagi: 0, kebakaran: null, hari: {}, gagal: 0, tonton: {}, mini: {} });
const dalam = ([a, b], j) => j >= a && j < b;

/** Misi yang bisa dimulai sekarang: bukan | copet | dodi | markas | balap | kebakaran, atau null. */
export function misiTerbuka(g) {
  if (kebakaranTerbuka(g)) return 'kebakaran';
  const s = g.s, q = s.misi, j = g.jam(); if (s.tamat || s.sewa.status === 'belum' || s.buron || s.lirik.n > 1 || s.curian) return null;
  if (q.bukan === 'copet') return 'copet';
  if (!q.bukan) return dalam(M.bukan.jam, j) ? 'bukan' : null;
  if (!q.dodi && s.hari >= M.dodi.hari && dalam(M.dodi.jam, j) && !s.antar && !dodiPergi(g)) return 'dodi';
  return markasTerbuka(g) ? 'markas' : balapTerbuka(g) ? 'balap' : null;
}
/** Untuk daftar quest dan peta. */
export function questMisi(g) {
  const q = g.s.misi, id = misiTerbuka(g); if (id === 'bukan') return { id, nama: M.bukan.nama, ket: 'Ada keributan di depan pasar. Orang-orang menoleh ke arahmu.', di: M.bukan.di, nanti: false };
  if (id === 'kebakaran') return { id, ...questKebakaran(g) };
  if (id === 'copet') return { id, nama: 'Kejar copet aslinya', ket: 'Cari orang berjaket hijau bertudung. Dekati pelan-pelan, lalu kejar waktu dia lari.', di: M.copet[q.gagal % 2][0], nanti: false };
  if (id === 'dodi') return { id, nama: M.dodi.nama, ket: 'Kamar Dodi terbuka dan kosong. Bu Tini melihat siapa yang membawanya.', di: M.dodi.di, nanti: false };
  if (q.dodi) return g.s.buron ? null : id === 'balap' ? questBalap(g) : questMarkas(g) ?? questBalap(g);
  return q.bukan && q.bukan !== 'copet' && !q.dodi && !g.s.buron && !dodiPergi(g) && g.jam() < M.dodi.jam[0] && g.s.hari >= M.dodi.hari ? { nama: M.dodi.nama, ket: 'Dodi tidak kelihatan sejak pagi. Tanya Bu Tini, mulai jam 18.00.', di: M.dodi.di, nanti: true } : null;
}

const catat = (g, id, hasil) => { g.s.misi[id] = hasil; g.s.misi.hari[id] = g.s.hari; };
/** Lepas dari polisi, dengan cara apa pun. Copet aslinya masih harus dicari. */
export function lepasPolisi(g, cara) { g.s.misi.kabur = cara; g.s.misi.bukan = 'copet'; }

// ---- Bukan Aku ---------------------------------------------------------------------------------------------
/** @param pilih(cara) lari | copet, dipanggil waktu percakapannya selesai */
export const dituduh = (g, pilih) => ({
  baris: [layar('Di sakumu ada dompet yang bukan milikmu. Seseorang memasukkannya waktu menabrakmu tadi.'), ['polisi', 'Isi sakunya, Mas. Pelan-pelan saja, ini sedang direkam.']],
  pilihan: [
    { t: 'Lari', aksi: () => ({ baris: [['kamu', '(kamu langsung lari)'], ['polisi', 'Woi! Berhenti!']], selesai: () => pilih('lari') }) },
    { t: '“Bukan saya, Pak. Orangnya ke sana.”', aksi: () => (g.s.nama >= M.percaya
      ? { baris: [['polisi', 'Semua juga bilang begitu.'], ['warga', 'Pak, saya kenal anak ini. Dia yang suka bantu-bantu di gang.'], ['polisi', '(menurunkan tangannya) Oh, si Tudung Hijau, ya? Dia memang sudah sering kami cari.'], layar('Nama baikmu menolongmu. Polisi percaya, dan sekarang mencari copet yang asli.')], selesai: () => { lepasPolisi(g, 'jelas'); pilih('copet'); } }
      : { baris: [['polisi', 'Ada yang kenal Mas ini?'], layar('Semua orang diam. Belum ada yang cukup mengenalmu untuk membela.'), ['polisi', 'Ikut ke pos dulu.']], pilihan: [
        { t: 'Ikut ke pos', aksi: () => { g.lewat(M.periksa); return { baris: [layar('Kamu diperiksa dua jam. Kamera pasar ternyata salah arah, jadi tidak ada rekamannya.'), ['polisi', 'Tidak ada bukti kamu mencopet. Kamu boleh pergi, tapi copet aslinya belum ketemu.']], selesai: () => { lepasPolisi(g, 'jelas'); pilih('copet'); } }; } },
        { t: 'Lari', aksi: () => ({ baris: [['polisi', 'Woi! Berhenti!']], selesai: () => pilih('lari') }) }] }) },
    { t: 'Kembalikan dompetnya, lalu minta maaf', aksi: () => ({ baris: [['kamu', 'Ini, Bu. Maaf. Bukan saya yang ambil.'], ['wati', 'Terus kenapa minta maaf?'], layar('Dompetnya kembali. Tapi orang-orang sudah merekammu, dan mengira kamu copetnya.')], selesai: () => { g.namaBaik(-1); lepasPolisi(g, 'jelas'); pilih('copet'); } }) },
  ],
});
export const tertangkap = (g, pilih, bisaLepas) => ({
  baris: [['polisi', '(terengah) Kalau tidak salah... kenapa lari?'], ['kamu', 'Karena dikejar, Pak.']],
  pilihan: [
    bisaLepas && { t: 'Lepaskan diri, lari lagi', kunci: g.s.tenaga < 25 && 'Tenagamu sudah habis', aksi: () => { g.lelah(15); return { baris: [layar('Jaketmu ditarik sampai kancingnya copot, tapi kamu berhasil lepas.')], selesai: () => pilih('lagi') }; } },
    { t: 'Ikut diperiksa', aksi: () => { g.lewat(M.periksa); g.namaBaik(-1); return { baris: [layar('Dompetnya kembali ke pemiliknya. Kamu diperiksa selama dua jam.'), ['polisi', 'Ternyata pelakunya orang lain. Kamu boleh pergi, tapi lain kali jangan lari.']], selesai: () => { lepasPolisi(g, 'tertangkap'); pilih('copet'); } }; } },
    { t: '“Bisa dibicarakan, Pak?”', harga: M.uang.damai, aksi: () => { g.bayar(M.uang.damai, 'Uang damai'); g.s.jejakKotor += 1; return { baris: [['polisi', '(melihat kiri, lalu kanan) Ya sudah. Sana, pergi.'], layar('Kamu dilepas karena menyuap polisi. Seseorang di atap warung merekam semuanya.')], selesai: () => { lepasPolisi(g, 'damai'); pilih('copet'); } }; } },
  ].filter(Boolean),
});
export const lolos = (g) => ({ baris: [layar('Kamu lolos. Polisinya sudah tidak kelihatan.'), ['udin', '(menelepon) Mas! Saya lihat dari lapak. Yang nabrak sampeyan itu si Tudung Hijau. Saya tahu tempat sembunyinya.'], ['kamu', 'Di mana?'], ['udin', 'Sudah saya tandai di petamu. Jangan bilang tahunya dari saya, ya.']], selesai: () => lepasPolisi(g, 'lolos') });
export const copetKena = (g, usai) => ({
  baris: [['copet', 'Ampun, Bang! Ampun!'], ['kamu', 'Kenapa di saku saya?'], ['copet', 'Biar Abang yang dikejar polisi, Bang. Jadi saya bisa kabur.']],
  pilihan: [
    { t: 'Serahkan ke polisi', aksi: () => { g.namaBaik(2); g.dapat(M.uang.imbalan, 'Terima kasih pemilik dompet'); catat(g, 'bukan', 'serah'); return { baris: [['polisi', 'Yang ini baru betul. Yang tadi... salah paham, ya, Mas.'], ['kamu', 'Tadi saya difoto sepuluh orang, Pak.'], ['polisi', 'Maaf, ya. Kalau nanti Mas butuh bantuan, saya jaga di pasar tiap malam.']], selesai: () => usai('Polisi pasar akan membantumu nanti') }; } },
    { t: 'Dengarkan dulu', aksi: () => ({ baris: [['copet', 'Tiga bulan saya kerja angkut barang di ruko, tapi belum dibayar. Kontrakan saya nunggak, Bang.'], layar('Tangannya gemetar. Kelihatannya dia tidak bohong.')], pilihan: [
      { t: 'Lepaskan, asal dompetnya kembali', aksi: () => { g.namaBaik(1); catat(g, 'bukan', 'lepas'); return { baris: [['copet', 'Isinya masih utuh. Sumpah, belum sempat saya hitung.'], ['copet', 'Nama saya Cepot, Bang. Saya hafal semua lorong pasar. Kalau nanti Abang butuh jalan kabur, bilang saya.']], selesai: () => usai('Cepot akan membantumu nanti') }; } },
      { t: 'Tetap ke polisi', aksi: () => { g.namaBaik(2); g.dapat(M.uang.imbalan, 'Terima kasih pemilik dompet'); catat(g, 'bukan', 'serah'); return { baris: [['copet', 'Iya, Bang. Memang salah saya.'], ['polisi', 'Soal upah, lapor ke tempat lain. Mencopetnya tetap salah.']], selesai: () => usai('Polisi pasar akan membantumu nanti') }; } }] }) },
    { t: `Minta bagian ${rp(M.uang.bagi)}`, aksi: () => { g.dapat(M.uang.bagi, 'Bagian dari dompet orang'); g.s.jejakKotor += 2; g.namaBaik(-1); catat(g, 'bukan', 'bagi'); return { baris: [['copet', '(menghitung cepat) Nah. Ternyata Abang sama saja kayak saya.'], layar('Di seberang jalan, dua preman pasar melihatmu membagi uang curian. Sekarang mereka hafal wajahmu.')], selesai: () => usai('Preman pasar sekarang hafal wajahmu') }; } },
  ],
});

// ---- Jemput Dodi -------------------------------------------------------------------------------------------
export const BANTUAN = { serah: ['Telepon polisi pasar', 'Polisi datang kalau kamu ketahuan'], lepas: ['Kabari Cepot', 'Cepot memancing satu penjaga menjauh'] };
export const dodiDibawa = (g, pilih) => ({
  baris: [['tini', 'Mas! Dodi dibawa orang. Dua. Yang satu bertato, yang satu bertopi.'], ['tini', 'Katanya cuma mau bicara soal utang. Tapi Dodi diseret, sampai kursinya ikut dibawa.'], layar('Dodi mengirim foto buram ke ponselmu. Dari karung dan atap sengnya, kamu tahu dia ditahan di pojok belakang pasar.')],
  pilihan: [
    { t: 'Jemput diam-diam', aksi: () => ({ baris: [['tini', 'Jalan pelan, jangan lari. Sembunyi di balik lapak, biar enggak ketahuan penjaganya.'], g.s.misi.bukan === 'serah' ? ['polisi', '(telepon) Saya jaga di dekat situ. Kalau kamu ketahuan, telepon saya. Saya langsung datang.'] : g.s.misi.bukan === 'lepas' ? ['copet', '(telepon) Pasar belakang? Saya hafal, Bang. Nanti saya pancing satu penjaga biar menjauh.'] : ['tini', 'Dan hati-hati. Sejak urusan dompet itu, mereka tanya-tanya soal Mas.']], selesai: () => pilih('jalan') }) },
    { t: 'Tebus utangnya', harga: M.uang.tebus, aksi: () => { g.bayar(M.uang.tebus, 'Tebusan Dodi'); g.lewat(40); g.dekat('dodi', 1); catat(g, 'dodi', 'tebus'); return { baris: [layar('Uangnya dihitung dua kali, di depan Dodi yang tidak berani melihatmu.'), ['preman', 'Utang ini lunas. Tapi bunganya belum, ya.'], ['dodi', 'Nanti gue ganti, Bro. Gue belum tahu kapan, tapi pasti gue ganti.'], layar('Kalian pulang jalan kaki. Tapi para penagih sekarang tahu kamu punya uang.')], selesai: () => pilih('tebus') }; } },
    { t: 'Bukan urusanku', aksi: () => ({ baris: [['tini', '(diam sebentar) Kalau semua orang bilang begitu, mereka makin berani.']], pilihan: [
      { t: 'Pikirkan dulu', aksi: () => ({ baris: [['tini', 'Saya di sini sampai malam.']] }) },
      { t: 'Pulang saja', aksi: () => { g.namaBaik(-1); g.dekat('dodi', -2); g.dekat('tini', -1); catat(g, 'dodi', 'biar'); return { baris: [layar('Tengah malam Dodi pulang sendiri. Dia tahu kamu tidak menolongnya, dan tidak mau menyapamu.')], selesai: () => pilih('biar') }; } }] }) },
  ],
});
export const lepaskanDodi = (g, pilih) => ({
  sesudah: 'misi-tali',
  baris: [['dodi', 'Bro? Gila lu. Lu beneran datang.'], ['kamu', 'Pelan. Bisa jalan?'], ['dodi', 'Kaki gue diikat pakai tali rafia. Bentar, gue lepasin dulu.']],
  pilihan: [
    { t: 'Pergi sekarang', aksi: () => ({ baris: [['dodi', 'Gue di belakang lu.']], selesai: () => pilih(false) }) },
    { t: 'Ambil buku penagihnya dulu', aksi: () => ({ baris: [layar('Kamu mengambil buku berisi nama orang yang berutang. Setumpuk wajan ikut jatuh, dan penjaganya mendengar.'), ['preman', 'HEI!']], selesai: () => { dapatBukti(g, 'dodi'); pilih(true); } }) },
  ],
});
export const dodiKalah = (g) => { g.pingsan(); g.s.misi.gagal++; return { baris: [['preman', 'Yang punya utang satu orang, yang babak belur dua. Pergi sana!'], layar('Mereka meninggalkanmu di depan pasar. Dodi masih di dalam. Bu Tini masih menunggu kabar.')] }; };
export function dodiPulang(g, { tumbang, buku }, usai) {
  g.namaBaik(1); g.dekat('dodi', 2); g.dekat('tini', 1); catat(g, 'dodi', 'bebas'); if (tumbang) g.s.preman.dendam ??= g.s.menit + 180;
  return { baris: [['tini', 'Ya Allah. Duduk. Dua-duanya. Tehnya gratis.'], ['dodi', 'Mereka tanya siapa yang bisa dihubungi. Gue cuma kepikiran lu.'], buku ? ['dodi', 'Di buku itu bukan cuma nama gue. Hampir satu gang punya utang ke mereka.'] : ['dodi', 'Mereka punya buku catatan utang, Bro. Hampir satu gang namanya ada di situ.'], tumbang ? ['tini', 'Mereka pasti mencari Mas. Besok jangan jalan sendirian.'] : layar('Para penagih tidak tahu siapa yang membebaskan Dodi. Jadi mereka tidak akan mencarimu.')], selesai: () => { g.istirahat(25); g.s.makan++; usai(tumbang ? 'Mereka akan mencarimu' : 'Tidak ada yang tahu itu kamu'); } };
}
export const kamarKosong = { baris: [layar('Kamar Dodi terbuka dan kosong. Kelihatannya dia dibawa paksa.'), layar('Tanya Bu Tini di warung. Mungkin dia melihat siapa yang membawanya.')] };

/** Yang diingat hari ini, untuk layar tutup hari. */
export function ingatMisi(g) {
  const q = g.s.misi, h = g.s.hari; return [
    q.hari.bukan === h && { serah: 'Orang-orang mulai menghapus video kamu dituduh mencopet.', lepas: 'Copet asli sudah mengembalikan dompet Bu Wati.', bagi: 'Uang sekolah anak Bu Wati kurang, karena kamu ikut mengambilnya.' }[q.bukan],
    q.bukan === 'copet' && 'Si Tudung Hijau belum tertangkap. Orang-orang masih mengira kamu copetnya.',
    q.hari.dodi === h && { bebas: 'Dodi selamat, dan tidur di kamar sebelah.', tebus: 'Dodi pulang. Dia janji mengganti uangmu.', biar: 'Dodi pulang sendiri malam ini, dan tidak mau menyapamu.' }[q.dodi],
    ingatMarkas(g),
    ingatBalap(g),
    ingatMakam(g),
    ingatAngker(g),
    ...ingatKebakaran(g),
  ].filter(Boolean);
}
export const tempatPasar = TEMPAT.pasar.lahan;
