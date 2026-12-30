// Semua kalimat berekaman di cerita 30 Desember 2026: usaha, karier ojek, kebakaran, jalan gelap, dan rumah sakit Ibu.
// Dipakai test/suara-cerita.test.js untuk mencari kalimat yang rekamannya belum ada, dan alat rekam di folder proyek untuk tahu apa yang harus direkam.
import { readFileSync } from 'node:fs';
import { GELAP as G, ANAK, PENGUTANG, WILAYAH } from '../src/gelap-data.js';
import { DINGIN } from '../src/gelap.js';
import { KATA } from '../src/gelap-misi.js';
import { TERIAK } from '../src/kebakaran-data.js';
import { KARIER, KATA_SETORAN, LANGGANAN, MINTA } from '../src/jenjang.js';
import { MEREK, TINGKAT, TUMBUH, senyum } from '../src/usaha-tumbuh.js';
import { rp } from '../src/data.js';

/** Pilihan pemain yang berupa ucapan. */
export const UCAPAN = ['Terima kasih. Saya tidak tahu harus bilang apa', 'Kamu tetap sekolah. Kakak kerja lembur', 'Tidak, Bang. Saya cari sendiri', 'Saya mau berhenti, Bang', 'Terima. Saya butuh uangnya', 'Tidak, Bang. Saya cari uang dengan cara lain', 'Saya pikir dulu', 'Mulai sekarang ini tempat saya', 'Tolak. Itu rumah tetangga saya', 'Saya tidak bisa diancam', 'Saya butuh waktu', 'Itu saya, Bu. Saya berhenti hari ini', 'Bukan, Bu. Itu orang yang mirip', 'Tidak apa-apa, Pak', 'Kita layani saja yang datang', 'Besok ada lagi, Bu', 'Nanti saja, Bu', 'Saya tidak mau berjualan', 'Boleh, saya coba satu jam'];

