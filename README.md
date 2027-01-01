# Disuruh Sabar

Season 1: Gang Sempit

Game cerita di browser tentang perantau yang baru tiba di Jakarta. Isi repo ini baru potongan pertama Season 1: **satu hari penuh di gang dan kampung sekitarnya**, dari jam 06.00 sampai tidur, sekitar 22 menit.

Yang sudah jalan: kamar kos, warung Bu Tini, pangkalan ojol, warga yang bisa diajak bicara, jam, uang, tenaga, sewa kamar, quest galon, antar pesanan jalan kaki, ngojek naik motor (penumpang, makanan, paket), mencuri motor parkir, merampas motor dan mobil di jalan, naik angkot dan becak, berkelahi, dan memalak beserta akibatnya, sepuluh tempat di kampung sekitar 290 × 205 meter, peta, koper, simpan otomatis, dan ringkasan akhir hari.

## Menjalankan

```sh
npm install
npm run dev      # main sambil mengubah kode
npm test         # aturan hari: uang, sewa, antar, utang
node tools/simulasi.mjs 100   # main Season 1 berkali-kali tanpa gambar: ending dan kisaran uang tiap hari main
npm run build    # siap terbit di dist/, termasuk aset kecil untuk HP di dist/hp/
```

Kontrol: `WASD` atau panah untuk jalan, `Shift` lari, `E` bicara, `I` koper, `M` peta, `Esc` menu, `T` dan `X` untuk menerima atau melewati pesanan ojol, `X` juga membatalkan pesanan yang sudah diterima, `F` pukul, `G` tendang. Di motor: `W` gas, `S` rem, `A` `D` belok, `Spasi` klakson, `E` turun. Juga: seret layar untuk memutar kamera. Di HP: geser lingkaran di kiri bawah sedikit untuk jalan, sampai mentok untuk lari; tombol lompat, pukul, dan tendang di kanan bawah.

Di HP game selalu mendatar. Aplikasi yang dipasang dan layar penuh di Android dikunci oleh browser; selain itu halamannya yang diputar (`src/layar.js` dan awal `src/style.css`). Karena itu pakai `cqw`, `cqh`, dan `@container` di CSS, bukan `vw`, `vh`, dan `@media` untuk ukuran; dan pakai `layar`, `titik(e)`, dan `kotak(el)` di JS, bukan `innerWidth`, `clientX`, dan `getBoundingClientRect()`. Tombol yang ditekan sambil bergerak dipasang lewat `ketuk()`.

Setiap perubahan di `main` otomatis diuji dan diterbitkan ke GitHub Pages.

## Keamanan

`tools/build.mjs` memasang Content Security Policy di halaman yang terbit: kode hanya boleh dijalankan dari situs ini, dan game hanya boleh menghubungi situs ini dan GoatCounter. Layanan baru di luar itu harus ditambahkan di sana, kalau tidak browser memblokirnya. Tes Playwright atas halaman jadi harus memberi fungsi ke `waitForFunction`, bukan teks, karena teks ikut terblokir.

## Catatan jumlah pemain

