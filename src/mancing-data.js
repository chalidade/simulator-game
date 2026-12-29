// Memancing di Tepi kali bersama Pak Karyo: ikan yang bisa didapat, dan nasib ikannya. Tidak tahu apa-apa soal tampilan.
// Ikan sapu-sapu dari kali yang kotor memang tidak layak dimakan. Yang menjualnya untuk siomay membuka kejadian berantai di rantai.js.
import { rp } from './data.js';
import { catatRantai } from './rantai.js';
const layar = (t) => ['layar', t];
export const LEMPARAN = 3, UMPAN = 5, MENIT_LEMPAR = 12;
/** bobot: seberapa sering; jauh: hanya di lemparan yang jauh; sulit: laju jarum waktu ditarik; harga: ribu rupiah. */
export const TANGKAPAN = {
  lele: { nama: 'ikan lele', bobot: 26, sulit: .75, harga: 14, makan: true, warna: '#4b4a44', p: .32 }, nila: { nama: 'ikan nila', bobot: 18, sulit: .85, harga: 18, makan: true, warna: '#8a8f86', p: .26 },
  gabus: { nama: 'ikan gabus besar', bobot: 7, jauh: true, sulit: 1.15, harga: 55, makan: true, warna: '#3d4032', p: .5 }, sapu: { nama: 'ikan sapu-sapu', bobot: 26, sulit: .65, harga: 0, warna: '#2f2a22', p: .3 },
  sandal: { nama: 'sandal jepit', bobot: 12, sulit: .55, harga: 0, sampah: true, warna: '#2d62b8', p: .25 }, botol: { nama: 'botol plastik', bobot: 11, sulit: .5, harga: 0, sampah: true, warna: '#9fc3d0', p: .24 },
};
/** kuat: lemparan 0 sampai 1. */
export function gigit(kuat, acak) { const l = Object.entries(TANGKAPAN).filter(([, t]) => !t.jauh || kuat > .7); let n = acak() * l.reduce((a, [, t]) => a + t.bobot, 0); for (const [id, t] of l) if ((n -= t.bobot) < 0) return id; return l[0][0]; }
export const catatanMancing = (g) => (g.s.mancing ??= { kali: 0, ikan: 0, sampah: 0, hari: 0 });

