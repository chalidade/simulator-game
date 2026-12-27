// Naskah video pembuka. Kalimat, urutan, lama adegan (detik), dan letak kamera cukup diubah di sini; gambarnya dibuat di pembuka.js.
// kamera: [dari, melihat ke, bidang pandang], digeser pelan ke `sampai` kalau ada. teks: [detik, siapa, kalimat].
// hitam: adegan dibuka dan ditutup dari layar hitam. jeda: videonya menunggu pilihan di akhir adegan. cabang: hanya kalau pilihan itu yang diambil.
// di: 'kota' berarti direkam di dunia gamenya sendiri, bukan di panggung pembuka.
export const ADEGAN = [
  { id: 'aula', lama: 7, hitam: 1, cahaya: 'aula', kamera: [[2.3, 2.75, -10.6], [-.3, 1.5, 1], 46], sampai: [[1.7, 2.6, -9.7], [-.2, 1.5, 1], 43], teks: [[1.4, 'rektor', 'Kalian adalah masa depan bangsa.'], [4.6, 'layar', '(tepuk tangan)']] },
  { id: 'bangga', lama: 5, cahaya: 'aula', kamera: [[.42, 1.5, -1.95], [0, 1.5, -.2], 36], sampai: [[.3, 1.52, -1.62], [0, 1.52, -.2], 34], teks: [[1.2, 'rektor', 'Mohon toganya dikembalikan sebelum jam dua.']] },
  { id: 'foto', lama: 8.5, cahaya: 'pagi', kamera: [[0, 1.42, 4.3], [0, 1.12, 0], 36], sampai: [[0, 1.4, 3.9], [0, 1.12, 0], 36], teks: [[.8, 'ibu', 'Biar Bapakmu kebagian tempat.'], [3.8, 'sari', 'Kak, kalau sudah sarjana langsung kaya, ya?'], [6.2, 'kamu', 'Bertahap.']] },
  { id: 'teras', lama: 12, cahaya: 'siang', kamera: [[0, 1.72, -2.15], [0, 1.72, -3], 40], sampai: [[-1.5, 1.7, 6], [.55, 1.05, .5], 38], teks: [[.4, 'layar', 'Tiga bulan kemudian.']] },
  { id: 'batuk', lama: 6, cahaya: 'siang', kamera: [[2.5, 1.45, 2.9], [.1, 1.12, -.7], 38], sampai: [[2.3, 1.42, 2.6], [-.1, 1.14, -.8], 34], teks: [[.8, 'ibu', '(batuk)'], [2.4, 'layar', 'Keran dibuka, supaya batuknya tidak terdengar.']] },
  { id: 'kabar', lama: 8.5, cahaya: 'siang', kamera: [[1.75, 1.35, 2.75], [1.12, 1.12, .6], 34], sampai: [[1.5, 1.32, 2.5], [1.0, 1.14, .5], 34], teks: [[4.6, 'sari', 'Bu! Kakak diterima! Di Jakarta!'], [7, 'layar', 'Suara keran berhenti.']] },
  { id: 'meja', lama: 7.5, hitam: 1, jeda: 'ongkos', cahaya: 'malam', kamera: [[-1.5, 1.5, 1.95], [.1, .98, 0], 40], sampai: [[-1.2, 1.45, 1.75], [.15, 1, 0], 38], teks: [[1.2, 'ibu', 'Ini ada simpanan. Tadinya buat periksa, tapi batuk kan bisa kapan saja.']] },
  { id: 'kaleng', lama: 5.5, cabang: 'tabungan', cahaya: 'malam', kamera: [[-.5, 1.6, .7], [.9, 1.5, -1.3], 38], teks: [[.4, 'ibu', 'Diganti pakai kabar saja.'], [2.9, 'layar', 'Kaleng kosong itu kembali ke rak, seperti masih ada isinya.']] },
  { id: 'kalender', lama: 5.5, cabang: 'tetangga', cahaya: 'malam', kamera: [[-.55, 1.6, .35], [-1.0, 1.52, -1.4], 42], teks: [[.4, 'tetangga', 'Boleh. Enggak usah buru-buru dikembalikan.'], [2.9, 'layar', 'Namamu ditulis di kalender, di ruang tamu yang dilewati semua orang.']] },
  { id: 'karung', lama: 5.5, cabang: 'kerja', cahaya: 'siang', kamera: [[-1.2, 1.3, 7.6], [.2, 1.15, 3.6], 38], teks: [[.4, 'teman', 'Sarjana, ya? Angkatnya pakai ilmu, dong.'], [2.9, 'layar', 'Hari ketujuh. Pesannya masih sama: “Kuota tinggal 1, Kak.”']] },
  { id: 'koper', lama: 9.5, hitam: .6, jeda: 'bawa', cahaya: 'malam', kamera: [[.5, 1.62, 2.5], [-.1, .85, -.35], 42], sampai: [[.12, 1.68, 1.55], [-.05, .62, -.42], 42], teks: [[1.2, 'ibu', 'Punya Bapakmu. Dulu dia juga pernah ke Jakarta.'], [5.2, 'layar', 'Di balik tutupnya ada stiker yang dikerok. Tersisa satu lengkungan merah, seperti separuh senyum.']] },
  { id: 'halte', lama: 8, hitam: .8, cahaya: 'subuh', kamera: [[2.9, 1.5, 4.6], [-.2, 1.2, .3], 40], sampai: [[2.5, 1.5, 4.2], [-.2, 1.2, .3], 38], teks: [[.8, 'kernet', 'Rodanya lepas satu. Nih, kenang-kenangan.'], [4, 'sari', 'Kak, kalau sudah punya kantor, foto di depannya, ya!']] },
  { id: 'lambai', lama: 8.5, cahaya: 'subuh', kamera: [[-1.6, 1.75, 2], [-1.4, 1.2, -4], 44], teks: [[.8, 'ibu', 'Hati-hati sama orang. (diam) Tapi jangan curiga terus. Capek.'], [5.4, 'layar', 'Dia menunggu sampai kamu menghadap ke depan. Baru setelah itu dia batuk.']] },
  { id: 'bis', lama: 11, cahaya: 'bis', judul: [4.6, 9.4], kamera: [[-1.0, 1.36, .8], [-.14, 1.24, -.16], 38], sampai: [[-.92, 1.34, .7], [-.14, 1.24, -.16], 36], teks: [[9.4, 'kernet', 'Terminal, terminal! Yang turun, turun! Yang tidur, turun juga!']] },
  { id: 'injak', di: 'kota', lama: 8, hitam: .5, teks: [[3.6, 'layar', 'Selamat datang di Jakarta. Toilet Rp2.000. Keluar terminal lewat toilet.']] },
  { id: 'jek', di: 'kota', lama: 5, teks: [[.4, 'jek', 'Saya bantu, ya!'], [2.4, 'kamu', 'Eh. Bang? Bang!']] },
];

