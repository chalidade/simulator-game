// Kata-kata di angkot dan becak. Kalimatnya harus langsung dimengerti, tanpa istilah yang tidak dijelaskan.
/** Obrolan selama di angkot, bergantian. */
export const DI_ANGKOT = [
  ['sopirangkot', 'Geser sedikit, Bu! Masih muat satu lagi!'], ['warga', 'Bang, ini sudah penuh dari tadi.'], ['sopirangkot', 'Penuh itu kalau sudah ada yang duduk di atap, Bu.'],
  ['warga', 'Dulu naik angkot masih dua ribu. Sekarang dua ribu cuma cukup buat parkir.'], ['sopirangkot', 'Setoran saya seratus dua puluh ribu sehari. Hari ini baru dapat empat puluh.'], ['warga', 'Itu siapa yang bawa ayam? Ayamnya melihat saya terus.'],
  ['sopirangkot', 'Sekarang orang naik ojek semua. Pesan dari ponsel, saya yang disalip.'], ['warga', 'Kalau mau turun bilang kiri, Mas. Yang keras. Sopirnya sedang menelepon istrinya.'],
];
/** Obrolan abang becak. */
export const DI_BECAK = [
  ['abangbecak', 'Saya mengayuh sejak tahun sembilan dua. Betis saya sudah seperti pohon kelapa.'], ['abangbecak', 'Anak saya dua, Mas. Yang besar sudah bisa ikut membantu ibunya jualan.'], ['abangbecak', 'Katanya becak mau dilarang lagi. Tiap mau pemilihan kami dibolehkan, habis itu dikejar.'],
  ['abangbecak', 'Kalau tanjakan jangan bernapas dulu, Mas. Biar ringan.'], ['abangbecak', 'Tidak pakai bensin, tidak pakai ponsel. Pakai nasi.'],
];
export const CERITA_ANGKOT = ['Bangku ini dibuat untuk empat orang. Menurut sopirnya, masih muat enam.', 'Kamu duduk sambil memangku tas orang yang tidak kamu kenal.'];
/** Yang dikatakan waktu dibayar, dan waktu ditinggal lari. */
export const SAAT_BAYAR = { angkot: ['sopirangkot', 'Pas, ya. Hati-hati turunnya, ada motor dari kiri.'], becak: ['abangbecak', 'Terima kasih, Mas. Semoga lancar urusannya.'], lebih: ['abangbecak', 'Kembaliannya buat saya? Alhamdulillah. Malam ini anak saya makan telur.'] };
export const SAAT_LARI = {
  angkot: [['sopirangkot', 'Woi! Bayar dulu! Setoran saya belum cukup!'], ['layar', 'Kamu lari. Penumpang lain mengingat wajahmu.']],
  becak: [['abangbecak', 'Mas! Mas, saya belum dibayar!'], ['layar', 'Dia mencoba mengejar, lalu berhenti. Kakinya sudah habis dipakai mengantarmu.']],
};
