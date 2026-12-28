import { rp } from './data.js';
import { TEMPAT } from './peta.js';

// Misi "Jaga malam": percakapan, syarat, dan akibatnya. Geraknya di makam.js.
// Yang dimakamkan dan keluarganya tidak pernah jadi bahan lelucon.
// s.misi.makam: null | serah (diserahkan) | lepas (besinya dikembalikan) | upah (upahnya ditagihkan) | jual (ikut menjual besinya) | tolak
export const MAKAM = {
  nama: 'Jaga malam', jam: [19, 22.6], hari: 5, di: [110.3, -106.7], jauh: 3, upah: 100, jual: 250, percaya: 4,
  // tempat yang diperiksa, lalu tempat pencurinya bekerja
  keliling: [[100, -95.8, 'Periksa sisi barat'], [124, -88.2, 'Periksa sisi timur']], pencuri: [112, -79.35], pandang: 11, dengar: 9,
  lari: { timur: [[131.5, -80.2], [131.5, -103.9], [113.2, -103.9], [112.6, -108.9], [84, -109.2], [40, -109.2]], barat: [[95.4, -80.2], [95.4, -103.9], [110.8, -103.9], [111.4, -108.9], [84, -109.2], [40, -109.2]] }, batas: 55,
};
const layar = (t) => ['layar', t], q = (g) => g.s.misi, catat = (g, hasil) => { q(g).makam = hasil; q(g).hari.makam = g.s.hari; };
const siapHari = (g) => Math.max(MAKAM.hari, q(g).makamLagi ?? 0);

export const makamTerbuka = (g) => { const s = g.s; return !q(g).makam && s.hari >= siapHari(g) && g.jam() >= MAKAM.jam[0] && g.jam() < MAKAM.jam[1] && !s.tamat && s.sewa.status !== 'belum' && !s.buron && s.lirik.n < 2 && !s.curian && !s.antar && (!s.ojek || s.ojek.tahap === 'tawar'); };
export function questMakam(g) {
  const s = g.s; if (q(g).makam || s.tamat || s.buron || s.hari < siapHari(g) || g.jam() >= MAKAM.jam[1]) return null; const nanti = !makamTerbuka(g);
  return { nama: MAKAM.nama, ket: nanti ? 'Pagar besi pemakaman dicuri tiap malam. Pak Slamet butuh teman jaga, mulai jam 19.00.' : 'Pak Slamet menunggu di gerbang pemakaman. Pagar besinya dicuri tiap malam.', di: TEMPAT.makam.di, nanti };
}

/** Kalimat di dalam adegan: [siapa, kalimat]. */
export const ADEGAN = {
  buka: [['slamet', 'Istri saya dimakamkan di sini. Jadi tiap malam saya sekalian jaga tempat ini.'], ['slamet', 'Tapi sudah tiga malam pagar besinya dicuri sedikit demi sedikit.']],
  putih: [layar('Ada orang berdiri di bawah pohon mangga. Bajunya putih, dan rambutnya sangat panjang.'), layar('Kakinya tidak menyentuh tanah.'), layar('Sekali berkedip, dia sudah tidak ada.')],
  bungkus: [layar('Kamu merasa ada yang berdiri di belakangmu.'), layar('Kamu menoleh. Tidak ada siapa-siapa. Dari pagar belakang terdengar bunyi besi digergaji.')],
  sepi: [layar('Dari pagar belakang terdengar bunyi besi digergaji.')],
  serah: [['slamet', 'Terima kasih, Nak. Malam ini saya bisa tenang.'], layar('Petugas membawa Jumadi pergi. Besinya ditinggal di dekat pagar.')],
  lepas: [['jumadi', 'Besok pagi saya pasang lagi semuanya, Pak. Tidak usah dibayar.'], ['slamet', 'Datang saja. Nanti saya buatkan kopi.']],
  upah: [['jumadi', 'Ini pertama kali ada yang mau membantu saya menagih, Pak.'], ['slamet', 'Kalau upahnya sudah dibayar, pagarnya kamu pasang lagi, ya.']],
  jual: [layar('Malam itu juga kalian menggotong besinya ke tukang besi tua.'), layar('Besi pagarnya laku. Lubang di pagar pemakaman sekarang lebih lebar.'), ['slamet', 'Hilang lagi. Berarti saya yang harus mengganti.']],
};
export const TERIAK = { dengar: 'Siapa itu?!', lari: 'Aduh! Maaf, Bang! Maaf!', capek: ['Jangan dikejar, Bang!', 'Saya cuma ambil besi!', 'Napas saya habis!'], menoleh: 'Kayaknya ada orang...' };

