// Laju gambar yang tetap terasa lebih halus daripada laju yang naik turun. Mulai dari 60 gambar per detik; kalau tidak kuat, dikunci di 30
// dengan gambar yang tetap tajam. Baru sesudah itu gambarnya diringankan.
const JENDELA = 90, LAMBAT = .3, COBA_LAGI = 20;      // gambar per penilaian, bagian yang terlambat, detik lancar sebelum mencoba 60 lagi

/**
 * @param kunci boleh dikunci di 30 (HP)
 * @param ringankan(sebab) 'gambar': kurangi titik dan efek. 'kode': kurangi benda. Yang membuatnya lambat ditebak dari lamanya kode bekerja.
 * @param nilai({ telat, kode, lama, hz }) penilai lain yang didahulukan, lihat tangga-mutu.js: true berarti sudah ditangani
 * @param tajam() masih ada ketajaman berlebih yang bisa dikurangi tanpa kelihatan
 */
export function buatIrama({ kunci, ringankan, tajam = () => false, nilai = () => false }) {
  let hz = 60, n = 0, telat = 0, kerja = 0, waktu = 0, lancar = 0, percobaan = 2;
  const ulang = () => { n = telat = kerja = waktu = 0; };
  return {
    get hz() { return hz; },
    /** Sudah waktunya menggambar? selisih: milidetik sejak gambar terakhir. Tanpa kunci mengikuti layarnya. */
    giliran: (selisih) => !kunci || selisih > 1000 / hz - 3,
    /** Catat satu gambar. dt: detik sejak yang sebelumnya, sibuk: detik kode bekerja. */
    catat(dt, sibuk) {
      n++; waktu += dt; kerja += sibuk; if (dt > 1.45 / hz) telat++; if (n < JENDELA) return;
      const lambat = telat > n * LAMBAT, sebab = kerja > waktu * .55 ? 'kode' : 'gambar', lama = waktu, ukur = { telat: telat / n, kode: kerja * hz / n, lama, hz }; ulang(); if (nilai(ukur)) { lancar = 0; return; }
      if (!lambat) { lancar += lama; if (hz === 30 && lancar > COBA_LAGI && percobaan > 0) { percobaan--; lancar = 0; hz = 60; } return; }
      lancar = 0; if (kunci && hz === 60 && !(sebab === 'gambar' && tajam())) hz = 30; else ringankan(sebab);
    },
    ulang,
  };
}
