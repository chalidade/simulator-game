// Deretan rumah dan ruko dari aset character-3d: kapling mana memakai bentuk apa. Tidak tahu apa-apa soal tampilan.

// lebar muka, letak pagar atau kanopi depannya, dan panjang ke belakang di berkas asetnya, dalam meter
const UKUR = { ruko: { lebar: 4.7, depan: 0, belakang: 8 }, padat: { lebar: 6.9, depan: 2.5, belakang: 6.7 }, kampung: { lebar: 8.4, depan: 3.1, belakang: 7 } };
const RUPA = { ruko: ['ruko-sempit-balkon', 'ruko-sempit-kanopi-seng', 'ruko-sempit-rolling-door'], padat: ['rumah-padat-kampung', 'rumah-padat-moderen'], kampung: ['rumah-kampung-modern', 'rumah-kampung-semi-permanen', 'rumah-kampung-tradisional'] };
export const NAMA_DERET = Object.values(RUPA).flat();
/** Papan nama di muka ruko: [kiri, kanan, bawah, atas, maju]. Tulisannya diganti nama toko di game. */
const PAPAN = { 'ruko-sempit-balkon': [-1.93, .46, 2.94, 3.22, .075], 'ruko-sempit-rolling-door': [-1.23, 1.23, 3.02, 3.35, .075] };
const CAT = ['#e6d3b1', '#9dbdb6', '#d29d88', '#c2caa4', '#cbc1d0', '#ebdfbd', '#efeee8', '#dfb7af', '#b2c7d2', '#d9c9b0', '#e0be8e', '#bacbb4', '#f3ead6', '#c9a18f'];

/** Angka acak yang tetap untuk satu letak, supaya kotanya sama tiap kali dibuka. */
const dadu = (a, b, k) => { const v = Math.sin(a * 12.9898 + b * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };

/**
 * Bangunan untuk satu kapling, atau [] kalau tidak ada bentuk yang pas dan rumah lamanya dipakai terus.
 * @param o { rupa: nama berkas kalau sudah ditentukan, u0, u1: tepi muka, w: garis muka, s: arah hadap 1 atau -1, d: panjang ke belakang, toko }
 * @param tukar mukanya memanjang di sumbu z, bukan x
 * @returns { nama, x, z, putar, skala: [x, y, z], cat, papan? }[]
 */
export function pilihDeret({ u0, u1, w, s, d, toko, rupa }, tukar = false) {
  const W = u1 - u0, m = (u0 + u1) / 2, a = (k) => dadu(m, w, k); let jenis, bagi = 1;
  if (toko) { jenis = 'ruko'; if (W >= 6.62) bagi = 2; else if (W > 6.35) return []; } else { jenis = W < 7.4 || W > 10.4 ? 'padat' : 'kampung'; if (W > 10.4) bagi = 2; }
  const U = UKUR[jenis], lebar = W / bagi, panjang = d / (U.depan + U.belakang), mulai = Math.floor(a(1) * RUPA[jenis].length), putar = tukar ? (s > 0 ? Math.PI / 2 : -Math.PI / 2) : s > 0 ? 0 : Math.PI;
  return Array.from({ length: bagi }, (_, i) => {
    const nama = rupa ?? RUPA[jenis][(mulai + i) % RUPA[jenis].length], u = u0 + lebar * (i + .5), v = w - s * U.depan * panjang, skala = [lebar / U.lebar, .95 + a(5 + i) * .1, panjang];
    const o = { nama, x: tukar ? v : u, z: tukar ? u : v, putar, skala, cat: CAT[Math.floor(a(9 + i) * CAT.length)] }, P = PAPAN[nama];
    if (P) { const c = Math.cos(putar), e = Math.sin(putar), p = (P[0] + P[1]) / 2 * skala[0], q = P[4] * panjang; o.papan = { x: o.x + p * c + q * e, y: (P[2] + P[3]) / 2 * skala[1], z: o.z - p * e + q * c, putar, lebar: (P[1] - P[0]) * skala[0], tinggi: (P[3] - P[2]) * skala[1] }; }
    return o;
  });
}

// ---- rumah di dalam gang ----
/** Setengah lebar tembok di berkas asetnya, letak pintunya, dan letak pelat nomornya [ke samping, tinggi], dilihat dari depan. */
const BENTUK_GANG = { bata: { l: 1.75, pintu: -.72, pelat: [-1.47, 1.62] }, kayu: { l: 1.75, pintu: 0, pelat: [1.5, 1.62] }, warung: { l: 1.85, pintu: .985, pelat: [.985, 2.29] } };
/** Deret rumah: sisi (-1 barat, 1 timur, 0 gang samping), dari dan sampai, panjang ke belakang, lalu [bentuk, warna tembok, nomor, dibalik] berurutan dari mulut gang. */
const DERET_GANG = [
  [-1, 0, -23.2, 5, [['bata', '#e6c9a0', '3'], ['kayu', '#d8b487'], ['warung', '#7fb8b0', '7'], ['bata', '#d98c74', '5', true], ['kayu', '#e0c3a2'], ['warung', '#d9cf9a'], ['bata', '#b9c98a', '12', true]]],
  [-1, -31.4, -36, 5, [['bata', '#c9b7d4', '1', true]]],
  [1, -6.6, -16, 5, [['warung', '#f0dca8', '2'], ['kayu', '#e7cfa6'], ['bata', '#eef0ee', '12A', true]]],
  [1, -18.4, -36, 5, [['warung', '#e7a7a0', '6'], ['kayu', '#d9c3b0'], ['bata', '#9cc3d9', '8'], ['warung', '#d8b48f', '12B'], ['kayu', '#cfc6b6']]],
  [0, 6.7, 13.2, 4.8, [['kayu', '#cfd8c4', null, false, 2.7], ['bata', '#cfd8c4', null, true, 3.8]]],
];
/** Semua rumah di gang: { bentuk, cat, x, z, putar, skala: [x, y, z], pintu: [x, z], pelat: [x, y, z], no }. */
export const RUMAH_GANG = DERET_GANG.flatMap(([sisi, dari, sampai, panjang, isi]) => {
  const arah = Math.sign(sampai - dari), rata = Math.abs(sampai - dari) / isi.length; let u = dari;
  return isi.map(([bentuk, cat, no, balik, lebar = rata], i) => {
    const B = BENTUK_GANG[bentuk], tengah = u + arah * lebar / 2, k = lebar / 2 / B.l * (balik ? -1 : 1), putar = sisi ? -sisi * Math.PI / 2 : Math.PI, ke = sisi || -1; u += arah * lebar;
    const di = (a) => (sisi ? [sisi * 1.7, tengah + ke * a * k] : [tengah - a * k, -16]);
    const [x, z] = di(0), [a, b] = di(B.pelat[0]); return { bentuk, cat, no, x, z, putar, skala: [k, 1 + ((i * 3) % 4) * .015, panjang / 5], pintu: di(B.pintu), pelat: [a, B.pelat[1], b] };
  });
});
/** Bangku di teras warung gang: [x, z, arah hadap]. */
export const KURSI_GANG = RUMAH_GANG.filter((r) => r.bentuk === 'warung').flatMap(({ x, z, putar, skala: [k, , d] }) => [-1.1, -.4].map((a) => [x + a * k * Math.cos(putar) + .88 * d * Math.sin(putar), z - a * k * Math.sin(putar) + .88 * d * Math.cos(putar), putar]));
export const BERKAS_GANG = Object.keys(BENTUK_GANG);
