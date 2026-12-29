// Kejadian yang menyimpan sepotong cerita lama kota ini. Bentuknya sama dengan KEJADIAN_ACAK di kejadian.js, dan didahulukan sebelum kejadian biasa.
// Semua yang mereka katakan benar. Artinya dibiarkan terbuka, seperti jejak di bapak.js.
const bangkuHalte = (a) => { a.kotak('#8a6240', 0, .44, -.12, 1.7, .06, .4); for (const x of [-.7, .7]) a.kotak('#4a4f55', x, .21, -.12, .06, .42, .34); a.kotak('#c94f5a', .55, .56, -.1, .3, .2, .2); };
const mejaJahit = (a) => {
  a.kotak('#8a5a34', 0, .7, .5, 1.05, .05, .55); for (const x of [-.46, .46]) for (const z of [.28, .72]) a.kotak('#5f5a52', x, .34, z, .05, .68, .05);
  a.kotak('#7a4a2b', .1, .85, .5, .58, .24, .36); a.kotak('#5b3420', .1, .975, .5, .6, .02, .38); for (const x of [-.12, .32]) a.kotak('#c9a24a', x, .87, .69, .05, .06, .02); a.tabung('#c9302c', -.4, .77, .42, .03, .08); a.tabung('#2d62b8', -.4, .77, .56, .03, .08);
};
const mejaMalam = (a) => {
  a.kotak('#6b7077', 0, .72, .5, 1.1, .05, .5); for (const x of [-.48, .48]) a.kotak('#4a4f55', x, .35, .5, .05, .7, .42); a.kotak('#f5f1e4', -.22, .755, .5, .3, .02, .22); a.kotak('#f5f1e4', -.2, .775, .5, .3, .02, .22, [0, .2, 0]);
  a.kotak(a.cat('#ffe2a0', { emissive: '#ffcf70', emissiveIntensity: .9 }), .36, .86, .5, .1, .2, .1); a.kotak('#22262c', .36, .98, .5, .14, .04, .14);
};
export const KEJADIAN_LORE = [
  { id: 'jam_halte', lore: true, nama: 'Ibu yang menunggu bus', tempat: 'halte', jam: [16, 23], orang: [[1, 0, 0]], bangun: bangkuHalte, buka: 'Seorang ibu duduk sendirian di dekat halte. Jam di halte mati di angka 07.12. Kata ibu itu, anaknya naik bus pada jam itu.', pilih: [
    { t: 'Duduk menemaninya', jalur: 'baik', akibat: { menit: 25, baik: 2 }, jawab: 'Dia pergi kerja sebelas tahun lalu. Jam itu saya yang mematikan. (tersenyum) Supaya kalau pulang, dia belum terlambat.', sebut: 'Seorang ibu mematikan jam di halte, karena anaknya belum pulang. Malam ini kamu menemaninya.' },
    { t: '“Busnya sudah tidak ada, Bu.”', akibat: { menit: 5 }, jawab: 'Saya tahu, Nak. Sudah lama saya tahu. Tapi kalau saya di rumah, saya harus menunggu di mana?', sebut: 'Kamu bilang ke seorang ibu bahwa bus anaknya sudah tidak ada. Dia tetap menunggu.' }] },
  { id: 'penjahit_koper', lore: true, hari: 14, nama: 'Penjahit koper', tempat: 'pasar', jam: [8, 18], orang: [[2, 0, 0]], bangun: mejaJahit, buka: 'Seorang penjahit koper menatapmu lama sekali. Katanya, cara jalanmu mirip orang yang dulu memesan koper kepadanya.', pilih: [
    { t: 'Tanya siapa orang itu', akibat: { menit: 15, baik: 1 }, jawab: 'Namanya saya lupa. Dia pesan dua koper yang sama persis. Satu dia bawa sendiri. Satu lagi untuk orang yang katanya akan menyusul.', sebut: 'Seorang penjahit pernah membuat dua koper yang sama persis untuk satu orang.' },
    { t: 'Tanya soal koper kembarnya', akibat: { menit: 15 }, jawab: 'Dua-duanya saya beri kantong rahasia di lapisan dalam. Dia yang minta. Katanya: “Yang penting jangan ditaruh di tempat yang gampang dicari.”', sebut: 'Ada dua koper kembar yang punya kantong rahasia. Penjahitnya tidak tahu apa isinya.' }] },
  { id: 'antrean_malam', lore: true, hari: 3, nama: 'Antrean tengah malam', tempat: 'layanan', jam: [19.5, 23.5], orang: [[0, 0, 0]], bangun: mejaMalam, siapa: 'petugas', buka: 'Kantor Layanan warga sudah tutup, tapi seorang petugas masih duduk di depannya. Dia memanggil nomor antrean satu per satu. Tidak ada yang datang.', pilih: [
    { t: 'Tanya siapa yang dia panggil', jalur: 'baik', akibat: { menit: 15, baik: 1 }, jawab: 'Orang-orang yang dulu saya suruh datang lagi besok. Besoknya kantor kami tutup. Jadi sekarang saya yang menunggu mereka.', sebut: 'Seorang petugas memanggil nomor antrean tiap malam. Dia menunggu orang yang dulu dia suruh pulang.' },
    { t: 'Jawab waktu nomor 31 dipanggil', akibat: { menit: 10 }, jawab: '(berdiri, lalu melihat wajahmu) Oh. Maaf. Suaramu mirip sekali. Orang yang punya nomor itu berjanji akan kembali.', sebut: 'Kamu menjawab waktu nomor 31 dipanggil. Petugasnya mengira kamu orang lain.' }] },
];
