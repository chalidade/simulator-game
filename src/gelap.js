import { ANAK, CIRI, DI, GELAP as G, JENJANG_GELAP, KATA_GELAP as K, KELUARGA, PENGUTANG, PESAN_GELAP, PESAN_KELUARGA, TINGKAT_GELAP, WILAYAH, bersuara, upahTagih } from './gelap-data.js';
import { dapatBukti } from './babak.js';
import { rp } from './data.js';
import { hariMainBerikut } from './hari-main.js';

// Jenjang jalan gelap: tukang tagih, orang kepercayaan Rompal, penguasa wilayah, lalu lantai atas Senyum Rakyat.
// Semuanya dibuka satu per satu, dan tiap jenjang membuat warga makin menjauh. Disimpan di s.gelap, tidak pernah dikosongkan waktu ganti hari.
// Tidak tahu apa-apa soal tampilan. Angka dan kalimat yang sering diubah ada di gelap-data.js.

const layar = (t) => ['layar', t], kena = (g, p) => g.acak() < p, KENDARAAN_GELAP = 'motor-bebek-harian';
/** tahap: 0 tidak ikut, 1 tukang tagih, 2 orang kepercayaan, 3 penguasa wilayah. siap: misi yang akan dimulai begitu percakapannya selesai. */
export const gelapAwal = () => ({
  tahap: 0, capai: {}, undang: null, tolak: 0, siap: null, setoran: false,
  tagih: { kini: null, n: 0, lunas: [], hari: [0, 0], coba: [], beri: 0, hasil: 0, log: [] },      // lunas: nomor yang sudah bayar; log: [nomor, cara]
  senjata: [], bawa: null, pistol: null, alat: false, motor: false,                                  // pistol: null | tawar | simpan | buang | pakai
  anak: [], mantan: [], khianat: null, wilayah: {}, rebut: null, hasil: 0,                         // anak: { nama, tugas, bagian, kesal }; wilayah: id ke hari direbut
  dalam: null, atas: null, asing: 0, pesanIbu: 0, sari: null, ibu: null, korban: null, keluar: null,      // sari: { tahap: ancam | hilang | pulang | lenyap | aman, hari, sampai }; ibu: { tahap: sakit | selamat | tiada, sampai, temani }
});
export const gabungGelap = (a, b) => ({ ...a, ...b, tagih: { ...a.tagih, ...b?.tagih }, siap: null });

const surat = (g, [dari, teks], jam = 9) => g.s.kantor.surat.push({ dari, hari: g.s.hari + 1, jam, teks });
function capai(g, id) { const k = g.s.gelap; if (k.capai[id]) return; k.capai[id] = g.s.hari; const J = JENJANG_GELAP.find((j) => j.id === id); g.dispatchEvent(Object.assign(new Event('jenjang'), { nama: J.nama, isi: J.hasil })); }
export const punyaSenjata = (g, id) => g.s.gelap.senjata.includes(id);
function beriSenjata(g, id) { const k = g.s.gelap; if (!punyaSenjata(g, id)) k.senjata.push(id); }
/** Membawa atau menyimpan senjata. Hanya yang dibawa yang bisa dipakai, dan hanya yang dibawa yang bisa ditemukan polisi. */
export function bawaSenjata(g, id) { const k = g.s.gelap; k.bawa = id && punyaSenjata(g, id) ? id : null; g.kabar(k.bawa ? `Kamu membawa ${G.senjata[id].nama}` : 'Senjatamu kamu simpan di kamar', k.bawa ? 'buruk' : 'biasa'); }
export const kaliPukul = (g) => (g.s.gelap.bawa ? G.senjata[g.s.gelap.bawa].kali : 1);
/** Dipegang di depan orang: polisi bisa datang. */
const pamer = (g, id) => { const [p, n] = G.senjata[id].polisi; if (!kena(g, p)) return false; g.naikDicari(n); return true; };
/** Memperlihatkan senjata ke preman di jalan. Mengembalikan { kabur, polisi }. */
export function gertak(g) { const id = g.s.gelap.bawa; if (!id) return null; const kabur = kena(g, G.senjata[id].gentar + .35); g.namaBaik(-1); return { kabur, polisi: pamer(g, id), nama: G.senjata[id].nama }; }
export const jumlahWilayah = (g) => Object.keys(g.s.gelap.wilayah).length;
export const anakMaks = (g) => G.anak.maks[g.s.gelap.tahap];
/** Boleh membongkar Bang Rompal di malam terakhir? Warga tidak percaya selama kamu masih orangnya. */
export const orangRompal = (g) => g.s.gelap.tahap >= 2;
/** Nama baikmu cukup, dan kamu tidak ikut jalan gelap: warga mau menyembunyikan dan membelamu. */
export const dibelaWarga = (g) => !g.s.gelap.tahap && g.s.nama >= G.bela;

// ---- Bang Rompal: pusat semua urusan ------------------------------------------------------------------
const sisaTagih = (g) => PENGUTANG.map((_, i) => i).filter((i) => !g.s.gelap.tagih.lunas.includes(i));
function berikutnya(g) { const t = g.s.gelap.tagih, l = sisaTagih(g), akhir = t.log.at(-1)?.[0] ?? -1; return l.find((i) => i > akhir) ?? l[0] ?? null; }
const jatahTagih = (g) => { const [h, n] = g.s.gelap.tagih.hari; return h === g.s.hari ? n : 0; };
const mulaiMisi = (g, id) => () => { g.s.gelap.siap = id; };
function naik(g, tahap, id, nama) { const k = g.s.gelap; k.tahap = Math.max(k.tahap, tahap); capai(g, id); if (nama) g.namaBaik(nama); }

