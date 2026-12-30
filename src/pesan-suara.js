// Pesan suara dari Ibu: tujuh rekaman yang datang ke ponsel dari hari ke-1 sampai ke-24. Boleh diputar, boleh dibiarkan.
// Ibu tidak pernah menagih. Akibatnya baru terasa di satu malam sesudah pesan terakhir, dan di akhir musim. Ceritanya sama dengan video promosinya.
// Mengubah kalimat berarti merekam suaranya lagi: kuncinya "ibu|kalimat" di suara/daftar.json.
import { akhirBeban, dirawat } from './beban.js';
import { ibuTiada, rumahSepi } from './gelap.js';
const layar = (t) => ['layar', t];

/** [hari, jam, kalimat]. */
const ISI = [
  [1, 13, ['Nak, ini Ibu.', 'Sudah sampai, belum?', 'Kabari Ibu, ya.']],
  [3, 12, ['Sudah makan, Nak?', 'Jangan mi terus.']],
  [6, 17, ['Di sini hujan.', 'Di sana hujan juga, nggak?', 'Jaketnya dipakai, ya.']],
  [10, 18, ['Tadi Ibu masak sayur asem.', 'Kebanyakan.', 'Ibu lupa, kamu nggak di rumah.']],
  [15, 19, ['Kata Sari, kamu lagi sibuk.', 'Syukurlah.', 'Berarti ada kerjaan.']],
  [19, 7, ['Semalam Ibu mimpi kamu pulang.', 'Pintunya sudah Ibu buka.']],
  [24, 20, ['Nggak usah dibalas kalau capek.', 'Yang penting kamu sehat.', 'Tidur, ya, Nak.']],
];
/** Bentuknya sama dengan PESAN di ponsel-data.js, ditambah `suara`: kalimat yang diputar berurutan. */
export const PESAN_SUARA = ISI.map(([hari, jam, suara]) => ({ id: `suara_${hari}`, hari, jam, dari: 'ibu', teks: 'Pesan suara', suara, balas: [] }));
export const MALAM_IBU = 25;
/** Sehabis malam itu masih boleh diputar, tapi tidak menambah apa-apa lagi. */
export const HADIAH = { dekat: 1, tenaga: 4 };

const cari = (id) => PESAN_SUARA.find((p) => p.id === id);
export const suaraDatang = (s) => s.pesan.filter((m) => cari(m.id));
export const belumDiputar = (s) => suaraDatang(s).filter((m) => !m.putar);
const jawaban = (g) => g.s.cerita.q?.suara;

/** Pemain mendengarkan sebuah pesan sampai selesai. Mengembalikan true kalau ini yang pertama kali. */
export function dengarkan(g, id) {
  const m = g.s.pesan.find((q) => q.id === id); if (!m || m.putar || !cari(id)) return false; m.putar = m.baca = true;
  if (!jawaban(g)) { g.dekat('ibu', HADIAH.dekat); g.s.tenaga = Math.min(100, g.s.tenaga + HADIAH.tenaga); } return true;
}

/** Pesan terakhir sudah datang, dan malam ini belum pernah dimainkan. */
export const giliranIbu = (g) => g.s.hari >= MALAM_IBU && !jawaban(g) && suaraDatang(g.s).length > 0;
const jawab = (g, a) => { (g.s.cerita.q ??= {}).suara = a; g.s.cerita.hariSuara = g.s.hari; };
const telepon = (g) => ({ kegiatan: null, t: 'Telepon Ibu sekarang', aksi: () => {
  jawab(g, 'telepon'); g.dekat('ibu', 2); g.s.sehat = Math.min(10, g.s.sehat + 1); return { sesudah: dirawat(g.s) ? undefined : 'rumah-25-telepon', baris: [...(dirawat(g.s) ? [layar('Suster menyerahkan teleponnya ke Ibu.')] : []),
    ['ibu', 'Halo? Nak? Ada apa? Kamu sakit?'], ['kamu', 'Nggak, Bu. Aku nggak apa-apa.'], ['kamu', 'Aku cuma mau dengar suara Ibu.'], ['ibu', 'Ibu juga, Nak. Ibu juga kangen.'], ['ibu', 'Sudah makan?'],
    layar('Kalian mengobrol sampai larut malam, lalu telepon ditutup. Badanmu terasa lebih ringan. Sehat +1.')] }; } });
