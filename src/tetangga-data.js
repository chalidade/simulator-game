// Rumah dan toko di pinggir jalan: siapa yang membuka pintu, apa yang dijual, dan apa yang mereka ingat tentang pemain. Tidak tahu apa-apa soal tampilan.
// Aturan bapak.js berlaku: cerita tentang penghuni lama kamar 3 benar semua, artinya terbuka, dan tidak pernah dijawab apakah dia masih hidup.
import { dirawat } from './beban.js';
import { rp } from './data.js';
import { bersuara } from './gelap-data.js';
import { ibuDiam } from './gelap.js';
const layar = (t) => ['layar', t], dadu = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
/** s.tetangga: nomor pintu ke { kenal, hari, jasa }: berapa kali diketuk di hari berbeda, hari terakhir, dan jumlah jasa pemain. */
export const ingatan = (g, i) => ((g.s.tetangga ??= {})[i] ??= { kenal: 0, hari: 0, jasa: 0 });
export const KERJA_SEHARI = 3;
const sisaKerja = (g) => KERJA_SEHARI - (g.s.tanda.kerjaRumah ?? 0), bekerja = (g, menit, lelah, upah, untuk) => { g.s.tanda.kerjaRumah = (g.s.tanda.kerjaRumah ?? 0) + 1; g.lewat(menit); g.lelah(lelah); g.dapat(upah, untuk); };
const kunciKerja = (g, lelah) => (sisaKerja(g) <= 0 ? 'Kamu sudah membantu tiga rumah hari ini' : g.s.tenaga < lelah + 5 && 'Kamu terlalu lelah');
const sekali = (g, k) => g.s.tanda[k];