function menuRompal(g) {
  const s = g.s, k = s.gelap, t = k.tagih;
  if (!k.tahap) return ajakan(g);
  if (k.pistol === 'tawar') return titipPistol(g);
  if (k.tahap === 1 && t.n >= G.lunas.balok && !k.capai.balok) { beriSenjata(g, 'balok'); k.bawa = 'balok'; capai(g, 'balok'); return { adegan: 'kisah-gelap-balok', baris: K.balok }; }
  const i = berikutnya(g), P = PENGUTANG[i], penuh = s.lirik.n >= 3 && 'Hansip sedang mencarimu. Urus dulu hansipnya', l = [];
  if (t.kini === null && P) l.push({ jalur: 'gelap', t: `Tagih ${P.nama.toLowerCase()}, bagianmu ${rp(upahTagih(P.utang, k.tahap > 1))}`, kunci: penuh || jatahTagih(g) >= G.sehari && 'Hari ini sudah dua orang. Besok lagi', aksi: () => { t.kini = i; t.coba = []; t.hari = [s.hari, jatahTagih(g) + 1]; return { baris: [['rompal', `${P.nama}, di ${P.tempat}. Utangnya ${rp(P.utang)}. Jangan pulang dengan tangan kosong.`], layar('Tempatnya ditandai di peta.')] }; } });
  if (k.tahap === 1 && k.capai.balok) l.push({ jalur: 'gelap', t: 'Minta kerjaan yang lebih besar', kunci: t.n < G.lunas.setoran ? `Tagih ${G.lunas.setoran} orang dulu. Sekarang baru ${t.n}` : penuh || s.sehat < 3 && 'Kamu sedang sakit' || g.jam() > 19 && 'Tasnya berangkat sebelum jam 19.00', aksi: () => ({ baris: K.setoran, pilihan: [
    { jalur: 'gelap', t: `Bawa tasnya, dibayar ${rp(G.setoran.upah)}`, aksi: () => ({ baris: [['rompal', 'Jalan kaki atau naik motor, terserah. Yang penting tasnya sampai.']], selesai: mulaiMisi(g, 'setoran') }) }, { t: 'Belum siap' }] }) });
  const hariIni = k.capai.percaya === s.hari && 'Kamu baru dipercaya hari ini. Datang lagi di hari main berikutnya' || Object.values(k.wilayah).includes(s.hari) && 'Hari ini kamu sudah merebut satu tempat';      // jenjangnya naik satu per satu
  if (k.tahap >= 2) for (const [id, W] of Object.entries(WILAYAH)) if (!k.wilayah[id] && (id === 'pasar' || k.wilayah.pasar || k.capai.wilayah) && k.rebut !== id) l.push({ jalur: 'gelap', t: `Rebut ${W.nama.toLowerCase()}, ${rp(W.hasil)} tiap malam`, kunci: hariIni || (!k.anak.length ? 'Cari anak buah dulu' : penuh), aksi: () => { k.rebut = id; return { baris: [['rompal', `${W.nama} sekarang dipegang kelompok lain. Kalau kamu bisa mengusir mereka, tempat itu punyamu.`], ['rompal', 'Bawa orangmu. Jangan datang sendirian.'], layar('Tempatnya ditandai di peta. Datang kalau kamu sudah siap.')] }; } });
  if (penuh) l.unshift({ jalur: 'gelap', t: `Minta Bang Rompal menyuap hansip, ${rp(G.hansip)}`, harga: G.hansip, aksi: () => { g.bayar(G.hansip, 'Uang rokok hansip'); g.lupakan(); s.jejakKotor++; return { baris: [['rompal', 'Hansip itu gampang. Yang susah itu orang jujur.'], layar('Lima menit kemudian hansip tidak mencarimu lagi. Tapi sekarang dia tahu kamu orangnya Bang Rompal.')] }; } });
  l.push({ jalur: 'baik', t: 'Saya mau berhenti, Bang', aksi: () => berhenti(g) }, { t: 'Nanti saja' });
  const kata = t.kini !== null ? `${PENGUTANG[t.kini].nama} belum bayar. Kenapa kamu masih di sini?` : k.tahap === 3 ? 'Sekarang orang menyebut nama kamu, bukan nama Abang. Hati-hati.' : k.tahap === 2 ? 'Orang kepercayaan Abang datang. Ada perlu apa?' : t.n ? `Sudah ${t.n} orang yang kamu tagih. Lanjut?` : 'Belum ada satu pun yang kamu tagih. Mau mulai kapan?';
  return { baris: [['rompal', kata]], pilihan: l };
}
function ajakan(g) {
  const k = g.s.gelap; return { adegan: k.tolak ? undefined : 'kisah-gelap-ajak', baris: K.ajak, pilihan: [
    { jalur: 'gelap', t: 'Terima. Saya butuh uangnya', aksi: () => { k.tahap = 1; g.s.jejakKotor++; const n = menuRompal(g); return { ...n, baris: [['rompal', 'Pintar. Kita mulai dari yang gampang.']], pilihan: n.pilihan.slice(0, 1).concat({ t: 'Nanti saja' }) }; } },
    { jalur: 'baik', t: 'Tidak, Bang. Saya cari uang dengan cara lain', aksi: () => { k.tolak++; k.undang = g.s.hari + 6; g.namaBaik(1); return { baris: [['rompal', 'Oke. Kalau berubah pikiran, Abang masih di sini.'], layar('Mbak Sum mendengar jawabanmu dari seberang jalan. Besok seisi gang sudah tahu.')] }; } },
    { t: 'Saya pikir dulu' }] };
}
/** Semua yang didapat di jalan ini dilepas. diburu: anak buah Bang Rompal mencarimu beberapa hari. */
function lepasSemua(g, diburu) {
  const s = g.s, k = s.gelap; k.keluar = { hari: s.hari, dari: k.tahap, buru: diburu ? G.berhenti.buru : 0 }; if (diburu) g.dendam();
  Object.assign(k, { tahap: 0, senjata: [], bawa: null, wilayah: {}, rebut: null, anak: [], khianat: null }); k.tagih.kini = null; if (k.sari?.tahap === 'ancam') k.sari.tahap = 'aman'; g.namaBaik(2);
}
/** Turun dari tangga ini. Makin tinggi, makin mahal. */
function berhenti(g) {
  const s = g.s, k = s.gelap, B = G.berhenti, biaya = k.tahap === 2 ? B.bayar[2] : Math.max(B.bayar[3], Math.round(s.uang * B.bagian / 10) * 10), keluar = (diburu) => lepasSemua(g, diburu);
  const jasa = k.tahap === 1 && s.beban?.tawar === 'terima' && !s.beban.balas ? s.beban.total : 0;      // Bang Rompal yang melunasi rumah sakit Ibu: keluar berarti mengembalikannya
  if (jasa) return { baris: [['rompal', 'Boleh. Tapi tagihan rumah sakit ibu kamu Abang yang bayar. Itu belum lunas.'], layar(`Dulu Bang Rompal melunasi ${rp(jasa)} ke rumah sakit.`)], pilihan: [
    { jalur: 'baik', t: `Kembalikan ${rp(jasa)}, lalu berhenti`, harga: jasa, aksi: () => { g.bayar(jasa, 'Ganti uang rumah sakit'); s.beban.balas = 'bayar'; keluar(false); return { sesudah: 'kisah-gelap-pulang', sesudahBaris: 1, baris: [['rompal', '(menghitung uangnya) Pas. Mulai besok kita tidak saling kenal.'], layar('Uangmu berkurang banyak. Tapi kamu tidak berutang apa-apa lagi padanya.')] }; } },
    { jalur: 'baik', t: 'Berhenti sekarang, uangnya jadi utang', aksi: () => { g.utang(jasa, 'Bang Rompal, rumah sakit'); s.beban.balas = 'utang'; keluar(true); return { sesudah: 'kisah-gelap-pulang', sesudahBaris: 1, baris: [['rompal', 'Abang catat. Yang berutang ke Abang biasanya balik lagi.'], layar(`${rp(jasa)} masuk ke daftar utangmu, dan anak buah Rompal mencarimu selama ${B.buru} hari main.`)] }; } },
    { t: 'Tidak jadi' }] };
  if (k.tahap === 1) return { baris: [['rompal', 'Baru segitu sudah capek? Ya sudah. Baloknya kembalikan.']], pilihan: [{ jalur: 'baik', t: 'Berhenti sekarang', aksi: () => { keluar(false); return { sesudah: 'kisah-gelap-pulang', sesudahBaris: 1, baris: [['rompal', 'Pintunya cuma terbuka sekali. Ingat itu.'], layar('Kamu keluar tanpa bayar apa-apa. Kalau kamu berhenti nanti, harganya tidak akan semurah ini.')] }; } }, { t: 'Tidak jadi' }] };
  return { baris: [['rompal', k.tahap === 2 ? 'Kamu tahu isi tas itu. Kamu tahu jalannya. Orang yang tahu tidak bisa pergi begitu saja.' : 'Kamu sudah makan dari meja ini. Kalau mau berdiri, tinggalkan piringnya.'], layar(k.tahap === 3 ? 'Kalau kamu berhenti sekarang, semua wilayah dan anak buahmu hilang.' : 'Kalau kamu berhenti sekarang, celurit dan anak buahmu diambil lagi.')], pilihan: [
    { jalur: 'baik', t: `Bayar ${rp(biaya)}, lalu pergi baik-baik`, harga: biaya, aksi: () => { g.bayar(biaya, 'Keluar dari kelompok Rompal'); keluar(false); return { sesudah: 'kisah-gelap-pulang', sesudahBaris: 1, baris: [['rompal', '(menghitung uangnya) Pas. Mulai besok kita tidak saling kenal.'], layar('Kamu pulang tanpa senjata dan tanpa anak buah. Warga belum percaya, tapi mereka tidak menutup pintu lagi.')] }; } },
    { jalur: 'baik', t: 'Pergi tanpa membayar', aksi: () => { keluar(true); return { sesudah: 'kisah-gelap-pulang', sesudahBaris: 1, baris: [['rompal', 'Berani juga. Hati-hati di jalan, ya.'], layar(`Anak buah Rompal akan mencarimu selama ${B.buru} hari main. Uangmu utuh.`)] }; } },
    { t: 'Tidak jadi' }] };
}
function titipPistol(g) {
  const k = g.s.gelap; return { adegan: 'kisah-gelap-pistol', baris: K.pistol, pilihan: [
    { jalur: 'gelap', t: 'Simpan di kamar', aksi: () => { k.pistol = 'simpan'; g.s.jejakKotor += 2; return { baris: [layar('Kamu menaruhnya di dasar koper, di bawah foto keluarga. Malam ini kamu susah tidur.')] }; } },
    { t: 'Buang ke kali malam ini', aksi: () => { k.pistol = 'buang'; g.utang(G.pistol.buang, 'Bang Rompal, titipan hilang'); return { sesudah: 'kisah-gelap-buang', baris: [layar(`Bang Rompal tahu besoknya. Dia mencatat ${rp(G.pistol.buang)} sebagai utangmu. Tapi benda itu tidak akan dipakai siapa pun lagi.`)] }; } },
    { jalur: 'baik', t: 'Kembalikan sekarang juga', aksi: () => { k.pistol = 'buang'; for (const a of k.anak) a.kesal += .5; return { baris: [['rompal', 'Takut? Oke. Anak buahmu juga lihat kamu takut.'], layar('Kamu tidak jadi memegangnya. Tapi anak buahmu mulai meragukanmu.')] }; } }] };
}