`src/hitung.js` mengirim tonggak ke [GoatCounter](https://www.goatcounter.com), sekali untuk tiap browser, dan hanya dari halaman yang terbit:

| Tonggak | Arti |
|---|---|
| `buka` | game selesai dimuat |
| `mulai` | tombol main ditekan |
| `main-harian` | pemain hari itu, paling banyak sekali sehari per browser |
| `hari-01` sampai `hari-31` | sampai di hari itu |
| `hari-01-selesai` dan seterusnya | hari itu dimainkan sampai tidur |
| `ending-naik`, `ending-kabur`, ... | ending yang didapat |

Yang berhenti di hari ke-3 adalah `hari-03` dikurangi `hari-04`. Game tidak mengirim nama, nomor pemain, atau isi permainan. GoatCounter tidak memasang cookie dan tidak menyimpan alamat IP; ia mencatat jenis browser, sistem, bahasa, dan negara sebagai jumlah, dan tiap jenis bisa dimatikan di setelannya. Pemain bisa menolak di Setelan. Kodenya ada di `KODE` di file itu; kalau dikosongkan, tidak ada yang dikirim.

## Alamat

Semua alamat ada di `src/laman.js`. Poster dan kartu bagikan memakai alamat yang sedang dibuka pemain. Simpanan dari `chalidade.github.io` dijemput lewat `pindah.html` di repo chalidade.github.io, karena browser menyimpan per alamat.

## Layar tunggu

Selama gang diunduh, layar awal menampilkan lukisan dari folder `muat/` yang berganti pelan (`src/layar-muat.js`). Gambarnya mendatar 16:9, 1600 × 900 piksel, WebP di bawah 150 KB; versi kecil untuk HP dibuat saat build. Urutannya acak, dan yang pertama tidak sama dengan kunjungan sebelumnya. Yang pertama dipilih oleh skrip pendek di `index.html` supaya langsung tampil. Untuk menambah gambar, taruh berkasnya di `muat/` lalu tulis namanya di `data-isi` pada `#lukisan`.

## Simpan dan muat

Selain simpan otomatis, ada lima slot dan simpanan pagi tiap hari (`src/simpanan.js`, layarnya `src/layar-simpanan.js`). Menyimpan ke slot ditahan selama misi, dikejar, atau berkelahi. Simpanan dari `VERSI` lain di `src/state.js` dianggap kosong.

## Mengubah isi

Nama, harga, jam, dan semua dialog ada di `src/data.js`. Nama dan angkanya masih usulan. Uang awal Rp65 ribu sengaja kecil untuk contoh satu hari ini, lebih kecil daripada modal di rancangan 31 hari.

| File | Isi |
|---|---|
| `src/data.js` | cerita, angka, dialog |
| `src/jenjang.js`, `src/adegan-jenjang.js` | jenjang karier ojek (motor sendiri, Driver Andalan, mobil, tawaran Mbak Sinta) dan adegannya |
| `src/petunjuk.js` | petunjuk tombol untuk pemain baru, versi laptop dan HP |
| `src/hitung.js` | catatan jumlah pemain |
| `src/state.js` | aturan hari dan ngojek, tanpa tampilan |
| `src/peta.js` | jalan, tempat, alamat, lubang, petak rumah, dan rute |
| `src/sponsor.js` | semua nama merek, papan, dan produk |
| `src/kota.js` | bangunan di sekitar gang |
| `src/muka-rumah.js` | muka toko dan rumah: isi toko, jendela, rolling door, kanopi, jemuran |
| `src/tanaman.js` | pohon, pot, dan tiang listrik |
| `src/pembuka.js`, `src/pembuka-data.js` | video pembuka: kamera, cahaya, dialog |
| `src/peran.js` | akting tokoh di video: ekspresi, tatapan, gerak mulut |
| `src/isi-rumah.js` | meja makan, kaleng biskuit, dan isi rumah di video |
| `src/ramai.js` | orang lewat dan lalu lintas |
| `src/motor.js` | cara motor bergerak |
| `src/gerak.js` | gerak alami pemain dan orang di dekatnya (kaki menapak, condong, tangan ke tembok, jatuh), memakai `vendor/character-3d/motion.js` |
| `src/cegat.js`, `src/roda.js` | merampas motor, mobil, angkot, pikap, dan bis di jalan, dengan cutscene-nya |
| `src/otomatis.js` | side quest yang mulai sendiri begitu pemain sampai, tanpa klik |
| `src/rahasia.js`, `src/rahasia-data.js` | rahasia kota: uang jatuh, benda di atap, jam emas, dan ceritanya |
| `src/kejadian-lore.js`, `src/rantai.js` | kejadian yang bersambung: tiap jawaban membuka akibatnya beberapa hari kemudian |
| `src/kenangan.js` | adegan ingatan berwarna foto tua di tempat kejadiannya |
| `src/salat.js`, `src/salat-data.js` | salat di masjid: waktu, gerakan, dan percakapan sesudahnya |
| `src/olahraga.js`, `src/tangkas.js`, `src/bola-data.js`, `src/mancing-data.js` | adu penalti di lapangan dan memancing di Tepi kali |
| `src/tetangga-data.js` | rumah yang bisa diketuk dan toko yang bisa didatangi di pinggir jalan |
| `src/toko-sendiri.js` | membeli toko di pinggir jalan dan menjalankannya |
| `src/gembok.js` | gembok yang diputar sampai bunyi klik |
| `src/maling.js`, `src/maling-data.js` | masuk ke rumah orang diam-diam, barang yang diambil, dan akibatnya |
| `src/motor-murah.js`, `src/meja-arsip.js` | benda dua quest cerita: empat motor tanpa pelat di Tepi kali, dan meja arsip “Kamar 3” di Layanan warga, dengan adegan pembukanya |
| `src/kebakaran.js`, `src/kebakaran-data.js`, `src/api.js` | kebakaran di gang tanggal 19: menolong warga, cutscene, akibatnya, api dan asap, dan bekasnya di hari-hari berikutnya |
| `src/tumpangan.js`, `src/tumpangan-data.js` | naik angkot dan becak, dibayar waktu turun |
| `src/pentas.js` | salinan orang dan kendaraan utuh untuk cutscene di jalan, termasuk pintu yang dibuka |
| `src/laga.js` | mode bertarung dengan siapa saja (kunci lawan, tangkis, hindar, napas), saksi, dan keroyokan |
| `src/world.js` | bentuk gang dan cahaya |
| `src/cahaya-gang.js` | arah matahari, kabut, dan sinar pagi dan sore, di gang dan di kota |
| `src/hiasan-gang.js` | daun kering, sampah kecil, rumput, tanaman rambat, dan pot di gang |
| `src/hiasan-kota.js` | hal yang sama untuk trotoar, tembok, dan gang kecil seluruh kota, digabung per petak 40 meter |
| `src/bayangan-diam.js` | bayangan rumah, pohon, dan benda diam lain digambar sekali lalu dipakai ulang |
| `src/pandangan.js` | yang tidak terlihat atau tertutup rumah tidak digambar |
| `src/padat.js` | banyak benda digabung jadi satu kali gambar |
| `src/people.js` | penampilan warga |
| `src/main.js` | kamera, kontrol, jadwal warga |
| `src/pasang.js`, `src/sw.js` | memasang game di HP, berkas yang disimpan di perangkat |
| `src/menu-awal.js` | tombol di layar judul |
| `src/tanda.js` | tanda tujuan di layar: quest utama, sampingan, dan tempat biasa |
| `src/ui.js`, `src/style.css` | layar, dialog, koper |

## Dipasang di HP dan berkas yang disimpan

Game bisa dipasang dari browser ke layar utama. `tools/build.mjs` membuat ikon (dari `ikon/ikon.svg`), `app.webmanifest`, dan `sw.js`.

- Tiap aset dan rekaman suara diminta dengan sidik isinya (`?v=…`), lalu disimpan di perangkat. Sesudah terbit baru, pemain hanya mengunduh berkas yang isinya berubah. Pakai `alamat()` di `src/perangkat.js`; aset yang diminta tanpa itu tidak ikut disimpan.
- Halamannya selalu diambil dari internet dulu, jadi game yang terpasang ikut versi terbaru saat dibuka. Tanpa internet, versi terakhir yang dipakai.
- Musik radio tidak disimpan karena diputar sambil mengalir.

## Memasang sponsor

Toko dan produk memakai nama parodi sampai ada kerja sama. Semuanya ada di `src/sponsor.js`, terpisah dari cerita. Isi `sponsor` di tempat yang disewa (nama, gambar, tautan, tanggal mulai dan selesai), taruh gambarnya di folder [iklan](iklan/README.md), lalu merge. Tanda "Sponsor" muncul sendiri, dan setelah tanggal selesai namanya kembali ke parodi.

## Memperbarui karakter dan properti

- Ruko dan rumah di pinggir jalan (`deret/`) dibuat `tools/ambil-deret.mjs`; kapling mana memakai bentuk apa ada di `src/deret-data.js`, tampilannya di `src/deret.js`. Diunduh sesudah game bisa dimainkan, dan ikut disamakan setiap jam.
- Bangunan dan lapak dari `character-3d` dibuat salinan ringannya oleh `tools/ambil-bangunan.mjs` ke folder `gedung/`. Letaknya di `src/gedung-data.js`. Bentuk jauhnya selalu ada; yang detail diunduh saat pemain mendekat (70 m) dan dihapus dari memori saat sudah jauh (100 m), lihat `src/gedung.js`. Ikut disamakan setiap jam.
- Pohon, pot tanaman, dan tiang listrik di `tanaman/` dibuat `tools/ambil-tanaman.mjs` dari aset `character-3d`.
- Adegan (cutscene) diputar `src/adegan.js` di dalam game, naskahnya di `src/adegan-teks.js` dan `src/misi-suasana.js`. Percakapan memasangnya lewat `adegan` (sebelum) dan `sesudah`; `sesudahBaris` menentukan setelah baris keberapa. Kalimat yang diucapkan harus punya rekaman di `suara/`.
- `pemeran/` berisi salinan tokoh untuk adegan jarak dekat, dari `assets/film` di `character-3d`.
- `angker/` berisi pemeran misi "Surat di rumah kosong" (`src/angker.js`, `src/angker-data.js`), dari `assets/ringan` di `character-3d`. Baru diunduh waktu pemain dekat dengan rumahnya di malam misi.
- `npm run karakter` mengambil versi terbaru dari repo `character-3d`. Versi yang dipakai tercatat di `vendor/character-3d/VERSI`. Cahaya dan langitnya juga diambil dari demo karakter (`src/sky.js`). Warga dibuat dari model yang sama saat game dibuka, jadi ikut berubah. Ini berjalan sendiri setiap jam (`.github/workflows/sinkron.yml`): perubahan di `character-3d` diperiksa, diuji di browser, lalu diterbitkan. Berkas yang rusak tidak diambil. Untuk mempercepat, jalankan "Samakan karakter" di tab Actions. Karakter yang benar-benar baru tetap harus dipasangkan ke seorang warga di `src/karakter-baru.js`.
- Pesan suara Ibu (hari ke-1 sampai ke-24) dan malam ke-25: naskah dan akibatnya di `src/pesan-suara.js`, adegannya `rumah-25` di `src/telepon-rumah.js`. Rekamannya potongan dari video promosi, jadi kalimatnya sama.
- Folder `karakter/` berisi salinan ringan karakter lain dari repo itu. Diunduh sesudah game bisa dimainkan, lalu menggantikan rupa sementara warga. Siapa memakai yang mana diatur di `src/karakter-baru.js`; berkas baru cukup ditaruh di folder itu.
- `python3 tools/ambil-properti.py <folder asia-3d-assets>` mengambil ulang properti jalan.
- `node tools/ambil-kendaraan.mjs <folder berisi GLB kendaraan>` membuat salinan ringan motor, becak, dan mobil di `vendor/kendaraan`. Warna catnya dipilih game (`PARKIRAN` dan `MOTOR_YANTO` di `src/data.js`, `CAT_MOTOR` dan `CAT_MOBIL` di `src/ramai.js`).

## Lisensi

Bukan open source. Kode boleh dilihat, tapi pemakaian apa pun butuh izin tertulis, dan pemakaian komersial wajib memberi kredit serta royalti. Lengkapnya di [LICENSE](LICENSE). Bagian pihak ketiga di bawah ini tetap memakai lisensinya sendiri.

## Kredit

- Batuk Ibu: "Middle-aged woman coughing and sniffing" oleh SpliceSound di Freesound (CC0), dari kumpulan FSD50K. Suara lainnya dibuat dengan AI (VoxCPM2).
- Foto aspal, semen, tembok, bata, dan kawan-kawannya di `permukaan/` dari [ambientCG](https://ambientcg.com) (CC0), diolah oleh `tools/siapkan-permukaan.py`.
- "Asia 3D Assets" by PandhuWibowo, https://github.com/PandhuWibowo/asia-3d-assets, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Perubahannya dicatat di [CREDITS.md](vendor/asia-3d-assets/CREDITS.md).
- Karakter 3D oleh chalidade, https://github.com/chalidade/character-3d, dengan [lisensinya sendiri](vendor/character-3d/LICENSE.md). Bahan dasar dan gerakannya: lihat [CREDITS.md](vendor/character-3d/CREDITS.md).
- Motor, becak, dan mobil di `vendor/kendaraan` buatan sendiri dan mengikuti lisensi repo ini.
- Mesin 3D: three.js (MIT).

## Poster ending

Tiap ending punya poster yang bisa dibagikan, dibuat oleh `src/poster.js` dari kota dan karakter game. Gambar buatan sendiri di folder [poster](poster/README.md) menggantikan latarnya.