/** Pekerjaan tetangga yang dimainkan sendiri, dikenali dari kalimatnya. */
const BANTU = [{ kata: /galon/, main: 'angkatGalon' }, { kata: /genteng/, main: 'angkutGenteng' }, { kata: /karung/, main: 'angkutKarung' }];
/** Yang tinggal di balik pintu. rupa: perempuan atau laki-laki. jual: [nama, harga, tenaga, porsi makan]. kerja: [kalimat pilihan, menit, lelah, upah, jawaban]. cerita: dibuka satu per satu tiap datang di hari yang berbeda. */
export const PENGHUNI = [
  { rupa: 'p', salam: 'Iya, cari siapa, Mas? Kalau mau menagih, suami saya sedang keluar.', kerja: ['Bantu angkat galon dan gas (30 menit)', 30, 8, 25, 'Terima kasih! Suami saya janji mengangkatnya sejak Senin.'], jual: ['Es lilin', 3, 6, 0], cerita: ['Saya jualan es lilin dari kulkas. Tagihan listriknya lebih dingin lagi rasanya.', 'Anak saya mau masuk SD. Seragamnya empat macam, padahal anaknya satu.', 'Dulu ada bapak yang membayar uang seragam tiga anak di jalan ini. Dia tidak mau menyebut nama, cuma nomor kamar.'] },
  { rupa: 'l', salam: 'Ada apa, Nak? Saya baru mau tidur siang.', kerja: ['Bantu angkat genteng ke atap (45 menit)', 45, 12, 40, 'Kalau hujan nanti bocornya pindah tempat. Tapi setidaknya kita sudah berusaha.'], cerita: ['Saya pensiunan sopir bus. Sekarang yang saya setir cuma remote TV.', 'Penumpang saya dulu macam-macam. Ada yang naik tiap tanggal 30, membawa koper kosong.', 'Waktu saya tanya kenapa kopernya kosong, dia jawab: “Supaya nanti ada tempatnya, Pak.”'] },
  { rupa: 'p', salam: 'Eh, masuk, masuk. Jangan berdiri di matahari begitu.', kerja: ['Tuliskan surat untuk anaknya (30 menit)', 30, 4, 20, 'Tulisanmu bagus. Tolong tambahkan: Ibu sehat. Biar dia tidak pulang karena kasihan.'], jual: ['Nasi uduk', 12, 28, 1], cerita: ['Anak saya empat. Yang menelepon satu, itu pun salah pencet.', 'Rumah ini ditawar orang Senyum Rakyat tiga kali. Katanya mau dibuat kantor. Saya bilang, ini sudah kantor. Kantor saya masak.', 'Kalau malam saya masih menyalakan lampu teras. Dulu ada yang pulang larut dan selalu bilang terima kasih kepada lampu itu.'] },
  { rupa: 'l', salam: 'Kalau survei, saya sudah disurvei dua kali. Hasilnya saya miskin juga.', kerja: ['Bantu angkut karung barang bekas (45 menit)', 45, 12, 35, 'Dijual semua dapat tujuh puluh. Separuhnya buat kamu.'], cerita: ['Nama saya ada di daftar bantuan. Tapi yang mengambil bukan saya.', 'Saya tanya ke kantor, katanya datanya benar. Berarti saya yang salah.', 'Yang pernah berani memprotes daftar itu cuma satu orang. Sesudah dia pergi, daftarnya makin panjang.'] },
  { rupa: 'p', salam: 'Pelan-pelan ketuknya, bayi saya baru tidur!', kerja: ['Bantu jemur cucian bayi (30 menit)', 30, 6, 20, 'Cepat juga kamu. Punya adik, ya? Kelihatan.'], cerita: ['Suami saya ojek online. Kami ketemunya cuma waktu dia salah alamat.', 'Susu naik lagi. Yang turun cuma berat badan saya.', 'Kalau kamu dengar bayi menangis tengah malam, itu bayi saya. Kalau dengar orang dewasa menangis, itu juga saya.'] },
  { rupa: 'l', salam: 'Siapa? Oh. Saya kira kurir. Paket saya hilang tiga hari.', kerja: ['Bantu betulkan antena TV (30 menit)', 30, 6, 30, 'Nah, gambarnya muncul! Berita semua. Matikan lagi saja.'], jual: ['Keripik pedas', 8, 10, 0], cerita: ['Saya kerja dari rumah. Kata tetangga, saya menganggur. Dua-duanya benar.', 'Saya pernah dapat paket salah alamat. Isinya buku tulis, semuanya sudah penuh angka.', 'Buku itu saya antar ke alamat yang benar: Gang Sempit, kamar 3. Orangnya menerima sambil gemetar.'] },
];
/** Isi obrolan tentang rumah lain, dipakai yang ingin tahu mana yang sepi. */
export const huni = (i) => PENGHUNI[Math.floor(dadu(i, 3) * PENGHUNI.length) % PENGHUNI.length];
/** Rumahnya kosong siang ini: ditentukan nomor rumah dan harinya, supaya tidak berubah kalau diketuk lagi. */
export const kosong = (g, i) => g.jam() >= 8 && g.jam() < 16.5 && dadu(i, g.s.hari) < .3;
export const tidurnya = (g) => g.jam() >= 21.5 || g.jam() < 5;

