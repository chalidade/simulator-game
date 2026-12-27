// Kemampuan yang naik dari yang sering dilakukan. Tidak ada poin yang dibagi sendiri: naik motor membuatmu lincah naik motor.
// naik: jumlah yang dibutuhkan untuk tingkat 1 sampai 5. s.mahir: id ke jumlah yang sudah dilakukan.
export const MAHIR = {
  setir: { nama: 'Berkendara', naik: [600, 2000, 5000, 10000, 18000], satuan: 'm', dari: 'Naik motor, mobil, atau becak', jadi: ['Setang lebih cepat menurut', 'Bensin lebih irit', 'Belokan tajam lebih mudah', 'Lubang bukan kejutan lagi', 'Mas Yanto minta diajari'] },
  napas: { nama: 'Napas', naik: [400, 1200, 3000, 6000, 11000], satuan: 'm', dari: 'Berlari', jadi: ['Lari tidak secepat itu bikin lelah', 'Napasmu lebih panjang', 'Gang ini terasa lebih pendek', 'Kakimu hafal semua lubang', 'Bis pun bisa kamu susul. Hampir.'] },
  jaga: { nama: 'Jaga diri', naik: [6, 18, 40, 75, 120], satuan: 'pukulan', dari: 'Melawan preman', jadi: ['Pukulan mereka tidak sesakit dulu', 'Kamu tahu kapan harus mundur', 'Badanmu ingat cara berdiri', 'Mereka mulai berpikir dulu', 'Orang gang merasa aman kalau kamu lewat'] },
};
export const awalMahir = () => ({ setir: 0, napas: 0, jaga: 0 });
export const tingkatMahir = (s, id) => MAHIR[id].naik.filter((n) => s.mahir[id] >= n).length;
/** Seberapa jauh menuju tingkat berikutnya, 0 sampai 1. */
export function majuMahir(s, id) { const t = tingkatMahir(s, id), l = [0, ...MAHIR[id].naik]; return t === 5 ? 1 : (s.mahir[id] - l[t]) / (l[t + 1] - l[t]); }
/** Pengaruhnya, dipakai sebagai pengali. */
export const PENGARUH = {
  belok: (s) => 1 + .05 * tingkatMahir(s, 'setir'), bensin: (s) => 1 - .05 * tingkatMahir(s, 'setir'),
  lari: (s) => 1 - .1 * tingkatMahir(s, 'napas'), luka: (s) => 1 - .07 * tingkatMahir(s, 'jaga'),
};
