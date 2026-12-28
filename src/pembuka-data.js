// Naskah video pembuka. Kalimat, urutan, lama adegan (detik), dan letak kamera cukup diubah di sini; gambarnya dibuat di pembuka.js.
// bidik: potongan kamera, [detik mulai, dari, melihat ke, bidang pandang, sampai dari, sampai melihat ke, sampai bidang pandang, fokus]. Kameranya bergeser pelan sepanjang potongannya.
//   dari bisa { wajah: siapa, jarak: [samping, naik, depan] }: letaknya dihitung dari wajah orang itu. fokus: { orang, lalu: [detik, orang berikutnya] }.
// teks: [detik, siapa, kalimat].
// hitam: adegan dibuka dan ditutup dari layar hitam. jeda: videonya menunggu pilihan di akhir adegan. cabang: hanya kalau pilihan itu yang diambil.
// di: 'kota' berarti direkam di dunia gamenya sendiri, bukan di panggung pembuka.
export const ADEGAN = [
  { id: 'aula', lama: 7, hitam: 1, cahaya: 'aula', bidik: [[0, [2.3, 2.75, -10.6], [-.3, 1.5, 1], 46, [2.1, 2.7, -10.3], [-.3, 1.5, 1], 45], [1.3, [-.9, 1.75, -4.3], [.4, 2.0, -7.15], 34, [-.7, 1.8, -4.8], [.42, 2.02, -7.15], 32], [4.2, [1.8, 2.6, -9.8], [-.2, 1.5, 1], 44, [1.7, 2.6, -9.5], [-.2, 1.5, 1], 41]], teks: [[1.4, 'rektor', 'Kalian adalah masa depan bangsa.'], [4.6, 'layar', '(tepuk tangan)']] },
  { id: 'bangga', lama: 5, cahaya: 'aula', bidik: [[0, [.42, 1.5, -1.95], [0, 1.5, -.2], 36, [.1, 1.54, -1.35], [-.04, 1.55, -.2], 31, { orang: 'kamu' }]], teks: [[1.2, 'rektor', 'Mohon toganya dikembalikan sebelum jam dua.']] },
  { id: 'foto', lama: 9.5, cahaya: 'pagi', bidik: [[0, [-.95, 1.16, 2.15], [-.72, .93, 0], 34, [-.9, 1.15, 1.95], [-.7, .95, 0], 33], [3.6, [.72, 1.42, 1.75], [.55, 1.33, 0], 34, [.68, 1.42, 1.6], [.52, 1.35, 0], 34], [7.5, [0, 1.42, 4.1], [0, 1.12, 0], 36, [0, 1.4, 3.9], [0, 1.12, 0], 36]], teks: [[.7, 'ibu', 'Biar Bapakmu kebagian tempat.'], [3.8, 'sari', 'Kak, kalau sudah sarjana langsung kaya, ya?'], [6.7, 'kamu', 'Bertahap.']] },
  { id: 'teras', lama: 12, cahaya: 'siang', bidik: [[0, [0, 1.72, -2.15], [0, 1.72, -3], 40, [-1.5, 1.7, 6], [.55, 1.05, .5], 38, .9, 4.2], [8.4, { wajah: 'kamu', jarak: [.42, -.02, 1.05] }, null, 32, { wajah: 'kamu', jarak: [.36, .0, .85] }, null, 30]], teks: [[.4, 'layar', 'Tiga bulan kemudian.']] },
  { id: 'batuk', lama: 10.6, cahaya: 'siang', bidik: [[0, [-.2, 1.44, -2.72], [-1.3, 1.36, -2.26], 36, [-.34, 1.43, -2.72], [-1.3, 1.35, -2.28], 34], [3.5, [2.5, 1.45, 2.9], [.1, 1.12, -.7], 38, [2.1, 1.42, 2.5], [-.1, 1.16, -.8], 32, { orang: 'kamu', lalu: [7.4, 'ibu'] }]], teks: [[.4, 'ibu', '(batuk) (batuk)'], [2.3, 'layar', 'Ibu menyalakan keran supaya kamu tidak mendengar batuknya.'], [5.2, 'kamu', 'Bu? Batuknya kambuh lagi?'], [7.7, 'ibu', 'Debu. Cuma debu.']] },
  { id: 'kabar', lama: 11.5, cahaya: 'siang', bidik: [[0, { wajah: 'kamu', jarak: [.4, .0, 1.05] }, null, 33, { wajah: 'kamu', jarak: [.34, .02, .85] }, null, 31], [3.9, [1.75, 1.35, 2.75], [1.12, 1.12, .6], 36, [1.6, 1.32, 2.55], [1.05, 1.14, .5], 35], [6.5, [-.12, 1.46, -2.35], [-1.32, 1.38, -2.2], 34, [-.4, 1.46, -2.3], [-1.32, 1.4, -2.2], 30]], teks: [[4.2, 'sari', 'Bu! Kakak diterima! Di Jakarta!'], [6.7, 'layar', 'Ibu mematikan keran.'], [8.3, 'ibu', 'Alhamdulillah.']] },
  { id: 'meja', lama: 16, hitam: 1, jeda: 'ongkos', cahaya: 'malam', bidik: [[0, [-1.75, 1.62, 1.62], [.12, 1.0, -.12], 40, [-1.6, 1.56, 1.45], [.1, 1.0, -.1], 38], [3.1, [.5, 1.16, .46], [.02, .86, -.06], 32, [.4, 1.12, .4], [.0, .87, -.03], 29], [5.1, { wajah: 'kamu', jarak: [.4, .05, .95] }, null, 32, { wajah: 'kamu', jarak: [.34, .05, .8] }, null, 30], [8.7, { wajah: 'ibu', jarak: [-.36, .04, .95] }, null, 31, { wajah: 'ibu', jarak: [-.28, .03, .72] }, null, 27], [13.3, [-1.35, 1.72, 1.35], [.12, .98, -.1], 42, [-1.25, 1.66, 1.25], [.12, 1.0, -.1], 41]], teks: [[.9, 'ibu', 'Ini ada simpanan.'], [5.3, 'kamu', 'Bu, jangan. Itu buat berobat Ibu.'], [8.9, 'ibu', 'Batuk kan bisa kapan saja. Kerjaan belum tentu.']] },
  { id: 'kaleng', lama: 6.5, cabang: 'tabungan', cahaya: 'malam', bidik: [[0, [2.05, 1.6, -.75], [.98, 1.36, -1.12], 42, [2.0, 1.58, -.95], [.98, 1.38, -1.15], 39], [3.2, [1.95, 1.62, -1.12], [.98, 1.44, -1.13], 36, [1.85, 1.6, -1.12], [.98, 1.44, -1.13], 33]], teks: [[.6, 'ibu', 'Enggak usah diganti. Yang penting sering kasih kabar.'], [3.4, 'layar', 'Itu semua tabungan Ibu. Sekarang kalengnya kosong.']] },
  { id: 'kalender', lama: 5.5, cabang: 'tetangga', cahaya: 'malam', bidik: [[0, [-.4, 1.6, .5], [-1.05, 1.52, -1.4], 42, [-.5, 1.6, .2], [-1.05, 1.54, -1.4], 38]], teks: [[.4, 'tetangga', 'Boleh. Enggak usah buru-buru dikembalikan.'], [2.9, 'layar', 'Tetangga menulis utangmu di kalender ruang tamunya.']] },
  { id: 'karung', lama: 5.5, cabang: 'kerja', cahaya: 'siang', bidik: [[0, [-1.2, 1.3, 7.6], [.2, 1.15, 3.6], 38, [-1.0, 1.3, 7.2], [.2, 1.18, 3.6], 34]], teks: [[.4, 'teman', 'Sarjana, ya? Angkatnya pakai ilmu, dong.'], [2.9, 'layar', 'Seminggu kamu kerja angkut barang. Pesan dari kantor itu masih sama: “Kuota tinggal 1, Kak.”']] },
  { id: 'koper', lama: 9.5, hitam: .6, jeda: 'bawa', cahaya: 'malam', bidik: [[0, { wajah: 'ibu', jarak: [.5, .03, 1.15] }, null, 34, { wajah: 'ibu', jarak: [.42, .02, .9] }, null, 31], [4.6, [.5, 1.62, 2.5], [-.1, .85, -.35], 42, [.12, 1.68, 1.55], [-.05, .62, -.42], 42]], teks: [[.8, 'ibu', 'Ini koper Bapakmu. Dulu dia juga pergi ke Jakarta.'], [5.6, 'layar', 'Di koper itu ada bekas stiker yang sudah dikerok. Sisanya mirip gambar bibir tersenyum.']] },
  { id: 'halte', lama: 9.5, hitam: .8, cahaya: 'subuh', bidik: [[0, [2.9, 1.5, 4.6], [-.2, 1.2, .3], 40, [2.7, 1.5, 4.4], [-.2, 1.2, .3], 39], [3.6, { wajah: 'sari', jarak: [.34, .02, .95] }, null, 33, { wajah: 'sari', jarak: [.3, .02, .8] }, null, 30], [6.9, [.95, 1.5, -.95], [-.34, 1.4, .41], 33, [.8, 1.5, -.8], [-.34, 1.42, .41], 31]], teks: [[.8, 'kernet', 'Rodanya lepas satu. Nih, kenang-kenangan.'], [3.8, 'sari', 'Kak, kalau sudah punya kantor, foto di depannya, ya!']] },
  { id: 'lambai', lama: 11.5, cahaya: 'subuh', bidik: [[0, [-1.6, 1.75, 2], [-1.4, 1.2, -4], 44]], teks: [[.8, 'ibu', 'Hati-hati sama orang. (diam) Tapi jangan curiga terus. Capek.'], [5.6, 'sari', 'Dadah, Kakak! Cepat pulang, ya!'], [7.9, 'layar', 'Ibu menahan batuknya sampai busmu berangkat.']] },
  { id: 'surat', lama: 12.5, hitam: .5, cahaya: 'bis', bidik: [[0, [-1.0, 1.36, .8], [-.1, 1.1, -.1], 38, [-.9, 1.34, .7], [-.1, 1.12, -.1], 35], [4, { surat: [.03, .13, .4] }, null, 34, { surat: [.02, .11, .35] }, null, 32], [8.1, { wajah: 'kamu', jarak: [.34, .02, .92] }, null, 32, { wajah: 'kamu', jarak: [.24, .02, .7] }, null, 29]], teks: [[.7, 'layar', 'Di saku jaketmu ada surat kecil dari Ibu.'], [4.2, 'ibu', 'Kalau lapar, makan. Kalau capek, duduk. Kalau malu pulang, telepon.']] },
  { id: 'bis', lama: 13.5, cahaya: 'bis', judul: [4.6, 9.4], bidik: [[0, [-1.0, 1.36, .8], [-.14, 1.24, -.16], 38, [-.88, 1.34, .66], [-.14, 1.25, -.16], 35]], teks: [[9.4, 'kernet', 'Terminal, terminal! Yang turun, turun! Yang tidur, turun juga!']] },
  { id: 'injak', di: 'kota', lama: 8, hitam: .5, teks: [[3.6, 'layar', 'Selamat datang di Jakarta. Toilet Rp2.000. Keluar terminal lewat toilet.']] },
  { id: 'jek', di: 'kota', lama: 5, teks: [[.4, 'jek', 'Saya bantu, ya!'], [2.4, 'kamu', 'Eh. Bang? Bang!']] },
];

