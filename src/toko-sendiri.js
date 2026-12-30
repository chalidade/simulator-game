// Membeli toko di pinggir jalan dan menjalankannya. Tidak tahu apa-apa soal tampilan. Pintunya di tetangga-data.js, angkanya di sini.
// Yang diputuskan pemain: siapa yang menjaga, harga, dan stok. Yang ditinggal begitu saja tetap terjadi sesuatu, tapi tidak pernah mengakhiri permainan. Tiga hari main tidak diurus: tokonya bangkrut.
import { rp } from './data.js';
import { catatRantai } from './rantai.js';
import { kocok, rangkai, tidakBisa } from './shift.js';
import { ingatan, rupaToko } from './tetangga-data.js';
import { TUMBUH } from './usaha-tumbuh.js';

const layar = (t) => ['layar', t], bulat = (n) => Math.round(n / 5) * 5;
/** Harga beli tiap toko, ribu rupiah, urutannya sama dengan TOKO di kota.js. 0: tidak dijual. */
export const HARGA_TOKO = [1900, 2600, 1600, 2900, 2200, 2100, 1800, 1700, 0, 3200, 1500, 0, 3400, 2000, 1500, 2300, 3900, 2700, 2400, 2100, 3600, 0, 2500, 2200];
export const ATUR_TOKO = { paling: 2, muka: .5, bunga: 1.1, tempo: 14, potong: .6, stok: 5, hargaStok: .1, hasil: [.07, .15], sendiri: .1, jam: 4, lelah: 18, jual: .6, sial: { lama: .04, murah: .16 }, upah: { lama: 80, murah: 50 }, balas: .3 };
export const ALASAN = ['Saya mau pulang kampung. Di sini saya kaya utang, di sana saya kaya saudara.', 'Anak saya minta saya berhenti. Katanya, Bapak sudah tua. Padahal yang tua itu etalasenya.', 'Saya kena pinjaman SenyumCash. Kalau toko ini tidak saya jual, mereka yang mengambil.', 'Punggung saya sudah tidak kuat. Tokonya masih kuat, asal ada yang menjaga.', 'Istri saya sakit, dan rumah sakitnya minta uang di depan.'];
/** Penjaga toko perempuan menyebut dirinya Ibu, dan yang sakit suaminya. */
export const alasan = (i, n) => { const t = ALASAN[i % ALASAN.length]; return rupaToko(n) === 'p' ? t.replace('Bapak', 'Ibu').replace('Istri', 'Suami') : t; };
const A = ATUR_TOKO, PEGAWAI = ['Bu Nur', 'Mas Tejo', 'Mbak Rina', 'Pak Darto'];
export const HARGA_JUAL = { murah: { nama: 'Murah', kali: .85 }, pas: { nama: 'Biasa', kali: 1 }, mahal: { nama: 'Mahal', kali: 1.25 } };
export const tokomu = (g) => (g.s.tokoku ??= {});
export const punyaToko = (g, i) => g.s.tokoku?.[i] ?? null;
/** Nilai semua toko kalau dijual sekarang, dikurangi sisa cicilannya. */
export const nilaiToko = (g) => Object.values(g.s.tokoku ?? {}).reduce((n, t) => n + Math.max(0, t.harga * A.jual - t.sisa), 0);
export const hargaStok = (t) => bulat(t.harga * A.hargaStok);
const hargaBeli = (g, i, n) => bulat(HARGA_TOKO[n] * (ingatan(g, i).jasa >= 2 ? .9 : 1));

