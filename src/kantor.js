import { hariMainMulai } from './hari-main.js';
import { TEMPAT } from './peta.js';
import { rp } from './data.js';
import { BALASAN, KANTOR, KEJADIAN_KANTOR, LOWONGAN, PERTANYAAN, SP } from './kantor-data.js';
import { kocok, rangkai } from './shift.js';
import { EFEK } from './asal.js';

// Kerja kantoran: melamar lewat aplikasi Loker, wawancara yang bisa gagal, lalu masuk tiap hari kerja. Yang bolos dapat surat peringatan.
// Keadaannya di s.kantor: { lamar: id ke { hari, status, pada, jam }, kerja, surat, ... }. status: kirim | panggil | tolak | diam | lewat | tunggu | kandas | terima | palsu | bayar | lapor.

export const DI_KANTOR = [TEMPAT.ruko.di[0] + 5, TEMPAT.ruko.di[1]];
export const lowongan = (id) => LOWONGAN.find((l) => l.id === id);
/** Hari ke-1 Senin; hari ke-6 dan ke-7 libur. */
export const hariKerja = (h) => (h - 1) % 7 < 5;
export const kerjaBerikut = (h) => { while (!hariKerja(h)) h++; return h; };
export const kantorAwal = () => ({ lamar: {}, kerja: null, surat: [], nomor: 0, dipecat: 0, ijazah: null });
const acakDari = (g, l) => l[Math.floor(g.acak() * l.length) % l.length], jamTeks = (j) => `${String(j).padStart(2, '0')}.00`;
const isi = (t, hari, jam) => t.replace('{hari}', hari).replace('{jam}', jam ? jamTeks(jam) : ''), kirim = (s, dari, hari, jam, teks, aksi) => s.kantor.surat.push({ dari, hari, jam, teks, aksi });

// ---- melamar -------------------------------------------------------------------------------
export const lowonganHari = (s) => LOWONGAN.filter((l) => !l.undangan && s.hari >= l.mulaiHari);
export function takBisaLamar(g, id) {
  const s = g.s, K = s.kantor, l = K.lamar[id];
  return lowongan(id)?.undangan ? 'Cuma lewat tawaran' : s.buron ? 'Namamu ada di daftar lain' : K.kerja ? 'Kamu sudah bekerja' : !g.punya('ijazah') ? 'Ijazahmu tidak ada padamu' : l && s.hari - l.hari < KANTOR.lamarLagi ? `Bisa melamar lagi hari ke-${l.hari + KANTOR.lamarLagi}` : l && ['palsu', 'bayar'].includes(l.status) ? 'Sudah tahu akhirnya' : Object.values(K.lamar).filter((q) => q.hari === s.hari).length >= KANTOR.lamarMaks && 'Cukup dua lamaran sehari';
}
export function lamar(g, id) {
  const s = g.s, K = s.kantor, L = lowongan(id); if (takBisaLamar(g, id)) return false; g.lewat(15);
  if (id === 'senyum') { K.lamar[id] = { hari: s.hari, status: 'palsu' }; return true; }
  const lama = KANTOR.balasHari, d = lama[0] + Math.floor(g.acak() * (lama[1] - lama[0] + 1)), l = K.lamar[id] = { hari: s.hari, status: 'kirim' };
  if (g.acak() < L.panggil + (g.punya('legalisir') ? EFEK.legalisir : 0)) {
    const pada = hariMainMulai(s.hari + d, hariKerja) ?? kerjaBerikut(s.hari + d), terisi = Object.values(K.lamar).filter((q) => q.pada === pada).map((q) => q.jam), jam = [9, 11, 13, 15, 10, 14].find((j) => !terisi.includes(j)), besok = pada - 1 > s.hari;
    l.janji = [pada, jam]; kirim(s, 'hrd', pada - 1, besok ? 10 : Math.min(20, g.jam() + 1), `${L.perusahaan}: ${isi(acakDari(g, BALASAN.panggil), pada, jam)}`, { panggil: id });
  } else if (g.acak() < .5) kirim(s, 'hrd', s.hari + d, 10, `${L.perusahaan}: ${acakDari(g, BALASAN.tolak)}`, { tolak: id }); else l.diam = true;
  return true;
}
export function lawanPalsu(g, bayar) {
  const s = g.s, l = s.kantor.lamar.senyum; if (l?.status !== 'palsu') return; if (bayar) { g.bayar(300, 'Seragam Senyum Rakyat'); l.status = 'bayar'; s.tanda.tertipu = true; kirim(s, 'hrd', s.hari + 1, 9, 'Grup Senyum Rakyat: Mohon tunggu. (Sesudah itu nomornya tidak aktif. Kamu kena tipu lagi)'); } else { l.status = 'lapor'; g.lewat(20); g.namaBaik(1); }
}
/** Dipanggil waktu pesannya sampai. */
export function suratSampai(g, a) {
  const K = g.s.kantor; if (!a) return; if (a.kamar) g.s.rumah.dari = a.kamar; if (a.panggil) { const l = K.lamar[a.panggil]; l.status = 'panggil'; [l.pada, l.jam] = l.janji; } if (a.tolak) K.lamar[a.tolak].status = 'tolak'; if (a.kandas) K.lamar[a.kandas].status = 'kandas';
  if (a.terima) {
    const L = lowongan(a.terima); K.lamar[a.terima].status = 'terima'; if (K.kerja) return; K.kerja = { id: L.id, mulai: a.mulai, masuk: 0, telat: 0, sp: 0, bersih: 0, izin: [], kinerja: KANTOR.kinerja.awal, gaji: L.gaji, tunggak: 0, kali: 0, naik: false };
    if (L.id === 'kontrak' && g.punya('ijazah')) { g.buang('ijazah'); K.ijazah = { lapor: null }; }
  }
}