/** Lamaran yang menghitung sendiri di layar selama adegan teras: [detik, tulisan]. */
export const LAMARAN = [[2.8, 'Lamaran terkirim: 12'], [4.6, 'Lamaran terkirim: 38'], [6.4, 'Lamaran terkirim: 67. Dibalas: 1'], [8.6, 'Isi balasannya: “Maaf, salah kirim.”']];
export const PESAN_RANI = ['Rani HRD', 'Selamat! Profil Kakak terpilih dari ribuan kandidat. Penempatan Jakarta. Mulai minggu depan. Kuota tinggal 1.'];
/** Yang bertulisan di panggung. */
export const TULISAN = { spanduk: ['WISUDA SARJANA', 'Gedung Olahraga Serbaguna Ganda'], bis: 'JAKARTA', kalender: 'KAMU, 60 RIBU' };

export const JEDA = { ongkos: 'Ongkosnya dari mana?', bawa: 'Pilih tiga yang dibawa' };

/** Sesudah koper terkejar, sebelum hari pertama: kenapa pemain bangun di kos Bu Ida. */
export const SESUDAH = ['Kantornya ternyata ruko. Kerjanya ternyata beli seragam, tiga ratus ribu.', 'Malamnya, Bu Ida menunjukkan kamar tanpa jendela. Bayarnya besok.'];

// ---- kejar koper di terminal ----------------------------------------------------------------------------
/** Letak di peta terminal. jalur: dilewati Bang Jek; ramai: orang di sana, [rupa, x, z, hadap, kalimat kalau didekati]. */
export const KEJAR = {
  turun: [114.2, 70.2, 0], jek: [116.4, 73.6], tujuan: 'Kejar kopermu',
  jalur: [[118.6, 75.5], [120.6, 70], [120.2, 60.5], [115, 57.2], [108, 57], [102.2, 57.6], [102, 66], [102.3, 74.6], [108.5, 75.6], [111.6, 79.5], [112.2, 84.2]],
  laju: [1, 5.5, 12],          // laju jalannya terhadap langkah biasa, jarak waktu dia mempercepat, dan jarak waktu dia berhenti menunggu
  ramai: [[2, 119.6, 66, -1.6, 'Bandung, Bandung! Yang ke Bogor juga naik ini!'], [1, 117.2, 58.8, .4, null], [0, 111.4, 55.6, .2, 'Ojek, Mas? Kopernya sudah naik duluan tuh.'], [3, 104.6, 55.4, .3, 'Air, tisu, kacang! Penyesalan belakangan!'], [1, 103.6, 70, -1.3, null], [2, 106.6, 77.6, 2.6, 'Lari, Mas! Tadi juga ada yang lari, tapi kalah.'], [0, 115.8, 78.2, -2.4, null], [3, 109.2, 83.6, 1.8, 'Pengumuman: bus jurusan (tidak jelas) masuk jalur (tidak jelas).']],
  tunggu: ['Ayo, Mas! Kopernya sudah jauh!', 'Sini, sini! Jangan malu-malu!', 'Capek, ya? Makanya saya bantu.'],
};
/** terima(cara): cara 'bayar' atau 'tolak'. */
export const dialogJek = (rp, harga, terima) => ({
  baris: [['layar', 'Di pintu keluar, dia menaruh kopermu dengan rapi.'], ['jek', `Nah, sampai. Jasa angkut, ${rp(harga)}.`], ['kamu', 'Saya enggak minta diangkutin.'], ['jek', 'Makanya murah. Kalau diminta, tiga puluh.']],
  pilihan: [
    { t: `Bayar ${rp(harga)}`, aksi: () => { terima('bayar'); return { baris: [['jek', 'Selamat datang di Jakarta, Bos. Yang berikutnya lebih mahal.'], ['layar', 'Kopermu diantar sampai ke angkot. Rodanya tinggal tiga, tapi punggungmu utuh.']] }; } },
    { t: 'Tolak, angkut sendiri', aksi: () => { terima('tolak'); return { baris: [['jek', '(tertawa) Boleh. Mukamu saya ingat, ya.'], ['layar', 'Kopermu beroda tiga dan jalannya miring. Kamu menyeretnya sampai ke tempat wawancara.']] }; } }],
});
