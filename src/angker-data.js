import { rp } from './data.js';

// Misi "Surat di rumah kosong": letak, syarat, percakapan, dan akibatnya. Geraknya di angker.js.
// Kalau pengaturan hantu mati, yang dihadapi di dalam rumah adalah orang suruhan Broto, bukan hantu.
// s.misi.angker: null | serah (surat ke Mbak Sri) | lapor (Broto dilaporkan) | jual (surat dijual ke Broto) | tipu (Broto dapat map kosong) | tolak
const X = -125.8, Z = -65.3;      // sama dengan rumah-angker-belanda di gedung-data.js
/** Titik di denah rumah jadi letak di kota: [x, z]. Mukanya ke selatan. */
export const diRumah = (a, v) => [X + a, Z + v];
export const ANGKER = {
  nama: 'Surat di rumah kosong', jam: [19, 22.6], hari: 6, di: diRumah(0, 6.9), jauh: 3.2, upah: 100, jual: 600, tipu: 200, percaya: 4, lantai: .5,
  lahan: [-135.5, -116.1, -81.1, -59.6], gerbang: [X - 1.7, X + 1.7],
  // tempat tuyulnya bersembunyi; kuncinya ada di tempat terakhir
  sembunyi: [diRumah(7.2, -3.6), diRumah(2.3, -10), diRumah(-7.1, -5.2)],
  pintu: diRumah(0, -.1), koper: diRumah(-4.5, -7.6), teras: diRumah(0, 3.6),
  rute: [[-.6, -7.2], [3, -7.3], [3, -4.4], [-.6, -2.4]].map(([a, v]) => diRumah(a, v)),
  // penjaganya merayap sekian detik, lalu berhenti dan mendengarkan sekian detik. sela: waktu untuk sempat berhenti
  merayap: 3.2, dengar: 2.6, sela: .55, batas: 62,
};
const layar = (t) => ['layar', t], q = (g) => g.s.misi, catat = (g, hasil) => { q(g).angker = hasil; q(g).hari.angker = g.s.hari; };
const siapHari = (g) => Math.max(ANGKER.hari, q(g).angkerLagi ?? 0);

export const angkerTerbuka = (g) => { const s = g.s; return !q(g).angker && s.hari >= siapHari(g) && g.jam() >= ANGKER.jam[0] && g.jam() < ANGKER.jam[1] && !s.tamat && s.sewa.status !== 'belum' && !s.buron && s.lirik.n < 2 && !s.curian && !s.antar && (!s.ojek || s.ojek.tahap === 'tawar'); };
export function questAngker(g) {
  const s = g.s; if (q(g).angker || s.tamat || s.buron || s.hari < siapHari(g) || g.jam() >= ANGKER.jam[1]) return null; const nanti = !angkerTerbuka(g);
  return { nama: ANGKER.nama, ket: nanti ? 'Mbak Sri, penjual jamu, butuh teman masuk ke rumah kosong neneknya. Mulai jam 19.00.' : 'Mbak Sri menunggu di gerbang rumah kosong, di ujung Jalan Tikus.', di: ANGKER.di, nanti };
}

/** Takut (atau curiga) penjaganya sesudah dt detik, 0 sampai 1. Bergerak waktu dia mendengarkan, berlari, dan terlalu dekat menambahnya. */
export function ukurTakut(n, dt, { mendengar, laju, jarak }) {
  const naik = (jarak < 1.5 ? .9 : 0) + (laju > 2.4 && jarak < 8 ? 1.1 : 0) + (mendengar && laju > .3 && jarak < 9 ? .95 : 0); return Math.min(1, Math.max(0, n + dt * (naik || -.2)));
}

