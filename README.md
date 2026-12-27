# Simulator: Gang Sempit

Game cerita di browser tentang perantau yang baru tiba di Jakarta. Isi repo ini baru potongan pertama Season 1: **satu hari penuh di gang**, dari jam 06.00 sampai tidur, sekitar 9 menit.

Yang sudah jalan: kamar kos, warung Bu Tini, pangkalan ojol, warga yang bisa diajak bicara, jam, uang, tenaga, sewa kamar, quest galon, antar pesanan, koper, simpan otomatis, dan ringkasan akhir hari.

## Menjalankan

```sh
npm install
npm run dev      # main sambil mengubah kode
npm test         # aturan hari: uang, sewa, antar, utang
npm run build    # satu file siap main: dist/index.html
```

Kontrol: `WASD` atau panah untuk jalan, `Shift` lari, `E` bicara, `I` koper, `Esc` menu, seret layar untuk memutar kamera. Di layar sentuh muncul stik dan tombol.

Setiap perubahan di `main` otomatis diuji dan diterbitkan ke GitHub Pages.

## Mengubah isi

Nama, harga, jam, dan semua dialog ada di `src/data.js`. Nama dan angkanya masih usulan. Uang awal Rp65 ribu sengaja kecil untuk contoh satu hari ini, lebih kecil daripada modal di rancangan 31 hari.

| File | Isi |
|---|---|
| `src/data.js` | cerita, angka, dialog |
| `src/state.js` | aturan hari, tanpa tampilan |
| `src/world.js` | bentuk gang, cahaya, lalu lintas |
| `src/people.js` | penampilan warga |
| `src/main.js` | kamera, kontrol, jadwal warga |
| `src/ui.js`, `src/style.css` | layar, dialog, koper |

## Memperbarui karakter dan properti

- `npm run karakter` mengambil versi terbaru dari repo `character-3d`. Versi yang dipakai tercatat di `vendor/character-3d/VERSI`. Cahaya dan langitnya juga diambil dari demo karakter (`src/sky.js`). Warga dibuat dari model yang sama saat game dibuka, jadi ikut berubah.
- `python3 tools/ambil-properti.py <folder asia-3d-assets>` mengambil ulang properti jalan.

## Lisensi

Bukan open source. Kode boleh dilihat, tapi pemakaian apa pun butuh izin tertulis, dan pemakaian komersial wajib memberi kredit serta royalti. Lengkapnya di [LICENSE](LICENSE). Bagian pihak ketiga di bawah ini tetap memakai lisensinya sendiri.

## Kredit

- "Asia 3D Assets" by PandhuWibowo, https://github.com/PandhuWibowo/asia-3d-assets, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Perubahannya dicatat di [CREDITS.md](vendor/asia-3d-assets/CREDITS.md).
- Karakter 3D oleh chalidade, https://github.com/chalidade/character-3d, dengan [lisensinya sendiri](vendor/character-3d/LICENSE.md). Bahan dasar dan gerakannya: lihat [CREDITS.md](vendor/character-3d/CREDITS.md).
- Mesin 3D: three.js (MIT).
