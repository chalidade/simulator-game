import { rp } from './data.js';

// Misi "Balapan setoran": percakapan, syarat, dan akibatnya. Geraknya di balap.js.
// s.misi.balap: null | stnk (surat Mas Yanto kembali) | uang (ambil taruhannya) | bebas (setoran pangkalan dihapus) | lapor | bayar | biar
export const BALAP = {
  nama: 'Balapan setoran', jam: [18.5, 20.6], hari: 4, di: [-4.75, 1.7], jauh: 3, tebus: 120, taruhan: 60, hadiah: 150, percaya: 4, disegani: 7, kalahLagi: 1,
  // putaran: [indeks TEGAK, indeks DATAR]; Kenanga, Pasar Lama, Melati, lalu kembali lewat Jalan Raya. geser: jarak dari garis tengah
  putaran: [[2, 2], [2, 3], [1, 3], [1, 2]], geser: [2.2, 1.3], garis: -4, tikung: 4.9,
  lawan: [{ id: 'codet', rupa: ['motor-trail', '#b3262c'], laju: 8.7, sisi: -1.25 }, { id: 'gondrong', rupa: ['motor-matic', '#23262d'], laju: 8.2, sisi: 1.25 }],
};
export const TERIAK_BALAP = {
  mulai: 'Sampai mulut gang lagi. Yang kalah, diam!', disalip: ['Setorannya sekalian kejar, tuh!', 'Motor pinjaman, larinya ikut pinjam!'], menyalip: ['Woi! Itu belum hitungan!', 'Rem! Rem! Eh, dia tidak punya rem?'],
  warga: ['Ini jalan atau sirkuit?', 'Anak saya baru tidur, woi!', 'Rekam, rekam! Pelatnya kena!'], tertinggal: 'Pelan saja, Mas! Kami tunggu di surat-suratnya!',
};
const layar = (t) => ['layar', t], q = (g) => g.s.misi, catat = (g, hasil) => { q(g).balap = hasil; q(g).hari.balap = g.s.hari; };

/** Bisa dimulai sekarang? Syarat umum misi sudah diperiksa di misi-data.js. */
export const balapTerbuka = (g) => { const s = g.s; return !q(g).balap && !!q(g).dodi && s.hari >= Math.max(BALAP.hari, q(g).balapLagi ?? 0) && g.jam() >= BALAP.jam[0] && g.jam() < BALAP.jam[1] && !s.antar && !s.sewaan && !s.musuh.yanto && (!s.ojek || s.ojek.tahap === 'tawar'); };
export function questBalap(g) {
  if (q(g).balap || !q(g).dodi || g.s.musuh.yanto || g.s.hari < Math.max(BALAP.hari, q(g).balapLagi ?? 0) || g.jam() >= BALAP.jam[1]) return null; const nanti = !balapTerbuka(g);
  return { id: 'balap', nama: BALAP.nama, ket: nanti ? g.s.sewaan ? 'Mas Yanto butuh bantuan malam ini. Kembalikan dulu sewaanmu.' : 'STNK Mas Yanto ditahan preman. Temui dia di pangkalan mulai jam 18.30.' : 'Mas Yanto masih di pangkalan, dan motornya tidak boleh jalan.', di: BALAP.di, nanti };
}