/** Pilihan di dalam toko orang lain, atau null. */
export function tawarToko(g, i, n, nama) {
  if (!HARGA_TOKO[n]) return null; const q = ingatan(g, i), banyak = Object.keys(g.s.tokoku ?? {}).length;
  return { t: 'Tanya apakah tokonya dijual', kunci: banyak >= A.paling && 'Kamu sudah punya dua toko. Badanmu cuma satu', aksi: () => {
    if (q.kenal < 2 && !q.jasa) return { baris: [['penjagatoko', 'Dijual? Mungkin. Tapi saya tidak menjual ke orang yang baru saya lihat hari ini.'], layar('Datang lagi besok, atau bantu dia bekerja dulu. Dia ingin mengenalmu.')] };
    const harga = hargaBeli(g, i, n), muka = bulat(harga * A.muka), sisa = bulat((harga - muka) * A.bunga), buron = g.s.buron && 'Wajahmu ada di grup warga', beli = (bayar, utang) => () => { g.bayar(bayar, `Beli ${nama}`); tokomu(g)[i] = { n, nama, harga, sisa: utang, hari: g.s.hari, stok: 2, jual: 'pas', jaga: null, pegawai: PEGAWAI[i % PEGAWAI.length], jagaHari: 0, kabar: null, hasil: 0 }; if (!('toko_beli' in (g.s.rantai ?? {}))) catatRantai(g, 'toko_beli', 0); g.dispatchEvent(new Event('tokoku'));
      return { baris: [['penjagatoko', 'Ini kuncinya. Gemboknya agak macet, harus diangkat sedikit. Saya sudah hafal, sekarang giliran kamu.'], layar(`${nama} sekarang milikmu. Stoknya masih cukup untuk dua hari.`), ...(utang ? [layar(`Sisa cicilannya ${rp(utang)}, dipotong dari hasil toko. Kalau belum lunas dalam ${A.tempo} hari, tokonya kembali ke pemilik lama.`)] : [])], pilihan: pegawainya(g, i) }; };
    return { baris: [['penjagatoko', alasan(i, n)], ['penjagatoko', `${rp(harga)}, sudah termasuk isinya.${q.jasa >= 2 ? ' Itu harga khusus, karena kamu pernah membantu saya.' : ''}`]], pilihan: [
      { t: 'Beli lunas', harga, kunci: buron, aksi: beli(harga, 0) }, { t: `Bayar separuh dulu, sisanya ${rp(sisa)} dicicil`, harga: muka, kunci: buron, aksi: beli(muka, sisa) }, { t: 'Belum sekarang' }] };
  } };
}
const pegawainya = (g, i) => { const t = tokomu(g)[i], pilih = (jaga, kata) => () => { const dulu = t.jaga; t.jaga = jaga; if (jaga === 'murah' && dulu !== 'murah') g.namaBaik(-1); return { baris: [kata] }; }; return [
  { t: `Pertahankan ${t.pegawai}, upah ${rp(A.upah.lama)} sehari`, aksi: pilih('lama', layar(`${t.pegawai} sudah delapan tahun di toko ini. Dia memegang tanganmu lama sekali.`)) },
  { t: `Cari pegawai yang lebih murah, ${rp(A.upah.murah)} sehari`, aksi: pilih('murah', layar(`${t.pegawai} mengemasi barangnya dalam satu kantong plastik. Penggantinya datang sore itu juga, dan belum hafal harga.`)) },
  { t: 'Tidak pakai pegawai, saya jaga sendiri', aksi: pilih(null, layar(`Kamu akan menjaga toko ini sendiri. Di hari kamu tidak datang, tokonya tutup. ${t.pegawai} bilang dia mengerti.`)) }]; };

// ---- yang terjadi selagi menjaga sendiri ----
const BON = (g, k, lanjut) => ({ baris: [['pembeli', 'Catat dulu, ya. Suami saya gajian tanggal satu. Tanggal satu bulan apa, saya belum tahu.']], pilihan: [
  { t: 'Boleh, saya catat', jalur: 'baik', aksi: () => { k.hasil -= 20; g.namaBaik(1); return lanjut([['pembeli', 'Terima kasih. Nama saya tulis yang jelas, supaya saya malu kalau lupa.']]); } },
  { t: 'Maaf, harus bayar sekarang', aksi: () => { k.hasil += 10; return lanjut([layar('Dia mengembalikan separuh belanjaannya, dan membayar sisanya dengan uang receh.')]); } }] });