// ---- wawancara -----------------------------------------------------------------------------
export function janjiHari(g) { const s = g.s, j = g.jam(); return Object.entries(s.kantor.lamar).filter(([, l]) => l.status === 'panggil' && l.pada === s.hari && j < l.jam + 1).sort((a, b) => a[1].jam - b[1].jam)[0] ?? null; }
/** Peluang diterima: jawaban paling berat, lalu baju dan jam datang. */
export function peluang(g, L, nilai, telat) {
  const T = KANTOR.terima, b = g.s.baju.pakai, p = T.dasar + T.perNilai * nilai + (g.bajuKotor() ? T.bajuKotor : ['kemeja', 'jas'].includes(b) ? T.kemeja : ['bola', 'kausbekas'].includes(b) ? -T.kemeja : 0) + (telat ? T.telat : T.tepat) + L.sulit;
  return Math.max(T.min, Math.min(T.maks, p));
}
function wawancara(g) {
  const s = g.s, [id, l] = janjiHari(g), L = lowongan(id), telat = g.jam() > l.jam + .1, k = { nilai: 0 }, tanya = kocok(g, PERTANYAAN).slice(0, KANTOR.pertanyaan), tempat = 'wawancara';      // tempat: ruangannya digambar selama percakapan
  const langkah = tanya.map((q) => (_g, _k, lanjut) => ({ tempat, baris: [['hrd', q.tanya]], pilihan: q.jawab.map((j) => ({ t: j.t, kegiatan: null, aksi: () => { k.nilai += j.nilai + (j.gaya === L.suka ? KANTOR.suka : 0); return lanjut([['hrd', j.balas]]); } })) }));
  const mulai = () => {
    if (g.jam() < l.jam) g.lewat(l.jam * 60 - s.menit); l.status = 'tunggu';
    return rangkai(g, 10, langkah.map((f) => (lanjut) => f(g, k, lanjut)), () => {
      const lulus = g.acak() < peluang(g, L, k.nilai, telat), jam = Math.min(19, g.jam() + 2); kirim(s, 'hrd', s.hari, jam, `${L.perusahaan}: ${isi(acakDari(g, lulus ? BALASAN.diterima : BALASAN.kandas), kerjaBerikut(s.hari + 1))}`, { [lulus ? 'terima' : 'kandas']: id, mulai: kerjaBerikut(s.hari + 1) });
      return { tempat, baris: [['hrd', 'Cukup. Nanti kami kabari.'], ['layar', 'Wawancaranya selesai. Hasilnya dikirim ke ponselmu nanti sore.']] };
    });
  };
  return { baris: [['layar', `${L.perusahaan}, ${L.posisi.toLowerCase()}. Kamu nomor tujuh dari dua belas pelamar.`], ...(telat ? [['hrd', 'Jamnya tadi. Ya sudah, duduk.']] : []), ...(g.bajuKotor() ? [['hrd', '(menggeser kursinya sedikit ke belakang)']] : s.baju.pakai === 'jas' ? [['hrd', 'Wah. Yang wawancara siapa, ini?']] : s.baju.pakai === 'kemeja' ? [['layar', 'Kemeja putihmu rapi, cocok untuk wawancara.']] : [])], pilihan: [
    { t: 'Masuk wawancara', kegiatan: null, kunci: s.antar || s.ojek ? 'Selesaikan dulu pesananmu' : g.penuh() && 'Tanganmu penuh', aksi: mulai }, { t: 'Tunggu di luar dulu' }] };
}