const isi = (f) => readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8'), KUTIP = /'((?:[^'\\]|\\.)*)'/g;
/** Pasangan ['siapa', 'kalimat'] yang ditulis langsung di kodenya, juga yang kalimatnya dipilih dengan ? dan :. */
function tertulis(kode, siapa) {
  const l = []; for (const m of kode.matchAll(new RegExp(`\\['(${siapa})', ((?:'(?:[^'\\\\]|\\\\.)*'|[^'\\]\`])*)\\]`, 'g'))) for (const [, t] of m[2].matchAll(KUTIP)) if (/[A-Z(]/.test(t[0]) && (/ /.test(t) || t.endsWith('.'))) l.push([m[1], t]); return l;
}
/** @returns [rekaman siapa, kalimat][] */
export function kalimatCerita() {
  const l = [], ORANG = 'tini|sum|kakek|dodi|wati|rt|ibu|sari|kamu|rompal|preman|warga|jas|ketua|dalam|penadah|tetangga|sinta|slamet|raka|yanto|hansip|pembeli', t = (...k) => l.push(k);
  l.push(...tertulis(isi('beban'), ORANG), ...tertulis(isi('gelap').replace(/surat\(g, \[[^\]]*\]/g, ''), ORANG), ...tertulis(isi('gelap-data').replace(/export const PESAN_\w+ = \{[\s\S]*?\n\};/g, ''), ORANG), ...tertulis(isi('jenjang'), ORANG), ...tertulis(isi('usaha-tumbuh'), ORANG), ...tertulis(isi('kebakaran-data'), ORANG));
  for (const [, siapa, k] of isi('kebakaran-data').matchAll(/ke\([^,]+, '(\w+)', '([^']+)'\)/g)) t(siapa, k);
  for (const m of isi('usaha-tumbuh').matchAll(/angkat\('(\w+)', \d, '([^']+)'\)/g)) t(m[1], m[2]);
  for (const k of UCAPAN) t('kamu', k);
  // usaha
  const T = TUMBUH; t('tini', `Gerobaknya saya lepas ${rp(TINGKAT[1].harga)}. Kalau uangmu kurang, cicil saja ${rp(T.cicilTini)}, dipotong dari hasil jualan.`); for (const n of new Set(Object.values(MEREK).flat())) t('tini', `${n}. Bagus. Kelihatan seperti usaha sungguhan.`);
  for (const jenis of Object.keys(MEREK)) { const n = senyum({ jenis }); t('yanto', `Sudah lihat seberang jalan? Ada ${n}. Punya Senyum Rakyat, yang kantornya menagih kita itu.`); t('yanto', `${n} menurunkan harga lagi. Sekarang mereka rugi tiap gelas, tapi uangnya tidak habis-habis.`); t('yanto', `${n} tutup jam tujuh sekarang. Pegawainya beli makan di tempatmu, sembunyi-sembunyi.`); t('yanto', `Tiga pegawai ${n} diberhentikan karena kabar lalat itu. Satu di antaranya anak gang belakang.`); }
  // karier ojek
  for (const p of Object.values(LANGGANAN).flat()) for (const k of p.cerita) t(p.siapa, k); for (const k of [...KATA_SETORAN, ...MINTA.map((m) => m.kata)]) t('raka', k);
  t('sinta', `Uangnya kamu pakai buat usaha. Gerobak, lapak, atau toko, terserah. Kembalikan ${rp(KARIER.modal.kembali)}, dicicil dari hasil usahamu.`); t('sinta', `Harganya ${rp(KARIER.armada.harga)} buat tiga motor. Tidak usah bayar sekarang. Kamu cicil ${rp(KARIER.armada.cicil)} tiap malam dari setoran drivernya.`);
  // kebakaran: TERIAK.datang tidak diucapkan siapa-siapa
  t('kakek', TERIAK.kakek); t('kakek', TERIAK.tunggu); t('sum', TERIAK.sum); t('tini', TERIAK.tini); for (const k of TERIAK.ember) t('yanto', k);
  // jalan gelap
  for (const P of PENGUTANG) { t('rompal', `${P.nama}, di ${P.tempat}. Utangnya ${rp(P.utang)}. Jangan pulang dengan tangan kosong.`); t('rompal', `${P.nama} belum bayar. Kenapa kamu masih di sini?`); t(P.suara, P.kata); t(P.suara, P.mohon); for (const [, k] of tertulis(isi('gelap'), 'utang')) t(P.suara, k); t(P.suara, 'Kamu masih di sini?'); }
  for (let n = 1; n <= PENGUTANG.length; n++) t('rompal', `Sudah ${n} orang yang kamu tagih. Lanjut?`); for (const k of ['Sekarang orang menyebut nama kamu, bukan nama Abang. Hati-hati.', 'Orang kepercayaan Abang datang. Ada perlu apa?', 'Belum ada satu pun yang kamu tagih. Mau mulai kapan?']) t('rompal', k);
  for (const W of Object.values(WILAYAH)) { t('rompal', `${W.nama} sekarang dipegang kelompok lain. Kalau kamu bisa mengusir mereka, tempat itu punyamu.`); t('preman', W.kata); } t('rompal', `Uangnya kamu ganti ${rp(G.setoran.ganti)}. Besok-besok, jangan jalan sambil melamun.`); t('dalam', `${rp(G.dalam.peras)}. Bukan minta, ya. Mengingatkan.`);
  for (const a of ANAK) for (const k of [`Nama saya ${a.nama}. ${a.kata}`, 'Wah. Saya ikut Abang terus, deh.', 'Pas. Saya mulai besok.', 'Segitu? Ya sudah. Untuk sekarang.', 'Bang, saya bisa jelaskan. Mereka bayar saya duluan.', 'Saya? Saya yang tiap malam jaga tempat Abang?', 'Bangun, Bang. Kita coba lagi lain kali. Bawa senjata yang benar.', ...KATA.teman]) t(a.suara, k);
  for (const k of [...KATA.rebut, ...KATA.setoran]) t('preman', k); for (const s of ['rt', 'sum', 'udin', 'rani']) for (const k of DINGIN.flat().filter((k) => k && k[0] !== '(')) t(s, k);
  // yang terselip di percakapan lain
  for (const f of ['babak', 'data', 'gantung', 'preman']) for (const [s, k] of tertulis(isi(f), 'rompal|kamu|ketua|tini|ibu|warga|preman|rt')) if (LAIN.has(k)) t(s, k); for (const s of ['raka', 'sinta', 'slamet', 'wati']) t(s, '(ikut mundur) Makasih, Mas. Tapi... tolong itu disimpan.'); for (const [s, k] of [['rompal', '(kepadamu) Kamu sudah makan uang Abang. Malam ini kelihatan: kamu ikut Abang, atau bela mereka?'], ['warga', 'Cari siapa? Dia warga sini. Kalau ada urusan, urusannya sama kami semua.']]) t(s, k);
  const ada = new Set(); return l.filter(([s, k]) => { const kunci = `${s}|${k}`; if (ada.has(kunci) || !k.replace(/\([^)]*\)/g, '').trim()) return false; ada.add(kunci); return true; });
}
const LAIN = new Set(['Orang luar sudah bisa kamu tagih. Mulai besok gangmu sendiri. Ketuk pintunya, senyum, lalu tunggu sampai mereka bayar.', 'Bagus. Tapi orang yang gampang menjual nama tetangga, gampang juga menjual nama Abang.', 'Malam ini gerobaknya saya yang bawa, Bang.', '(tertawa) Kamu? Anak kemarin sore?', 'Kursinya panas. Nanti kamu juga tahu.', 'Akhirnya. Kita mulai lagi dari awal.', 'Anak buah itu dibayar, bukan diteriaki.', 'Uang bisa dicari lagi. Kalau ibumu tidak bisa.', '(pesan suara) Nak, Ibu tanya kabarmu ke orang yang baru pulang dari sana. Begitu Ibu sebut namamu, mereka semua diam.', 'Sini, ke belakang. Pura-pura cuci piring.', 'Bu, lihat orang lari ke sini?', 'Dari tadi yang di sini cuma yang mau makan. Kamu mau makan?', '(mundur) Santai, Bang. Santai. Kami pergi.', 'Cuma dipegang? Sini, saya ajari cara pakainya.', 'Pemadam menemukan colokan yang meleleh di rumah Bu Wati. Empat alat listrik dipasang di satu colokan.', 'Kabel di gang ini memang sudah tua. Tiga kali saya minta diganti, dan belum pernah ada yang datang.']);