// ---- menagih --------------------------------------------------------------------------------------------
function menagih(g) {
  const s = g.s, k = s.gelap, t = k.tagih, i = t.kini, P = PENGUTANG[i], upah = upahTagih(P.utang, k.tahap > 1), dicoba = (c) => t.coba.includes(c);
  const lunas = (cara, baris, sesudah) => { t.n++; t.lunas.push(i); t.log.push([i, cara]); t.kini = null; t.hasil += upah; g.dapat(upah, 'Bagian tagihan'); s.jejakKotor++; capai(g, 'tagih'); const m = t.n === G.lunas.balok && !k.capai.balok ? [layar('Dua orang sudah bayar. Bang Rompal punya sesuatu untukmu.')] : t.n === G.lunas.setoran && k.tahap === 1 ? [layar('Lima orang sudah bayar. Bang Rompal mulai percaya padamu. Tanya kerjaan yang lebih besar.')] : []; return { ...(sesudah ? { sesudah, sesudahBaris: baris.length } : {}), baris: [...baris, layar(P.akibat), ...m] }; };
  const pakai = (id) => ({ jalur: 'gelap', t: `Perlihatkan ${G.senjata[id].nama}`, aksi: () => { const bonus = id === 'celurit' ? Math.round(upah * .25 / 5) * 5 : 0; if (bonus) g.dapat(bonus, 'Uang tambahan, karena takut'); g.namaBaik(-1); const polisi = pamer(g, id); return lunas('senjata', [layar(`Kamu tidak bicara. Kamu cuma memperlihatkan ${G.senjata[id].nama}.`), ['utang', 'Jangan, Mas. Ini. Ini semua yang saya punya.'], ...(polisi ? [layar('Ada yang melihat dari jauh dan menelepon polisi.')] : [])], 'kisah-gelap-ancam'); } });
  return bersuara({ adegan: t.log.length || t.coba.length ? undefined : 'kisah-gelap-tagih', baris: [['utang', t.coba.length ? 'Kamu masih di sini?' : P.kata]], pilihan: [
    !dicoba('baik') && { t: 'Minta baik-baik', aksi: () => { if (kena(g, G.baik)) return lunas('baik', [['kamu', 'Saya juga cuma kerja, Pak, Bu. Bayar yang ada dulu.'], ['utang', '(menghitung uang receh) Ini. Tolong bilang ke mereka, saya sudah bayar.']]); t.coba.push('baik'); return { baris: [['utang', P.mohon], layar('Dia tidak punya uangnya. Kamu bisa menekan dia, atau memberinya waktu.')] }; } },
    !dicoba('ancam') && { jalur: 'gelap', t: 'Ancam akan datang ke rumahnya', aksi: () => { g.namaBaik(-1); if (kena(g, .15)) g.naikDicari(1); if (kena(g, G.ancam)) return lunas('ancam', [['kamu', 'Saya tahu rumahmu. Saya tahu jam anakmu pulang sekolah.'], ['utang', '(diam lama) Ini. Jangan ke rumah saya.']], 'kisah-gelap-ancam'); t.coba.push('ancam'); return { baris: [['utang', 'Datang saja! Di rumah saya sudah tidak ada apa-apa!'], layar('Orang-orang mulai menoleh.')] }; } },
    ...k.senjata.filter((id) => k.bawa === id).map(pakai),
    { jalur: 'baik', t: 'Beri dia waktu', aksi: () => { t.log.push([i, 'waktu']); t.kini = null; t.beri++; g.namaBaik(1); const marah = t.beri % G.sabar === 0; if (marah) g.bayar(100, 'Potongan Bang Rompal', 'wajib'); return { baris: [['kamu', 'Saya bilang ke bos saya, kamu tidak ada di tempat.'], ['utang', 'Makasih. Saya ingat wajahmu, Mas. Sebagai orang baik.'], layar(marah ? `Bang Rompal tahu kamu berbohong. Dia memotong uangmu ${rp(100)}.` : 'Kamu tidak dapat apa-apa hari ini, kecuali itu.')] }; } },
    { t: 'Pergi dulu' }].filter(Boolean) }, 'utang', P.suara);
}

// ---- misi: hasilnya dipanggil dari gelap-misi.js ------------------------------------------------------------
export function setoranSampai(g) { const k = g.s.gelap; k.setoran = true; beriSenjata(g, 'celurit'); k.bawa = 'celurit'; g.dapat(G.setoran.upah, 'Membawa setoran'); g.s.jejakKotor += 2; naik(g, 2, 'percaya', -2); return { adegan: 'kisah-gelap-setoran', baris: [...K.setoranMenang, ...K.takut] }; }
export function setoranHilang(g) { const n = Math.min(G.setoran.ganti, Math.max(0, g.s.uang)); if (n) g.bayar(n, 'Ganti setoran yang hilang'); if (n < G.setoran.ganti) g.utang(G.setoran.ganti - n, 'Bang Rompal, setoran hilang'); return { baris: [layar('Mereka mengambil tasnya. Kamu bangun di pinggir jalan.'), ['rompal', `Uangnya kamu ganti ${rp(G.setoran.ganti)}. Besok-besok, jangan jalan sambil melamun.`], layar('Kamu masih boleh mencoba lagi. Temui Bang Rompal.')], selesai: () => g.pingsan() }; }
export function wilayahMenang(g, id) { const k = g.s.gelap, pertama = !k.capai.wilayah; k.wilayah[id] = g.s.hari; k.rebut = null; g.dapat(G.rebut.upah, `Setoran pertama, ${WILAYAH[id].nama.toLowerCase()}`); g.s.jejakKotor += 2; naik(g, 3, 'wilayah', pertama ? -2 : -1); return { adegan: 'kisah-gelap-wilayah', baris: pertama ? K.wilayahMenang : [layar(`${WILAYAH[id].nama} sekarang wilayahmu. Setorannya masuk tiap malam.`)] }; }
export function wilayahKalah(g) { const n = Math.min(150, Math.round(g.s.uang * .2 / 5) * 5); if (n) g.bayar(n, 'Diambil kelompok lain'); for (const a of g.s.gelap.anak) a.kesal += .3; return { baris: [layar('Kamu jatuh. Mereka tertawa, lalu mengambil uang dari sakumu.'), ['anakbuah', 'Bangun, Bang. Kita coba lagi lain kali. Bawa senjata yang benar.', dataAnak(g.s.gelap.anak[0]?.nama)?.suara]], selesai: () => g.pingsan() }; }
const tantangan = (g) => { const k = g.s.gelap, W = WILAYAH[k.rebut]; return { baris: [['preman', W.kata], layar(k.bawa ? `Kamu membawa ${G.senjata[k.bawa].nama}. ${k.anak[0].nama} berdiri di sebelahmu.` : `Kamu tidak membawa senjata. ${k.anak[0].nama} menunggu aba-abamu.`)], pilihan: [
  { jalur: 'gelap', t: 'Mulai sekarang ini tempat saya', kunci: g.s.sehat < 3 && 'Kamu sedang sakit', aksi: () => ({ baris: [['preman', 'Lucu. Coba usir kami.']], selesai: mulaiMisi(g, `rebut:${k.rebut}`) }) },
  { t: `Beli tempatnya, ${rp(800)}`, harga: 800, aksi: () => { g.bayar(800, `Beli ${W.nama.toLowerCase()}`); return { ...wilayahMenang(g, k.rebut) }; } }, { t: 'Mundur dulu' }] }; };