/** Percakapan sebelum tidur di malam itu. */
export function malamIbu(g) {
  if (rumahSepi(g.s)) return malamSepi(g);
  const semua = suaraDatang(g.s).length, belum = belumDiputar(g.s), n = belum.length;
  const sakit = dirawat(g.s), adegan = sakit ? undefined : 'rumah-25';
  if (!n) return { adegan, baris: [layar(`Sebelum tidur kamu membuka ponsel. ${semua > 1 ? `${semua} pesan suara dari Ibu sudah kamu dengar semua.` : 'Pesan suara dari Ibu sudah kamu dengar.'}`), layar(sakit ? 'Ibu masih di rumah sakit. Suaranya di pesan yang lama terdengar lebih kuat.' : 'Kamu tahu kabar Ibu dari pesannya. Tapi Ibu belum tahu kabarmu.')], pilihan: [telepon(g), tidur(g)] };
  return { adegan, baris: [layar(`Sebelum tidur kamu membuka ponsel. Ada ${n} pesan suara dari Ibu yang belum kamu putar.`), layar(belum[0].hari === g.s.hari ? 'Pesannya baru datang hari ini.' : `Yang paling lama dikirim di hari ke-${belum[0].hari}. Sekarang hari ke-${g.s.hari}.`)], pilihan: [
    { kegiatan: null, t: n > 1 ? 'Putar semua pesannya' : 'Putar pesannya', aksi: () => {
      for (const m of belum) dengarkan(g, m.id);
      return { baris: [...belum.flatMap((m) => [layar(`Hari ke-${m.hari}.`), ...cari(m.id).suara.map((t) => ['ibu', t])]), layar('Pesannya habis. Sekarang sepi lagi.')], pilihan: [telepon(g), tidur(g)] }; } },
    telepon(g),
    { kegiatan: null, t: 'Biarkan saja, lalu tidur', aksi: () => { jawab(g, 'biar'); g.dekat('ibu', -2); return { sesudah: dirawat(g.s) ? undefined : 'rumah-25-biar', baris: [layar('Kamu menaruh ponselmu, dan memejamkan mata.')] }; } }] };
}
/** Ibu sakit, sudah tidak ada, atau sedang menunggu Sari pulang: yang tersisa cuma rekaman lamanya. */
function malamSepi(g) {
  const l = suaraDatang(g.s), tiada = ibuTiada(g.s), putar = () => { for (const m of l) m.putar = m.baca = true; jawab(g, 'dengar'); };
  return { baris: [layar('Sebelum tidur kamu membuka ponsel. Pesan suara lama dari Ibu masih tersimpan.'), layar(tiada ? 'Tidak akan ada yang baru.' : 'Sudah beberapa hari tidak ada yang baru.')], pilihan: [
    { kegiatan: null, t: 'Putar semuanya dari awal', aksi: () => { putar(); return { baris: [...l.flatMap((m) => cari(m.id).suara.map((t) => ['ibu', t])), layar(tiada ? 'Rekamannya habis. Kamu memutarnya sekali lagi, sampai kamu tertidur.' : 'Rekamannya habis. Kamu menunggu, barangkali ada yang masuk lagi.')] }; } },
    { kegiatan: null, t: 'Telepon nomor Ibu', aksi: () => { putar(); return { baris: [layar('Nada sambungnya berbunyi lama. Tidak ada yang mengangkat.'), ...(tiada ? [layar('Kamu tahu tidak akan ada yang mengangkat. Kamu tetap menunggu sampai nadanya putus.')] : [layar('Yang mengangkat suster rumah sakit, atau tidak ada sama sekali. Malam ini tidak ada sama sekali.')])] }; } },
    { kegiatan: null, t: 'Matikan ponselnya', aksi: () => { jawab(g, 'biar'); return { baris: [layar('Kamu mematikan ponselnya. Kamarmu gelap dan sepi sekali.')] }; } }] };
}
const tidur = (g) => ({ kegiatan: null, t: 'Sudah malam. Tidur saja', aksi: () => { jawab(g, 'dengar'); return { sesudah: dirawat(g.s) ? undefined : 'rumah-25-dengar', baris: [layar('Kamu menaruh ponselmu di dekat bantal, lalu tidur.')] }; } });

/** Yang diingat di layar akhir hari, di malam itu saja. */
export const ingatSuara = (g) => (g.s.cerita.hariSuara === g.s.hari ? { telepon: 'Kamu menelepon Ibu, cuma untuk mendengar suaranya.', dengar: 'Kamu sudah mendengar semua pesan suara Ibu.', biar: 'Ibu tahu pesan suaranya tidak kamu putar.' }[jawaban(g)] : null);
/** Satu kalimat di penutup musim. Yang sedang takut mengangkat telepon Ibu tidak memakainya. */
export function akhirSuara(g, ending) {
  const sari = ['hilang', 'lenyap'].includes(g.s.gelap.sari?.tahap) ? [layar('Sandal Sari kamu simpan di dalam koper. Kamu belum berhenti mencarinya.')] : [];
  if (ibuTiada(g.s)) return [layar('Pesan suara Ibu masih ada di ponselmu. Kamu memutar yang dikirim tanggal 19.'), ['ibu', 'Pintunya sudah Ibu buka.'], ...sari]; if (sari.length) return sari; const datang = !['tangan', 'penguasa', 'buronan', 'terusir'].includes(ending) && akhirBeban(g); if (datang) return datang;
  if (['tangan', 'penguasa', 'buronan'].includes(ending) || !suaraDatang(g.s).length) return []; const a = jawaban(g);
  if (a === 'telepon') return [layar('Ponselmu bergetar. Ada pesan suara baru dari Ibu. Kali ini langsung kamu putar.')];
  return belumDiputar(g.s).length ? [layar('Tidak ada pesan suara baru dari Ibu. Yang lama masih ada di ponselmu, dan belum kamu putar.')] : a === 'biar' ? [layar('Tidak ada pesan suara baru dari Ibu. Yang lama kamu putar sekali lagi.')] : [];
}
