// Cahaya pagi dan sore. Di kota matahari rendah searah Jalan Raya: terbit di timur, terbenam di barat. Di dalam Gang Sempit
// matahari pagi datang dari mulut gang dan matahari sore dari ujungnya, jadi pemain berangkat dan pulang menghadap cahaya. Tidak tahu apa-apa soal tampilan.

const landai = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** 0 di jalan raya, 1 di dalam gang. Berpindahnya beberapa meter sesudah mulut gang, di tempat yang teduh. */
export function dalamGang(x, z) {
  const samping = 1 - landai(12, 15, x), barat = landai(-7, -5, x);
  return landai(0, 8, -z) * (1 - landai(37, 39, -z)) * samping * barat;
}

/** Letak matahari dari titik yang disinari, dalam meter: [x, y, z]. k: hasil dalamGang. */
export function letakMatahari(jam, k = 0) {
  const siang = Math.min(1, Math.max(0, (jam - 6) / 12)), a = jam > 18.7 ? 1.1 : (siang - .5) * 2.5, s = Math.sin(a), c = Math.cos(a);      // timur itu +x
  if (jam > 18.7) return [-s * 26, 6 + c * 24, 9];      // bulan
  const biasa = [-s * 26, 4 + c * c * 27, 9].map((v) => v * 1.5);
  const gang = [-s * 7 + c * c * 3, 3 + c * c * 27, 9 * c * c - s * 24].map((v) => v * 1.6);      // lebih jauh, supaya rumah di seberang jalan ikut membayangi
  return biasa.map((v, i) => v + (gang[i] - v) * k);
}

/** 1 di Jalan Raya, 0 di jalan lain dan di dalam gang. Di sana cahayanya lebih putih, bayangannya sampai jauh, dan ujung jalannya berkabut. */
export const diRaya = (x, z) => (1 - landai(9, 22, Math.abs(z - 8.1))) * (1 - dalamGang(x, z));

/** Warna langit di Jalan Raya, urutannya sama dengan SKY di world.js: jam, atas, cakrawala, matahari, kuat, langit-langit, sekitar. */
export const LANGIT_RAYA = [[5, '#2b3a63', '#d99a80', '#ffb98a', .5, .35, .45], [6.3, '#6795c4', '#e6d3bd', '#ffd9b4', 2.4, .5, 1.0], [8, '#4681c4', '#cddbe6', '#ffe9cc', 4.4, .3, .95], [12, '#4180c2', '#cfdbe2', '#fff6ea', 3.9, .42, 1.3], [15.5, '#4580c4', '#cfdce6', '#ffe9cc', 4.5, .3, .95],
  [17.4, '#4f72b2', '#e9c6a6', '#ffb877', 3.4, .42, .85], [18.3, '#2a2f5c', '#b9655a', '#ff8a5a', .5, .7, .6], [19.2, '#0e1432', '#2b3157', '#8fa8e0', .45, .75, .55], [24, '#080c20', '#1a2040', '#8fa8e0', .4, .6, .4]];

/** Seberapa rendah mataharinya: 1 di pagi dan sore, 0 di tengah hari dan malam. */
export const miring = (jam) => landai(5.7, 6.4, jam) * (1 - landai(8.2, 10.5, jam)) + landai(14.5, 16.6, jam) * (1 - landai(17.9, 18.5, jam));

/** Udara: kabut (pekat tiap meter) dan sinar yang kelihatan menembusnya. mendung 0..1, k: hasil dalamGang. Di jalan yang lapang lebih tipis, karena pandangannya jauh. */
export function udaraGang(jam, mendung = 0, k = 1) {
  const pagi = landai(4.8, 6, jam) * (1 - landai(7.6, 9.8, jam)), m = miring(jam);
  return { kabut: (.002 + .013 * pagi + .008 * m + .006 * mendung) * (.15 + .85 * k), sinar: (.14 + .86 * k) * (.25 * landai(6.5, 8, jam) * (1 - landai(16, 17, jam)) + m) * (1 - mendung) };
}