// ---- anak buah ----------------------------------------------------------------------------------------------
const calon = (g) => ANAK.find((a) => !g.s.gelap.anak.some((b) => b.nama === a.nama) && !g.s.gelap.mantan.includes(a.nama));
export const dataAnak = (nama) => ANAK.find((a) => a.nama === nama);
export const KATA_BAGIAN = ['kecil', 'biasa', 'besar'], KATA_TUGAS = { tagih: 'menagih', jaga: 'menjaga wilayah' };
function ajakAnak(g) {
  const k = g.s.gelap, a = calon(g), M = G.anak, ambil = (b) => () => { g.bayar(M.muka, `Uang muka ${a.nama}`); k.anak.push({ nama: a.nama, tugas: 'tagih', bagian: b, kesal: 0 }); return { sesudah: k.anak.length === 1 ? 'kisah-gelap-anak' : undefined, baris: [['anakbuah', b === 2 ? 'Wah. Saya ikut Abang terus, deh.' : b ? 'Pas. Saya mulai besok.' : 'Segitu? Ya sudah. Untuk sekarang.'], layar(`${a.nama} menagih untukmu tiap malam, dan ikut waktu kamu merebut wilayah. Atur tugas dan bagiannya dari ponsel, di Jalan gelap.`)] }; };
  return bersuara({ baris: [['anakbuah', `Nama saya ${a.nama}. ${a.kata}`], layar(`Uang mukanya ${rp(M.muka)}. Bagian yang kecil bikin kamu cepat kaya. Tapi orang yang merasa ditipu akan mencari jalan keluar.`)], pilihan: [...M.bagian.map((n, b) => ({ jalur: 'gelap', t: `Ajak, bagiannya ${KATA_BAGIAN[b]}, ${rp(n)} tiap malam`, harga: M.muka, aksi: ambil(b) })).reverse(), { t: 'Tidak jadi' }] }, 'anakbuah', a.suara);
}
export function aturAnak(g, nama, ubah) { const a = g.s.gelap.anak.find((b) => b.nama === nama); if (!a) return; if (ubah.bagian > a.bagian) a.kesal = Math.max(0, a.kesal - 1); Object.assign(a, ubah); }
/** Uang hilang, dan salah satu wilayah lepas. */
function anakPergi(g, a, curi) { const s = g.s, k = s.gelap; k.anak = k.anak.filter((b) => b !== a); k.mantan.push(a.nama); if (!curi) return 0; const n = Math.min(G.anak.curi[1], Math.round(Math.max(0, s.uang) * G.anak.curi[0] / 5) * 5); if (n) g.bayar(n, `Dibawa lari ${a.nama}`); return n; }
function kumpulkan(g) {
  const k = g.s.gelap, q = k.khianat; return { adegan: 'kisah-gelap-khianat', baris: [layar('Kamu mengumpulkan anak buahmu. Tidak ada yang mau bicara duluan.'), ...k.anak.map((a, i) => layar(`${a.nama}: ${a.nama === q.nama ? CIRI.khianat : CIRI.biasa[i % CIRI.biasa.length]} ${a.bagian ? '' : 'Bagiannya kecil.'}`.trim())), layar('Salah satu dari mereka menjual kabarmu ke polisi. Kalau kamu salah tuduh, orang yang setia akan pergi.')], pilihan: [
    ...k.anak.map((a) => ({ jalur: 'gelap', t: `Tuduh ${a.nama}`, aksi: () => { const benar = a.nama === q.nama; if (benar) { anakPergi(g, a, false); k.khianat = { selesai: 'benar', hari: g.s.hari }; for (const b of k.anak) b.kesal = 0; g.dapat(250, 'Uang yang disembunyikan pengkhianat'); return { baris: [['anakbuah', 'Bang, saya bisa jelaskan. Mereka bayar saya duluan.', dataAnak(a.nama).suara], layar(`${a.nama} meletakkan uangnya di meja, lalu pergi tanpa menoleh. Yang lain sekarang lebih setia, atau lebih takut.`)] }; } anakPergi(g, a, false); return { baris: [['anakbuah', 'Saya? Saya yang tiap malam jaga tempat Abang?', dataAnak(a.nama).suara], layar(`${a.nama} pergi. Dia orang yang setia. Pengkhianatnya masih berdiri di depanmu, dan dia ikut mengangguk.`)] }; } })),
    { t: 'Naikkan bagian semua orang, jangan menuduh', aksi: () => { for (const a of k.anak) { a.bagian = 2; a.kesal = 0; } if (kena(g, .5)) { k.khianat = { selesai: 'diam', hari: g.s.hari }; return { baris: [layar('Tidak ada yang mengaku. Tapi malam itu kabarmu berhenti bocor.')] }; } return { baris: [layar('Tidak ada yang mengaku. Kamu tidak tahu apakah ini cukup.')] }; } }, { t: 'Belum yakin. Bubar dulu' }] };
}

// ---- pasar gelap ----------------------------------------------------------------------------------------------
function pasarGelap(g) {
  const s = g.s, k = s.gelap, P = G.pasar, punya = s.milik.motor; return { adegan: k.pernahPasar ? undefined : 'kisah-gelap-pasar', baris: [['penadah', k.pernahPasar ? 'Kamu lagi. Lihat-lihat saja dulu.' : 'Om Gun bilang kamu boleh masuk. Di sini tidak ada kuitansi, dan tidak ada yang bertanya nama.']], pilihan: [
    { jalur: 'gelap', t: `Motor tanpa surat, ${rp(P.motor)}`, harga: P.motor, kunci: punya && 'Kamu sudah punya motor', aksi: () => { g.bayar(P.motor, 'Motor tanpa surat'); k.pernahPasar = true; k.motor = true; s.milik.motor = { jenis: 'motor', model: KENDARAAN_GELAP, warna: '#23262d', x: DI.pasar[0] + 3, z: DI.pasar[1] + 4, h: Math.PI / 2, bensin: 60 }; s.karier.capai.motor ??= s.hari; g.dispatchEvent(new Event('milik')); return { baris: [['penadah', 'Harganya sepertiga harga toko. Pelatnya jangan sering-sering dilihat orang.'], layar('Kamu punya motor sekarang. Tapi kalau kena razia, motornya disita.')] }; } },
    { jalur: 'gelap', t: `Alat pembuka kunci, ${rp(P.alat)}`, harga: P.alat, kunci: k.alat && 'Kamu sudah punya', aksi: () => { g.bayar(P.alat, 'Alat pembuka kunci'); k.alat = k.pernahPasar = true; return { baris: [['penadah', 'Dengan ini, pintu rumah orang lebih gampang dibuka. Yang susah itu tidur sesudahnya.']] }; } },
    ...Object.entries(G.senjata).filter(([id]) => !punyaSenjata(g, id)).map(([id, S]) => ({ jalur: 'gelap', t: `Beli ${S.nama} lagi, ${rp(S.harga)}`, harga: S.harga, aksi: () => { g.bayar(S.harga, 'Belanja di Tepi kali'); beriSenjata(g, id); k.pernahPasar = true; return { baris: [['penadah', 'Yang lama disita, ya? Yang ini jangan dibawa jalan-jalan.']] }; } })),
    { t: 'Tidak jadi', aksi: () => { k.pernahPasar = true; return { baris: [['penadah', 'Barang curian juga saya beli. Sekarang harganya lebih tinggi, khusus buat kamu.']] }; } }] };
}
export const kaliPenadah = (g) => (g.s.gelap.tahap >= 2 ? G.pasar.lebih : 1);
export const alatKunci = (g) => g.s.gelap.alat;

// ---- orang dalam ----------------------------------------------------------------------------------------------
function orangDalam(g) {
  const s = g.s, k = s.gelap, D = G.dalam; if (!k.dalam) return { baris: [['dalam', 'Loket ini untuk surat kehilangan. Kalau suratnya mau dihilangkan, lain lagi harganya.'], layar(`Dia bekerja di kantor Layanan warga. Untuk ${rp(D.harga)}, laporan tentang kamu bisa salah simpan.`)], pilihan: [
    { jalur: 'gelap', t: `Bayar ${rp(D.harga)}`, harga: D.harga, aksi: () => { g.bayar(D.harga, 'Pegawai loket'); k.dalam = { sejak: s.hari, pakai: 0, minta: null }; s.jejakKotor++; return { sesudah: 'kisah-gelap-dalam', baris: [['dalam', 'Kalau namamu dicari, telepon saya. Sekali sehari.'], layar('Kamu punya orang dalam. Teleponnya ada di ponsel, di Jalan gelap. Tapi sekarang dia juga punya kamu.')] }; } }, { t: 'Tidak jadi' }] };
  return { baris: [['dalam', `${rp(D.peras)}. Bukan minta, ya. Mengingatkan.`]], pilihan: [
    { jalur: 'gelap', t: `Bayar ${rp(D.peras)}`, harga: D.peras, aksi: () => { g.bayar(D.peras, 'Pegawai loket'); k.dalam.minta = null; k.dalam.sejak = s.hari; return { baris: [['dalam', 'Senang kerja sama dengan orang yang mengerti.'], layar('Dia tidak bilang ini yang terakhir.')] }; } },
    { jalur: 'baik', t: 'Rekam omongannya', aksi: () => { k.dalam = { putus: s.hari }; dapatBukti(g, 'dalam'); return { baris: [['kamu', 'Bisa diulang, Pak? Yang keras, biar jelas.'], ['dalam', 'Lima ratus ribu, atau berkasmu... (melihat ponselmu) Matikan itu.'], layar('Kamu punya rekaman pegawai yang memeras. Dia tidak akan berani menyebut namamu.')] }; } },
    { t: 'Tidak mau bayar', aksi: () => { k.dalam = { putus: s.hari }; g.naikDicari(3); g.namaBaik(-1); return { baris: [['dalam', 'Baik. Saya cuma pegawai. Saya cuma mengembalikan berkas ke tempatnya.'], layar('Sorenya, namamu ada lagi di daftar yang dicari.')] }; } }] };
}
/** Menelepon orang dalam dari ponsel: berkasnya hilang. */
export const takBisaTelepon = (g) => { const d = g.s.gelap.dalam; return !d || d.putus ? 'Kamu tidak punya orang dalam' : d.minta ? 'Dia minta dibayar dulu' : d.pakai === g.s.hari ? 'Hari ini sudah' : g.s.lirik.n < 2 && g.s.buronPada === null && 'Kamu sedang tidak dicari'; };
export function teleponDalam(g) { if (takBisaTelepon(g)) return false; g.s.gelap.dalam.pakai = g.s.hari; g.lupakan(); g.s.buronPada = null; g.s.jejakKotor++; g.kabar('Laporan tentang kamu hilang dari meja polisi', 'baik'); return true; }