/** Kalimat di dalam adegan: [siapa, kalimat]. */
export const ADEGAN = {
  buka: [['sri', 'Ini rumah almarhumah nenek saya. Sudah sebelas tahun kosong.'], ['sri', 'Tiap malam terdengar suara perempuan menangis dari dalam. Jadi tidak ada yang berani masuk.']],
  kunci: [layar('Tuyul itu berhenti tertawa. Dia meletakkan sebuah kunci di tanah.'), layar('Dia melambaikan tangan, lalu hilang.')],
  kunciBiasa: [layar('Kuncinya ada di bawah pot yang pecah.')],
  masuk: [layar('Dari ruang belakang terdengar suara perempuan menangis.'), layar('Ada perempuan berbaju perawat merayap di lantai. Kakinya tidak bergerak.'), layar('Dia tidak bisa melihatmu. Dia mencarimu lewat suara langkahmu.')],
  masukBiasa: [layar('Dari ruang belakang terdengar suara perempuan menangis.'), layar('Ada laki-laki berjaga di dalam. Lampunya mati, jadi dia belum melihatmu.'), layar('Dia mencarimu lewat suara langkahmu.')],
  kena: [layar('Wajahnya tiba-tiba ada di depanmu.')],
  kenaBiasa: [layar('Penjaganya mendengar langkahmu, lalu mendorongmu keluar.')],
  koper: [layar('Kamu membuka koper Nenek dengan kunci itu. Surat tanahnya masih ada, terbungkus plastik.'), layar('Di belakang koper ada pengeras suara kecil yang masih menyala. Suara tangisnya keluar dari situ.'), layar('Di bawahnya ada kuitansi pembelian pengeras suara. Nama pembelinya Broto.')],
  besar: [layar('Suara tangisnya sudah kamu matikan. Tapi sekarang ada suara napas di belakangmu.'), layar('Genderuwo berdiri di tengah ruangan. Dia melihat surat di tanganmu, bukan melihatmu.'), layar('Dia menyingkir dan membiarkanmu lewat.')],
  broto: [layar('Di halaman sudah ada dua orang menunggu.'), ['broto', 'Malam, Mas. Saya Broto, makelar tanah. Itu surat yang sudah lama saya cari.']],
  serah: [['sri', 'Ini tulisan tangan Nenek. Namanya masih jelas.'], layar('Di dalam plastik itu ada foto Nenek waktu muda. Dia memakai baju perawat.')],
  lapor: [layar('Pak RT menyalakan pengeras suara itu, lalu membaca nama Broto di kuitansinya.'), ['sri', 'Sebelas tahun kami takut pada rumah sendiri. Ternyata ada orang yang sengaja menakuti kami.']],
  jual: [['broto', 'Terima kasih, Mas. Besok rumah ini saya ratakan.'], ['sri', 'Katanya kamu mau menolong saya.']],
  tipu: [layar('Broto membuka mapnya di jalan. Isinya cuma koran bekas.'), layar('Waktu dia menoleh, genderuwo dari rumah itu sudah berdiri di belakangnya.'), ['sri', 'Suratnya aman di saya. Terima kasih, ya.']],
  tipuBiasa: [layar('Broto membuka mapnya di jalan. Isinya cuma koran bekas.'), ['broto', 'Awas kamu. Besok saya cari!'], ['sri', 'Suratnya aman di saya. Terima kasih, ya.']],
  sama: layar('Topi perawat di foto itu sama dengan topi perempuan yang merayap tadi.'),
};
export const TERIAK = { tawa: ['Hihihi!', 'Sini! Sini!', 'Hihi, salah!'], jaga: 'Siapa di situ?', kosong: ['Di sini cuma ada daun kering.', 'Di sini cuma ada genteng pecah.'] };

/** @param pilih('masuk' | 'tolak') */
export const diajakSri = (g, pilih) => ({
  baris: [['sri', 'Surat tanahnya masih di dalam, di koper Nenek. Kalau tidak ketemu malam ini, besok rumahnya terpaksa saya jual murah.'], ['sri', 'Yang mau membeli namanya Broto. Dia cuma mau bayar seperempat harga, karena katanya rumah ini angker.'], ['sri', `Tolong ambilkan suratnya. Saya punya ${rp(ANGKER.upah)} untukmu.`]],
  pilihan: [
    { t: 'Saya ambilkan, Mbak', aksi: () => ({ baris: [['sri', g.s.hantu ? 'Kunci kopernya hilang di halaman. Kalau kamu dengar suara anak kecil tertawa, ikuti saja suaranya.' : 'Kunci kopernya disembunyikan Nenek di halaman. Coba cari di sekeliling rumah.'], ['sri', 'Di dalam nanti jangan lari. Kalau yang di dalam berhenti dan mendengarkan, kamu juga harus berhenti.']], selesai: () => pilih('masuk') }) },
    { t: 'Maaf, saya tidak berani', aksi: () => ({ baris: [['sri', 'Tidak apa-apa. Saya juga tidak berani.']], pilihan: [
      { t: 'Pikirkan dulu', aksi: () => ({ baris: [['sri', 'Saya tunggu di sini sampai setengah sebelas lewat.']] }) },
      { t: 'Pulang saja', aksi: () => { catat(g, 'tolak'); return { baris: [layar('Besok paginya Mbak Sri menjual rumah neneknya ke Broto. Harganya cuma seperempat.')], selesai: () => pilih('tolak') }; } }] }) },
  ],
});

