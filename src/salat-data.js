// Waktu salat dan kalimat-kalimatnya. Salat selalu pilihan pemain: tidak pernah diminta, tidak pernah ada hukumannya.
/** Waktu salat berjamaah di masjid. */
export const SALAT = [[4.4, 5], [12, 12.6], [15.2, 15.8], [18, 18.5], [19.2, 19.7]];
/** [nama, mulai, habis]; jamaahnya ada di awal waktunya, sesuai SALAT. */
export const WAKTU = [['subuh', 4.4, 5.8], ['zuhur', 12, 15.1], ['asar', 15.2, 17.8], ['magrib', 18, 19.1], ['isya', 19.2, 24]];
/** Salat yang bisa dikerjakan sekarang: { id, nama, jamaah }, atau null. */
export function cocokSalat(g) { const j = g.jam(), id = WAKTU.findIndex(([, a, b]) => j >= a && j < b); if (id < 0 || g.s.salat?.hari === g.s.hari && g.s.salat.sudah.includes(id)) return null; return { id, nama: WAKTU[id][0], jamaah: j < SALAT[id][1] }; }
/** Yang dipikirkan pemain waktu berdoa, menurut apa yang sudah dia perbuat. */
export function doaSalat(g) {
  const s = g.s, m = s.maling ?? {};
  if (m.dirampas) return 'Kamu teringat orang yang kendaraannya kamu rampas. Doamu jadi lama.';
  if (m.dicuri || s.jejakKotor >= 4) return 'Ada perbuatan yang belum berani kamu ceritakan ke siapa pun. Di sini kamu mengakuinya.';
  if (s.rantai?.jam_halte?.pilih === 0) return 'Kamu berdoa untuk ibu di halte, supaya yang dia tunggu cepat pulang.';
  return ['Kamu berdoa untuk Ibu, supaya batuknya cepat sembuh.', 'Kamu minta rezeki yang cukup. Tidak harus banyak.', 'Kamu berdoa untuk orang-orang di gang, satu per satu.'][s.hari % 3];
}
const layar = (t) => ['layar', t], bapak = (t) => ['warga', t];
/** Sesudah salat berjamaah: bapak di sebelah menyapa. total: sudah berapa kali salat di masjid ini. */
export function sesudahSalat(g, { jamaah, total }) {
  if (!jamaah) return { baris: [layar('Kamu melipat sajadah. Badanmu terasa lebih ringan.')] };
  const s = g.s, sapa = total === 3 ? [bapak('Kamu sudah tiga kali berdiri di tempat itu, Nak.'), bapak('Dulu tempat itu selalu diisi orang yang sama. Penghuni kamar nomor 3, di gang.'), layar('Dia menunjuk karpet di bawah kakimu. Warnanya lebih pudar daripada yang lain.')]
    : total === 7 ? [bapak('Orang yang dulu salat di tempatmu itu pernah menitip pesan.'), bapak('Katanya, kalau ada anak muda yang berdiri di sana, jangan disuruh pindah.'), layar('Kamu bertanya kapan pesan itu dititipkan. Dia sudah lupa.')]
      : [bapak(['Mari, Nak. Hati-hati pulangnya.', 'Baru kelihatan. Kerja di mana sekarang?', 'Kalau sempat, mampir lagi. Safnya masih banyak yang kosong.'][total % 3])];
  return { baris: sapa, pilihan: [
    { t: 'Bersalaman, lalu pulang', aksi: () => ({ baris: [layar('Tangannya kasar dan hangat. Dia tidak bertanya apa-apa lagi.')] }) },
    { t: 'Isi kotak amal, Rp10 ribu', harga: 10, kunci: s.uang < 10 && 'Uangmu tidak cukup', aksi: () => { g.bayar(10, 'Kotak amal'); if (s.tanda.amal) return { baris: [layar('Uangnya masuk ke kotak kayu itu.')] }; s.tanda.amal = true; g.namaBaik(1); return { baris: [layar('Uangnya masuk ke kotak kayu itu. Bapak tadi pura-pura tidak melihat.')] }; } },
    { t: 'Duduk sebentar di teras (20 menit)', kegiatan: null, aksi: () => { g.lewat(20); g.istirahat(8); return { baris: [layar('Angin lewat di teras. Untuk sebentar, tidak ada yang menagih.')] }; } }] };
}