// ---- lantai atas: yang menyuruh Bang Rompal dan Om Gun -------------------------------------------------------
// Ketuanya sengaja tidak punya wajah dan nama di sini. Siapa dia baru terbuka di season berikutnya.
function lantaiAtas(g) {
  const s = g.s, k = s.gelap, A = G.atas, pilih = (id) => { k.atas = { ...k.atas, pilih: id, hari: s.hari }; capai(g, 'atas'); };
  return { adegan: 'kisah-gelap-atas', baris: [
    ['jas', 'Silakan duduk. Kopinya gratis. Di gedung ini cuma itu yang gratis.'], layar('Di ujung meja ada kursi besar yang membelakangimu. Ada orang yang duduk di sana. Kamu cuma melihat tangannya.'),
    ['kamu', 'Jadi ini bosnya Bang Rompal?'], ['jas', 'Rompal menagih. Gun menjaga jalannya. Kami yang meminjamkan uangnya. SenyumCash, kios Senyum, ruko ini, semuanya satu dompet.'],
    ['jas', 'Orang-orang di gangmu tidak perlu lunas. Kami justru butuh mereka tidak lunas.'], layar('Dia membuka gambar besar di meja. Isinya gedung apartemen. Di bawahnya ada garis tipis, bentuknya persis Gang Sempit.'),
    ['jas', 'Kalau semua sudah tidak sanggup bayar, tanahnya pindah sendiri. Izinnya sudah ada yang menandatangani.'], ['ketua', 'Tanya dia, berapa harganya.'], layar('Suaranya pelan. Kursinya tidak berputar.')],
  pilihan: [
    { jalur: 'gelap', t: `Terima ${rp(A.uang)}, dan bantu mengosongkan gang`, aksi: () => { pilih('jual'); g.dapat(A.uang, 'Dari lantai atas'); g.namaBaik(-3); s.jejakKotor += 3; return { sesudah: 'kisah-gelap-jual', sesudahBaris: 1, baris: [['jas', 'Tanda tangan di sini. Anda cuma saksi. Semua orang di sini cuma saksi.'], layar('Kamu keluar membawa amplop tebal. Di daftar rumah yang akan dikosongkan, kamarmu nomor satu.')] }; } },
    { jalur: 'baik', t: 'Rekam diam-diam, dan pura-pura setuju', aksi: () => { if (kena(g, .65)) { pilih('rekam'); dapatBukti(g, 'atas'); return { baris: [['kamu', 'Boleh saya pikir dulu?'], ['jas', 'Boleh. Sampai tanggal tiga puluh satu.'], layar('Ponselmu merekam semuanya dari dalam saku. Kamu baru berani bernapas sesudah sampai di jalan.')] }; } pilih('ketahuan'); s.sehat = Math.max(1, s.sehat - 2); g.dendam(); return { baris: [['ketua', 'Ponselnya menyala.'], layar('Dua satpam mengambil ponselmu, menghapus isinya, lalu mendorongmu ke tangga. Sehatmu turun.'), ['jas', 'Hati-hati di jalan. Malam ini jalannya gelap.']] }; } },
    { jalur: 'baik', t: 'Tolak. Itu rumah tetangga saya', aksi: () => { pilih('tolak'); g.dendam(); const w = Object.keys(k.wilayah)[0]; if (w) delete k.wilayah[w]; return { baris: [['kamu', 'Bu Tini tinggal di situ. Kakek Darmo juga.'], ['jas', 'Kami tahu. Nama mereka ada di halaman dua.'], layar(`Kamu pergi. Malam itu juga ${w ? `${WILAYAH[w].nama.toLowerCase()} diambil lagi darimu, dan ` : ''}ada orang yang mengikutimu pulang.`)] }; } }] };
}

// ---- orang yang pernah kamu tagih, kembali ------------------------------------------------------------------
const korbanKembali = (g) => bersuara(isiKorban(g), 'utang', PENGUTANG[g.s.gelap.korban.i].suara);
function isiKorban(g) {
  const k = g.s.gelap, q = k.korban, P = PENGUTANG[q.i], keras = q.keras, U = P.utang, beres = (h) => { q.selesai = h; };
  if (!keras) return { adegan: 'kisah-gelap-korban', baris: [['utang', 'Kamu ingat saya? Saya yang kamu beri waktu.'], ['utang', 'Nomor tidak dikenal itu saya. Saya cuma mau tahu, kamu masih orang yang sama atau bukan.'], ['utang', 'Dulu saya kerja di lantai atas ruko itu, jadi tukang bersih-bersih. Ini fotokopi daftar mereka.']], pilihan: [
    { jalur: 'baik', t: 'Terima daftarnya', aksi: () => { beres('bantu'); dapatBukti(g, 'atas'); g.namaBaik(1); return { baris: [layar('Isinya nama semua warga Gang Sempit, dan tanggal rumahnya akan dikosongkan.')] }; } }, { jalur: 'gelap', t: `Jual daftarnya ke Bang Rompal, ${rp(400)}`, aksi: () => { beres('jual'); g.dapat(400, 'Dari Bang Rompal'); g.s.jejakKotor += 2; g.namaBaik(-1); return { baris: [layar('Kamu dapat uangnya malam itu. Besoknya orang itu tidak ada lagi di tempatnya.')] }; } }] };
  return { adegan: 'kisah-gelap-korban', baris: [['utang', 'Kamu lupa wajah saya? Saya tidak lupa wajahmu.'], ['utang', 'Nomor tidak dikenal itu saya. Saya sudah mencatat semua yang kamu lakukan. Jam, tempat, dan siapa orangnya.'], layar('Dia tidak datang sendirian. Di belakangnya ada beberapa orang yang pernah kamu tagih.')], pilihan: [
    { jalur: 'baik', t: `Kembalikan uangnya, ${rp(U)}, dan minta maaf`, harga: U, aksi: () => { g.bayar(U, `Dikembalikan ke ${P.nama.toLowerCase()}`); beres('maaf'); g.namaBaik(2); dapatBukti(g, 'atas'); return { baris: [['utang', '(memegang uangnya lama) Saya kira kamu mau lari.'], layar('Dia memberimu catatannya. Ternyata sebagian besar isinya bukan tentang kamu, tapi tentang lantai atas ruko.')] }; } },
    { jalur: 'gelap', t: 'Suruh dia diam', aksi: () => { beres('ancam'); g.namaBaik(-2); g.s.jejakKotor++; g.naikDicari(3); return { baris: [['utang', 'Silakan. Catatannya sudah saya kirim dari tadi pagi.'], layar('Hansip dan polisi sekarang punya semua catatannya.')] }; } },
    { t: 'Lari', aksi: () => { beres('lari'); g.naikDicari(2); g.lelah(15); return { baris: [layar('Kamu berlari sampai napasmu habis. Mereka tidak mengejar. Mereka cuma melihat.')] }; } }] };
}