const PUNGLI = (g, k, lanjut) => ({ baris: [['preman', 'Pemilik baru, ya? Uang perkenalan dulu, 40 ribu.']], pilihan: [
  { t: 'Bayar', aksi: () => { k.hasil -= 40; return lanjut([['preman', 'Nah, begini kan enak. Minggu depan kita kenalan lagi.']]); } },
  { t: 'Tolak, dan panggil tetangga', aksi: () => { if (g.s.nama >= 5) { g.namaBaik(1); return lanjut([layar('Tiga pemilik toko keluar membawa sapu. Tidak ada yang bicara. Orang itu pergi.')]); } k.hasil -= 55; return lanjut([layar('Tidak ada yang keluar. Mereka belum mengenalmu. Etalasemu retak kena tendangan.')]); } }] });
const PALSU = (g, k, lanjut) => ({ baris: [layar('Uang seratus ribu dari pembeli terasa licin. Gambarnya sedikit miring.')], pilihan: [
  { t: 'Kembalikan, minta uang lain', aksi: () => lanjut([['pembeli', 'Palsu? (memeriksanya lama) Berarti gaji saya kemarin juga palsu.']]) },
  { t: 'Terima, lalu pakai untuk kembalian orang lain', jalur: 'gelap', aksi: () => { k.hasil += 40; g.s.jejakKotor += 2; return lanjut([layar('Uangnya berpindah ke seorang kakek yang tidak memeriksanya. Dia bilang terima kasih.')]); } },
  { t: 'Terima, dan simpan sebagai kerugian', jalur: 'baik', aksi: () => { k.hasil -= 60; return lanjut([layar('Kamu menyobeknya di depan pembeli itu. Dia menunduk, lalu pelan-pelan mengembalikan barangnya.')]); } }] });
const PEMILIK = (g, k, lanjut) => ({ baris: [layar('Pemilik lama berdiri di seberang jalan, memandangi tokonya. Dia mengira kamu tidak melihat.')], pilihan: [
  { t: 'Ajak dia duduk di dalam', jalur: 'baik', aksi: () => { k.hasil += 25; return lanjut([['penjagatoko', 'Rak itu saya pasang sendiri, miring. (tertawa) Pelanggan tua pasti mencari saya. Nanti saya kenalkan kamu.'], layar('Tiga pelanggan lama mampir karena melihat dia di dalam.')]); } },
  { t: 'Biarkan saja', aksi: () => lanjut([layar('Waktu kamu menoleh lagi, dia sudah pergi.')]) }] });
const RAMAI = (g, k, lanjut) => ({ baris: [layar('Enam orang datang bersamaan. Semuanya bilang cuma sebentar.')], pilihan: [
  { t: 'Layani satu per satu sesuai antrean', aksi: () => { k.hasil += 15; return lanjut([layar('Dua orang pergi, tapi tidak ada yang marah.')]); } },
  { t: 'Dahulukan yang belanjanya paling banyak', aksi: () => { k.hasil += 40; g.namaBaik(-1); return lanjut([['pembeli', 'Saya datang duluan, cuma beli satu. Lain kali saya beli di sebelah.']]); } }] });
export const KARTU_TOKO = [BON, PUNGLI, PALSU, PEMILIK, RAMAI];

function setor(g, t, n) { // cicilan dipotong dari hasilnya, dan hanya dari yang benar-benar masuk
  const potong = Math.min(t.sisa, Math.round(Math.max(0, n) * A.potong)); t.sisa -= potong; t.hasil += n - potong; g.hasilUsaha(n - potong, `Hasil ${t.nama}`); return potong;
}
function jaga(g, t) {
  const k = { hasil: t.harga * A.sendiri * HARGA_JUAL[t.jual].kali + Math.min(30, g.s.nama * 3) + Math.floor(g.acak() * 40) }; t.jagaHari = g.s.hari; t.stok--;
  return rangkai(g, A.jam * 20, kocok(g, KARTU_TOKO).slice(0, 3).map((f) => (lanjut) => { const n = f(g, k, lanjut); return { ...n, pilihan: n.pilihan.map((o) => ({ ...o, kegiatan: 'layani' })) }; }), () => { g.lelah(A.lelah); const n = Math.max(0, bulat(k.hasil)), potong = setor(g, t, n); return { baris: [layar(`Hasil toko hari ini ${rp(n)}.${potong ? ` ${rp(potong)} dipakai membayar cicilan. ${t.sisa ? `Sisanya ${rp(t.sisa)}.` : 'Cicilannya lunas. Toko ini sepenuhnya milikmu.'}` : ''}`)] }; });
}

