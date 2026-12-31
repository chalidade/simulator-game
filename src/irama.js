// Laju gambar yang tetap terasa lebih halus daripada laju yang naik turun. Mulai dari 60 gambar per detik; kalau tidak kuat, dikunci di 30
// dengan gambar yang tetap tajam. Baru sesudah itu gambarnya diringankan.
// Di laptop laju 60 tidak ditahan (layarnya bisa lebih cepat), tapi kalau tidak kuat tetap dikunci di 30: 30 yang rata lebih enak daripada 20 sampai 50 yang naik turun.
const JENDELA = 90, LAMBAT = .3, COBA_LAGI = 20;      // gambar per penilaian, bagian yang terlambat, detik lancar sebelum mencoba 60 lagi

/**
 * @param kunci boleh dikunci di 30
 * @param bebas laju 60 mengikuti layarnya, tidak ditahan (laptop)
 * @param awal laju pertama, dari yang sudah terbukti di perangkat ini
 * @param ringankan(sebab) 'gambar': kurangi titik dan efek. 'kode': kurangi benda. Yang membuatnya lambat ditebak dari lamanya kode bekerja.
 * @param pindah(hz) dipanggil waktu lajunya berganti
 * @param nilai({ telat, kode, lama, hz }) penilai lain yang didahulukan, lihat tangga-mutu.js: true berarti sudah ditangani
 * @param tajam() masih ada ketajaman berlebih yang bisa dikurangi tanpa kelihatan
 */
export function buatIrama({ kunci, bebas = false, awal = 60, ringankan, pindah = () => {}, tajam = () => false, nilai = () => false }) {
  let hz = awal, n = 0, telat = 0, kerja = 0, waktu = 0, lancar = 0, percobaan = 2, sementara = false;
  const ulang = () => { n = telat = kerja = waktu = 0; };
  return {
    get hz() { return hz; },
    /** Sudah waktunya menggambar? selisih: milidetik sejak gambar terakhir. Tanpa kunci mengikuti layarnya. */
    giliran: (selisih) => !kunci || bebas && hz === 60 || selisih > 1000 / hz - 3,
    /** Catat satu gambar. dt: detik sejak yang sebelumnya, sibuk: detik kode bekerja. */
    /** memuat: isi kota masih berdatangan. Sendatannya bukan ukuran kekuatan perangkat, tapi kalau separuh gambarnya telat, 30 yang rata tetap lebih enak. Sesudah selesai dicoba 60 lagi. */
    catat(dt, sibuk, memuat = false) {
      if (memuat) { n++; if (dt > 1.45 / hz) telat++; if (n >= JENDELA) { if (kunci && hz === 60 && telat > n / 2) { hz = 30; sementara = true; } ulang(); } return; }
      if (sementara) { sementara = false; hz = 60; ulang(); }
      n++; waktu += dt; kerja += sibuk; if (dt > 1.45 / hz) telat++; if (n < JENDELA) return;
      const lambat = telat > n * LAMBAT, sebab = kerja > waktu * .55 ? 'kode' : 'gambar', lama = waktu, ukur = { telat: telat / n, kode: kerja * hz / n, lama, hz }; ulang(); if (nilai(ukur)) { lancar = 0; return; }
      if (!lambat) { lancar += lama; if (hz === 30 && lancar > COBA_LAGI && percobaan > 0) { percobaan--; lancar = 0; hz = 60; pindah(hz); } return; }
      lancar = 0; if (kunci && hz === 60 && !(sebab === 'gambar' && tajam())) { hz = 30; pindah(hz); } else ringankan(sebab);
    },
    ulang,
  };
}