/** Lamaran yang menghitung sendiri di layar selama adegan teras: [detik, tulisan]. */
export const LAMARAN = [[2.8, 'Lamaran terkirim: 12'], [4.6, 'Lamaran terkirim: 38'], [6.4, 'Lamaran terkirim: 67. Dibalas: 1'], [8.6, 'Isi balasannya: “Maaf, salah kirim.”']];
export const PESAN_RANI = ['Rani HRD', 'Selamat! Profil Kakak terpilih dari ribuan kandidat. Penempatan Jakarta. Mulai minggu depan. Kuota tinggal 1.'];
/** Yang bertulisan di panggung. */
export const TULISAN = { spanduk: ['WISUDA SARJANA', 'Gedung Olahraga Serbaguna Ganda'], bis: 'JAKARTA', kalender: 'KAMU, 60 RIBU', surat: ['Kalau lapar, makan.', 'Kalau capek, duduk.', 'Kalau malu pulang,', 'telepon.'] };

export const JEDA = { ongkos: 'Ongkosnya dari mana?', bawa: 'Pilih tiga yang dibawa' };

/** Sesudah koper terkejar, sebelum hari pertama: kenapa pemain bangun di kos Bu Ida. */
export const SESUDAH = ['Ternyata lowongannya penipuan. Kamu sudah bayar seragam tiga ratus ribu, tapi pekerjaannya tidak ada.', 'Malamnya kamu menyewa kamar kecil di kos Bu Ida. Sewanya harus dibayar besok.'];

