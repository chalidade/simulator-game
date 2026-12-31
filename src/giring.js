import { ATUR, rp } from './data.js';
import { questMisi } from './misi-data.js';

// Menggiring pemain ke cerita: pekerjaan yang menuntun ke pasar di pagi pertama, dua tawaran di sore pertama, dan ajakan ke misi yang sedang terbuka.
const layar = (t) => ['layar', t], WARUNG = [2.3, -3.3];
export const GIRING = { sore: [15, 20], cuci: 20, amplop: 60 };
const jawab = (g, j) => { (g.s.cerita.q ??= {}).kenalan = j; };

/** Sore pertama, di warung: dua orang menawarkan dua macam bantuan. */
const kenalan = (g) => {
  const s = g.s, pasar = s.misi.bukan && s.misi.bukan !== 'copet';
  return {
    baris: [
      ...(pasar ? [['tini', 'Saya dengar kamu dituduh mencopet di pasar. Saya percaya bukan kamu pelakunya.']] : []),
      layar('Seorang lelaki berkemeja bunga duduk di warung. Namanya Bang Rompal. Dia memegang amplop cokelat dan buku kecil.'),
      ['rompal', `Orang baru, ya? Abang mau titip amplop ini di kamarmu, semalam saja. Besok pagi Abang ambil. Upahnya ${rp(GIRING.amplop)}.`],
      ['tini', `Atau bantu saya cuci piring. Upahnya ${rp(GIRING.cuci)}, dan kamu dapat makan. Lebih kecil, tapi pekerjaannya jelas.`],
      s.sewa.status === 'jalan' ? layar(`Uangmu masih kurang ${rp(Math.max(0, g.sisaSewa() - s.uang))} untuk bayar sewa malam ini. Kamu bisa menerima salah satu tawaran.`) : layar('Bu Tini dan Bang Rompal menunggu jawabanmu. Kamu cuma bisa menerima satu tawaran.'),
    ],
    pilihan: [
      { main: 'piring', t: `Cuci piring Bu Tini, ${rp(GIRING.cuci)} dan makan`, jalur: 'baik', aksi: () => { jawab(g, 'piring'); g.lewat(50); g.makan(30, 1); g.lelah(6); g.dapat(GIRING.cuci, 'Cuci piring di warung'); g.dekat('tini', 1); g.namaBaik(1); return { baris: [layar('Kamu mencuci empat puluh piring, lalu makan sampai kenyang.'), ['tini', 'Kamu tinggal di kamar nomor tiga, ya? Ada yang mau saya ceritakan soal kamar itu. Nanti malam saja.'], ['rompal', 'Enggak apa-apa kalau kamu tolak. Lain kali Abang tawari kerja lagi.']] }; } },
      { main: 'amplop', t: `Simpan amplop Bang Rompal, ${rp(GIRING.amplop)}`, jalur: 'gelap', aksi: () => { jawab(g, 'amplop'); g.dapat(GIRING.amplop, 'Titipan Bang Rompal'); g.dekat('tini', -1); g.namaBaik(-1); s.jejakKotor += 1; return { baris: [['rompal', 'Syaratnya satu: amplopnya jangan kamu buka.'], layar('Kamu memasukkan amplop itu ke tas. Bu Tini kelihatan kecewa. Dia tahu Bang Rompal tukang tagih di gang ini.')] }; } },
      { t: 'Tolak dua-duanya', aksi: () => { jawab(g, 'tidak'); return { baris: [['rompal', 'Santai. Kapan-kapan Abang tawari lagi.'], ['tini', 'Kalau berubah pikiran, warung saya selalu butuh bantuan.']] }; } },
    ],
  };
};
export const titikKenalan = (g) => { const s = g.s, j = g.jam(); return s.hari === 1 && s.sewa.status !== 'belum' && !s.cerita.q?.kenalan && j >= GIRING.sore[0] && j < (s.sewa.status === 'jalan' ? 18 : GIRING.sore[1]) ? [{ id: 'kenalan', nama: 'Dua tawaran kerja', di: WARUNG, r: 1.6, siapa: 'tini', node: kenalan, wajib: true, tujuan: 'Bu Tini dan Bang Rompal mau menawarimu kerja. Datang ke warung' }] : []; };

const AJAK = {
  bukan: 'Ada keributan di depan pasar. Datangi tanda ★', copet: 'Pencopetnya memakai jaket hijau bertudung. Dekati dia pelan-pelan, di tanda ★',
  dodi: 'Dodi dibawa penagih utang. Tanya Bu Tini ke mana mereka membawanya', markas: 'Rani menunggu di depan ruko. Dia tahu jalan masuk ke kantor penagih utang di lantai 3', kebakaran: 'Ada kebakaran di gang! Cepat ke sana, warga butuh bantuan', balap: 'Mas Yanto butuh bantuanmu di pangkalan ojol. Temui dia',
};
/** Misi yang bisa dikerjakan sekarang, dan tidak sedang kalah penting dari sewa malam ini: { nama, di, teks } atau null. */
export function ajakMisi(g) {
  const s = g.s, m = questMisi(g); if (!m || m.nanti || s.antar || s.sewa.status === 'jalan' && g.jam() >= ATUR.jamTagih - 2) return null;
  if (s.hari === 1 && !s.misi.bukan) return s.tanda.kenalTini ? { nama: 'Kerja angkut di pasar', di: m.di, teks: 'Bu Tini bilang ada kerja angkut di pasar. Ikuti tandanya' } : null;
  return { nama: m.nama, di: m.di, teks: AJAK[m.id] ?? m.ket };
}
