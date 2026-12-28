// Perabot kantor pinjol dari aset markas-pinjol: potongan mana diambil dari ruangan aslinya. Dipakai tools/ambil-bangunan.mjs dan ruang-markas.js.

/** Kotak di dalam aset, dalam meter: [x0, x1, y0, y1, z0, z1]. */
export const POTONGAN = {
  meja0: [-2.47, -1.2, .1, 1.38, -2.735, -1.54], meja1: [-2.47, -1.2, .1, 1.38, -3.9, -2.735], meja2: [-2.47, -1.2, .1, 1.38, -5.06, -3.9],
  pengawas: [.05, 1.65, .1, 1.45, -10.12, -9.33], lemari: [-2.43, -1.78, .1, 1.75, -9.12, -8.38], air: [-.82, -.42, .1, 1.5, -11.85, -11.43], tumpukan: [2.46, 3.02, .1, 1.45, -8.3, -.26],
  target: [-2.45, -2.4, 1.58, 2.66, -4.5, -2.9], tagih: [-2.45, -2.4, 1.66, 2.6, -7, -5.85],
};
export const dalamPotongan = ([a, b, c, d, e, f], x, y, z) => x > a && x < b && y > c && y < d && z > e && z < f;
/** Titik di aset yang ditaruh tepat di letaknya: kursi untuk meja, tengah untuk yang lain. */
export const PUSAT = { meja0: [-1.515, -2.196], meja1: [-1.431, -3.316], meja2: [-1.535, -4.467], pengawas: [.85, -9.73], lemari: [-2.42, -8.75], air: [-.62, -11.81], tumpukan: [3.01, -4.2], target: [-2.43, -3.7], tagih: [-2.43, -6.42] };
export const LANTAI_ASET = .12;