// ---- masuk kerja ---------------------------------------------------------------------------
/** Hari ini harus masuk, belum absen, dan tidak izin. */
export const harusMasuk = (s) => { const k = s.kantor.kerja; return !!k && s.hari >= k.mulai && hariKerja(s.hari) && k.masuk !== s.hari && !k.izin.includes(s.hari); };
const MAKAN = (g, k, lanjut) => ({ tempat: 'kantor', baris: [['layar', 'Jam dua belas. Waktunya makan siang.']], pilihan: [
  { t: 'Warteg belakang', harga: 15, aksi: () => { g.bayar(15, 'Makan siang'); g.makan(30, 1); return lanjut([['layar', 'Kamu makan kenyang di warteg, dan harganya murah.']]); } },
  { t: 'Ikut bos, bayar masing-masing', harga: 45, aksi: () => { g.bayar(45, 'Makan siang dengan bos'); g.makan(30, 1); k.kerja.kinerja++; return lanjut([['bos', 'Pesan saja yang kamu mau. Bayarnya juga.']]); } },
  { t: 'Tidak makan', aksi: () => { g.lelah(8); return lanjut([['layar', 'Kamu tidak makan siang supaya hemat. Teman-temanmu juga begitu.']]); } }] });
const kejadian = (e) => (g, k, lanjut) => ({ tempat: 'kantor', baris: [['layar', e.buka]], pilihan: e.pilih.map((p) => { const a = p.akibat, bayar = a.uang < 0 ? -a.uang : 0; return { t: p.t, harga: bayar || undefined, aksi: () => {
  if (bayar) g.bayar(bayar, 'Patungan kantor'); if (a.uang > 0) g.dapat(a.uang, e.id === 'nota' ? 'Bagian dari nota' : 'Uang lembur'); if (a.menit >= 60) k.lembur = a.menit; if (a.lelah) g.lelah(a.lelah); if (a.kinerja) k.kerja.kinerja += a.kinerja; if (a.nama) g.namaBaik(a.nama); if (a.jejak) g.s.jejakKotor += a.jejak;
  if (a.sehat) { g.s.sehat = Math.max(1, g.s.sehat + a.sehat); g.kabar('Sehatmu turun', 'buruk'); } if (a.naik && g.acak() < a.naik) k.naik = true; return lanjut([['layar', p.jawab]]); } }; }) });