/** Di dalam toko sendiri. */
export function tokoku(g, i) {
  const t = tokomu(g)[i], jam = g.jam(), kabar = t.kabar, sudah = t.jagaHari === g.s.hari, stok = hargaStok(t); t.kabar = null;
  const keadaan = `Stok cukup untuk ${t.stok} hari. ${t.jaga === 'lama' ? `${t.pegawai} yang menjaga.` : t.jaga ? 'Pegawai barumu yang menjaga.' : 'Tidak ada pegawai.'} Harga: ${HARGA_JUAL[t.jual].nama.toLowerCase()}.${t.sisa ? ` Sisa cicilan ${rp(t.sisa)}, paling lambat hari ke-${t.hari + A.tempo}.` : ''}`;
  return { baris: [...(kabar ? [layar(kabar)] : []), layar(`${t.nama}, tokomu. ${keadaan}`)], pilihan: [
    { t: `Jaga toko sendiri, ${A.jam} jam`, kunci: sudah ? 'Hari ini sudah' : t.stok <= 0 ? 'Stoknya habis. Belanja dulu' : tidakBisa(g, 0, 'gerobak') || (jam < 6 || jam > 18) && 'Jaga toko bisa dari jam enam pagi sampai jam enam sore', aksi: () => jaga(g, t) },
    { t: `Belanja stok untuk ${A.stok} hari`, harga: stok, kunci: t.stok >= 5 && 'Gudangnya penuh', aksi: () => { g.bayar(stok, `Stok ${t.nama}`); t.stok += A.stok; g.lewat(30); return { baris: [layar(`Raknya penuh lagi. Stok sekarang cukup untuk ${t.stok} hari.`)] }; } },
    { t: 'Atur pegawai', aksi: () => ({ baris: [layar('Siapa yang menjaga toko waktu kamu tidak ada?')], pilihan: [...pegawainya(g, i), { t: 'Tidak jadi' }] }) },
    { t: 'Atur harga', aksi: () => ({ baris: [layar('Harga murah disukai warga, harga mahal menambah uang tapi membuat orang mengeluh.')], pilihan: Object.entries(HARGA_JUAL).map(([id, H]) => ({ t: H.nama, kunci: t.jual === id && 'Sedang dipakai', aksi: () => { t.jual = id; return { baris: [layar(`Label harga di semua rak sudah diganti. Sekarang harganya ${H.nama.toLowerCase()}.`)] }; } })) }) },
    { t: 'Jual toko ini', aksi: () => { const n = Math.max(0, bulat(t.harga * A.jual) - t.sisa); return { baris: [layar(`Ada yang mau membelinya ${rp(bulat(t.harga * A.jual))}.${t.sisa ? ` Dipotong sisa cicilan, kamu menerima ${rp(n)}.` : ''}`)], pilihan: [{ t: `Jual, terima ${rp(n)}`, aksi: () => { delete tokomu(g)[i]; if (n) g.dapat(n, `Jual ${t.nama}`); g.dispatchEvent(new Event('tokoku')); return { baris: [layar('Kamu menyerahkan kuncinya. Gemboknya masih macet, dan kamu lupa memberi tahu.')] }; } }, { t: 'Tidak jadi' }] }; } },
    { t: 'Pergi' }] };
}