/** @param pilih('jaga' | 'tolak') */
export const diajakJaga = (g, pilih) => ({
  baris: [['slamet', 'Kalau pagarnya habis, saya yang disuruh mengganti. Uangnya dari mana, Nak?'], ['slamet', `Lutut saya sudah tidak kuat keliling. Tolong jaga malam ini. Saya bayar ${rp(MAKAM.upah)}.`]],
  pilihan: [
    { t: 'Saya jaga malam ini, Pak', aksi: () => ({ baris: [['slamet', 'Periksa sisi barat dulu, lalu sisi timur. Jalan lewat sela makam, jangan dilangkahi.'], ['slamet', 'Kalau ketemu pencurinya, dekati pelan-pelan. Dia langsung kabur kalau dengar orang lari.'], ...g.s.hantu ? [['slamet', 'Kalau kamu melihat yang lain, tidak usah disapa.']] : []], selesai: () => pilih('jaga') }) },
    { t: 'Maaf, saya tidak bisa', aksi: () => ({ baris: [['slamet', 'Tidak apa-apa, Nak. Saya duduk di sini saja.']], pilihan: [
      { t: 'Pikirkan dulu', aksi: () => ({ baris: [['slamet', 'Saya di gerbang tiap malam, sampai setengah sebelas lewat.']] }) },
      { t: 'Pulang saja', aksi: () => { catat(g, 'tolak'); g.dekat('slamet', -1); return { baris: [layar('Besok paginya pagar depan ikut hilang. Pak Slamet harus menggantinya dengan uang sendiri.')], selesai: () => pilih('tolak') }; } }] }) },
  ],
});

/** Sesudah pencurinya didekati atau tertangkap. @param usai(isi) */
export const ketemuJumadi = (g, usai, dikejar) => ({
  baris: [['jumadi', dikejar ? '(kehabisan napas) Sudah, Bang. Saya menyerah.' : '(menjatuhkan gergaji) Astaga! Saya kira yang satunya lagi.'], ['kamu', 'Kenapa mencuri pagar makam?'], ['jumadi', 'Pagar ini saya yang bikin, Bang. Tiga bulan saya kerja, tapi mandornya tidak pernah membayar upah saya.'], ['jumadi', 'Jadi besinya saya ambil lagi, lalu saya jual buat makan anak saya.']],
  pilihan: [
    { t: 'Serahkan ke petugas', kegiatan: null, aksi: () => { catat(g, 'serah'); g.dapat(MAKAM.upah, 'Upah jaga malam'); g.namaBaik(1); g.dekat('slamet', 1); g.lewat(20); return { baris: [['jumadi', 'Anak saya sendirian di rumah, Bang. Tolong bilang ke tetangga saya.'], layar('Kamu menelepon petugas, lalu tetangga Jumadi. Anaknya malam ini tidur di rumah tetangga.')], selesai: () => usai('Pagar aman. Jumadi ditahan petugas') }; } },
    { t: 'Lepaskan, asal besinya dikembalikan', aksi: () => { catat(g, 'lepas'); g.dapat(MAKAM.upah, 'Upah jaga malam'); g.dekat('slamet', 2); return { baris: [['kamu', 'Bilang sendiri ke Pak Slamet. Dia yang harus mengganti pagar ini.'], ['jumadi', 'Saya tidak tahu dia yang disuruh mengganti, Bang.']], selesai: () => usai('Jumadi memasang lagi pagarnya') }; } },
    { t: 'Ajak menagih upahnya lewat Pak RT', kegiatan: null, kunci: g.s.nama < MAKAM.percaya && 'Namamu belum cukup dipercaya', aksi: () => { catat(g, 'upah'); g.dapat(MAKAM.upah, 'Upah jaga malam'); g.lewat(40); g.namaBaik(2); g.dekat('slamet', 2); return { baris: [layar('Kamu menelepon Pak RT dan menceritakan semuanya. Pak RT mencatat nama mandornya.'), ['jumadi', 'Kalau upah saya dibayar, saya tidak perlu mencuri lagi, Bang.']], selesai: () => usai('Mandornya dipanggil Pak RT besok') }; } },
    { t: `Bantu jual besinya, bagianmu ${rp(MAKAM.jual)}`, kegiatan: null, aksi: () => { catat(g, 'jual'); g.dapat(MAKAM.jual, 'Bagian dari besi pagar makam'); g.s.jejakKotor += 2; g.namaBaik(-2); g.dekat('slamet', -2); g.lewat(50); return { baris: [['jumadi', 'Serius, Bang? Ya sudah. Angkat ujung yang sana.'], layar('Tukang besi tua membayar tanpa bertanya. Dia sudah hafal bentuk pagar itu.')], selesai: () => usai('Pak Slamet harus mengganti pagarnya') }; } },
  ],
});
/** Pencurinya lolos: boleh dicoba lagi besok malam. */
export function lolosJumadi(g) { q(g).makamLagi = g.s.hari + 1; q(g).gagal++; return { baris: [['slamet', 'Dia lolos, ya? Tidak apa-apa, Nak. Yang penting kamu tidak luka.'], ['slamet', 'Pagarnya hilang sepotong lagi. Besok malam pasti dia balik. Kamu datang lagi, ya.']] }; }
export const ingatMakam = (g) => q(g).hari?.makam === g.s.hari && { serah: 'Pencuri pagar makam ditahan. Anaknya malam ini tidur di rumah tetangga.', lepas: 'Pencuri pagar makam berjanji memasang lagi semua besinya.', upah: 'Besok Pak RT memanggil mandor yang tidak membayar upah Jumadi.', jual: 'Kamu ikut menjual pagar makam. Pak Slamet yang harus menggantinya.', tolak: 'Pagar pemakaman dicuri lagi, dan Pak Slamet menjaganya sendirian.' }[q(g).makam];
/** Ruas pagar yang hilang di belakang dan di depan, menurut nasib misinya. */
export const ruasHilang = (g) => { const h = q(g).makam; return h === 'lepas' || h === 'upah' && g.s.hari > q(g).hari.makam ? 0 : h === 'jual' || h === 'tolak' ? 6 : Math.min(4, 2 + (q(g).gagal ? 1 : 0)); };