/** Alasan tidak bisa masuk sekarang, atau false. */
const tolakMasuk = (g) => { const s = g.s; return s.buron ? 'Wajahmu ada di grup warga' : g.bajuKotor() ? 'Satpam menahanmu. Bajumu kotor' : s.antar || s.ojek ? 'Selesaikan dulu pesananmu' : s.motor.ada || s.sewaan ? 'Kembalikan dulu kendaraannya' : s.curian ? 'Kamu masih pegang milik orang' : s.jualan ? 'Daganganmu mau ditaruh di mana' : g.penuh() ? 'Tanganmu penuh' : s.tenaga < 15 && 'Kamu terlalu capek. Makan dulu'; };
function masuk(g) {
  const s = g.s, kerja = s.kantor.kerja, L = lowongan(kerja.id), telat = g.jam() > KANTOR.jam[0] + KANTOR.telat.menit / 60, pertama = !kerja.kali;
  const mulai = () => {
    if (g.jam() < KANTOR.jam[0]) g.lewat(KANTOR.jam[0] * 60 - s.menit); kerja.masuk = s.hari; kerja.kali++; const k = { kerja, lembur: 0, naik: false }, awal = [];
    if (telat) { kerja.telat++; kerja.tunggak -= KANTOR.telat.potong; awal.push(['layar', `Kamu telat. Gajimu dipotong ${rp(KANTOR.telat.potong)}. Besok datang sebelum jam delapan.`]); if (kerja.telat % KANTOR.telat.jadiSP === 0) beriSP(g, 'Tiga kali telat'); if (!s.kantor.kerja) return { baris: [...awal, ['hrd', 'Ini surat pemecatanmu. Kamu terlalu sering tidak masuk.'], ['layar', 'Gaji yang sudah terkumpul dibayar. Kartumu ditinggal di meja satpam.']] }; }
    const kartu = kocok(g, KEJADIAN_KANTOR.filter((e) => e.id !== 'lembur' || s.sewa.status !== 'jalan')), dua = kartu.slice(0, 2); if (dua[0].id === 'lembur') dua.reverse(); const menit = (KANTOR.jam[1] * 60 - s.menit) / 3;
    const n = rangkai(g, menit, [kejadian(dua[0]), MAKAN, kejadian(dua[1])].map((f) => (lanjut) => f(g, k, lanjut)), () => pulang(g, k)); return { ...n, baris: [...awal, ...n.baris] };
  };
  return { baris: [['layar', pertama ? `Hari pertama di ${L.perusahaan}. Kali ini kantornya sungguhan, bukan penipuan.` : `${L.perusahaan}. Waktunya bekerja.`], ...(pertama && L.id === 'kontrak' ? [['hrd', 'Ijazah aslinya kami simpan dulu, ya. Dikembalikan kalau kontrakmu selesai.']] : [])], pilihan: [{ t: `Absen dan kerja sampai jam ${KANTOR.jam[1]}.00`, kunci: tolakMasuk(g), aksi: mulai }, { t: 'Belum' }] };
}
/** Sehari kerja yang tidak dimainkan, untuk hari yang dilewati: gajinya terkumpul seperti biasa. */
export function masukRingkas(g) {
  const k = g.s.kantor.kerja, komisi = k.id === 'sales' ? acakDari(g, [0, 0, 50, 100, 250]) : 0; k.masuk = g.s.hari; k.kali++; k.tunggak += k.gaji + komisi; k.bersih++; if (k.bersih >= KANTOR.sp.hangusHariKerja && k.sp) k.sp = 0;
}
function pulang(g, k) {
  const s = g.s, K = KANTOR.kinerja, kerja = k.kerja, L = lowongan(kerja.id), komisi = L.id === 'sales' ? acakDari(g, [0, 0, 50, 100, 250]) : 0, baris = []; if (k.lembur) g.lewat(k.lembur); g.lelah(22); kerja.tunggak += kerja.gaji + komisi; kerja.bersih++;
  if (kerja.bersih >= KANTOR.sp.hangusHariKerja && kerja.sp) { kerja.sp = 0; baris.push(['hrd', 'Kerjamu membaik, jadi surat peringatanmu saya hapus.']); }
  if (L.id === 'sales') baris.push(['layar', komisi ? `Ada yang membeli polis. Komisimu ${rp(komisi)}. Tapi dia tanda tangan tanpa membaca isinya.` : 'Tiga puluh telepon. Dua puluh delapan menutup, satu ibumu, satu menawarkan asuransi juga.']);
  if (k.naik || !kerja.naik && kerja.kinerja >= K.naikGaji && kerja.kali >= K.hariKerja) { kerja.naik = true; kerja.gaji = Math.round(kerja.gaji * (1 + K.naik)); baris.push(['bos', `Gajimu naik jadi ${rp(kerja.gaji)} sehari. Jangan bilang yang lain. Mereka sudah tahu.`]); }
  if (kerja.kinerja <= 0) { kerja.kinerja = 2; beriSP(g, 'Kinerja'); }
  if (g.s.kantor.kerja && s.hari >= KANTOR.phk.mulaiHari && g.acak() < KANTOR.phk.peluang) { const n = kerja.gaji * KANTOR.phk.pesangonHari; keluar(g); g.dapat(n, 'Pesangon'); return { baris: [...baris, ['hrd', 'Perusahaan sedang merampingkan diri. Maaf, kamu kami berhentikan.'], ['layar', `Pesangonnya ${rp(n)}, dua hari gaji. Kardusnya disediakan.`]] }; }
  const cair = gajian(g, true); baris.push(['layar', cair ? `Ponselmu berbunyi. Gajimu masuk, ${rp(cair)}. Hari gajian!` : g.s.kantor.kerja ? `Jam ${Math.floor(g.jam())}.00. Gaji terkumpul ${rp(Math.max(0, kerja.tunggak))}, cair ${kapanGajian(kerja.id)}.` : 'Kamu sudah dipecat.']);
  return { tempat: 'kantor', baris };
}
export const kapanGajian = (id) => (lowongan(id).gajian === 'Jumat' ? 'tiap Jumat sore' : 'tanggal 25');
/** Cairkan gaji kalau ini harinya. Yang hari itu tidak masuk tetap dibayar sore harinya. */
export function gajian(g, pulangKerja = false) {
  const s = g.s, k = s.kantor.kerja; if (!k || k.tunggak <= 0 || !(lowongan(k.id).gajian === 'Jumat' ? s.hari % 7 === 5 : s.hari === 25) || !pulangKerja && g.jam() < 17.2) return 0;
  const n = k.tunggak; k.tunggak = 0; g.dapat(n, `Gaji ${lowongan(k.id).perusahaan}`); return n;
}
function keluar(g) { const K = g.s.kantor, k = K.kerja; if (k.tunggak > 0) g.dapat(k.tunggak, 'Gaji terakhir'); K.kerja = null; }
export function undurDiri(g) { keluar(g); g.lewat(10); }
/** Surat peringatan. Yang ketiga berarti dipecat; gaji yang sudah terkumpul tetap dibayar. */
export function beriSP(g, sebab) {
  const s = g.s, K = s.kantor, k = K.kerja; if (!k) return; k.sp++; k.bersih = 0; k.kinerja = Math.max(1, k.kinerja - 2); if (k.sp === 2) k.tunggak = Math.max(0, k.tunggak - k.gaji); g.kabar(`Surat peringatan ${k.sp}: ${sebab.toLowerCase()}`, 'buruk');
  const malam = g.jam() > 18; kirim(s, 'hrd', s.hari + (malam ? 1 : 0), malam ? 7.5 : g.jam(), `${lowongan(k.id).perusahaan}: ${sebab === 'Bolos' ? SP[k.sp - 1] : SP[k.sp - 1].replace('Anda tidak hadir tanpa kabar', sebab)}`); if (k.sp >= KANTOR.sp.maks) { K.dipecat++; K.lamar[k.id] = { hari: s.hari, status: 'dipecat' }; keluar(g); }
}
/** Malam hari kerja: yang tidak masuk tanpa izin dapat surat. */
export function tutupHari(g) {
  const s = g.s, K = s.kantor; for (const [id, l] of Object.entries(K.lamar)) if (['kirim', 'panggil'].includes(l.status) && l.janji?.[0] <= s.hari) { l.status = 'lewat'; K.surat = K.surat.filter((m) => m.aksi?.panggil !== id); kirim(s, 'hrd', s.hari + 1, 8, 'Kami menunggu Anda sampai pukul empat. Posisinya kami berikan ke orang lain.'); }
  gajian(g, true); if (harusMasuk(s)) beriSP(g, 'Bolos');
}

