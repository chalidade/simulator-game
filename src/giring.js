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
      ...(pasar ? [['tini', 'Saya dengar soal dompet di pasar itu. Bukan kamu. Orang yang mencuri biasanya enggak pesan air putih.']] : []),
      layar('Lelaki berkemeja bunga duduk tanpa memesan. Di depannya ada amplop cokelat, dan buku kecil.'),
      ['rompal', `Orang baru, ya? Rompal. Titip amplop ini semalam saja, di kamarmu. ${rp(GIRING.amplop)}. Besok pagi Abang ambil.`],
      ['tini', `(menaruh lap di depanmu) Atau piringnya cuci. ${rp(GIRING.cuci)}, sama makan. Enggak ada yang harus disembunyikan dari piring.`],
      s.sewa.status === 'jalan' ? layar(`Sewa malam ini kurang ${rp(Math.max(0, g.sisaSewa() - s.uang))}. Dua-duanya tahu.`) : layar('Dua-duanya menunggu jawabanmu, dan tidak saling melihat.'),
    ],
    pilihan: [
      { t: `Cuci piring Bu Tini, ${rp(GIRING.cuci)} dan makan`, jalur: 'baik', aksi: () => { jawab(g, 'piring'); g.lewat(50); g.makan(30, 1); g.lelah(6); g.dapat(GIRING.cuci, 'Cuci piring di warung'); g.dekat('tini', 1); g.namaBaik(1); return { baris: [layar('Empat puluh piring kemudian, tanganmu keriput dan perutmu penuh.'), ['tini', 'Kamu tinggal di kamar nomor tiga, ya. (berhenti mengelap) Ya sudah. Nanti saja.'], ['rompal', '(mencentang sesuatu) Piring. Boleh. Abang suka orang yang mulai dari bawah.']] }; } },
      { t: `Titipan Bang Rompal, ${rp(GIRING.amplop)}`, jalur: 'gelap', aksi: () => { jawab(g, 'amplop'); g.dapat(GIRING.amplop, 'Titipan Bang Rompal'); g.dekat('tini', -1); g.namaBaik(-1); s.jejakKotor += 1; return { baris: [['rompal', 'Satu saja syaratnya. Jangan dibuka. Bukan rahasia, cuma Abang nanti sedih.'], layar('Amplopnya tipis, dan entah kenapa berat. Bu Tini mengangkat lapnya lagi.')] }; } },
      { t: 'Dua-duanya enggak dulu', aksi: () => { jawab(g, 'tidak'); return { baris: [['rompal', 'Santai. Tawaran Abang enggak ada tanggalnya.'], ['tini', 'Piringnya juga masih ada besok. Piring selalu ada.']] }; } },
    ],
  };
};
export const titikKenalan = (g) => { const s = g.s, j = g.jam(); return s.hari === 1 && s.sewa.status !== 'belum' && !s.cerita.q?.kenalan && j >= GIRING.sore[0] && j < (s.sewa.status === 'jalan' ? 18 : GIRING.sore[1]) ? [{ id: 'kenalan', nama: 'Dua orang menunggumu', di: WARUNG, r: 1.6, siapa: 'tini', node: kenalan, wajib: true, tujuan: 'Bu Tini dan lelaki berkemeja bunga mau bicara denganmu, di warung' }] : []; };

const AJAK = {
  bukan: 'Ada keributan di depan pasar. Datangi tanda ★', copet: 'Copet aslinya pakai jaket bertudung hijau. Dekati pelan-pelan, di tanda ★',
  dodi: 'Kamar Dodi terbuka dan kosong. Bu Tini tahu siapa yang membawanya', markas: 'Rani menunggu di depan ruko. Dia tahu jalan ke lantai 3', balap: 'Ada yang tidak beres di pangkalan. Temui Mas Yanto',
};
/** Misi yang bisa dikerjakan sekarang, dan tidak sedang kalah penting dari sewa malam ini: { nama, di, teks } atau null. */
export function ajakMisi(g) {
  const s = g.s, m = questMisi(g); if (!m || m.nanti || s.antar || s.sewa.status === 'jalan' && g.jam() >= ATUR.jamTagih - 2) return null;
  if (s.hari === 1 && !s.misi.bukan) return s.tanda.kenalTini ? { nama: 'Kerja angkut di pasar', di: m.di, teks: 'Bu Tini bilang ada kerja angkut di pasar. Ikuti tandanya' } : null;
  return { nama: `★ ${m.nama}`, di: m.di, teks: AJAK[m.id] ?? m.ket };
}
