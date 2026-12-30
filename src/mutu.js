import { HP } from './perangkat.js';

// Empat tingkat grafik. Angka yang dibaca tiap gambar oleh modul lain ada di `rinci`; yang lain diterapkan main.js.
//   tajam: titik gambar per titik layar; lensa: 0 tanpa efek, 1 pendar dan warna, 2 pantulan, teduh celah, sinar
//   permukaan: 0 polos, 1 bernoda dan retak, 2 retaknya timbul, 3 tembok mengelupas sampai batanya, aspal berkerikil
//   jarak: pengali jarak bentuk rinci; orang: tubuh utuh sekaligus; jangkau: pengali jarak orang dan kendaraan; bayangan: titik peta bayangan
//   nyata: orang lewat memakai salinan halus dari karakter-halus/, gedung polos dan menara jauh memakai bentuk rincinya
export const TINGKAT = {
  low: { tajam: .85, lensa: 0, permukaan: 0, jarak: .8, orang: HP ? 2 : 4, jangkau: HP ? .5 : .75, bayangan: 1024 },
  medium: { tajam: HP ? 1.5 : 1.25, lensa: 1, permukaan: 1, jarak: 1, orang: HP ? 3 : 6, jangkau: HP ? .6 : 1, bayangan: HP ? 1024 : 2048 },
  high: { tajam: 2, lensa: 2, permukaan: 2, jarak: HP ? 1.2 : 1.25, orang: HP ? 4 : 10, jangkau: HP ? .8 : 1.15, bayangan: 2048 },
  ultra: { tajam: 2, lensa: 2, permukaan: 3, jarak: HP ? 1.5 : 1.9, orang: HP ? 6 : 18, jangkau: HP ? 1 : 1.5, bayangan: HP ? 2048 : 4096, penuh: true, nyata: true },
};
export const NAMA = Object.keys(TINGKAT);
/** Yang dipakai Otomatis di awal: low di HP lalu naik sendiri (tangga-mutu.js), high di laptop dengan ketajaman yang lebih hemat. */
export const OTOMATIS = HP ? TINGKAT.low : { ...TINGKAT.high, tajam: 1.5, jarak: 1, orang: 8, jangkau: 1 };
/** Nama pilihan dari simpanan, termasuk nama lamanya. */
export const bacaMutu = (v) => { const m = { ringan: 'low', bagus: 'high' }[v] ?? v; return Object.hasOwn(TINGKAT, m) ? m : 'auto'; };
export const isiMutu = (m) => TINGKAT[m] ?? OTOMATIS;
/** Penjelasan satu kalimat di bawah pilihannya. */
export const ARTI = {
  auto: HP ? 'Mulai dari Low supaya langsung lancar, lalu naik sendiri sampai Ultra kalau HP-nya kuat.' : 'Mulai dari High, lalu turun sendiri kalau gambarnya tersendat.', low: 'Paling ringan. Untuk HP atau laptop lama.', medium: 'Jalan dan tembok bernoda dan retak. Cocok untuk kebanyakan HP.',
  high: 'Ditambah pantulan di jalan basah, sinar matahari, dan retakan yang timbul. Untuk laptop dan HP yang kuat.', ultra: 'Paling nyata dan paling berat: wajah orang lewat lebih halus, gedung dan menara lebih rinci. Untuk komputer dengan kartu grafis yang kuat, atau HP kelas atas.',
};
/** Keadaan sekarang, dibaca modul lain tiap gambar. */
export const rinci = { jarak: 1, orang: OTOMATIS.orang, nyata: false, dekat: false };      // dekat: tokoh di adegan boleh memakai badan rinci dari folder dekat/, tidak pernah di HP
