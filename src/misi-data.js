import { rp } from './data.js';
import { dapatBukti, dodiPergi } from './babak.js';
import { balapTerbuka, ingatBalap, questBalap } from './balap-data.js';
import { ingatMarkas, markasTerbuka, questMarkas } from './markas-data.js';
import { TEMPAT } from './peta.js';

// Misi seru: isi, syarat, dan akibatnya. Gerak orang-orangnya di misi.js. Tidak tahu apa-apa soal tampilan.
// s.misi.bukan: null | copet (sudah lepas dari polisi, copetnya belum) | serah | lepas | bagi
// s.misi.markas: lihat markas-data.js; s.misi.balap: lihat balap-data.js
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
export const awalMisi = () => ({ bukan: null, kabur: null, dodi: null, markas: null, markasLagi: 0, balap: null, balapLagi: 0, hari: {}, gagal: 0, tonton: {} });
const dalam = ([a, b], j) => j >= a && j < b;

/** Misi yang bisa dimulai sekarang: bukan | copet | dodi | markas | balap, atau null. */
export function misiTerbuka(g) {
  const s = g.s, q = s.misi, j = g.jam(); if (s.tamat || s.sewa.status === 'belum' || s.buron || s.lirik.n > 1 || s.curian) return null;
  if (q.bukan === 'copet') return 'copet';
  if (!q.bukan) return dalam(M.bukan.jam, j) ? 'bukan' : null;
  if (!q.dodi && s.hari >= M.dodi.hari && dalam(M.dodi.jam, j) && !s.antar && !dodiPergi(g)) return 'dodi';
  return markasTerbuka(g) ? 'markas' : balapTerbuka(g) ? 'balap' : null;
}
/** Untuk daftar quest dan peta. */
export function questMisi(g) {
  const q = g.s.misi, id = misiTerbuka(g); if (id === 'bukan') return { id, nama: M.bukan.nama, ket: 'Ada keributan di depan pasar. Orang-orang menoleh ke arahmu.', di: M.bukan.di, nanti: false };
  if (id === 'copet') return { id, nama: 'Kejar copet aslinya', ket: 'Jaket bertudung, warna hijau. Dekati pelan-pelan, lalu lari.', di: M.copet[q.gagal % 2][0], nanti: false };
  if (id === 'dodi') return { id, nama: M.dodi.nama, ket: 'Kamar Dodi terbuka dan kosong. Bu Tini melihat siapa yang membawanya.', di: M.dodi.di, nanti: false };
  if (q.dodi) return g.s.buron ? null : id === 'balap' ? questBalap(g) : questMarkas(g) ?? questBalap(g);
  return q.bukan && q.bukan !== 'copet' && !q.dodi && !g.s.buron && !dodiPergi(g) && g.jam() < M.dodi.jam[0] && g.s.hari >= M.dodi.hari ? { nama: M.dodi.nama, ket: 'Dodi tidak menjawab ketukan sejak pagi. Tanya Bu Tini, mulai jam 18.00.', di: M.dodi.di, nanti: true } : null;
}

const catat = (g, id, hasil) => { g.s.misi[id] = hasil; g.s.misi.hari[id] = g.s.hari; };
/** Lepas dari polisi, dengan cara apa pun. Copet aslinya masih harus dicari. */
export function lepasPolisi(g, cara) { g.s.misi.kabur = cara; g.s.misi.bukan = 'copet'; }