// ---- kejar koper di terminal ----------------------------------------------------------------------------
/** Letak di peta terminal. jalur: dilewati Bang Jek; ramai: orang di sana, [rupa, x, z, hadap, kalimat kalau didekati]. */
export const KEJAR = {
  turun: [114.2, 70.2, 0], jek: [116.4, 73.6], tujuan: 'Kejar kopermu',
  jalur: [[118.6, 75.5], [120.6, 70], [120.2, 60.5], [115, 57.2], [108, 57], [102.2, 57.6], [102, 66], [102.3, 74.6], [108.5, 75.6], [111.6, 79.5], [112.2, 84.2]],
  laju: [1, 5.5, 12],          // laju jalannya terhadap langkah biasa, jarak waktu dia mempercepat, dan jarak waktu dia berhenti menunggu
  ramai: [[2, 119.6, 66, -1.6, 'Bandung, Bandung! Yang ke Bogor juga naik ini!'], [1, 117.2, 58.8, .4, null], [0, 111.4, 55.6, .2, 'Ojek, Mas? Kopernya sudah naik duluan tuh.'], [3, 104.6, 55.4, .3, 'Air, tisu, kacang! Dipilih, dipilih!'], [1, 103.6, 70, -1.3, null], [2, 106.6, 77.6, 2.6, 'Lari, Mas! Tadi juga ada yang lari, tapi kalah.'], [0, 115.8, 78.2, -2.4, null], [3, 109.2, 83.6, 1.8, 'Pengumuman: bus jurusan (tidak jelas) masuk jalur (tidak jelas).']],
  tunggu: ['Ayo, Mas! Kopernya sudah jauh!', 'Sini, sini! Jangan malu-malu!', 'Capek, ya? Makanya saya bantu.'],
};
/** terima(cara): cara 'bayar' atau 'tolak'. */
export const dialogJek = (rp, harga, terima) => ({
  baris: [['layar', 'Di pintu keluar, dia menaruh kopermu dengan rapi.'], ['jek', `Nah, sampai. Jasa angkut, ${rp(harga)}.`], ['kamu', 'Saya enggak minta diangkutin.'], ['jek', 'Sudah telanjur saya angkat, Bos. Tetap harus bayar.']],
  pilihan: [
    { t: `Bayar ${rp(harga)}`, aksi: () => { terima('bayar'); return { baris: [['jek', 'Makasih, Bos. Lain kali jaga kopernya, ya.'], ['layar', 'Kopermu diantar sampai ke angkot. Rodanya tinggal tiga, tapi punggungmu utuh.']] }; } },
    { t: 'Tolak, angkut sendiri', aksi: () => { terima('tolak'); return { baris: [['jek', '(tertawa) Boleh. Mukamu saya ingat, ya.'], ['layar', 'Kopermu beroda tiga dan jalannya miring. Kamu menyeretnya sampai ke tempat wawancara.']] }; } }],
});
