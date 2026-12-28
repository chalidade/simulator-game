import { rp } from './data.js';

// Suasana misi: kalimat di adegan pembuka dan penutup, teriakan warga, ucapan teman, dan jejaknya di kota.
// Hanya teks dan syarat; geraknya di misi.js dan adegan.js.

/** Kalimat tiap potongan adegan: [siapa, teks]. siapa null: tulisan saja. */
export const BUKA = {
  bukan: [[null, 'Pasar, siang hari. Seseorang menabrakmu dan minta maaf terlalu cepat.'], ['wati', 'Dompet saya! Itu! Itu di sakunya!'], ['polisi', 'Mas. Jangan ke mana-mana.'], ['kamu', 'Bukan saya, Bu.'], ['wati', 'Itu uang sekolah anak saya, Mas.'], [null, 'Sepuluh ponsel terangkat. Yang dipakai menelepon tidak ada.']],
  dodi: [[null, 'Satu jam sebelumnya. Pintu nomor 9.'], ['preman', 'Ikut sebentar. Cuma mau bicara.'], ['dodi', 'Kalau cuma bicara, kursinya jangan dibawa, dong!'], [null, 'Pojok belakang pasar. Dua penjaga. Satu kursi.'], [null, 'Mereka bertanya siapa yang bisa dihubungi. Dodi lama sekali berpikir.']],
};
export const TUTUP = {
  serah: [['polisi', 'Bubar, bubar. Yang merekam, tolong sekalian rekam bagian ini.'], ['copet', 'Lewat belakang saja, Pak. Anak saya sekolahnya di depan.'], ['wati', 'Maaf, ya, Mas. Tadi saya teriaknya ke Mas.'], [null, 'Yang merekam bagian itu tidak ada.']],
  lepas: [['copet', 'Bang! Lorong mana saja, tinggal bilang!'], ['wati', 'Fotonya masih ada. Uang bisa dicari. Foto ini cuma satu.'], [null, 'Dia tidak menghitung uangnya. Dia membersihkan plastik fotonya dengan ujung kerudung.']],
  bagi: [[null, 'Dua orang di seberang jalan mencatat sesuatu. Kemungkinan besar, kamu.'], ['wati', 'Fotonya masih ada. Yang buat sekolahnya yang tidak ada.'], [null, 'Kamu tahu persis berapa yang kurang.']],
  dodi: [['dodi', 'Bro. Kursinya masih di sana.'], ['tini', 'Kursi bisa beli lagi, Dod.'], ['dodi', 'Nyokap gue kira gue kerja di bank.'], ['dodi', 'Besok gue telepon dia. Besok.'], [null, 'Bu Tini menambah nasi ke dua piring itu, lalu pura-pura sibuk mencari sendok.']],
  dodiKamu: { baik: ['kamu', 'Ibuku juga kira aku baik-baik saja.'], jujur: ['kamu', 'Ibuku sudah tahu. Ternyata enggak kiamat.'] },
};

/** Teriakan orang yang kamu lewati waktu dikejar. */
export const TERIAK = {
  minggir: ['Eh, eh, awas!', 'Astaga, tahu saya!', 'Ada apa? Ada apa?', 'Lari kok di pasar!'],
  rekam: ['Rekam, rekam! Miringkan ponselnya!', 'Mas, larinya ulang, tadi belum fokus!'],
  tunjuk: ['Pak! Pak! Orangnya di sini!', 'Itu dia, Pak, belok situ!'],
  tolong: ['Ke sana, Pak! Lurus terus!', 'Enggak lihat, Pak. Dari tadi saya merem.'],
};
/** Warga yang melihatmu bersembunyi: nama baik menentukan mereka menolong, diam, atau menunjuk. */
export const sikapWarga = (g) => (g.s.nama >= 4 ? 'tolong' : g.s.nama < 0 ? 'tunjuk' : 'rekam');
/** Bu Tini mau menyembunyikanmu? */
export const tiniMau = (g) => (g.s.dekat.tini >= 2 || g.s.nama >= 3);
export const SEMBUNYI = { mau: 'Masuk! Jongkok di belakang galon. Jangan batuk.', tolak: 'Jangan di sini, Mas. Saya belum kenal betul sama Mas.', polisi: 'Yang lari ke sini cuma kucing, Pak.' };

/** Dodi selama dibawa lari. */
export const PANIK = ['Bro, pelan! Kaki gue kesemutan dari sore!', 'Mereka masih di belakang? Jangan dijawab!', 'Gue janji bayar utang. Semua. Sama bunganya. Sama bunga bunganya!', 'Kalau kita selamat, gue mau tidur di kamar lu!'];
export const DODI = { ponsel: 'Aduh, ponsel gue. Itu SenyumCash. Mereka selalu tahu waktu yang tepat.', motor: 'Lu punya motor dari tadi?!' };
export const YANTO = { siap: 'Motor saya di depan pasar, kuncinya nempel. Bawa saja. Saya pulang jalan kaki, sehat.', dekat: 2 };
export const CEPOT = 'Lewat sini, Bang! Lorong ini saya tutup dulu!';

/** Kejutan di tengah pelarian dengan Dodi: ponsel berbunyi, atau jalan lancar. Tetap untuk satu malam, berganti kalau diulang. */
export const kejutan = (g) => ((g.s.hari + g.s.misi.gagal) % 2 ? 'ponsel' : null);

/** Bekas misi yang terlihat di kota. */
export function bekas(g) {
  const q = g.s.misi; return {
    selebaran: q.bukan ? { copet: ['DICARI', 'Orang di video ini.', 'Imbalan: tidak ada.'], serah: ['RALAT', 'Orang di video ini', 'ternyata bukan pelakunya.'], lepas: ['DITEMUKAN', 'Dompet, isinya utuh.', 'Pengembalinya tidak mau difoto.'], bagi: ['DOMPET HILANG', `Isinya kurang ${rp(90)}.`, 'Yang merasa, tahu sendiri.'] }[q.bukan] : null,
    tembok: q.dodi === 'bebas' ? ['DI SINI MASIH', 'ADA ORANG'] : q.dodi === 'biar' ? ['KAMAR 9', 'JANGAN DIKETUK'] : null,
  };
}