// ---- izin ----------------------------------------------------------------------------------
export function takBisaIzin(g) { const s = g.s, k = s.kantor.kerja; return !harusMasuk(s) ? 'Hari ini tidak perlu izin' : k.izin.length >= KANTOR.izin.maks ? 'Jatah izinmu habis' : g.jam() >= KANTOR.izin.sebelumJam && 'Izin harus sebelum jam 08.00'; }
/** surat: pakai surat klinik. Yang sehat tapi mengaku sakit bisa ketahuan. Mengembalikan true kalau izinnya diterima. */
export function izin(g, surat) {
  const s = g.s, k = s.kantor.kerja, sakit = s.sehat < 5; if (takBisaIzin(g)) return false; if (surat) { g.bayar(KANTOR.suratSakit.harga, 'Surat klinik'); g.lewat(KANTOR.suratSakit.menit); if (!sakit) s.jejakKotor++; }
  k.izin.push(s.hari); if (!surat && !sakit && g.acak() < KANTOR.izin.bohongKetahuan) { beriSP(g, 'Mengaku sakit, terlihat di warung'); return false; } return true;
}
// ---- ijazah yang ditahan -------------------------------------------------------------------
export function ambilIjazah(g, tebus) {
  const s = g.s, K = s.kantor; if (!K.ijazah || K.kerja) return false; if (tebus) g.bayar(KANTOR.ijazah.tebus, 'Tebus ijazah sendiri'); else { g.lewat(90); if (K.ijazah.lapor === null) { K.ijazah.lapor = s.hari; return false; } if (s.hari - K.ijazah.lapor < KANTOR.ijazah.laporHari) return false; }
  K.ijazah = null; g.ambil('ijazah'); return true;
}

