import { HP } from './perangkat.js';

// Empat tingkat grafik. Angka yang dibaca tiap gambar oleh modul lain ada di `rinci`; yang lain diterapkan main.js.
//   tajam: titik gambar per titik layar; lensa: 0 tanpa efek, 1 pendar dan warna, 2 pantulan, teduh celah, sinar
//   permukaan: 0 polos, 1 bernoda dan retak, 2 retaknya timbul, 3 tembok mengelupas sampai batanya, aspal berkerikil
//   jarak: pengali jarak bentuk rinci; orang: tubuh utuh sekaligus; ramai: bagian orang lewat dan kendaraan pribadi yang ada di kota (lancar lebih penting daripada ramai); jangkau: pengali jarak orang dan kendaraan; bayangan: titik peta bayangan
//   nyata: orang lewat memakai salinan halus dari karakter-halus/, gedung polos dan menara jauh memakai bentuk rincinya
export const TINGKAT = {
  low: { tajam: .85, lensa: 0, permukaan: 0, jarak: HP ? .8 : .75, orang: HP ? 2 : 3, ramai: .35, jangkau: HP ? .5 : .65, bayangan: 1024 },
  medium: { tajam: HP ? 1.5 : 1.25, lensa: 1, permukaan: 1, jarak: HP ? 1 : .9, orang: HP ? 3 : 5, ramai: .5, jangkau: HP ? .6 : .8, bayangan: HP ? 1024 : 2048 },
  high: { tajam: 2, lensa: 2, permukaan: 2, jarak: HP ? 1.2 : 1.1, orang: HP ? 4 : 8, ramai: .65, jangkau: HP ? .8 : 1, bayangan: 2048 },
  ultra: { tajam: 2, lensa: 2, permukaan: 3, jarak: 1.5, orang: HP ? 6 : 12, ramai: .8, jangkau: HP ? 1 : 1.25, bayangan: HP ? 2048 : 4096, penuh: true, nyata: true },
};
export const NAMA = Object.keys(TINGKAT);
/** Tingkat yang dicapai Otomatis (tangga-mutu.js): mulai dari low, naik sendiri kalau terbukti lancar. Di laptop paling tinggi high; yang membatasinya biasanya prosesor, jadi gambarnya tetap setajam layar. */
export const ATAS_OTOMATIS = HP ? 3 : 2;
const TANGGA = NAMA.map((n) => (HP ? TINGKAT[n] : { ...TINGKAT[n], tajam: Math.min(1.5, Math.max(1, TINGKAT[n].tajam)) }));
export const isiOtomatis = (n) => TANGGA[n];
/** Yang dipakai Otomatis di awal. */
export const OTOMATIS = TANGGA[0];
/** Nama pilihan dari simpanan, termasuk nama lamanya. */
export const bacaMutu = (v) => { const m = { ringan: 'low', bagus: 'high' }[v] ?? v; return Object.hasOwn(TINGKAT, m) ? m : 'auto'; };
export const isiMutu = (m) => TINGKAT[m] ?? OTOMATIS;
/** Penjelasan satu kalimat di bawah pilihannya. */
export const ARTI = {
  auto: HP ? 'Mulai dari Low supaya langsung lancar, lalu naik sendiri sampai Ultra kalau HP-nya kuat.' : 'Mulai dari Low supaya langsung lancar, lalu naik sendiri sampai High kalau laptopnya kuat.', low: 'Paling ringan. Untuk HP atau laptop lama.', medium: 'Jalan dan tembok bernoda dan retak. Cocok untuk kebanyakan HP.',
  high: 'Ditambah pantulan di jalan basah, sinar matahari, dan retakan yang timbul. Untuk laptop dan HP yang kuat.', ultra: 'Paling nyata dan paling berat: wajah orang lewat lebih halus, gedung dan menara lebih rinci. Untuk komputer dengan kartu grafis yang kuat, atau HP kelas atas.',
};
/** Keadaan sekarang, dibaca modul lain tiap gambar. */
export const rinci = { jarak: 1, orang: OTOMATIS.orang, ramai: OTOMATIS.ramai, nyata: false, dekat: false };      // dekat: tokoh di adegan boleh memakai badan rinci dari folder dekat/, tidak pernah di HP
