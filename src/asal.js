// Yang dibawa pemain dari kampung: ongkosnya dari mana, isi kopernya, dan kesan pertamanya di terminal.
// Dipilih di video pembuka, disimpan di s.asal, dan akibatnya terasa sepanjang season. Uang dalam ribuan rupiah.

/** ubah: keadaan pagi pertama. kabar: hari ke [pengirim, pesan] yang masuk ke ponsel. */
export const ONGKOS = {
  tabungan: { t: 'Pakai tabungan Ibu', ket: 'Uangnya cukup. Ibu menunda periksa batuknya', ubah: {}, kabar: { 5: ['ibu', 'Batuk Ibu mendingan, Nak. Periksanya nanti saja, kalau kalengnya sudah isi lagi.'] } },
  tetangga: { t: 'Pinjam tetangga', ket: 'Uangnya paling banyak, dan utangnya ikut ke Jakarta', ubah: { uang: 30 }, utang: ['Tetangga di kampung', 60], kabar: { 6: ['ibu', 'Tetangga sebelah lewat depan rumah tiga kali hari ini. Cuma lewat, katanya.'], 13: ['ibu', 'Kalendernya sudah ganti bulan, tapi halaman yang ada namamu enggak dirobek.'] } },
  kerja: { t: 'Kerja dulu di penggilingan', ket: 'Uangnya paling sedikit dan badanmu capek, tapi Ibu jadi periksa', ubah: { uang: -20, sehat: -1 }, kabar: { 5: ['ibu', 'Ibu sudah periksa. Kata dokter harus istirahat. Ibu tanya, yang masak siapa. Dokternya diam.'] } },
};
export const UTANG_KAMPUNG = ONGKOS.tetangga.utang[0];

/** Enam barang di atas kasur; pemain memilih JUMLAH_BAWAAN. */
export const BAWAAN = {
  ricecooker: { nama: 'Rice cooker', guna: 'Tiap pagi di kamar tenagamu lebih penuh', siapa: 'ibu', kata: 'Yang penting ada nasi. Lauk bisa menyusul, kadang bertahun-tahun.' },
  kipas: { nama: 'Kipas angin', guna: 'Tidur di kos Bu Ida lebih nyenyak, dan bisa dijual', siapa: 'sari', kata: 'Itu punyaku. (diam) Bawa aja.' },
  jashujan: { nama: 'Jas hujan', guna: 'Kehujanan tidak bikin sakit, dan rugi gerobak karena hujan separuh', siapa: 'ibu', kata: 'Jakarta kan banjir terus di tivi.' },
  legalisir: { nama: 'Ijazah dilegalisir', guna: 'Lamaran kantoranmu lebih sering dipanggil', siapa: 'ibu', kata: 'Sepuluh lembar. Siapa tahu diterima di sepuluh tempat.' },
  bekal: { nama: 'Bekal dari Ibu', guna: 'Makan gratis hari pertama', siapa: 'ibu', kata: 'Sambalnya jangan dihabiskan di bus.' },
  foto: { nama: 'Foto keluarga', guna: 'Tiap minggu Sehat naik satu', siapa: 'layar', kata: 'Ibu tidak berkomentar. Dia membersihkan kacanya dengan ujung baju.' },
};
export const JUMLAH_BAWAAN = 3;
export const EFEK = { ricecooker: 8, kipas: 5, foto: 1, legalisir: .15, jashujan: .5, jek: { bayar: 20, capek: 12 } };

/** Yang dipakai kalau videonya dilewati tanpa memilih. */
export const ASAL_BIASA = { ongkos: 'tabungan', bawa: ['kipas', 'jashujan', 'foto'], jek: null };
/** Rapikan pilihan yang datang dari simpanan browser. */
export function periksaAsal(a) {
  const bawa = [...new Set(Array.isArray(a?.bawa) ? a.bawa : [])].filter((id) => BAWAAN[id]).slice(0, JUMLAH_BAWAAN);
  return { ongkos: ONGKOS[a?.ongkos] ? a.ongkos : ASAL_BIASA.ongkos, bawa: bawa.length === JUMLAH_BAWAAN ? bawa : [...ASAL_BIASA.bawa], jek: ['bayar', 'tolak'].includes(a?.jek) ? a.jek : null };
}

/** Pasang akibatnya pada pagi pertama. */
export function berangkat(g, asal) {
  const s = g.s, a = s.asal = periksaAsal(asal), O = ONGKOS[a.ongkos];
  s.koper = [...s.koper.filter((id) => !BAWAAN[id]), ...a.bawa];
  s.uang += O.ubah.uang ?? 0; s.sehat += O.ubah.sehat ?? 0; if (O.utang) s.utang.push([...O.utang]);
  if (a.jek === 'bayar') s.uang -= EFEK.jek.bayar; if (a.jek === 'tolak') s.tenaga -= EFEK.jek.capek;
  s.tenaga = Math.min(100, s.tenaga + tidurNyenyak(g)); s.uangPagi = s.uang;
}
/** Tenaga tambahan waktu bangun, dari barang yang dibawa. */
export function tidurNyenyak(g) { const r = g.s.rumah.id; return (r && g.punya('ricecooker') ? EFEK.ricecooker : 0) + (r === 1 && g.punya('kipas') ? EFEK.kipas : 0); }
/** Kabar dari kampung, dan foto keluarga di dinding. Dipanggil tiap pagi. */
export function kampungPagi(g) {
  const s = g.s, k = s.asal && ONGKOS[s.asal.ongkos].kabar[s.hari], lunas = s.asal?.ongkos === 'tetangga' && !s.utang.some(([n]) => n === UTANG_KAMPUNG);
  if (k && !lunas) s.kantor.surat.push({ dari: k[0], hari: s.hari, jam: 8, teks: k[1] });
  if (s.hari % 7 === 1 && g.punya('foto') && s.sehat < 10) { s.sehat = Math.min(10, s.sehat + EFEK.foto); return true; }
  return false;
}