// ---- Bukan Aku ---------------------------------------------------------------------------------------------
/** @param pilih(cara) lari | copet, dipanggil waktu percakapannya selesai */
export const dituduh = (g, pilih) => ({
  baris: [layar('Sakumu berat. Ada dompet di dalamnya, dan bukan dompetmu.'), ['polisi', 'Isi sakunya, Mas. Pelan-pelan saja, ini sedang direkam.']],
  pilihan: [
    { t: 'Lari', aksi: () => ({ baris: [['kamu', '(kakimu memutuskan lebih dulu)'], ['polisi', 'Woi! Berhenti!']], selesai: () => pilih('lari') }) },
    { t: '“Bukan saya, Pak. Orangnya ke sana.”', aksi: () => (g.s.nama >= M.percaya
      ? { baris: [['polisi', 'Semua juga bilang begitu.'], ['warga', 'Pak, saya kenal anak ini. Dia yang suka bantu-bantu di gang.'], ['polisi', '(menurunkan tangannya) Tudung hijau, ya? Yang itu memang langganan kami.'], layar('Namamu ternyata bisa dipakai untuk sesuatu.')], selesai: () => { lepasPolisi(g, 'jelas'); pilih('copet'); } }
      : { baris: [['polisi', 'Ada yang kenal Mas ini?'], layar('Pasar yang ribut itu mendadak bisa sepi.'), ['polisi', 'Ikut ke pos dulu.']], pilihan: [
        { t: 'Ikut ke pos', aksi: () => { g.lewat(M.periksa); return { baris: [layar('Dua jam. Tiga formulir. Rekaman kamera pasar ternyata menghadap langit.'), ['polisi', 'Tidak terbukti. Tapi juga belum terbukti tidak.']], selesai: () => { lepasPolisi(g, 'jelas'); pilih('copet'); } }; } },
        { t: 'Lari', aksi: () => ({ baris: [['polisi', 'Woi! Berhenti!']], selesai: () => pilih('lari') }) }] }) },
    { t: 'Kembalikan dompetnya, lalu minta maaf', aksi: () => ({ baris: [['kamu', 'Ini, Bu. Maaf. Bukan saya yang ambil.'], ['wati', 'Terus kenapa minta maaf?'], layar('Dompetnya utuh. Videonya juga utuh, dan sudah diberi judul.')], selesai: () => { g.namaBaik(-1); lepasPolisi(g, 'jelas'); pilih('copet'); } }) },
  ],
});
export const tertangkap = (g, pilih, bisaLepas) => ({
  baris: [['polisi', '(terengah) Kalau tidak salah... kenapa lari?'], ['kamu', 'Karena dikejar, Pak.']],
  pilihan: [
    bisaLepas && { t: 'Lepaskan diri, lari lagi', kunci: g.s.tenaga < 25 && 'Kakimu sudah habis', aksi: () => { g.lelah(15); return { baris: [layar('Jaketmu tertarik, kancingnya lepas satu. Kamu tidak.')], selesai: () => pilih('lagi') }; } },
    { t: 'Ikut diperiksa', aksi: () => { g.lewat(M.periksa); g.namaBaik(-1); return { baris: [layar('Dompetnya kembali ke pemiliknya. Dua jam kamu menulis kronologi, dan setiap kalimatnya ditanya lagi.'), ['polisi', 'Ciri-ciri pelakunya cocok dengan orang lain. Tapi larimu tetap saya catat.']], selesai: () => { lepasPolisi(g, 'tertangkap'); pilih('copet'); } }; } },
    { t: '“Bisa dibicarakan, Pak?”', harga: M.uang.damai, aksi: () => { g.bayar(M.uang.damai, 'Uang damai'); g.s.jejakKotor += 1; return { baris: [['polisi', '(melihat kiri, lalu kanan) Bicaranya sudah jelas.'], layar('Perkaramu selesai tanpa pernah dimulai. Seseorang di atap warung menurunkan ponselnya.')], selesai: () => { lepasPolisi(g, 'damai'); pilih('copet'); } }; } },
  ].filter(Boolean),
});
export const lolos = (g) => ({ baris: [layar('Peluitnya makin jauh. Napasmu belum.'), ['udin', '(menelepon) Mas! Saya lihat dari lapak. Yang nabrak sampeyan itu si Tudung Hijau. Dia selalu sembunyi di tempat yang sama, karena belum pernah dicari.'], ['kamu', 'Di mana?'], ['udin', 'Sudah saya tandai di petamu. Jangan bilang dari saya. Bilang dari peta.']], selesai: () => lepasPolisi(g, 'lolos') });
export const copetKena = (g, usai) => ({
  baris: [['copet', 'Ampun, Bang! Ampun!'], ['kamu', 'Kenapa di saku saya?'], ['copet', 'Yang lari pasti yang dikejar. Saya cuma butuh ada yang lari.']],
  pilihan: [
    { t: 'Serahkan ke polisi', aksi: () => { g.namaBaik(2); g.dapat(M.uang.imbalan, 'Terima kasih pemilik dompet'); catat(g, 'bukan', 'serah'); return { baris: [['polisi', 'Yang ini baru betul. Yang tadi... salah paham, ya, Mas.'], ['kamu', 'Tadi saya difoto sepuluh orang, Pak.'], ['polisi', 'Kalau butuh apa-apa, saya jaga di pasar tiap malam. Saya berutang satu.']], selesai: () => usai('Polisi pasar berutang satu padamu') }; } },
    { t: 'Dengarkan dulu', aksi: () => ({ baris: [['copet', 'Tiga bulan saya angkut barang di ruko. Upahnya “bulan depan” terus. Kontrakan tidak bisa dibayar pakai bulan depan.'], layar('Tangannya gemetar dari tadi. Bukan karena lari.')], pilihan: [
      { t: 'Lepaskan, asal dompetnya kembali', aksi: () => { g.namaBaik(1); catat(g, 'bukan', 'lepas'); return { baris: [['copet', 'Isinya masih utuh. Sumpah, belum sempat saya hitung.'], ['copet', 'Nama saya Cepot, Bang. Saya hafal semua lorong pasar. Kalau nanti Abang butuh lorong, bilang.']], selesai: () => usai('Cepot berutang satu padamu') }; } },
      { t: 'Tetap ke polisi', aksi: () => { g.namaBaik(2); g.dapat(M.uang.imbalan, 'Terima kasih pemilik dompet'); catat(g, 'bukan', 'serah'); return { baris: [['copet', 'Iya, Bang. Memang salah saya.'], ['polisi', 'Upahnya yang tiga bulan itu bukan urusan kami, ya. Yang ini baru urusan kami.']], selesai: () => usai('Polisi pasar berutang satu padamu') }; } }] }) },
    { t: `Minta bagian ${rp(M.uang.bagi)}`, aksi: () => { g.dapat(M.uang.bagi, 'Bagian dari dompet orang'); g.s.jejakKotor += 2; g.namaBaik(-1); catat(g, 'bukan', 'bagi'); return { baris: [['copet', '(menghitung cepat) Nah. Ternyata kita satu kantor.'], layar('Di seberang jalan, dua orang yang kamu kenal dari cerita Bu Tini memperhatikan, lalu mengangguk. Wajahmu mereka simpan.')], selesai: () => usai('Preman pasar sekarang hafal wajahmu') }; } },
  ],
});