/** masuk: pilihan untuk yang berniat buruk, dari maling.js, atau null. Tiap penghuni punya suara sendiri. */
export const ketukRumah = (g, i, masuk = null) => bersuara(isiKetuk(g, i, masuk), 'pintu', `rumah-${PENGHUNI.indexOf(huni(i))}`);
function isiKetuk(g, i, masuk) {
  const P = huni(i), q = ingatan(g, i), pertama = q.hari !== g.s.hari, gelap = masuk && { jalur: 'gelap', ...masuk };
  if (kosong(g, i)) return { kosong: true, baris: [layar('Tidak ada jawaban. Sandalnya tidak ada, dan pagarnya digembok dari luar.')], pilihan: [gelap, { t: 'Pergi saja' }] };
  if (tidurnya(g)) { if (!sekali(g, `malam${i}`)) { g.s.tanda[`malam${i}`] = true; } return { kosong: true, baris: [layar('Sudah malam, dan pintunya terkunci. Dari dalam cuma terdengar orang mendengkur.')], pilihan: [{ t: 'Ketuk lebih keras', aksi: () => { if (g.s.tanda.gaduh) g.namaBaik(-1); g.s.tanda.gaduh = true; return { baris: [['pintu', '(dari dalam) Tahu jam tidak?! Besok saja!']] }; } }, gelap, { t: 'Pergi saja' }] }; }
  if (q.marah) return { baris: [['pintu', 'Kamu lagi. Saya ingat wajahmu. Pergi, sebelum saya panggil hansip.']] };
  if (pertama) { q.kenal++; q.hari = g.s.hari; }
  const cerita = P.cerita[Math.min(q.kenal, P.cerita.length) - 1], [t, menit, lelah, upah, jawab] = P.kerja, baris = [['pintu', q.kenal > 1 ? q.jasa ? 'Eh, kamu lagi. Masuk, jangan sungkan.' : 'Kamu yang kemarin mengetuk, ya? Ada apa lagi?' : P.salam]];
  return { baris, pilihan: [
    { main: BANTU.find((b) => b.kata.test(t))?.main, t, kunci: sekali(g, `bantu${i}`) ? 'Kamu sudah membantu di sini hari ini' : kunciKerja(g, lelah), aksi: () => { g.s.tanda[`bantu${i}`] = true; q.jasa++; bekerja(g, menit, lelah, upah, 'Membantu tetangga'); if (q.jasa === 3) { g.namaBaik(1); return { baris: [['pintu', jawab], ['pintu', 'Kamu sudah tiga kali membantu saya. Bawa ini, buat di jalan.'], ...(g.ambil('gorengan') ? [layar('Kamu diberi sekantong gorengan hangat.')] : [])] }; } return { baris: [['pintu', jawab], layar(`Kamu diberi ${rp(upah)}.`)] }; } },
    P.jual && { t: `Beli ${P.jual[0].toLowerCase()}`, harga: P.jual[1], aksi: () => { g.bayar(P.jual[1], P.jual[0]); g.lewat(5); g.makan(P.jual[2], P.jual[3]); return { baris: [['pintu', 'Uangnya pas? Alhamdulillah. Kembalian saya selalu habis.']] }; } },
    { t: 'Mengobrol sebentar', aksi: () => { g.lewat(8); return { baris: [['pintu', cerita]] }; } },
    { t: 'Minta air putih', kunci: sekali(g, `air${i}`) && 'Kamu sudah minum di sini', aksi: () => { g.s.tanda[`air${i}`] = true; g.istirahat(5); return { baris: [['pintu', 'Air saja, ya. Tehnya habis, gulanya apalagi.']] }; } },
    { t: 'Pamit' }] };
}