// ---- keluarga di kampung ------------------------------------------------------------------------------------
export const ibuTiada = (s) => s.gelap?.ibu?.tahap === 'tiada';
/** Ibu tidak bisa mengirim pesan atau mengangkat telepon. */
export const ibuDiam = (s) => ['sakit', 'tiada'].includes(s.gelap?.ibu?.tahap);
/** Meja makan di kampung tidak lengkap lagi, jadi adegan teleponnya yang biasa tidak dipakai. */
export const rumahSepi = (s) => ibuDiam(s) || ['hilang', 'lenyap'].includes(s.gelap?.sari?.tahap);
const duaHariMain = (h) => Math.min(30, hariMainBerikut(hariMainBerikut(h)));
function jemputSari(g) {
  const s = g.s, k = s.gelap, F = KELUARGA, pulang = () => { k.sari = { tahap: 'pulang', hari: s.hari }; };
  return { adegan: 'kisah-gelap-sandal', baris: [['preman', 'Sendirian. Bagus. Kamu menurut, dia juga menurut.'], ['kamu', 'Sari di mana?'], ['preman', 'Di tempat yang ada televisinya. Dia tidak tahu apa-apa. Dia kira kamu yang menyuruh kami menjemput.'], ['preman', 'Wilayahmu terlalu cepat besar. Serahkan semuanya, dan dia pulang naik bus sore ini.']], pilihan: [
    { jalur: 'baik', t: 'Serahkan semuanya, dan berhenti dari jalan ini', aksi: () => { pulang(); const n = Math.round(Math.max(0, s.uang - F.serah[0]) * F.serah[1] / 10) * 10; if (n) g.bayar(n, 'Diserahkan demi Sari'); lepasSemua(g, false); return { sesudah: 'kisah-gelap-saripulang', baris: [['kamu', 'Ambil. Pasar, parkiran, uangnya, semuanya. Saya cuma mau dia pulang.'], ['preman', 'Kakak yang baik. Sayang, terlambat sadarnya.'], layar('Malam itu Ibu mengirim foto dua mangkuk sayur di meja. Sari sedang makan. Dia belum mau bicara.')] }; } },
    { t: `Tebus ${rp(F.tebus)}, wilayahmu tetap`, harga: F.tebus, aksi: () => { g.bayar(F.tebus, 'Tebusan'); if (!kena(g, F.tertipu)) { pulang(); return { sesudah: 'kisah-gelap-saripulang', baris: [['preman', '(menghitung uangnya) Pas. Lain kali harganya naik.'], layar('Sari pulang malam itu. Dia mengirim satu pesan: “Mereka baik karena takut sama Kakak. Aku juga takut sama Kakak.”')] }; } lenyap(g); return { baris: [['preman', '(menghitung uangnya) Tunggu di sini. Saya ambil dia.'], layar('Kamu menunggu sampai lampu terminal dimatikan. Tidak ada yang kembali. Nomornya sudah tidak aktif.')] }; } },
    { jalur: 'gelap', t: 'Saya tidak bisa diancam', aksi: () => { lenyap(g); return { baris: [['preman', 'Oke. Saya sampaikan.'], layar('Dia pergi tanpa menoleh. Kamu mengejar sampai ke jalan, tapi mobilnya sudah tidak ada.'), layar('Sejak malam itu, tidak ada yang tahu Sari di mana.')] }; } },
    { t: 'Saya butuh waktu' }] };
}
function lenyap(g) { g.s.gelap.sari = { tahap: 'lenyap', hari: g.s.hari }; surat(g, PESAN_KELUARGA.lenyap, 6); }
function temuiIbu(g) {
  const s = g.s, k = s.gelap, F = KELUARGA, sari = k.sari?.tahap;
  return { baris: [layar('Bus ke kampung berangkat sebentar lagi. Perjalanannya lima jam.'), layar(k.tahap ? 'Bang Rompal menelepon dua kali. Dia tidak suka ditinggal.' : 'Tidak ada yang menahanmu di sini.')], pilihan: [
    { t: 'Naik bus, temui Ibu', aksi: () => { g.lewat(F.pulang); return { adegan: 'kisah-gelap-rumahsakit', baris: [['ibu', 'Kamu datang. Ibu kira Ibu bermimpi.'], ...(sari === 'lenyap' || sari === 'hilang' ? [['ibu', 'Sari tidak ikut sama kamu?'], layar('Kamu tidak bisa menjawab.')] : [['sari', 'Kakak duduk di sini. Dari kemarin Ibu menanyakan Kakak.']]), ['ibu', 'Foto itu... bukan kamu, kan, Nak?']], pilihan: [
      { jalur: 'baik', t: 'Itu saya, Bu. Saya berhenti hari ini', aksi: () => { k.ibu = { tahap: 'selamat', hari: s.hari }; if (k.tahap) lepasSemua(g, true); g.dekat('ibu', 3); return { baris: [layar('Kamu menceritakan semuanya. Ibu tidak melepaskan tanganmu.'), ['ibu', 'Ibu marah, Nak. Marah sekali. Tapi kamu pulang.'], layar('Tiga hari kemudian Ibu sudah boleh dirawat di rumah. Kamu kehilangan wilayahmu, dan Bang Rompal mencarimu. Tapi Ibu masih ada.')] }; } },
      k.tahap && { jalur: 'gelap', t: 'Bukan, Bu. Itu orang yang mirip', aksi: () => { k.ibu = { tahap: 'sakit', sampai: 30, temani: true }; g.dekat('ibu', -1); return { baris: [['ibu', 'Syukurlah. (memejamkan mata) Suaramu lain, Nak, kalau kamu bohong.'], layar('Kamu menunggu sampai Ibu tertidur, lalu pulang naik bus malam. Dokter bilang jantungnya tidak kuat kalau kaget lagi.'), layar('Kalau kamu masih di jalan ini sampai tanggal 30, Ibu akan tahu.')] }; } }].filter(Boolean) }; } },
    { t: `Kirim ${rp(F.berobat)} saja untuk rumah sakit`, harga: F.berobat, kunci: k.ibu.uang && 'Uangnya sudah kamu kirim', aksi: () => { g.bayar(F.berobat, 'Rumah sakit Ibu'); k.ibu.uang = true; return { baris: [layar('Uangnya terkirim. Sejam kemudian ada balasan dari tetangga.'), ['tetangga', 'Ibumu tidak mau dirawat pakai uang itu. Beliau cuma tanya, kamu pulang jam berapa.']] }; } },
    { t: 'Nanti saja' }] };
}
function kePemakaman(g) {
  const k = g.s.gelap; return { baris: [layar('Tidak ada lagi yang menunggumu di kampung. Tapi kamu tetap membeli tiketnya.')], pilihan: [
    { t: 'Naik bus, dan pulang', aksi: () => { g.lewat(KELUARGA.pulang); k.ibu.makam = true; return { adegan: 'kisah-gelap-pusara', baris: [['tetangga', 'Beliau menunggumu sampai malam. Pintunya tidak mau dikunci.'], layar('Di meja makan masih ada satu piring yang ditutup tudung saji. Piring itu buat kamu.')], pilihan: [
      k.tahap && { jalur: 'baik', t: 'Berhenti. Semua ini tidak ada gunanya lagi', aksi: () => { lepasSemua(g, true); return { baris: [layar('Kamu mematikan ponsel yang dipakai untuk urusan Bang Rompal, dan meninggalkannya di dalam bus.'), layar('Ibu tidak akan tahu kamu berhenti. Kamu tetap berhenti.')] }; } },
      { t: k.tahap ? 'Kembali ke kota, dan jangan bicara dengan siapa pun' : 'Duduk sebentar lagi', aksi: () => ({ baris: [layar('Kamu duduk di sana sampai gelap. Lalu kamu pulang ke kota, dengan bus yang hampir kosong.')] }) }].filter(Boolean) }; } }, { t: 'Aku belum sanggup' }] };
}
/** Tiap malam: peringatan, lalu kejadiannya, lalu akibatnya. Yang berhenti sebelum tenggatnya selamat. */
function keluargaMalam(g) {
  const s = g.s, k = s.gelap, F = KELUARGA, q = k.sari, kirim = (id, jam) => surat(g, PESAN_KELUARGA[id], jam), menyeramkan = k.capai.wilayah && k.tahap === 3;
  if (menyeramkan && !q && s.hari > k.capai.wilayah) { k.sari = { tahap: 'ancam', hari: s.hari }; kirim('ancam', 18); }
  else if (menyeramkan && q?.tahap === 'ancam' && s.hari > F.mulai && s.hari >= q.hari + F.jeda && s.hari < 28) { k.sari = { tahap: 'hilang', hari: s.hari, sampai: duaHariMain(s.hari) }; kirim('hilang', 6); kirim('jemput', 8); }
  else if (q?.tahap === 'hilang' && s.hari >= q.sampai) lenyap(g);
  const sebab = k.sari?.tahap === 'lenyap' && s.hari > k.sari.hari || k.atas?.pilih === 'jual' && s.hari > k.atas.hari; if (!k.ibu && s.hari >= F.mulai && s.hari < 29 && sebab) { k.ibu = { tahap: 'sakit', sampai: duaHariMain(s.hari) }; kirim('sakit', 7); return; }
  if (k.ibu?.tahap !== 'sakit' || s.hari < k.ibu.sampai) return; if (k.ibu.temani && !k.tahap) { k.ibu = { tahap: 'selamat', hari: s.hari }; return; } k.ibu = { tahap: 'tiada', hari: s.hari }; s.sehat = Math.max(1, s.sehat - 2); kirim('tiada', 6);
}