// ---- Jemput Dodi -------------------------------------------------------------------------------------------
export const BANTUAN = { serah: ['Telepon polisi pasar', 'Polisi datang kalau kamu ketahuan'], lepas: ['Kabari Cepot', 'Cepot memancing satu penjaga menjauh'] };
export const dodiDibawa = (g, pilih) => ({
  baris: [['tini', 'Mas! Dodi dibawa orang. Dua. Yang satu bertato, yang satu bertopi.'], ['tini', 'Katanya cuma mau bicara soal utang. Tapi kursinya ikut dibawa.'], layar('Ponselmu bergetar. Dari Dodi: sebuah foto buram. Tumpukan karung, atap seng, tembok bata. Itu pojok belakang pasar.')],
  pilihan: [
    { t: 'Jemput diam-diam', aksi: () => ({ baris: [['tini', 'Jalan pelan, jangan lari. Lapak-lapak itu tinggi, orang di baliknya tidak kelihatan.'], g.s.misi.bukan === 'serah' ? ['polisi', '(telepon) Saya belum boleh masuk tanpa laporan. Tapi kalau saya dengar ribut-ribut, itu sudah laporan.'] : g.s.misi.bukan === 'lepas' ? ['copet', '(telepon) Pasar belakang? Itu rumah saya, Bang. Yang bertato saya ajak jalan-jalan.'] : ['tini', 'Dan hati-hati. Sejak urusan dompet itu, mereka tanya-tanya soal Mas.']], selesai: () => pilih('jalan') }) },
    { t: 'Tebus utangnya', harga: M.uang.tebus, aksi: () => { g.bayar(M.uang.tebus, 'Tebusan Dodi'); g.lewat(40); g.dekat('dodi', 1); catat(g, 'dodi', 'tebus'); return { baris: [layar('Uangnya dihitung dua kali, di depan Dodi yang tidak berani melihatmu.'), ['preman', 'Lunas. Yang ini. Bunganya beda buku.'], ['dodi', 'Gue ganti, Bro. Gue tidak tahu kapan, tapi gue tahu jumlahnya.'], layar('Kalian pulang jalan kaki. Mereka sekarang tahu kamu mau membayar.')], selesai: () => pilih('tebus') }; } },
    { t: 'Bukan urusanku', aksi: () => ({ baris: [['tini', '(melipat lapnya, lama) Iya. Bukan urusan siapa-siapa. Makanya mereka berani.']], pilihan: [
      { t: 'Pikirkan dulu', aksi: () => ({ baris: [['tini', 'Saya di sini sampai malam.']] }) },
      { t: 'Pulang saja', aksi: () => { g.namaBaik(-1); g.dekat('dodi', -2); g.dekat('tini', -1); catat(g, 'dodi', 'biar'); return { baris: [layar('Tengah malam pintu sebelah terbuka, lalu tertutup pelan. Dodi sudah pulang. Dia tidak mengetuk tembokmu.')], selesai: () => pilih('biar') }; } }] }) },
  ],
});
export const lepaskanDodi = (g, pilih) => ({
  baris: [['dodi', 'Bro? Gila lu. Lu beneran datang.'], ['kamu', 'Pelan. Bisa jalan?'], ['dodi', 'Kaki gue diikat pakai tali rafia. Mereka bahkan hemat di situ.']],
  pilihan: [
    { t: 'Pergi sekarang', aksi: () => ({ baris: [['dodi', 'Gue di belakang lu.']], selesai: () => pilih(false) }) },
    { t: 'Ambil buku penagihnya dulu', aksi: () => ({ baris: [layar('Buku itu tergantung di paku. Waktu kamu menariknya, setumpuk wajan ikut turun.'), ['preman', 'HEI!']], selesai: () => { dapatBukti(g, 'dodi'); pilih(true); } }) },
  ],
});
export const dodiKalah = (g) => { g.pingsan(); g.s.misi.gagal++; return { baris: [['preman', 'Utangnya satu orang, yang bonyok dua. Ini namanya bonus.'], layar('Mereka meninggalkanmu di depan pasar. Dodi masih di dalam. Bu Tini masih menunggu kabar.')] }; };
export function dodiPulang(g, { tumbang, buku }, usai) {
  g.namaBaik(1); g.dekat('dodi', 2); g.dekat('tini', 1); catat(g, 'dodi', 'bebas'); if (tumbang) g.s.preman.dendam ??= g.s.menit + 180;
  return { baris: [['tini', 'Ya Allah. Duduk. Dua-duanya. Tehnya tidak usah dihitung.'], ['dodi', 'Mereka tanya siapa yang bisa dihubungi. Gue cuma kepikiran tembok sebelah.'], buku ? ['dodi', 'Buku itu isinya bukan cuma nama gue. Hampir satu gang ada di situ.'] : ['dodi', 'Mereka punya buku, Bro. Nama satu gang ada di situ.'], tumbang ? ['tini', 'Mereka pasti mencari Mas. Besok jangan jalan sendirian.'] : layar('Tidak ada yang tahu siapa yang mengambil Dodi. Di pasar, dua orang sedang saling menyalahkan.')], selesai: () => { g.istirahat(25); g.s.makan++; usai(tumbang ? 'Mereka akan mencarimu' : 'Tidak ada yang tahu itu kamu'); } };
}
export const kamarKosong = { baris: [layar('Pintunya terbuka. Kursinya tidak ada, sandalnya tinggal sebelah.'), layar('Tanya Bu Tini. Dia melihat semua orang yang lewat.')] };

/** Yang diingat hari ini, untuk layar tutup hari. */
export function ingatMisi(g) {
  const q = g.s.misi, h = g.s.hari; return [
    q.hari.bukan === h && { serah: 'Video kamu dikejar sudah dihapus. Tujuh dari sepuluh.', lepas: 'Seseorang mengembalikan dompet tanpa menghitung isinya.', bagi: 'Seorang ibu menghitung lagi isi dompetnya. Tetap kurang.' }[q.bukan],
    q.bukan === 'copet' && 'Si Tudung Hijau masih di luar, dan kamu masih ada di sepuluh video.',
    q.hari.dodi === h && { bebas: 'Dodi mengetuk tembok dua kali. Artinya: masih di sini.', tebus: 'Dodi menulis angka di tembok kamarnya. Itu utangnya padamu.', biar: 'Tembok sebelah sepi sekali malam ini.' }[q.dodi],
    ingatMarkas(g),
    ingatBalap(g),
  ].filter(Boolean);
}
export const tempatPasar = TEMPAT.pasar.lahan;