// ---- toko. Urutannya sama dengan TOKO di kota.js ----
const makanan = (nama, harga, tenaga, kata) => ({ jual: [[nama, harga, tenaga, 1]], kata }), warung = (kata) => ({ jual: [['Mi instan dan telur', 11, 22, 1], ['Kopi', 5, 8, 0]], bawa: [['roti', 6], ['gorengan', 8]], kata });
const potong = (kata) => ({ kata, jasa: (g) => ({ t: 'Potong rambut', harga: 20, kunci: sekali(g, 'potong') && 'Rambutmu baru dipotong tadi', aksi: () => { g.bayar(20, 'Potong rambut'); g.s.tanda.potong = true; g.lewat(30); const l = g.s.lirik.n; if (!g.s.buron && l) { if (l === 1) g.lupakan(); else g.s.lirik.n--; } return { baris: [['penjagatoko', 'Beda, kan? Pacar kamu saja nanti minta kenalan lagi.'], ...(l && !g.s.buron ? [layar('Dengan potongan baru, orang lebih sulit mengenalimu. Kecurigaan warga berkurang.')] : [])] }; } }) });
const bengkel = (kata) => ({ kata, jasa: (g) => (g.s.motor.lecet ? { t: 'Perbaiki lecet motor', harga: Math.ceil(g.servis() * .7), aksi: () => { g.bayar(Math.ceil(g.servis() * .7), 'Perbaikan motor'); g.s.motor.lecet = 0; g.lewat(25); return { baris: [['penjagatoko', 'Sudah mulus. Kalau pemiliknya tanya, bilang saja dari dulu begitu.']] }; } } : null), kerja: ['Bantu di bengkel (60 menit)', 60, 12, 40, 'Tanganmu hitam? Berarti kerjanya benar.'] });
const RUMOR = ['Layar menampilkan iklan SenyumCash di setiap halaman. Kolom komentarnya dimatikan.', 'Kamu menemukan berita lama: seorang warga melaporkan pinjaman paksa, lalu laporannya dicabut besok paginya.', 'Berita itu tidak menyebut nama pelapornya. Cuma tertulis: penghuni kamar 3.', 'Halaman beritanya sudah dihapus. Yang tersisa cuma judulnya: “Pelapor Tidak Hadir.”'];
export const JENIS_TOKO = [
  makanan('Seblak', 15, 24, 'Level berapa? Level satu saja sudah ada yang minta maaf ke ibunya.'),
  { kata: 'Kiloan atau satuan? Kalau hilang satu kaus kaki, itu sudah biasa.', jasa: (g) => ({ t: 'Cuci semua baju', harga: 15, aksi: () => { g.bayar(15, 'Laundry'); g.s.baju.kotor = []; g.s.baju.lama = {}; g.lewat(40); g.dispatchEvent(new Event('baju')); return { baris: [['penjagatoko', 'Selesai. Wangi, rapi, dan semoga punya kamu semua.']] }; } }), kerja: ['Bantu melipat cucian (45 menit)', 45, 8, 30, 'Lipatanmu lebih rapi dari hidup saya.'] },
  { kata: 'Pulsa, token, paket data? Curhat juga boleh, tarifnya sama.', jasa: (g) => ({ t: 'Isi pulsa, lalu telepon Ibu', harga: 10, kunci: sekali(g, 'pulsaIbu') && 'Kamu sudah menelepon Ibu hari ini', aksi: () => { g.bayar(10, 'Pulsa'); g.s.tanda.pulsaIbu = true; g.lewat(15); g.dekat('ibu', 1); g.istirahat(4); if (ibuDiam(g.s)) return { baris: [['layar', 'Nada sambungnya berbunyi lama. Tidak ada yang mengangkat.']] }; if (dirawat(g.s)) return { baris: [['layar', 'Yang mengangkat suster. Ibu sedang tidur, dan kamu titip salam.']] }; return { baris: [['ibu', 'Tumben menelepon siang-siang. Kamu tidak apa-apa, kan? Sudah makan?'], ['kamu', 'Sudah, Bu. Cuma mau dengar suara Ibu.']] }; } }) },
  bengkel('Bunyinya bagaimana? Tek-tek-tek, atau tok-tok-tok? Harganya beda.'), makanan('Ayam geprek', 18, 32, 'Sambalnya saya geprek sambil ingat mantan bos.'),
  { kata: 'Fotokopi KTP lagi? Hari ini sudah empat puluh orang. Semuanya untuk pinjaman.', kerja: ['Jaga mesin fotokopi (60 menit)', 60, 8, 35, 'Tadi ada yang fotokopi surat cerai dan undangan nikah. Orangnya sama.'] }, potong('Mau model apa? Foto boleh, hasilnya jangan ditagih.'), bengkel('Tambal atau ganti? Pakunya bukan dari kami, sumpah.'),
  { ...warung('Kami buka terus. Kiamat pun, setengah hari.'), selalu: true }, makanan('Nasi rendang', 22, 38, 'Kuahnya disiram semua? Nasinya sampai berenang, ya.'),
  { kata: 'Kecilkan pinggang bisa. Kecilkan utang, saya tidak sanggup.', kerja: ['Bantu gunting kain (45 menit)', 45, 7, 30, 'Lurus sekali potongannya. Kamu tidak pernah jadi pejabat, ya?'] }, { kata: 'Ini kos putri, Mas. Laki-laki sampai pagar saja. Pagarnya di situ, tempat kamu berdiri.' },
  { ...warung('Beras naik, minyak naik. Yang tetap cuma utang orang-orang.'), kerja: ['Angkat karung beras (45 menit)', 45, 16, 45, 'Dua belas karung! Pinggangmu masih ada?'] }, { ...makanan('Martabak telur', 25, 34, 'Telur dua, tiga, atau sesuai iman?'), sore: true }, { jual: [['Es teh jumbo', 6, 9, 0]], kata: 'Gelasnya besar, esnya juga. Tehnya menyesuaikan.' },
  { kata: 'Dicuci sekarang, hujan sejam lagi. Sudah hukum alam.', kerja: ['Bantu cuci motor (60 menit)', 60, 12, 35, 'Kinclong! Fotokan dulu, sebelum kena jalan.'] }, { kata: 'Semen, paku, cat. Saran gratis: jangan bangun rumah sendiri.', kerja: ['Angkat semen ke truk (60 menit)', 60, 20, 55, 'Sepuluh sak. Besok pasti badanmu protes. Minum yang banyak.'] },
  { kata: 'Coba baca baris terakhir. Itu tulisan harganya.', cerita: ['Bingkai yang di etalase itu pesanan lama. Lensanya sudah jadi, tapi pemiliknya tidak pernah mengambil.', 'Di kuitansinya tertulis: untuk membaca surat dari anak. Alamatnya kamar 3, Gang Sempit.'] }, potong('Duduk dulu, Say. Potong rambut gratis gosip, atau sebaliknya.'), { ...makanan('Pecel lele', 20, 36, 'Lelenya segar. Dari kolam, bukan dari kali, ya.'), sore: true },
  { kata: 'Kilaunya asli. Emasnya, ya, sesuai nama tokonya.', cerita: ['Dulu ada pegawai Senyum Rakyat memesan sebelas jam emas di sini. Saya bilang ini imitasi. Dia jawab: “Yang menerima tidak akan memeriksa.”'] },
  { kata: 'Bawa barang, pulang bawa uang. Menebusnya nanti kita pikirkan.', gadai: true }, { kata: 'Sejam lima ribu. Yang di pojok itu sudah di sini sejak kemarin.', jasa: (g) => ({ t: 'Main internet satu jam', harga: 5, aksi: () => { g.bayar(5, 'Warnet'); g.lewat(60); g.istirahat(5); g.s.warnet = (g.s.warnet ?? 0) + 1; return { baris: [layar(RUMOR[(g.s.warnet - 1) % RUMOR.length])] }; } }) }, warung('Boleh utang, asal kenal. Kita belum kenal, ya.'),
];
/** Toko yang dijaga perempuan, menurut urutannya di JENIS_TOKO. Menentukan orang yang keluar dan suaranya. */
const TOKO_PEREMPUAN = [0, 1, 2, 5, 9, 10, 11, 12, 14, 17, 18, 23];
export const rupaToko = (n) => (TOKO_PEREMPUAN.includes(n) ? 'p' : 'l');
/** Barang yang bisa digadaikan: [uang yang diterima, uang untuk menebus]. Lewat lima hari, barangnya dijual. */
export const GADAI = { kipas: [40, 55], ricecooker: [35, 48], jamemas: [180, 240] }, LAMA_GADAI = 5;
const NAMA_GADAI = { kipas: 'kipas angin', ricecooker: 'rice cooker', jamemas: 'jam tangan emas' };
export const bukaToko = (g, n) => { const T = JENIS_TOKO[n], j = g.jam(); return T.selalu || (T.sore ? j >= 15.5 && j < 23.5 : j >= 7.5 && j < 21); };
/** nama: tulisan di papannya. milik: pilihan tambahan untuk yang ingin membeli tokonya, atau null. masuk: pilihan untuk yang berniat buruk. */
export const masukToko = (g, i, n, nama, pilihan) => bersuara(isiToko(g, i, n, nama, pilihan), 'penjagatoko', `toko-${rupaToko(n)}`);
function isiToko(g, i, n, nama, { milik = null, masuk = null } = {}) {
  const T = JENIS_TOKO[n], q = ingatan(g, i), kerja = T.kerja; if (!bukaToko(g, n)) return { kosong: true, baris: [layar(`${nama} sedang tutup. ${T.sore ? 'Bukanya jam setengah empat sore.' : 'Bukanya jam setengah delapan pagi.'}`)], pilihan: masuk ? [{ jalur: 'gelap', ...masuk }, { t: 'Pergi saja' }] : undefined };
  if (q.marah) return { baris: [['penjagatoko', 'Kamu lagi? Barang saya hilang sejak kamu ke sini. Keluar.']] };
  if (q.hari !== g.s.hari) { q.kenal++; q.hari = g.s.hari; } const gadai = g.s.gadai;
  return { baris: [['penjagatoko', q.kenal > 3 && !T.cerita ? `Langganan saya datang. ${T.kata}` : T.kata]], pilihan: [
    ...(T.jual ?? []).map(([apa, harga, tenaga, porsi]) => ({ t: apa, harga, pokok: true, aksi: () => { g.bayar(harga, 'Makan', 'pokok'); g.lewat(porsi ? 15 : 5); g.makan(tenaga, porsi); return { baris: [layar(porsi ? 'Kamu makan sampai habis. Badanmu lebih kuat.' : 'Segar. Kamu siap jalan lagi.')] }; } })),
    ...(T.bawa ?? []).map(([id, harga]) => ({ t: id === 'roti' ? 'Roti cokelat, untuk dibawa' : 'Gorengan, untuk dibawa', harga, kunci: g.s.koper.length >= 12 && 'Kopermu penuh', aksi: () => { g.bayar(harga, 'Bekal'); g.ambil(id); return { baris: [layar('Barangnya masuk ke kopermu.')] }; } })),
    T.jasa?.(g),
    ...(T.gadai ? [...(gadai ? [{ t: `Tebus ${NAMA_GADAI[gadai.id]}`, harga: gadai.tebus, kunci: g.s.koper.length >= 12 && 'Kopermu penuh', aksi: () => { g.bayar(gadai.tebus, 'Tebus gadai'); g.ambil(gadai.id); g.s.gadai = null; return { baris: [['penjagatoko', 'Jarang ada yang menebus. Biasanya mereka cuma datang untuk melihat barangnya.']] }; } }] : Object.entries(GADAI).filter(([id]) => g.punya(id)).map(([id, [uang, tebus]]) => ({ t: `Gadaikan ${NAMA_GADAI[id]}, dapat ${rp(uang)}`, aksi: () => { g.buang(id); g.dapat(uang, 'Gadai barang'); g.s.gadai = { id, tebus, batas: g.s.hari + LAMA_GADAI }; return { baris: [['penjagatoko', `Tebusnya ${rp(tebus)}, paling lambat hari ke-${g.s.hari + LAMA_GADAI}. Lewat dari itu, barangnya saya jual.`]] }; } })))] : []),
    kerja && { t: kerja[0], kunci: sekali(g, `bantu${i}`) ? 'Kamu sudah kerja di sini hari ini' : kunciKerja(g, kerja[2]), aksi: () => { g.s.tanda[`bantu${i}`] = true; q.jasa++; bekerja(g, kerja[1], kerja[2], kerja[3], 'Kerja di toko'); return { baris: [['penjagatoko', kerja[4]], layar(`Upahmu ${rp(kerja[3])}.`)] }; } },
    T.cerita && { t: 'Tanya soal barang di etalase', aksi: () => { g.lewat(8); return { baris: T.cerita.slice(0, Math.max(1, q.kenal)).map((t) => ['penjagatoko', t]) }; } },
    milik, { t: T.jual || T.jasa || kerja ? 'Cuma melihat-lihat' : 'Pamit' }] };
}
/** Tiap pagi: gadai yang lewat tempo hilang. */
export function pagiGadai(g) { const d = g.s.gadai; if (!d || g.s.hari <= d.batas) return; g.s.gadai = null; g.s.kantor.surat.push({ dari: 'penjagatoko', hari: g.s.hari, jam: 8.2, teks: `Gadai Kilat: Batas menebus ${NAMA_GADAI[d.id]} sudah lewat. Barangnya sudah kami jual. Terima kasih atas kepercayaannya.` }); }
