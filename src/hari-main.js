// Season 1 berlangsung sebulan, tapi yang dimainkan cuma hari-hari yang penting. Hari di antaranya lewat sebagai ringkasan, lihat lompat.js.
// s.hari tetap tanggal kalender: sewa, bunga, gaji, dan pesan Ibu dihitung menurut tanggal.
export const HARI_MAIN = [1, 2, 3, 7, 10, 13, 16, 19, 21, 24, 25, 28, 30, 31];
export const HARI_PENAGIHAN = 31;
export const dimainkan = (h) => HARI_MAIN.includes(h);
/** Hari main sesudah hari h. Di hari terakhir: hari itu juga. */
export const hariMainBerikut = (h) => HARI_MAIN.find((n) => n > h) ?? HARI_PENAGIHAN;
/** Hari main ke berapa. Simpanan lama bisa berdiri di hari yang sekarang dilewati; dia dihitung sebagai hari main yang terakhir lewat. */
export const urutanMain = (h) => HARI_MAIN.filter((n) => n <= h).length;
/** Hari main pertama mulai dari hari h, yang memenuhi syarat. */
export const hariMainMulai = (h, syarat = () => true) => HARI_MAIN.find((n) => n >= h && syarat(n)) ?? null;
/** Tanggal yang lewat di antara hari h dan hari main berikutnya. */
export const hariLewat = (h) => Array.from({ length: Math.max(0, hariMainBerikut(h) - h - 1) }, (_, i) => h + 1 + i);
/** Cerita yang dulu ada di hari yang sekarang dilewati. Kuncinya id di QUEST, isinya hari yang baru. */
export const PINDAH = { tawaran: 10, bansos: 13, borongan: 16, timbangan: 19, adu: 24, tas: 25, saksi: 28 };