/** Malam: tiap toko yang dijaga pegawai menyetor hasilnya. Dipanggil dari Hari.tamat. */
export function tokoMalam(g) {
  const s = g.s; for (const [i, t] of Object.entries(s.tokoku ?? {})) {
    const H = HARGA_JUAL[t.jual], diurus = t.jagaHari === s.hari || !!t.jaga && t.stok > 0;
    if (t.jagaHari !== s.hari) {
      if (!t.jaga) t.kabar = 'Kemarin tokonya tutup. Ada kertas terselip di pintu: “Kok tutup? Saya mau beli.”';
      else if (t.stok <= 0) { const upah = A.upah[t.jaga]; g.bayar(upah, `Upah pegawai ${t.nama}`, 'wajib'); t.hasil -= upah; t.kabar = `Raknya kosong, jadi tidak ada yang terjual. Upah pegawai ${rp(upah)} tetap kamu bayar.`; }
      else {
        const upah = A.upah[t.jaga], kotor = bulat(t.harga * (A.hasil[0] + g.acak() * (A.hasil[1] - A.hasil[0])) * H.kali), n = kotor - upah; t.stok--;
        if (g.acak() < A.sial[t.jaga]) { const rugi = bulat(t.harga * .05); g.bayar(rugi, `Rugi ${t.nama}`, 'wajib'); t.hasil -= rugi; t.kabar = t.jaga === 'murah' ? `Pegawai barumu membawa pulang isi laci, ${rp(rugi)}. Kertasnya bertuliskan: “Upah saya segini, jadi saya ambil sisanya.”` : `Atapnya bocor dan sebagian barang rusak. Rugi ${rp(rugi)}. ${t.pegawai} menyelamatkan sisanya sampai basah kuyup.`; }
        else { const potong = setor(g, t, n); t.kabar = `Kemarin terjual ${rp(kotor)}, upah pegawai ${rp(upah)}.${potong ? ` ${rp(potong)} dipakai membayar cicilan.` : ''}${t.stok <= 0 ? ' Stoknya sekarang habis.' : ''}`; }
      }
    } else t.kabar = null;
    // yang pernah masuk ke rumah orang, suatu malam giliran tokonya
    if (s.rampok?.jumlah && !s.rampok.balas && g.acak() < A.balas) { const rugi = bulat(t.harga * .08); s.rampok.balas = s.hari; g.bayar(rugi, `${t.nama} kemalingan`, 'wajib'); t.hasil -= rugi; t.kabar = `Tokomu kemalingan, ruginya ${rp(rugi)}. Kuncinya dibuka pelan-pelan tanpa dirusak, persis caramu waktu masuk ke rumah orang.`; }
    if (t.jual === 'murah' && (s.hari - t.hari) % 3 === 2 && (t.jaga || t.jagaHari === s.hari)) g.namaBaik(1); if (t.jual === 'mahal' && g.acak() < .25 && (t.jaga || t.jagaHari === s.hari)) g.namaBaik(-1);
    if (diurus || s.hari === t.hari) t.abai = 0;
    else if (!g.melompat) {
      t.abai = (t.abai ?? 0) + 1; const kirim = (teks) => s.kantor.surat.push({ dari: 'penjagatoko', hari: s.hari + 1, jam: 7, teks });
      if (t.abai >= TUMBUH.abai) { const n = Math.max(0, bulat(t.harga * TUMBUH.sisa) - t.sisa); delete s.tokoku[i]; if (n) g.dapat(n, `Sisa ${t.nama}`); g.namaBaik(-1); kirim(`${t.nama} bangkrut. Tiga hari tidak diurus, dan pelanggannya habis.${n ? ` Barang sisanya laku ${rp(n)}.` : ''}`); g.dispatchEvent(new Event('tokoku')); continue; }
      kirim(t.abai === 1 ? `${t.nama} kemarin tidak jualan. Buka tokonya, atau isi stoknya kalau ada pegawai.` : `${t.nama} sudah dua hari tidak jualan. Kalau hari ini tidak diurus juga, tokonya bangkrut.`);
    }
    if (t.sisa > 0 && s.hari >= t.hari + A.tempo) { delete s.tokoku[i]; s.kantor.surat.push({ dari: 'penjagatoko', hari: s.hari + 1, jam: 8, teks: `Maaf, sudah ${A.tempo} hari dan cicilan ${t.nama} belum lunas. Tokonya saya ambil lagi sesuai perjanjian. Saya juga sedih. Uang muka yang kamu bayar sudah saya pakai.` }); g.dispatchEvent(new Event('tokoku')); }
  }
}