/** "2 ikan lele dan 1 botol plastik" */
export function sebutkan(l) { const n = {}; for (const id of l) n[id] = (n[id] ?? 0) + 1; const k = Object.entries(n).map(([id, j]) => `${j} ${TANGKAPAN[id].nama}`); return k.length < 2 ? k.join('') : `${k.slice(0, -1).join(', ')} dan ${k.at(-1)}`; }
const CERITA = {
  1: [['pemancing', 'Dulu di kali ini ada udang, Mas. Sekarang yang paling banyak ikan sapu-sapu. Dia satu-satunya yang betah.']],
  3: [['pemancing', 'Dulu ada satu orang yang duduk di tempatmu tiap Minggu malam. Penghuni kamar 3 di Gang Sempit.'], ['pemancing', 'Dia memancing tanpa umpan. Saya bilang, mana bisa dapat ikan. Dia jawab: “Memang bukan ikan yang saya tunggu.”']],
  5: [['pemancing', 'Pancing yang kamu pakai itu punya dia. Dia titip ke saya, katanya cuma sebentar.'], layar('Di gagangnya ada goresan kecil. Tiga puluh satu garis, tersusun rapi.')],
};
const ujung = (g) => (CERITA[catatanMancing(g).kali] ?? []);
function usai(g, l) {
  const s = catatanMancing(g), ikan = l.filter((id) => TANGKAPAN[id].makan), sapu = l.filter((id) => id === 'sapu').length, sampah = l.filter((id) => TANGKAPAN[id].sampah).length; s.kali++; s.ikan += ikan.length; s.sampah += sampah; s.hari = g.s.hari; g.lewat(MENIT_LEMPAR * LEMPARAN); g.lelah(3);
  if (!l.length) return { baris: [layar('Kamu pulang dengan tangan kosong.'), ['pemancing', 'Memancing itu sembilan bagian sabar. Satu bagiannya lagi, ya, ikannya.'], ...ujung(g)] };
  const baris = [layar(`Kamu mendapat ${sebutkan(l)}.`)]; if (sampah) { baris.push(['pemancing', 'Sampahnya taruh di karung saya. Lumayan, kali ini jadi lebih bersih sedikit.']); if (s.sampah >= 5 && !s.bersih) { s.bersih = true; g.namaBaik(1); } } baris.push(...ujung(g));
  if (!ikan.length && !sapu) return { baris }; const uang = ikan.reduce((a, id) => a + TANGKAPAN[id].harga, 0), sebut = ikan.length ? 'ikannya' : 'ikan sapu-sapunya';
  return { baris, pilihan: [
    ikan.length > 0 && { t: 'Bakar, makan bersama Pak Karyo', aksi: () => { g.lewat(20); g.makan(20 + 8 * Math.min(2, ikan.length), 1); return { baris: [['pemancing', 'Nah, begini enaknya. Kecapnya saya bawa dari rumah.'], ...sapu ? [['pemancing', 'Sapu-sapunya jangan dimakan, ya. Dia makan kotoran dan logam dari pabrik.']] : []] }; } },
    ikan.length > 0 && { t: `Jual ikannya ke pasar, ${rp(uang)}`, aksi: () => { g.lewat(15); g.dapat(uang, 'Jual ikan dari kali'); return { baris: [layar(`Penjual ikan membayarmu ${rp(uang)}. Dia tidak bertanya ikannya dari mana.`)] }; } },
    ikan.length > 0 && { t: 'Berikan ke Bu Tini untuk dimasak', jalur: 'baik', aksi: () => { g.lewat(15); g.dekat('tini', 1); if (!g.s.tanda.ikanTini) { g.s.tanda.ikanTini = true; g.namaBaik(1); } return { baris: [['tini', 'Buat saya? Ya ampun. Nanti saya masak pedas, Kakek Darmo saya antari juga.']] }; } },
    sapu > 0 && { t: `Jual sapu-sapunya ke pembuat siomay, ${rp(sapu * 20)}`, jalur: 'gelap', aksi: () => { g.lewat(10); g.dapat(sapu * 20, 'Jual ikan sapu-sapu'); g.s.jejakKotor++; if (!g.s.rantai?.sapu_siomay || g.s.rantai.sapu_siomay.pilih !== 0) catatRantai(g, 'sapu_siomay', 0); return { baris: [layar('Seorang laki-laki memasukkan ikannya ke ember bertutup.'), ['warga', 'Kalau sudah digiling dan diberi bumbu kacang, tidak ada yang tahu, Mas.']] }; } },
    { t: `Lepaskan ${sebut}`, aksi: () => ({ baris: [layar('Ikannya berenang menjauh, tanpa berterima kasih.'), ...sapu ? [['pemancing', 'Yang sapu-sapu jangan dilepas. Biar saya kubur, jadi pupuk.']] : []] }) }] };
}
export const bisaMancing = (g) => g.jam() >= 6 && g.jam() < 21;
/** main(): memainkan memancingnya, mengembalikan daftar tangkapan. */
export function ajakMancing(g, main) {
  const s = catatanMancing(g); if (g.s.tenaga < 6) return { baris: [['pemancing', 'Kamu kelihatan capek. Kalau tertidur di pagar, nanti kamu yang jadi umpan.']] };
  const n = { baris: [], adegan: async () => { Object.assign(n, usai(g, await main())); } };
  return { baris: s.kali ? [['pemancing', s.hari === g.s.hari ? 'Lagi? Ikannya belum sempat lupa sama kamu.' : 'Tempatmu masih kosong, Mas. Pancingnya juga masih ada.']] : [['pemancing', 'Mau coba memancing, Mas? Saya punya dua pancing. Yang satu sudah lama tidak ada yang memakai.'], ['pemancing', `Umpannya ${rp(UMPAN)}, cukup untuk ${LEMPARAN} kali lempar.`]],
    pilihan: [{ t: `Beli umpan dan memancing`, harga: UMPAN, aksi: () => { g.bayar(UMPAN, 'Umpan pancing'); return n; } }, { t: 'Nanti saja' }] };
}
