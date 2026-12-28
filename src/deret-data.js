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
  if (toko) { if (W < 6.2) jenis = 'ruko'; else if (W > 7.4) { jenis = 'ruko'; bagi = 2; } else return []; } else { jenis = W < 7.4 || W > 10.4 ? 'padat' : 'kampung'; if (W > 10.4) bagi = 2; }
  const U = UKUR[jenis], lebar = W / bagi, panjang = d / (U.depan + U.belakang), mulai = Math.floor(a(1) * RUPA[jenis].length), putar = tukar ? (s > 0 ? Math.PI / 2 : -Math.PI / 2) : s > 0 ? 0 : Math.PI;
  return Array.from({ length: bagi }, (_, i) => {
    const nama = rupa ?? RUPA[jenis][(mulai + i) % RUPA[jenis].length], u = u0 + lebar * (i + .5), v = w - s * U.depan * panjang, skala = [lebar / U.lebar, .95 + a(5 + i) * .1, panjang];
    const o = { nama, x: tukar ? v : u, z: tukar ? u : v, putar, skala, cat: CAT[Math.floor(a(9 + i) * CAT.length)] }, P = PAPAN[nama];
    if (P) { const c = Math.cos(putar), e = Math.sin(putar), p = (P[0] + P[1]) / 2 * skala[0], q = P[4] * panjang; o.papan = { x: o.x + p * c + q * e, y: (P[2] + P[3]) / 2 * skala[1], z: o.z - p * e + q * c, putar, lebar: (P[1] - P[0]) * skala[0], tinggi: (P[3] - P[2]) * skala[1] }; }
    return o;
  });
}
