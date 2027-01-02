# Uji ThreeBlood

Satu potong Jalan Raya (jam 9, kualitas Low) dibuat dua kali, dengan three.js r188 dan dengan [ThreeBlood](https://github.com/ThreeNativeHQ/threeblood), lalu dibandingkan kelancarannya. Terpisah dari game: game tidak memakai apa pun dari folder ini.

- `web/`: hasil jadi, disalin ke `dist/uji-blood/` oleh `tools/build.mjs`.
- `sumber/`: kode kedua versi. `lakon.js` dan `blood/main.blood` mengatur gerak yang sama, `ukur.js` mengukur keduanya.
- `alat/`: cara mengambil jalan dari game dan membangunnya. Jalurnya masih jalur mesin tempat uji ini dibuat.

Dikunci di ThreeBlood `52defa8de978db112bf8e5efa7c14fe3994ffa96`, Blood 0.0.23, LLVM 23.1.7.

Yang ditemui saat memindahkan:
- Pemuat GLB-nya menyalin isi berkas untuk tiap benda, jadi satu berkas 26 MB butuh 34 detik. Dipecah 24 berkas, jadi sekitar 5 detik.
- Berkas di atas 64 MB ditolak, begitu juga `min`/`max` yang jumlahnya tidak pas.
- Semua shader buatan sendiri (`onBeforeCompile`) harus ditulis ulang sebagai node TSL.