/** @param pilih('balap' | 'lapor' | 'bayar' | 'biar') */
export const diajakBalap = (g, pilih) => ({
  baris: [['yanto', 'STNK saya ditahan, Mas. Katanya uang keamanan pangkalan naik. Sekarang ada dua: uang aman, dan uang keamanan.'], ['yanto', 'Mereka bilang bisa kembali kalau ada yang menang balapan. Satu putaran: Kenanga, Pasar Lama, Melati, balik ke sini.'], ['kamu', 'Kenapa bukan Mas sendiri?'], ['yanto', 'Pinggang saya kalau diajak balapan minta uang muka.']],
  pilihan: [
    { t: 'Terima balapannya', aksi: () => ({ baris: [['yanto', g.s.motor.ada ? 'Rem sebelum tikungan, bukan di dalamnya. Lubang di Jalan Raya jangan dilawan.' : 'Pakai motor saya. Rem sebelum tikungan, bukan di dalamnya.'], ['yanto', 'Dan jangan sampai kena orang. Surat bisa dibuat lagi.']], selesai: () => pilih('balap') }) },
    { t: 'Kumpulkan tanda tangan, lapor Pak RT', kunci: g.s.nama < BALAP.percaya && 'Namamu belum cukup dipercaya', aksi: () => { catat(g, 'lapor'); g.lewat(90); g.namaBaik(1); g.dekat('yanto', 1); g.s.preman.dendam ??= g.s.menit + 240; return { baris: [layar('Satu setengah jam, dua puluh satu tanda tangan. Yang terakhir tanda tangan malah istri salah satu dari mereka.'), ['rt', 'Suratnya saya ambil sendiri tadi. Mereka kaget ada yang datang bawa map.'], ['yanto', 'Dua puluh satu orang, Mas. Saya kira yang kenal saya cuma aplikasi.']], selesai: () => pilih('lapor') }; } },
    { t: 'Tebus STNK-nya', harga: BALAP.tebus, aksi: () => { g.bayar(BALAP.tebus, 'Tebusan STNK Mas Yanto'); catat(g, 'bayar'); g.dekat('yanto', 2); return { baris: [['preman', 'Lunas untuk bulan ini. Bulan depan kami ingatkan, gratis.'], ['yanto', 'Saya ganti, Mas. Pelan-pelan, kayak motor saya.']], selesai: () => pilih('bayar') }; } },
    { t: 'Aku tidak bisa bantu', aksi: () => ({ baris: [['yanto', 'Tidak apa-apa. Jalan kaki juga sehat, kata orang yang punya motor.']], pilihan: [
      { t: 'Pikirkan dulu', aksi: () => ({ baris: [['yanto', 'Saya di sini sampai setengah sembilan lewat.']] }) },
      { t: 'Pulang saja', aksi: () => { catat(g, 'biar'); g.dekat('yanto', -1); g.namaBaik(-1); return { baris: [layar('Besoknya Mas Yanto menarik ojek sambil menghindari setiap pos polisi. Jalannya jadi dua kali lebih jauh.')], selesai: () => pilih('biar') }; } }] }) },
  ],
});
/** Sesudah menang. @param usai(isi) */
export const menangBalap = (g, usai) => ({
  baris: [['preman', '(melepas helm, lama) Motor itu diapakan?'], ['yanto', 'Diservis, Mas. Coba sekali-sekali.'], ['preman', 'Ya sudah. Mau apa?']],
  pilihan: [
    { t: 'STNK Mas Yanto. Itu saja', aksi: () => { catat(g, 'stnk'); g.dekat('yanto', 2); g.namaBaik(1); return { baris: [layar('Selembar kertas kusut pindah tangan. Mas Yanto memeriksanya dua kali, lalu mencium bagian yang ada namanya.'), ['yanto', 'Kalau butuh motor malam-malam, tidak usah tanya. Bawa.']], selesai: () => usai('Mas Yanto tidak akan lupa') }; } },
    { t: `STNK dan taruhannya, ${rp(BALAP.hadiah)}`, aksi: () => { catat(g, 'uang'); g.dapat(BALAP.hadiah, 'Taruhan balapan'); g.dekat('yanto', 1); g.s.jejakKotor += 1; g.s.preman.dendam ??= g.s.menit + 150; return { baris: [['preman', '(menghitung pelan, supaya kamu ikut merasa) Uang ini punya orang banyak, lho.'], ['yanto', 'Iya, Mas. Punya kami. Setoran minggu lalu.'], layar('Suratnya kembali. Uangnya di sakumu, dan Mas Yanto tidak bertanya.')], selesai: () => usai('Mereka akan menagih kekalahannya') }; } },
    { t: '“Mulai besok, pangkalan ini tidak setor lagi.”', aksi: () => { if (g.s.nama >= BALAP.disegani) { catat(g, 'bebas'); g.dekat('yanto', 2); g.namaBaik(2); return { baris: [layar('Tidak ada yang tertawa. Dari warung, dari pos, dari balik tirai, orang-orang keluar dan berdiri. Tidak bicara. Cuma berdiri.'), ['preman', '...Sebulan. Kita lihat sebulan.'], ['yanto', 'Mas, tadi itu bukan motornya yang menang.']], selesai: () => usai('Pangkalan ojol bebas setoran') }; }
      catat(g, 'stnk'); g.dekat('yanto', 2); g.s.preman.dendam ??= g.s.menit + 200; return { baris: [['preman', '(tertawa) Sama siapa? Kamu sendirian, Mas.'], layar('Kamu menoleh. Memang sendirian. Tapi STNK-nya tetap kembali, karena yang ini direkam orang.'), ['yanto', 'Belum waktunya, Mas. Orang harus kenal dulu, baru ikut berdiri.']], selesai: () => usai('STNK kembali. Setorannya belum hilang') }; } },
  ],
});
/** Sesudah kalah atau berhenti: taruhannya melayang, boleh dicoba lagi besok malam. */
export function kalahBalap(g, berhenti) {
  const n = Math.min(g.s.uang, BALAP.taruhan); if (n) g.bayar(n, 'Kalah balapan'); q(g).balapLagi = g.s.hari + BALAP.kalahLagi; q(g).gagal++;
  return { baris: [['preman', berhenti ? 'Lho, kok jalan kaki? Balapannya pakai motor, Mas.' : 'Bagus larinya. Bagus sekali, dari belakang.'], n ? layar(`Taruhannya ${rp(n)}. Tidak ada yang bilang soal taruhan sebelumnya.`) : layar('Mereka menagih taruhan. Sakumu kosong, dan itu pertama kalinya menguntungkan.'), ['yanto', 'Sudah, Mas. Besok malam mereka di sini lagi. Mereka selalu di sini lagi.']] };
}
export const ingatBalap = (g) => q(g).hari.balap === g.s.hari && { stnk: 'Selembar STNK pulang ke dompet yang benar.', uang: 'Uang setoran orang banyak menginap di sakumu.', bebas: 'Pangkalan ojol malam ini tidak menyetor apa-apa, untuk pertama kalinya.', lapor: 'Dua puluh satu tanda tangan ternyata lebih cepat dari motor.', bayar: 'Kamu menebus surat orang. Bulan depan mereka ingat.', biar: 'Mas Yanto mencari jalan pulang yang tidak ada polisinya.' }[q(g).balap];
