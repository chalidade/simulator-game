// Adu penalti di lapangan masjid melawan Ucup: aturan masuk tidaknya, dan percakapannya. Tidak tahu apa-apa soal tampilan.
import { rp } from './data.js';
const layar = (t) => ['layar', t];
export const JAM_BOLA = [15, 17.9], TARUHAN = 12, BOLA_BARU = 35, TENDANGAN = 5, MENANG = 3;
/** s.bola: main dan menang dihitung sejak awal; hari: terakhir main; asal: 'lempar' atau 'jual' kalau pemain pernah menemukan bola mereka di atap. */
export const catatanBola = (g) => (g.s.bola ??= { main: 0, menang: 0, gol: 0, hari: 0, asal: null });
export const bisaBola = (g) => g.jam() >= JAM_BOLA[0] && g.jam() < JAM_BOLA[1] - .15;

/** Ucup menebak dari kebiasaan: makin sering kamu menendang ke satu sisi, makin sering dia ke sana. lalu: sisi tendangan sebelumnya, -1, 0, atau 1. */
export function tebakan(lalu, acak) {
  if (lalu.length && acak() < .55) { const n = [-1, 0, 1].map((s) => lalu.filter((v) => v === s).length), m = Math.max(...n); return [-1, 0, 1][n.indexOf(m)]; }
  return [-1, 0, 1][Math.min(2, Math.floor(acak() * 3))];
}
export const sisi = (arah) => (arah < -.33 ? -1 : arah > .33 ? 1 : 0);
/** arah: -1 kiri sampai 1 kanan; kuat: 0 sampai 1; kiper: sisi yang dia lompati. Gawangnya selebar 3,2 meter dan setinggi 2 meter. */
export function tendang(arah, kuat, kiper) {
  const x = arah * 1.95, y = kuat < .3 ? .13 : .13 + (kuat - .3) * 2.75;
  if (Math.abs(x) > 1.52) return { hasil: 'lebar', x, y }; if (y > 1.85) return { hasil: 'atas', x, y };
  const jangkau = kuat < .3 ? 1.15 : .72 - (kuat - .3) * .28; return { hasil: Math.abs(x - kiper * 1.05) < jangkau && y < 1.65 ? 'tepis' : 'gol', x, y };
}
export const KATA_BOLA = { gol: 'Gol!', tepis: 'Ditangkap Ucup', lebar: 'Melebar', atas: 'Terlalu kuat, lewat di atas gawang' };

const usai = (g, r, taruhan) => {
  const s = catatanBola(g), menang = r.gol >= MENANG, pertama = s.hari !== g.s.hari; s.main++; s.gol += r.gol; s.hari = g.s.hari; g.lewat(25); g.lelah(8); const baris = [layar(`${r.gol} gol dari ${TENDANGAN} tendangan.`)];
  if (menang) { s.menang++; if (pertama) { g.dekat('ucup', 1); if (s.menang % 3 === 1) g.namaBaik(1); } baris.push(['ucup', s.menang > 1 ? 'Abang lagi, Abang lagi! Besok saya pakai sarung tangan.' : 'Wah, Abang jago! Tadi saya sengaja mengalah. Sedikit.']); if (taruhan) baris.push(['ucup', 'Janji tetap janji. Es tehnya kami yang patungan. Uangnya koin semua, ya.']); if (taruhan) g.istirahat(10); }
  else { baris.push(['ucup', r.gol ? 'Abang kalah! Saya memang jarang kebobolan.' : 'Nol! Abang menendang atau menyapa bolanya?']); if (taruhan) { g.bayar(TARUHAN, 'Es teh anak-anak', 'pokok', 'Kasbon Bu Tini'); g.dekat('ucup', 1); baris.push(layar(`Kamu membelikan mereka es teh. Harganya ${rp(TARUHAN)}. Tidak ada yang merasa kalah.`)); } }
  // cerita dari Kakek Darmo, wasit yang tidak pernah ditunjuk
  if (s.main === 2) baris.push(['kakek', 'Penghuni lama kamarmu dulu juga suka main di sini, sepulang kerja.'], ['kakek', 'Dia selalu minta jadi kiper. Katanya, kiper tidak boleh pulang sebelum pertandingannya selesai.']);
  if (s.main === 5) baris.push(['kakek', 'Tiang gawang ini dia yang mengecat. Di belakangnya ada goresan, tinggi badan seorang anak kecil.'], ['kakek', 'Anaknya tidak pernah ke sini. Dia mengukurnya dari kiriman foto.']);
  return { baris };
};
/** main(): memainkan adu penaltinya, mengembalikan { gol }. Hasilnya baru diketahui sesudah selesai, jadi barisnya diisi belakangan. */
const mulai = (g, main, taruhan) => { const n = { baris: [], adegan: async () => { Object.assign(n, usai(g, await main(), taruhan)); } }; return n; };
export function ajakBola(g, main) {
  const s = catatanBola(g), ikut = [{ t: `Ikut, yang kalah beli es teh (${rp(TARUHAN)})`, aksi: () => mulai(g, main, true) }, { t: 'Ikut, tanpa taruhan', aksi: () => mulai(g, main, false) }, { t: 'Nanti saja' }];
  if (s.asal === 'jual') return { baris: [['ucup', 'Bang, bola kami dulu nyangkut di atap, lalu hilang. Kata orang pasar, yang menjualnya mirip Abang.'], layar('Anak-anak lain berhenti bermain dan melihatmu.')], pilihan: [
    { t: 'Mengaku, belikan bola baru', harga: BOLA_BARU, jalur: 'baik', aksi: () => { g.bayar(BOLA_BARU, 'Bola untuk anak-anak'); s.asal = 'ganti'; g.namaBaik(2); return { baris: [['ucup', 'Wah, yang ini bahkan ada tulisannya! Abang boleh ikut main kapan saja.']] }; } },
    { t: '“Bukan saya.”', jalur: 'gelap', aksi: () => { if (g.s.tanda.bolaBohong) return { baris: [['ucup', 'Kemarin Abang juga bilang begitu.']] }; g.s.tanda.bolaBohong = true; g.namaBaik(-1); return { baris: [['ucup', 'Oh. Ya sudah.'], layar('Mereka melanjutkan permainan tanpa mengajakmu.')] }; } }, { t: 'Nanti saja' }] };
  if (g.s.tenaga < 10) return { baris: [['ucup', 'Abang pucat. Duduk saja dulu, jadi penonton.']] };
  const buka = s.asal === 'lempar' && !s.main ? [['ucup', 'Bang! Bola ini dulu nyangkut di atap. Kata Ibu-ibu, Abang yang melemparnya turun.'], ['ucup', 'Jadi Abang boleh menendang duluan.']] : s.main ? [['ucup', s.menang * 2 > s.main ? 'Abang datang lagi! Kali ini saya sudah latihan.' : 'Mau balas dendam, Bang? Lima tendangan, seperti biasa.']] : [['ucup', 'Bang, ikut main! Saya jadi kiper, Abang yang menendang.'], ['ucup', `${TENDANGAN} tendangan. Kalau masuk ${MENANG}, Abang menang.`]];
  return { baris: buka, pilihan: ikut };
}