/** Broto menunggu di halaman. @param usai(isi) */
export const ketemuBroto = (g, usai) => ({
  baris: [['broto', `Kasih suratnya ke saya. Saya bayar ${rp(ANGKER.jual)} sekarang juga.`], ['kamu', 'Pengeras suara di dalam itu punya Bapak?'], ['broto', 'Orang takut, harga turun. Itu cuma cara dagang, Mas.'], ['sri', 'Jangan, Mas. Itu satu-satunya peninggalan Nenek.']],
  pilihan: [
    { t: 'Berikan suratnya ke Mbak Sri', kegiatan: null, aksi: () => { catat(g, 'serah'); g.dapat(ANGKER.upah, 'Upah dari Mbak Sri'); g.namaBaik(1); g.istirahat(15); return { baris: [['broto', 'Ya sudah. Tanpa surat itu saya tidak bisa apa-apa.'], ['sri', 'Ini upahmu, dan ini jamu. Diminum, biar tenagamu pulih.']], selesai: () => usai('Rumah Nenek tetap milik Mbak Sri') }; } },
    { t: 'Telepon Pak RT dan tunjukkan kuitansinya', kegiatan: null, kunci: g.s.nama < ANGKER.percaya && 'Namamu belum cukup dipercaya', aksi: () => { catat(g, 'lapor'); g.dapat(ANGKER.upah, 'Upah dari Mbak Sri'); g.namaBaik(3); g.lewat(40); return { baris: [['broto', 'Tunggu, Mas. Kita bisa bicara baik-baik.'], layar('Pak RT datang sebelum Broto sempat pergi.')], selesai: () => usai('Broto dilaporkan karena menipu warga') }; } },
    { t: `Jual suratnya ke Broto, ${rp(ANGKER.jual)}`, kegiatan: null, aksi: () => { catat(g, 'jual'); g.dapat(ANGKER.jual, 'Menjual surat tanah Mbak Sri'); g.s.jejakKotor += 3; g.namaBaik(-3); return { baris: [['kamu', 'Uangnya dulu, Pak.'], ['broto', 'Nah. Begini kan enak.']], selesai: () => usai('Mbak Sri kehilangan rumah neneknya') }; } },
    { t: `Jual map kosong ke Broto, ${rp(ANGKER.tipu)}`, kegiatan: null, aksi: () => { catat(g, 'tipu'); g.dapat(ANGKER.tipu, 'Menjual map kosong ke Broto'); g.dapat(ANGKER.upah, 'Upah dari Mbak Sri'); g.s.jejakKotor += 1; g.s.preman.dendam ??= 48 * 60; return { baris: [['kamu', `${rp(ANGKER.tipu)} saja, Pak. Saya mau cepat pulang.`], ['broto', 'Murah sekali. Terima kasih, Mas.'], layar('Kamu menyerahkan map berisi koran bekas. Surat aslinya ada di balik jaketmu.')], selesai: () => usai('Suratnya aman, tapi besok orang Broto akan mencarimu') }; } },
  ],
});
export const ingatAngker = (g) => q(g).hari?.angker === g.s.hari && { serah: 'Surat rumah Nenek sudah kembali ke Mbak Sri.', lapor: 'Broto ketahuan memasang suara tangis palsu supaya harga rumah turun.', jual: 'Kamu menjual surat rumah Mbak Sri. Besok rumah itu diratakan.', tipu: 'Broto membeli map berisi koran bekas darimu. Besok orangnya akan mencarimu.', tolak: 'Mbak Sri tidak menemukan teman, jadi rumah neneknya dijual murah.' }[q(g).angker];
/** Tulisan di papan depan rumah, menurut nasib misinya: [besar, kecil, warna]. */
export const papanRumah = (g) => { const h = q(g).angker; return !h ? ['DIJUAL CEPAT', 'Harga miring. Hubungi Broto', '#a8283a'] : h === 'jual' || h === 'tolak' ? ['AKAN DIRATAKAN', 'Tanah ini milik Broto Properti', '#2b2d30'] : ['TIDAK DIJUAL', 'Jamu Mbak Sri buka tiap pagi', '#1f6b4a']; };