// ---- titik di peta ---------------------------------------------------------------------------------------------
export function titikGelap(g) {
  const s = g.s, k = s.gelap, j = g.jam(), l = [], T = (id, nama, di, siapa, node, tujuan, lain) => l.push({ id, nama, di, r: 2.8, siapa, node, tujuan, ...lain }); if (k.siap || s.tamat) return l;
  const siang = j >= G.jam[0] && j < G.jam[1], musuh = s.musuh.rompal, kenal = k.undang !== null && s.hari >= k.undang && s.hari <= 28 && !k.keluar;
  if (siang && !musuh && (k.tahap || kenal && s.hari >= G.hari)) T('gelap', k.tahap ? 'Bang Rompal' : 'Tawaran Bang Rompal', DI.rompal, 'rompal', menuRompal, k.tahap ? 'Minta tagihan baru, naik jenjang, atau berhenti. Di dekat ruko, jam 10.00 sampai 21.00.' : 'Kerja cepat dengan uang besar, tapi warga akan menjauh. Di dekat ruko, jam 10.00 sampai 21.00.', { hadir: { rompal: [DI.rompal[0] + 1.1, DI.rompal[1] + .2] } });
  const BUS = [DI.terminal[0] - 9, DI.terminal[1] - .6]; if (k.ibu?.tahap === 'sakit' && !k.ibu.temani && j >= 5 && j < 22) T('gelap-ibu', 'Pulang menemui Ibu', BUS, 'layar', temuiIbu, `Ibu di rumah sakit. Naik bus dari terminal, sebelum hari ke-${k.ibu.sampai} berakhir.`, { wajib: true });
  if (k.ibu?.tahap === 'tiada' && !k.ibu.makam && j >= 5 && j < 22) T('gelap-ibu', 'Pulang ke kampung', BUS, 'layar', kePemakaman, 'Naik bus dari terminal. Ibu sudah dimakamkan.', { wajib: true });
  if (k.sari?.tahap === 'hilang' && siang) T('gelap-sari', 'Orang yang membawa Sari', [DI.terminal[0], DI.terminal[1]], 'preman', jemputSari, `Adikmu dibawa orang. Temui mereka di terminal sebelum hari ke-${k.sari.sampai} berakhir.`, { wajib: true, orang: [['l4', .9, .1, 0]] });
  if (!k.tahap) return l; const P = PENGUTANG[k.tagih.kini];
  if (P && j >= 7 && j < 22) T('gelap-tagih', `Tagih ${P.nama.toLowerCase()}`, P.di, 'utang', menagih, `Utangnya ${rp(P.utang)}. Dia ada di ${P.tempat}, jam 07.00 sampai 22.00.`, { r: 2.4, orang: [[P.rupa, .9, .1, 0]] });
  if (k.tahap >= 2 && k.anak.length < anakMaks(g) && calon(g) && siang) T('gelap-anak', 'Cari anak buah', DI.anak, 'anakbuah', ajakAnak, `Ada orang yang mencari kerja di dekat warteg. Uang muka ${rp(G.anak.muka)}.`, { orang: [['l6', 1, 0, 0]] });
  if (k.khianat?.nama && siang) T('gelap-khianat', 'Kumpulkan anak buahmu', [DI.anak[0] - 5, DI.anak[1]], 'anakbuah', kumpulkan, `Ada pengkhianat di antara mereka. Cari tahu sebelum hari ke-${k.khianat.sampai}.`, { orang: k.anak.map((_, i) => [`l${i + 6}`, -.8 + i * .9, .9, 0]) });
  if (k.rebut && j >= 7 && j < 23 && k.anak.length) T('gelap-rebut', `Rebut ${WILAYAH[k.rebut].nama.toLowerCase()}`, WILAYAH[k.rebut].di, 'preman', tantangan, 'Usir kelompok lain bersama anak buahmu. Bawa senjata kalau kamu punya.', { r: 3 });
  if (k.tahap >= 2 && j >= G.pasar.jam[0]) T('gelap-pasar', 'Pasar gelap', DI.pasar, 'penadah', pasarGelap, 'Motor tanpa surat, alat, dan senjata. Tepi kali, mulai jam 19.30.', { orang: [['l3', 1, .1, 0]] });
  if (k.tahap >= 3 && (!k.dalam || k.dalam.minta) && j >= 8 && j < 16) T('gelap-dalam', k.dalam ? 'Pegawai loket minta uang' : 'Orang dalam', DI.dalam, 'dalam', orangDalam, k.dalam ? 'Dia mengancam membuka lagi berkasmu.' : 'Pegawai Layanan warga yang bisa menghilangkan laporan polisi.', { orang: [['l2', .9, 0, 0]] });
  if (k.atas && !k.atas.pilih && j >= G.atas.jam[0] && j < G.atas.jam[1]) T('gelap-atas', 'Lantai atas ruko', DI.atas, 'jas', lantaiAtas, 'Pimpinan Senyum Rakyat ingin bertemu denganmu. Sampai jam 23.00.');
  if (k.korban && !k.korban.selesai && j >= 9 && j < 21) T('gelap-korban', 'Nomor tidak dikenal', DI.korban, 'utang', korbanKembali, 'Orang yang mengirimimu pesan menunggu di trotoar halte. Jam 09.00 sampai 21.00.', { orang: [[PENGUTANG[k.korban.i].rupa, .9, .1, 0]] });
  return l;
}