// ---- yang bisa didatangi, dan kalimat tujuan -------------------------------------------------
export function titikKantor(g) {
  const s = g.s, j = g.jam(), l = [], w = janjiHari(g), dasar = { di: DI_KANTOR, r: 3, siapa: 'hrd', wajib: true };
  if (w && j >= 7) l.push({ ...dasar, id: 'wawancara', nama: 'Wawancara kerja', node: wawancara }); else if (harusMasuk(s) && j >= 7 && j < 12) l.push({ ...dasar, id: 'kantor', nama: 'Masuk kantor', node: masuk });
  return l;
}
export function tujuanKantor(g) {
  const s = g.s, j = g.jam(), w = janjiHari(g), k = s.kantor.kerja; if (w) return `Wawancara jam ${jamTeks(w[1].jam)} di ruko, Jalan Raya. Pakai baju yang rapi`;
  if (harusMasuk(s) && j < 12) return j < KANTOR.jam[0] ? 'Masuk kantor sebelum jam 08.00. Kantornya di ruko, Jalan Raya' : 'Kamu telat. Masuk kantor sebelum jam 12.00, atau dianggap bolos';
  return k && s.hari < k.mulai && j >= 17 ? `Mulai kerja hari ke-${k.mulai}, jam 08.00. Tidur jangan kemalaman` : null;
}
export function ingatKantor(g) {
  const s = g.s, K = s.kantor, k = K.kerja; return [k?.masuk === s.hari && k.kali === 1 && 'Hari pertamamu kerja kantoran. Sekarang kamu tidak perlu bohong ke Ibu.', k && hariKerja(s.hari) && s.hari >= k.mulai && k.masuk !== s.hari && !k.izin.includes(s.hari) && `Kamu tidak masuk kantor tanpa izin, dan mendapat surat peringatan ke-${k.sp}.`, K.lamar[Object.keys(K.lamar).find((i) => K.lamar[i].status === 'dipecat' && K.lamar[i].hari === s.hari)] && 'Kamu dipecat dari kantor hari ini.', K.ijazah && !k && 'Ijazahmu masih ditahan kantor lamamu.'];
}
