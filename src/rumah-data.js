import { RUMAH_ORANG } from './rumah-orang-data.js';

// Denah tempat tinggal yang bisa dimasuki. Tidak tahu apa-apa soal tampilan.
/** Ruangannya berdiri jauh di luar kota. di: sudut barat laut; l: ke timur; d: ke selatan; pintu: x pintu di dinding selatan. Titik dihitung dari sudutnya.
 *  kasur: berdiri di sampingnya; ranjang: [x, tinggi, z kepala]; kasurLantai: tempat tidurnya sebelum ranjang dibeli; lampu: [x, z, kuat]; kotak: tabrakan paling banyak. */
export const RUANG = {
  2: { di: [300, 40], l: 3.6, d: 4.2, pintu: 1.9, kasur: [1.5, 1.6], ranjang: [.62, .5, .42], lemari: [2.75, 2.3], lampu: [[1.8, 2.3, .62]], kotak: 10, koper: [1.5, 3.1], pandang: [2.9, 2.0, 3.9] },
  3: { di: [300, 70], l: 3.8, d: 9.8, pintu: 2.9, kasur: [1.5, 4.9], ranjang: [.62, .2, 4.12], lemari: [1.7, 4.2], lampu: [[1.9, 1.7, .5], [1.9, 5, .5], [1.9, 8.1, .62]], kotak: 18, koper: [2.6, 8.6], pandang: [3.3, 2.0, 9.4] },
  4: { di: [300, 100], l: 6.6, d: 8.2, pintu: 3.3, kasur: [2.15, 2.6], ranjang: [1.0, .5, .5], kasurLantai: [.75, .2, .57], lemari: [2.3, 2.05], lampu: [[1.6, 2.0, .5], [4.8, 2.2, .5], [3.3, 6.1, .75]], kotak: 24, koper: [3.0, 6.6], pandang: [5.8, 2.1, 7.9], kardus: [5.0, 7.2] },
  // rumah orang, yang dimasuki diam-diam, tanpa lampu. Susunannya di rumah-orang-data.js, aturannya di maling.js
  5: { di: [300, 140], pintu: 3.0, koper: [2.9, 6.9] }, 6: { di: [300, 170], pintu: 2.9, koper: [3.0, 7.0] }, 7: { di: [300, 200], pintu: 3.7, koper: [3.7, 6.9] },
};
for (const id of [5, 6, 7]) Object.assign(RUANG[id], { l: RUMAH_ORANG[id].l, d: RUMAH_ORANG[id].d, lampu: [], kotak: 60, orang: true });
/** Nomor tempat tinggal di titik ini, atau 0. */
export const ruangDi = (x, z) => { if (x < 295) return 0; for (const [id, { di: [X, Z], l, d }] of Object.entries(RUANG)) if (x > X - 1 && x < X + l + 1 && z > Z - 1 && z < Z + d + 1) return +id; return 0; };
export const titikRuang = (id, [x, z]) => [RUANG[id].di[0] + x, RUANG[id].di[1] + z];
/** Tempat berdiri sesudah masuk. */
export const depanPintu = (id) => titikRuang(id, [RUANG[id].pintu, RUANG[id].d - .75]);

/** Perabot untuk rumah sendiri. Harga dalam ribuan rupiah. */
export const PERABOT = {
  springbed: { nama: 'Ranjang dan kasur empuk', harga: 900, guna: 'Bangun pagi tenagamu penuh' },
  dapur: { nama: 'Kompor, kulkas, dan alat dapur', harga: 1200, guna: 'Tiap pagi sarapan sudah ada' },
  sofa: { nama: 'Sofa, meja, dan karpet', harga: 700, guna: 'Istirahat memulihkan tenaga lebih banyak' },
  tv: { nama: 'TV dan raknya', harga: 800, guna: 'Supaya rumahmu tidak sepi' },
  makan: { nama: 'Meja makan dan empat kursi', harga: 500, guna: 'Supaya rumahmu enak dilihat' },
  hias: { nama: 'Foto keluarga, lampu, dan tanaman', harga: 150, guna: 'Supaya rumahmu terasa seperti rumah' },
};