// ---- malam ------------------------------------------------------------------------------------------------------
/** Uang masuk, polisi datang, anak buah kecewa, dan warga menjauh. Dipanggil waktu hari ditutup, juga di hari yang dilewati. */
export function gelapMalam(g) {
  const s = g.s, k = s.gelap, t = k.tagih;
  if (k.undang === null && s.hari >= 2 && !s.musuh.rompal) { k.undang = s.hari + 1; surat(g, PESAN_GELAP.undang); }
  if (k.keluar?.buru > 0) { k.keluar.buru--; g.dendam(); }
  keluargaMalam(g); if (!k.tahap) return; const kabar = [];
  // senjata yang dibawa bisa ditemukan
  const S = G.senjata[k.bawa]; if (S && kena(g, S.razia)) { kabar.push(`Polisi memeriksa jalan dan menemukan ${S.nama}mu.`); k.senjata = k.senjata.filter((id) => id !== k.bawa); k.bawa = null; g.bayar(S.denda, `Razia, ${S.nama}`, 'wajib'); g.namaBaik(-1); }
  if (k.pistol === 'simpan' && kena(g, G.pistol.razia)) { k.pistol = 'sita'; kabar.push('Polisi menggeledah kamarmu dan menemukan pistol di koper.'); g.bayar(G.pistol.denda, 'Kamar digeledah polisi', 'wajib'); g.naikDicari(3); g.namaBaik(-2); }
  if (k.motor && s.milik.motor?.model === KENDARAAN_GELAP && kena(g, G.pasar.sita)) { k.motor = false; s.milik.motor = null; if (s.narikSendiri === 'motor') s.narikSendiri = null; g.dispatchEvent(new Event('milik')); kabar.push('Motormu disita karena tidak punya surat.'); }
  // anak buah
  for (const a of [...k.anak]) {
    if (a.tugas === 'tagih') { const n = G.anak.hasil - G.anak.bagian[a.bagian]; k.hasil += n; g.dapat(n, `Tagihan ${a.nama}`); if (kena(g, G.anak.ribut)) { g.namaBaik(-1); kabar.push(`${a.nama} memukul orang waktu menagih. Warga menyebut namamu.`); } } else g.bayar(G.anak.bagian[a.bagian], `Bagian ${a.nama}`, 'wajib');
    if (kena(g, G.anak.kesal[a.bagian])) a.kesal++; if (a.kesal >= G.anak.habis) { const n = anakPergi(g, a, true); if (k.khianat?.nama === a.nama) k.khianat = { selesai: 'kabur', hari: s.hari }; kabar.push(`${a.nama} pergi${n ? ` membawa ${rp(n)} uangmu` : ''}. Katanya bagiannya terlalu kecil.`); }
  }
  // wilayah
  const jaga = k.anak.some((a) => a.tugas === 'jaga'); for (const id of Object.keys(k.wilayah)) { const W = WILAYAH[id]; if (k.wilayah[id] < s.hari && kena(g, jaga ? G.wilayah.dijaga : G.wilayah.serang)) { delete k.wilayah[id]; kabar.push(`${W.nama} direbut lagi oleh kelompok lain${jaga ? '' : ', karena tidak ada yang menjaga'}.`); continue; } k.hasil += W.hasil; g.dapat(W.hasil, `Setoran ${W.nama.toLowerCase()}`); }
  if (jumlahWilayah(g) && kena(g, G.wilayah.razia[+!!(k.dalam && !k.dalam.putus)])) { g.bayar(G.wilayah.denda, 'Razia di wilayahmu', 'wajib'); kabar.push('Polisi merazia wilayahmu.'); }
  // warga menjauh
  if (s.nama > G.nama[k.tahap]) g.namaBaik(-1);
  // yang datang berikutnya
  if (k.dalam && !k.dalam.putus && !k.dalam.minta && s.hari >= k.dalam.sejak + G.dalam.lama) { k.dalam.minta = s.hari; surat(g, PESAN_GELAP.dalam); } else if (k.dalam?.minta && s.hari >= k.dalam.minta + G.dalam.lama) { k.dalam = { putus: s.hari }; g.naikDicari(3); kabar.push('Pegawai loket mengembalikan berkasmu ke polisi, karena kamu tidak datang.'); }
  if (k.capai.wilayah && !k.pistol && s.hari > k.capai.wilayah) { k.pistol = 'tawar'; surat(g, ['rompal', 'Mampir ke ruko. Abang mau titip sesuatu. Jangan ajak siapa-siapa.']); }
  if (k.capai.wilayah && !k.khianat && k.anak.length >= 2 && s.hari >= k.capai.wilayah + G.khianat.jeda) { const a = [...k.anak].sort((p, q) => p.bagian - q.bagian || q.kesal - p.kesal || g.acak() - .5)[0]; k.khianat = { nama: a.nama, sampai: s.hari + G.khianat.hari }; surat(g, PESAN_GELAP.khianat); }
  else if (k.khianat?.nama && s.hari >= k.khianat.sampai) { const a = k.anak.find((b) => b.nama === k.khianat.nama), n = a ? anakPergi(g, a, true) : 0, w = Object.keys(k.wilayah)[0]; if (w) delete k.wilayah[w]; k.khianat = { selesai: 'lolos', hari: s.hari }; g.naikDicari(3); kabar.push(`${a?.nama ?? 'Pengkhianatnya'} kabur${n ? ` membawa ${rp(n)}` : ''}, dan memberi namamu ke polisi.${w ? ` ${WILAYAH[w].nama} lepas dari tanganmu.` : ''}`); }
  if (k.capai.wilayah && !k.atas && s.hari + 1 >= G.atas.hari && jumlahWilayah(g)) { k.atas = { undang: s.hari }; surat(g, PESAN_GELAP.jas, 10); }
  // nomor tidak dikenal, dan Ibu
  const tahu = [t.n >= 1, k.capai.percaya, k.capai.wilayah, k.atas][k.asing]; if (tahu) { surat(g, ['asing', PESAN_GELAP.asing[k.asing](PENGUTANG[t.log.at(-1)?.[0] ?? 0].nama.toLowerCase())], 21); k.asing++; }
  if (!k.korban && k.capai.percaya && s.hari >= k.capai.percaya + 6) { const keras = t.log.filter(([, c]) => c !== 'waktu' && c !== 'baik'), waktu = t.log.filter(([, c]) => c === 'waktu'), p = waktu.length > keras.length ? waktu[0] : keras[0] ?? t.log[0]; if (p) { k.korban = { i: p[0], keras: p[1] !== 'waktu', hari: s.hari }; surat(g, ['asing', 'Sudah waktunya kita bertemu. Aku di trotoar halte, sampai jam sembilan malam.']); } }
  if (!rumahSepi(s) && [t.n >= 3, k.capai.percaya && s.hari >= k.capai.percaya + 3, k.capai.wilayah && s.hari >= k.capai.wilayah + 3][k.pesanIbu]) surat(g, ['ibu', PESAN_GELAP.ibu[k.pesanIbu++]], 18);
  if (kabar.length) surat(g, ['anakbuah', kabar.join(' ')], 7);
}

// ---- target di layar --------------------------------------------------------------------------------------------
/** Yang dikejar berikutnya: { nama, ket, maju, dari, awas }, atau null kalau tidak sedang di jalan ini. */
export function targetGelap(g) {
  const k = g.s.gelap, t = k.tagih, r = (nama, ket, maju, dari, awas) => ({ nama, ket, maju, dari, awas }); if (k.ibu?.tahap === 'sakit' && !k.ibu.temani) return r('Ibu sakit', `pulang lewat terminal, sampai hari ke-${k.ibu.sampai}`, 0, 1, true); if (!k.tahap) return null;
  if (k.sari?.tahap === 'hilang') return r('Cari Sari', `temui mereka di terminal, sampai hari ke-${k.sari.sampai}`, 0, 1, true);
  if (k.khianat?.nama) return r('Ada pengkhianat', `cari sebelum hari ke-${k.khianat.sampai}`, 0, 1, true);
  if (k.tahap === 1) { const [J, n] = k.capai.balok ? ['Orang kepercayaan', G.lunas.setoran] : ['Balok kayu', G.lunas.balok]; return r(J, t.n < n ? `tagih ${n - t.n} orang lagi` : 'temui Bang Rompal', Math.min(t.n, n), n); }
  if (k.tahap === 2) return r('Penguasa wilayah', !k.anak.length ? 'cari anak buah dulu' : k.rebut ? `rebut ${WILAYAH[k.rebut].nama.toLowerCase()}` : 'minta wilayah ke Bang Rompal', +!!k.anak.length, 2);
  const n = jumlahWilayah(g), m = Object.keys(WILAYAH).length; return r(TINGKAT_GELAP[3], n < m ? `${n} dari ${m} wilayah` : 'jaga semua wilayahmu', n, m, !n);
}

// ---- warga yang menjauh ---------------------------------------------------------------------------------------
export const DINGIN = [
  null, ['Kamu sekarang kerja sama Rompal, ya? Saya cuma tanya.', 'Kemarin ada yang nangis habis kamu datangi.'],
  ['Maaf, saya buru-buru.', 'Saya sudah bayar, Mas. Saya sudah bayar.', 'Anak saya jangan diajak bicara, ya.'], ['Iya, Bang. Baik, Bang.', '(menunduk dan mempercepat langkah)', 'Saya tidak lihat apa-apa, Bang.'],
];
/** Kalimat dingin sebelum sapaan warga, atau null. Anak kecil tidak ikut. */
export function sapaDingin(g, id) { const l = DINGIN[g.s.gelap.tahap]; return !l || ['rompal', 'ucup', 'gun', 'hansip'].includes(id) ? null : [id, l[(g.s.hari + id.length) % l.length]]; }

// ---- malam ke-31 ------------------------------------------------------------------------------------------------
/** Merebut kursi Bang Rompal. Berhasil kalau cukup banyak yang setia. */
export const setia = (g) => g.s.gelap.anak.filter((a) => a.kesal < 1.5 && a.nama !== g.s.gelap.khianat?.nama).length;
export const bisaAmbilAlih = (g) => g.s.gelap.tahap === 3;
export function ambilAlih(g) { const k = g.s.gelap, n = setia(g) + (k.pistol === 'simpan' ? 1 : 0) + (jumlahWilayah(g) >= 2 ? 1 : 0); if (k.pistol === 'simpan') k.pistol = 'pakai'; return n >= 2; }
export const koperGelap = (g) => { const k = g.s.gelap; return { tahap: k.tahap, puncak: TINGKAT_GELAP[Object.keys(k.capai).includes('wilayah') ? 3 : k.capai.percaya ? 2 : k.capai.tagih ? 1 : 0], atas: k.atas?.pilih ?? null, pistol: k.pistol, anak: k.anak.map((a) => a.nama), wilayah: Object.keys(k.wilayah), keluar: !!k.keluar, sari: k.sari?.tahap ?? null, ibu: k.ibu?.tahap ?? null }; };
