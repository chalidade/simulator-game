import { MAHIR, PENGARUH, awalMahir, tingkatMahir } from './mahir.js';
import { awalMisi } from './misi-data.js';
import { siapMenolong } from './kebakaran-data.js';
import { kreditMalam, lapakMalam } from './usaha-besar.js';
import { armadaMalam, bagiModal, catatOrder, kaliJeda, kaliTarif, karierAwal, langgananBerikut, pesananLangganan, pindahKarier } from './jenjang.js';
import { bebanMalam } from './beban.js';
import { gabungGelap, gelapAwal, gelapMalam, ibuDiam } from './gelap.js';
import { tokoMalam } from './toko-sendiri.js';
import { kaliUsaha, kataCicil, nilaiJual, penjaganya, setorUsaha, upahnya, usahaPagi, usahaTutup } from './usaha-tumbuh.js';
import { BAJU, TULISAN } from './baju.js';
import { sesudahSalat } from './salat-data.js';
import { pagiGadai } from './tetangga-data.js';
import { ADEGAN, ATUR, BARANG, KEJADIAN, KOPER_AWAL, ORANG, PESANAN, daftarPesanan, kataKendaraan, nomorMobil, parkiran, rp } from './data.js';
import { PESAN, cariPesan } from './ponsel-data.js';
import { PESAN_SUARA } from './pesan-suara.js';
import { RUMAH, punya } from './rumah.js';
import { PERABOT } from './rumah-data.js';
import { gajian, kantorAwal, suratSampai, tujuanKantor, tutupHari } from './kantor.js';
import { tentukan, tutupBabak } from './babak.js';
import { bosKalah, bosMencari, dilirikBos, tetapMalam } from './jalan.js';
import { hargaCuci, hargaUdin, naikSewaIda, nasibPagi, setoranYanto } from './nasib-warga.js';
import { CERITA, HARI_TERAKHIR, TEMPO, kenalUtang, tujuanCerita } from './cerita.js';
import { EFEK, kampungPagi, tidurNyenyak } from './asal.js';
import { siapkanGantung } from './gantung.js';
import { titikJejak } from './bapak.js';
import { ajakMisi } from './giring.js';
import { catatRantai, rantaiPagi } from './rantai.js';
import { lokasi, rute } from './peta.js';
import { cekNarik, kerjaMilik, masihCicil, milikAwal, pindahCicilan, pinggirkan } from './milik.js';

const jepit = (x, a, b) => Math.min(b, Math.max(a, x));

export const VERSI = 2;
export const awal = () => ({
  versi: VERSI, hari: 1, uangPagi: ATUR.uang, cerita: {}, kemarin: {}, sudah: [], ibu: null, asal: null, menit:   // asal: pilihan di video pembuka, lihat asal.js; cerita: lihat cerita.js; kemarin: yang dibicarakan orang hari ini; sudah: kejadian dan momen dari hari-hari sebelumnya
    ATUR.mulaiJam * 60, uang: ATUR.uang, sehat: ATUR.sehat, nama: ATUR.namaBaik, tenaga: ATUR.tenaga,
  makan: 0, utang: [], koper: [...KOPER_AWAL], catatan: [],
  dekat: { tini: 1, ida: 0, yanto: 0, kakek: 0, dodi: 0 }, obrolan: {}, disapa: {}, tanda: {},
  sewa: { status: 'belum', bayar: 0 },          // belum | jalan | lunas | tempo | utang
  antar: null, antarKe: 0, antarBuka: 0,
  motor: { ada: false, x: -6.3, z: 4.6, h: Math.PI / 2 }, motorKe: 0, bensin: ATUR.bensinAwal,
  ojek: null, ojekKe: 0, ojekBuka: 0, narik: 0, dilewati: 0, bintang: [],   // ojek: { jenis: ojek | taksi | becak, i, tahap: tawar | jemput | antar, mulai, batas, goyang }
  sewaan: null, pakaiSewa: false, pesananKe: { taksi: 0, becak: 0 },   // sewaan: { jenis: mobil | becak, x, z, h, bensin, narik, penyok }
  karier: karierAwal(),   // jenjang ojek, lihat jenjang.js, tidak dikosongkan waktu ganti hari
  gelap: gelapAwal(), beban: null,   // jenjang jalan gelap, lihat gelap.js, tidak dikosongkan waktu ganti hari
  milik: milikAwal(), pakaiMilik: null, narikSendiri: null,   // milik: kendaraan yang dibeli, lihat milik.js, tidak dikosongkan waktu ganti hari; pakaiMilik: jenis yang sedang dinaiki; narikSendiri: jenis yang dipakai bekerja hari ini
  tabrak: { tolong: 0, damai: 0, lari: 0, senggol: 0, tunda: null },   // tunda: { saksi, id } selama korbannya masih di jalan
  curian: null, pakaiCuri: false, hilang: [],   // curian: { i, x, z, h, asal, bensin, lapor, dicari, curiga }; hilang: nomor motor parkir yang tidak di tempatnya
  maling: { dicuri: 0, tertangkap: 0, dijual: 0, dikembalikan: 0, dikenali: false, hasil: 0, korban: [], motor: [] },   // motor: { i, akhir: dijual | kembali | tertangkap | ditinggal, ganti }, dipakai hari-hari berikutnya
  jahat: { pukul: 0, palak: 0, rampas: 0, hasil: 0, kantor: 0, korban: [] }, musuh: {}, ditangkap: 0,   // korban: { siapa, terlihat, uang, diganti }; ditangkap: semua kasus dihitung bersama
    // musuh: warga bernama yang pernah dipukul
  preman: { selesai: {}, menang: 0, kalah: 0, dendam: null },   // selesai: tempat ke lawan | kalah | bayar | lewat | lari; dendam: menit teman-temannya datang
  shift: { toko: false, stand: false, jualan: 0, laku: 0 }, jualan: null, acak: { muncul: 0, hasil: {}, baik: 0, buka: 420 },   // acak: kejadian di jalan; hasil: id ke nomor pilihan, -1 kalau dilewati
  lirik: { n: 0, pada: 0, curiga: 0 }, reda: 0, ganti: 0,   // lirik.n: 1 dilirik, 2 dicari warga, 3 dicari hansip; tingkat 4 dan 5 ada di buron. reda: menit menuju turun satu tingkat, lihat #mereda. ganti: baju lain dipakai sampai menit ini
  baju: { pakai: 'hitam', lama: {}, kotor: [], teks: 0, klub: 0 },   // lama: id ke jumlah hari dipakai sejak dicuci; yang tidak dipakai ada di koper
  usaha: { jenis: null, tempat: 'gang', izin: null, harga: 'tetap', bon: [], buku: {}, buka: false, upah: 1, kabar: null, tingkat: 1, merek: null, modal: 350, langganan: 25, abai: 0, bahan: 0, sejak: 0, cicil: 0, cicilSejak: 0, pegawai: null, jatah: 0, saing: null, saingSampai: null, bantu: 0, ganggu: {}, tawar: null, bangkrut: 0 },   // izin: null | hari antre pertama | 'ada'; bon: [hari, jumlah]; buku: hari ke hasil; buka: false | sendiri | titip | tutup; sisanya di usaha-tumbuh.js
  rumah: { id: 1, sejak: 1, nunggak: 0, usir: 0, tawar: 0, milik: null },   // lihat rumah.js; nunggak: minggu sewa yang belum dibayar; milik: { dibayar, sisa, perabot } kalau rumahnya dibeli; usir: hari kuncinya diganti
  kantor: kantorAwal(),      // lihat kantor.js
  lapak: { jenis: null, buka: false, upah: 1, kabar: null, abai: 0, sejak: 0 }, kredit: { ada: null, rusak: null, diam: null },   // ada: hari diambil; diam: sampai hari ke berapa motornya tidak jalan
  pinjol: null,   // { hari, untuk: usaha | hidup, kali }; sisa utangnya ada di daftar utang
  titip: null,   // titipan kurir: { id, tiba, datang, di }; di: tempat kurirnya berdiri, lihat jajanan.js
  atap: [], burung: null, pesan: [], tuju: null, momen: { hari: 0, temu: {} },   // pesan: { id, hari, menit, balas, baca }; tuju: tempat yang dipilih di peta; momen: hari terakhir muncul, dan id ke nomor pilihan
  mahir: awalMahir(),   // lihat mahir.js
  misi: awalMisi(),   // lihat misi-data.js
  radio: 1,   // nomor stasiun, 0 mati
  dibantu: {},   // dibantu: id ke nomor pilihan, tidak pernah dikosongkan; jualan: { sisa, laku, mahal, razia }
  buron: null, buronPada: null,   // buron: { curiga }; buronPada: menit namamu sampai ke polisi
  jejakKotor: 0,                // yang sungguh dilakukan; nama baik adalah yang diketahui orang
  kejadian: 0, hantu: true, tamat: false, ending: null,   // ending: kunci di ENDING, babak.js
});

/** Kepada siapa kekurangannya dicatat. */
const KASBON = { Bensin: 'Kasbon SPBU', 'Bensin eceran': 'Kasbon bensin eceran', 'Titip kurir': 'Kasbon kurir', 'Ongkos bis': 'Kasbon kernet bis', 'Ongkos angkot': 'Kasbon sopir angkot', 'Ongkos becak': 'Kasbon abang becak', 'Nasi goreng': 'Kasbon nasi goreng', 'Fotokopi dan meterai': 'Kasbon tukang fotokopi' };
export const PINJOL = 'SenyumCash';

/** Aturan hari: jam, uang, koper, tagihan. Tidak tahu apa-apa soal tampilan. */
export class Hari extends EventTarget {
  constructor(simpanan) { super(); const a = awal(); this.s = { ...a, ...simpanan, maling: { ...a.maling, ...simpanan?.maling }, misi: { ...a.misi, ...simpanan?.misi }, mahir: { ...a.mahir, ...simpanan?.mahir }, jahat: { ...a.jahat, ...simpanan?.jahat }, preman: { ...a.preman, ...simpanan?.preman }, tabrak: { ...a.tabrak, ...simpanan?.tabrak }, shift: { ...a.shift, ...simpanan?.shift }, acak: { ...a.acak, ...simpanan?.acak }, momen: { ...a.momen, ...simpanan?.momen }, lirik: { ...a.lirik, ...simpanan?.lirik }, baju: { ...a.baju, ...simpanan?.baju }, usaha: { ...a.usaha, ...simpanan?.usaha }, lapak: { ...a.lapak, ...simpanan?.lapak }, kredit: { ...a.kredit, ...simpanan?.kredit }, kantor: { ...a.kantor, ...simpanan?.kantor }, rumah: { ...a.rumah, ...simpanan?.rumah }, milik: { ...a.milik, ...simpanan?.milik }, karier: { ...a.karier, ...simpanan?.karier }, gelap: gabungGelap(a.gelap, simpanan?.gelap) }; const s = this.s; if (s.uang < 0) { s.utang.push(['Kasbon warung', -s.uang]); s.uang = 0; }      // simpanan dari versi yang uangnya boleh minus
    if (s.motor.misi) Object.assign(s.motor, { ada: false, misi: false });      // game ditutup di tengah misi: motor titipannya sudah dijemput
    pindahCicilan(s); pindahKarier(s); }

  /** senyap: hari yang dilewati dihitung tanpa memberi tahu layar, lihat lompat.js. */
  senyap = false; melompat = null;
  #umum(jenis, isi) { if (!this.senyap) this.dispatchEvent(Object.assign(new Event(jenis), isi)); }
  kabar(teks, nada = 'biasa') { this.#umum('kabar', { teks, nada }); }

  /** Peluang; diganti di tes supaya hasilnya pasti. */
  acak() { return Math.random(); }
  jam() { return this.s.menit / 60; }
  jamTeks(m = this.s.menit) { return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}.${String(Math.floor(m % 60)).padStart(2, '0')}`; }

  /** Jalankan jam. dt dalam detik sungguhan. */
  jalan(dt, lari = false) {
    const s = this.s;
    if (s.tamat) return;
    if (lari) s.tenaga = Math.max(0, s.tenaga - ATUR.lari * PENGARUH.lari(s) * dt);
    this.lewat(dt * 60 / ATUR.detikPerJam);
  }

  /** Lewatkan sekian menit di game. */
  lewat(menit) {
    const s = this.s;
    if (s.tamat || !(menit > 0)) return;
    s.menit = Math.min(24 * 60, s.menit + menit);
    s.tenaga = Math.max(0, s.tenaga - ATUR.lapar * menit / 60);
    while (s.kejadian < KEJADIAN.length && KEJADIAN[s.kejadian].jam <= this.jam()) {
      const k = KEJADIAN[s.kejadian++];
      if (this.jam() - k.jam < 1 && !(k.jam === 19.5 && s.sewa.status !== 'jalan') && !(k.motor && !s.motor.ada)) this.kabar(k.teks);
    }
    if (s.sewa.status === 'jalan' && !s.tanda.ditagih && this.jam() >= ATUR.jamTagih) { s.tanda.ditagih = true; this.#umum('tagih'); }
    if (s.sewa.status === 'jalan' && this.jam() >= ATUR.jamBatas) { this.gagalSewa(); this.kabar(this.s.rumah.id === 1 ? 'Bu Ida pulang tanpa uang. Sisanya jadi utang.' : this.s.rumah.id === 4 ? 'Cicilan rumah minggu ini belum dibayar. Dua kali tidak bayar, rumahnya diambil.' : 'Sewa minggu ini belum dibayar. Jadi utang.', 'buruk'); }
    this.#mereda(menit);
    if (s.titip && !s.titip.datang && s.menit >= s.titip.tiba) { s.titip.datang = true; this.#umum('titip'); }
    if (s.motor.ada) this.#cekMotor(); if (s.sewaan) this.#cekSewa(); cekNarik(this); this.#cekPesanan();
    if (s.curian && !s.curian.dicari && s.menit >= s.curian.lapor) { s.curian.dicari = true; this.kabar(`Pemilik ${this.kataCurian()} sudah lapor. Orang mulai memperhatikanmu.`, 'buruk'); }
    if (s.buronPada !== null && s.menit >= s.buronPada) this.#jadiBuron(s.buronKarena ?? (s.maling.dikenali ? 'Fotomu disebar di grup warga. Kamu buronan.' : 'Penadahnya tertangkap, dan menyebut namamu. Kamu buronan.'));
    this.#pesanMasuk(); if (s.menit >= 24 * 60) this.#umum('larut');
  }

  #catat(jumlah, untuk) { this.s.catatan.push([Math.floor(this.s.menit), untuk, jumlah]); this.#umum('uang', { jumlah, untuk }); }
  dapat(n, untuk) { this.s.uang += n; this.#catat(n, untuk); }
  /** Uang paling rendah nol; kekurangannya menjadi utang. jenis: 'biasa' butuh uang tunai, 'pokok' boleh kasbon sampai ATUR.kasbon, 'wajib' (denda, ganti rugi, musibah) tanpa batas. */
  mampu(n, jenis = 'biasa') { return n <= this.s.uang || jenis === 'wajib' || jenis === 'pokok' && this.kasbon() + n - this.s.uang <= ATUR.kasbon; }
  /** kepada: nama di daftar utang kalau uangnya kurang. */
  bayar(n, untuk, jenis = 'biasa', kepada = jenis === 'pokok' ? KASBON[untuk] ?? 'Kasbon warung' : untuk) {
    if (!this.mampu(n, jenis)) throw new Error(`uang kurang untuk ${untuk}`);
    const ada = Math.min(n, this.s.uang); this.s.uang -= ada; if (ada || !n) this.#catat(-ada, untuk); if (ada < n) this.utang(n - ada, kepada);
  }
  kasbon() { return this.s.utang.reduce((a, [k, n]) => a + (/^Kasbon/.test(k) ? n : 0), 0); }
  /** Utang tanpa tempo ke orang yang sama dijumlahkan. tempo: hari jatuh temponya. */
  utang(n, kepada, tempo) { const u = this.s.utang.find((q) => q[0] === kepada && !q[2] && !tempo); if (u) u[1] += n; else this.s.utang.push(tempo ? [kepada, n, tempo] : [kepada, n]); this.kabar(`Utang bertambah ${rp(n)}`, 'buruk'); }
  // ---- SenyumCash: pinjol. Satu pinjaman sekali waktu, dan boleh pinjam lagi untuk menutup yang lama ----
  pinjaman() { return this.s.utang.find((u) => u[0] === PINJOL) ?? null; }
  /** Uang yang sampai di tangan untuk pilihan ke-i, sesudah menutup pinjaman lama. Negatif: tidak cukup menutup. */
  cairPinjol(i) { return ATUR.pinjol.pilihan[i][0] - (this.pinjaman()?.[1] ?? 0); }
  bukaPinjol() { return this.s.hari >= ATUR.pinjol.mulai && !this.s.misi.pinjolTutup; }
  /** untuk: 'usaha' atau 'hidup'. Hanya diingat, tidak diperiksa. Mereka juga tidak memeriksa. */
  pinjol(i, untuk) {
    const s = this.s, n = this.cairPinjol(i), lama = this.pinjaman(); if (!this.bukaPinjol() || n < 0) return false; if (lama) s.utang.splice(s.utang.indexOf(lama), 1);
    if (n) this.dapat(n, lama ? 'SenyumCash, sisa setelah menutup yang lama' : 'Pinjaman SenyumCash'); this.utang(ATUR.pinjol.pilihan[i][1], PINJOL, s.hari + ATUR.pinjol.tempo); s.pinjol = { hari: s.hari, untuk, kali: (s.pinjol?.kali ?? 0) + 1 }; return true;
  }
  /** Pinjaman yang lewat tempo: hari pertama ditegur sopan, hari ketiga seisi gang tahu, hari ketujuh didatangi, hari keempat belas barangnya dibawa. */
  #penagih() {
    const s = this.s, p = this.pinjaman(), telat = p ? s.hari - p[2] : 0, kirim = (dari, teks) => s.kantor.surat.push({ dari, hari: s.hari, jam: 9, teks });
    if (telat === 1) kirim('senyumcash', 'Selamat pagi, Kak! Kemarin jatuh tempo. Tolong segera dibayar, ya.');
    if (telat === 3) { kirim('grup_rt', 'Nomor tidak dikenal: Mohon bantuan warga mengingatkan penghuni kamar 3 soal pinjamannya. 🙏 (foto KTP-mu, buram)'); if (!ibuDiam(s)) kirim('ibu', 'Nak, ada yang telepon Ibu. Katanya temanmu. Teman kok tahu nomor KTP kamu.'); this.namaBaik(-1); }
    if (telat === 7) { kirim('penagih', 'Kami tadi ke kos. Kakak tidak ada. Ibu kosnya ada, dan sekarang beliau tahu semuanya.'); this.dekat('ida', -1); }
    if (telat === 14) { const u = s.usaha, lapak = !u.jenis && s.lapak.jenis, n = Math.min(p[1], u.jenis ? ATUR.usaha.modal / 2 : lapak ? ATUR.lapak.modal / 2 : 100), gerobak = !!u.jenis; if (lapak) { s.lapak.jenis = null; this.#umum('gerobak'); } if (u.jenis) { u.jenis = null; this.#umum('gerobak'); } p[1] -= n; if (p[1] <= 0) s.utang.splice(s.utang.indexOf(p), 1); kirim('penagih', `${gerobak ? 'Gerobaknya' : lapak ? 'Lapaknya' : 'Kasur dan kipasnya'} kami bawa, dihitung ${rp(n)}. Sisanya masih ada. Sisanya selalu ada.`); s.sehat = Math.max(1, s.sehat - 1); }
  }
  totalUtang() { return this.s.utang.reduce((a, u) => a + u[1], 0); }

  tagihanBaru() { this.s.sewa.status = 'jalan'; this.#umum('tagihan'); }
  sisaSewa() { const w = this.s.sewa; return w.status === 'jalan' ? this.hargaSewa() - w.bayar : 0; }
  /** 'sewa' atau 'cicilan rumah', untuk kalimat tagihan. */
  kataSewa() { return this.s.rumah.id === 4 ? 'cicilan rumah' : 'sewa'; }
  hargaSewa() { const id = this.s.rumah.id; if (id === 4) return Math.min(ATUR.rumah.cicil, this.s.rumah.milik.sisa); return RUMAH[id].sewa + (id === 1 ? naikSewaIda(this) : 0); }
  bayarSewa(n) {
    const M = this.s.rumah.id === 4 && this.s.rumah.milik, harga = this.hargaSewa(); this.bayar(n, M ? 'Cicilan rumah' : 'Sewa kamar'); if (M) { M.sisa = Math.max(0, M.sisa - n); M.dibayar += n; }
    this.s.sewa.bayar += n;
    if (this.s.sewa.bayar >= harga) { this.s.sewa.status = 'lunas'; this.s.rumah.nunggak = 0; if (!this.punya('sukuan')) this.ambil('sukuan'); this.kabar(M ? M.sisa ? `Cicilan minggu ini lunas. Sisanya ${rp(M.sisa)}` : 'Rumahmu lunas!' : 'Sewa minggu ini lunas', 'baik'); }
  }
  /** Buka puasa atau tidak, sore hari ada nasi kotak di teras masjid. Sekali sehari. */
  makanMasjid() { this.s.tanda.masjid = true; (this.s.tonton ??= {}).masjid = 1; this.lewat(25); this.makan(35, 1); }
  tempo() { this.utang(this.sisaSewa(), 'Sewa, tempo tiga hari'); this.s.sewa.status = 'tempo'; }
  gagalSewa() { if (this.s.rumah.id === 4) { this.s.sewa.status = 'utang'; this.s.rumah.nunggak++; this.namaBaik(-1); return; } this.utang(this.sisaSewa(), 'Sewa kamar'); this.s.sewa.status = 'utang'; this.s.rumah.nunggak++; this.namaBaik(-1); }
  /** Bayar minggu pertama dan panjarnya. Panjar rumah lama kembali. */
  pindahRumah(id, gratis = false) {
    const s = this.s, R = RUMAH[id], lama = RUMAH[s.rumah.id]; if (lama.panjar) this.dapat(lama.panjar, 'Panjar kontrakan kembali'); if (!gratis) this.bayar(R.sewa + R.panjar, R.panjar ? 'Sewa dan panjar' : 'Sewa kamar');
    Object.assign(s.rumah, { id, sejak: s.hari, nunggak: 0, sita: false }); s.sewa = { status: id ? 'lunas' : 'bebas', bayar: 0 }; this.lewat(gratis ? 0 : 60); this.#umum('rumah');
  }
  /** Beli rumah: tunai, atau uang muka lalu dicicil tiap minggu bersama hari sewa. */
  beliRumah(tunai) {
    const s = this.s, A = ATUR.rumah, lama = RUMAH[s.rumah.id]; if (lama.panjar) this.dapat(lama.panjar, 'Panjar kontrakan kembali'); const n = tunai ? A.tunai : A.muka; this.bayar(n, tunai ? 'Beli rumah' : 'Uang muka rumah');
    Object.assign(s.rumah, { id: 4, sejak: s.hari, nunggak: 0, sita: false, milik: { dibayar: n, sisa: tunai ? 0 : A.sisa, perabot: [] } }); s.sewa = { status: 'lunas', bayar: 0 }; this.namaBaik(1); this.dekat('ibu', 1); this.lewat(60); this.#umum('rumah');
  }
  beliPerabot(id) { const M = this.s.rumah.milik; if (!M || M.perabot.includes(id)) return; this.bayar(PERABOT[id].harga, PERABOT[id].nama); M.perabot.push(id); this.#umum('rumah'); }
  lunasiRumah() { const M = this.s.rumah.milik, n = M.sisa; this.bayar(n, 'Pelunasan rumah'); M.sisa = 0; M.dibayar += n; this.s.rumah.nunggak = 0; this.s.sewa = { status: 'lunas', bayar: 0 }; this.kabar('Rumahmu lunas!', 'baik'); }
  /** Sesudah pindah, pemain langsung berdiri di dalamnya. */
  masuk() { this.#umum('masuk'); }
  /** Dua minggu menunggak: panjar dipakai dulu, sesudah itu kuncinya diganti. */
  #usir() {
    const s = this.s, r = s.rumah; if (!r.id || r.nunggak < 2) return; if (r.id === 4) { Object.assign(r, { id: 0, sejak: s.hari, nunggak: 0, usir: s.hari, sita: true, milik: null }); s.sewa = { status: 'bebas', bayar: 0 }; return; } const i = s.utang.findIndex(([k]) => k === 'Sewa kamar'), panjar = RUMAH[r.id].panjar; if (i < 0) { r.nunggak = 0; return; }
    if (panjar) { s.utang[i][1] -= panjar; if (s.utang[i][1] <= 0) s.utang.splice(i, 1); } Object.assign(r, { id: 0, sejak: s.hari, nunggak: 0, usir: s.hari }); s.sewa = { status: 'bebas', bayar: 0 };
  }
  /** Sudah tiga malam di terminal: yang pernah kamu bantu mencarimu. Kalau namamu buruk, yang mencari Bang Rompal. */
  #dicariOrang() {
    const s = this.s, r = s.rumah; if (r.id || s.hari - r.sejak < 2 || r.tawar === r.sejak) return; r.tawar = r.sejak;
    const baik = !s.musuh.ida && (s.nama >= 3 || Object.values(s.dekat).some((n) => n >= 3) || s.acak.baik >= 2); this.s.kantor.surat.push({ dari: baik ? 'tini' : 'rompal', hari: s.hari, jam: 8, teks: baik ? 'Kata orang kamu tidur di terminal. Kamar belakang warung kosong, isinya cuma galon. Seminggu dulu, bayarnya nanti. Saya sudah bilang ke Bu Ida, dia pura-pura marah.' : 'Abang ada kamar. Kosong. Enggak usah bayar. Nanti kalau abang panggil, kamu datang. Gitu aja.', aksi: { kamar: baik ? 'tini' : 'rompal' } });
  }
  kamarDari(siapa) { this.pindahRumah(1, true); if (siapa === 'rompal') { this.s.jejakKotor += 2; this.utang(ATUR.sewa, 'Bang Rompal, kamar'); this.namaBaik(-1); } else { this.s.sewa.status = 'utang'; this.utang(60, 'Kasbon Bu Tini, kamar belakang'); this.dekat('tini', 1); } }

  punya(id) { return this.s.koper.includes(id); }
  penuh() { return this.s.koper.some((id) => BARANG[id].berat); }
  ambil(id) { if (this.s.koper.length >= 12) { this.kabar('Kopermu penuh', 'buruk'); return false; } this.s.koper.push(id); this.#umum('koper'); return true; }
  buang(id) { const i = this.s.koper.indexOf(id); if (i >= 0) this.s.koper.splice(i, 1); this.#umum('koper'); }
  pakai(id) { const b = BARANG[id]; if (!b.tenaga || !this.punya(id)) return false; this.buang(id); this.makan(b.tenaga, b.makan); return true; }

  makan(tenaga, porsi = 0) { this.s.makan += porsi; this.istirahat(tenaga); }
  /** Salat di masjid. Tiap waktu sekali sehari; badannya jadi sedikit lebih segar. Mengembalikan percakapan sesudahnya. */
  salat({ id, jamaah }) { const s = this.s; if (s.salat?.hari !== s.hari) s.salat = { hari: s.hari, sudah: [], total: s.salat?.total ?? 0 }; s.salat.sudah.push(id); s.salat.total++; this.lewat(jamaah ? 15 : 8); this.istirahat(6); if (jamaah && s.salat.total % 5 === 0) this.namaBaik(1); return sesudahSalat(this, { jamaah, total: s.salat.total }); }
  istirahat(n) { this.s.tenaga = jepit(this.s.tenaga + n, 0, 100); }
  lelah(n) { this.istirahat(-n); }
  sembuh(n) { this.s.sehat = jepit(this.s.sehat + n, 1, 10); this.kabar('Sehatmu naik', 'baik'); }
  dekat(id, n) { this.s.dekat[id] = jepit((this.s.dekat[id] ?? 0) + n, 0, 5); }
  dekatHariIni(id) { if (this.s.disapa[id]) return false; this.s.disapa[id] = true; this.dekat(id, 1); return true; }
  /** Berbuat baik juga menurunkan satu tingkat dicari. */
  namaBaik(n) { if (n > 0) this.turunkan(); this.s.nama = Math.max(0, this.s.nama + n); this.kabar(n > 0 ? 'Nama baikmu naik' : 'Nama baikmu turun', n > 0 ? 'baik' : 'buruk'); }

  mulaiAntar() { const s = this.s; s.antar = { i: s.antarKe, mulai: s.menit }; s.antarKe++; this.ambil('paket'); this.#umum('antar'); }
  sisaAntar() { const a = this.s.antar; return a ? ATUR.batasAntar - (this.s.menit - a.mulai) : 0; }
  #tutupAntar() { this.s.antar = null; this.s.antarBuka = this.s.menit + ATUR.jedaAntar; this.buang('paket'); this.#umum('antar'); }
  selesaiAntar() {
    const sisa = this.sisaAntar(), telat = sisa < 0, uang = telat ? ATUR.ongkirTelat : ATUR.ongkir + (sisa > ATUR.batasAntar * .4 ? ATUR.tip : 0);
    this.#tutupAntar(); this.dapat(uang, 'Antar pesanan'); if (!telat) this.dekat('yanto', 1);
    return { uang, telat, lebih: Math.ceil(-sisa) };
  }
  batalAntar() { this.#tutupAntar(); }
  pesanan() { return this.s.antar && PESANAN[this.s.antar.i]; }

  // ---- ngojek ----
  sisaJatah() { return ATUR.jatahPesanan - this.s.antarKe - this.s.narik; }
  pinjamMotor() { const s = this.s; s.narikSendiri = null; s.motorKe++; Object.assign(s.motor, { ada: true, x: -6.3, z: 4.6, h: Math.PI / 2 }); s.bensin = ATUR.bensinAwal; s.ojekBuka = s.menit + this.jedaOjek(); this.#umum('motor'); }
  /** Motor Mas Yanto yang dititipkan untuk satu misi: tanpa setoran dan tanpa jam kembali. */
  titipMotor(x, z, h) { const s = this.s; s.narikSendiri = null; Object.assign(s.motor, { ada: true, misi: true, x, z, h }); s.bensin = Math.max(s.bensin, 40); s.ojekBuka = s.menit + 600; this.#umum('motor'); }
  ambilTitipan() { const s = this.s; if (!s.motor.misi) return; s.motor.ada = s.motor.misi = false; this.#umum('motor'); }
  /** Motor cicilan sudah milik sendiri, jadi tanpa setoran. */
  setoran() { return masihCicil(this.s) ? 0 : setoranYanto(this, ATUR.setoran); }
  /** Biaya memperbaiki motor pinjaman bekas jatuh, dibayar waktu motornya kembali. */
  servis() { return Math.min(ATUR.jatuh.maksServis, (this.s.motor.lecet ?? 0) * ATUR.jatuh.servis); }
  /** Jatuh dari motor. punya: 'yanto' kalau motornya pinjaman Mas Yanto. */
  jatuhMotor(yanto) { const s = this.s; this.lelah(ATUR.jatuh.tenaga); s.jatuh = (s.jatuh ?? 0) + 1; if (s.jatuh % 2 === 0) s.sehat = Math.max(1, s.sehat - 1); if (yanto) { s.motor.lecet = (s.motor.lecet ?? 0) + 1; this.kabar(`Kamu jatuh dan motornya lecet. Biaya servisnya ${rp(this.servis())}, dibayar waktu motor dikembalikan.`, 'buruk'); } else this.kabar(s.jatuh % 2 ? 'Kamu jatuh dari motor. Tenagamu berkurang.' : 'Kamu jatuh dari motor lagi. Badanmu memar, sehatmu turun.', 'buruk'); }
  /** Bayar setoran; yang kurang jadi utang. Mengembalikan kekurangannya. */
  kembaliMotor(denda = 0) {
    const s = this.s, harga = this.setoran() + this.servis() + denda, bayar = Math.min(harga, this.s.uang);
    if (bayar) this.bayar(bayar, 'Setoran motor'); if (bayar < harga) this.utang(harga - bayar, 'Setoran, Mas Yanto');
    s.motor.ada = false; s.motor.lecet = 0; s.ojek = null; if (!denda) this.dekat('yanto', 1); this.#umum('motor'); return harga - bayar;
  }
  /** Yang menyimpan bensin motor yang sedang dipakai: motor pinjaman atau motor curian. */
  tangki() { const s = this.s; return s.pakaiCuri && s.curian ? s.curian : s.pakaiMilik && s.milik[s.pakaiMilik] ? s.milik[s.pakaiMilik] : s.sewaan && !s.motor.ada ? s.sewaan : s; }
  /** Mobil minum lebih banyak daripada motor. */
  #mobil() { const s = this.s; return s.pakaiCuri && s.curian ? this.mobilCurian() : s.pakaiMilik ? s.pakaiMilik === 'mobil' : !s.motor.ada && s.sewaan?.jenis === 'mobil'; }
  hargaPenuh() { return this.#mobil() ? ATUR.mobil.bensin : ATUR.bensin; }
  isiBensin(harga = this.hargaPenuh()) { this.bayar(harga, 'Bensin', 'pokok'); this.#tuang(harga); }
  ngutangBensin(kepada = 'Bensin, petugas SPBU') { this.utang(ATUR.bensinUtang, kepada); this.#tuang(ATUR.bensinUtang, this.tangkiKu()); }
  /** Tangki yang bisa diisi walau pemainnya sedang berdiri di sebelahnya: yang dipakai, lalu motor pinjaman, sewaan, dan curian. Null kalau tidak ada. */
  tangkiKu() {
    const s = this.s, m = s.milik, dekat = m[s.pakaiMilik ?? this.milikDekat]; if (s.pakaiCuri && s.curian) return s.curian; if (dekat && dekat !== m.sepeda) return dekat;      // milikDekat: diisi dari layar, kendaraan sendiri yang ada di sebelah pemain
    return s.motor.ada ? s : s.sewaan?.jenis === 'mobil' ? s.sewaan : s.curian ?? m[s.narikSendiri] ?? m.motor ?? m.mobil;
  }
  /** Kendaraan yang dipakai digerakkan dengan kaki. */
  dikayuh() { return ['becak', 'sepeda'].includes(this.tangki().jenis); }
  #tuang(harga, t = this.tangki()) { const s = this.s, mobil = t === s.sewaan || t === s.milik.mobil || t === s.curian && this.mobilCurian(); t.bensin = Math.min(100, t.bensin + harga / (mobil ? ATUR.mobil.bensin : ATUR.bensin) * 100); }
  // ---- bensin botolan dan titipan kurir, lihat jajanan.js ----
  beliEceran(botol = 1) { this.bayar(ATUR.eceran.harga * botol, 'Bensin eceran', 'pokok'); this.#tuang(ATUR.eceran.isi * botol, this.tangkiKu()); }
  beliBotol() { this.bayar(ATUR.eceran.harga, 'Bensin eceran', 'pokok'); this.ambil('botol'); }
  tuangBotol() { this.buang('botol'); this.#tuang(ATUR.eceran.isi, this.tangkiKu()); this.kabar('Bensinnya masuk. Mesinnya menyala lagi.', 'baik'); }
  titip(id, menit) { this.s.titip = { id, tiba: this.s.menit + menit, datang: false, di: null }; this.kabar(`Kurirnya berangkat. Sampai sekitar jam ${this.jamTeks(this.s.titip.tiba)}`); }
  selesaiTitip(n) { this.bayar(n, 'Titip kurir', 'pokok'); this.batalTitip(); }
  batalTitip() { this.s.titip = null; this.#umum('titip'); }
  terimaTitip(i) { this.selesaiTitip(i.harga + i.ongkir); if (i.bensin) this.#tuang(ATUR.eceran.isi, this.tangkiKu()); else { this.lewat(8); this.makan(i.tenaga, i.porsi ?? 0); } }
  /** Makin sering dilakukan, makin bisa. */
  latih(id, n) { const s = this.s, a = tingkatMahir(s, id); s.mahir[id] += n; const b = tingkatMahir(s, id); if (b > a) this.#umum('mahir', { nama: MAHIR[id].nama, tingkat: b, isi: MAHIR[id].jadi[b - 1] }); }
  jalanMotor(meter) { if (meter) this.latih('setir', meter); const s = this.tangki(), a = s.bensin; if (this.dikayuh()) return void (this.s.tenaga = Math.max(0, this.s.tenaga - meter * ATUR[s.jenis].lelah)); s.bensin = Math.max(0, a - meter * PENGARUH.bensin(this.s) * (this.#mobil() ? ATUR.mobil.perMeter : ATUR.bensinPerMeter)); if (a > 0 && !s.bensin) this.kabar('Bensinnya habis. Dorong ke penjual eceran, atau titip bensin lewat ponsel.', 'buruk'); else if (a > 6 && s.bensin <= 6) this.kabar('Bensinnya tinggal sedikit', 'buruk'); }
  #cekMotor() {
    const s = this.s;
    if (this.jam() >= ATUR.jamKembali && !this.s.motor.misi) { this.kabar('Mas Yanto menjemput motornya sendiri. Ada dendanya.', 'buruk'); this.dekat('yanto', -1); this.kembaliMotor(ATUR.denda); }
  }
  /** Pekerjaan yang sedang dijalani, menurut kendaraan yang dipinjam. */
  kerja() { const s = this.s; return s.motor.ada ? 'ojek' : s.sewaan?.jenis === 'becak' ? 'becak' : s.sewaan ? s.sewaan.narik ? 'taksi' : null : kerjaMilik(s); }
  /** Yang menyimpan bensin kendaraan kerja: pinjaman, sewaan, atau milik sendiri. */
  wadahKerja() { const s = this.s; return s.motor.ada ? s : s.sewaan ?? s.milik[s.narikSendiri]; }
  #urutan(k) { return k === 'ojek' ? this.s.ojekKe : this.s.pesananKe[k]; }
  /** Masih mungkin dapat pesanan hari ini. */
  adaPesanan(k = this.kerja()) { return !!k && !(this.s.tanda.nebeng && k !== 'becak') && this.sisaJatah() > 0 && this.#urutan(k) < daftarPesanan(k).length; }
  #cekPesanan() {
    const s = this.s, k = this.kerja(), wadah = this.wadahKerja();
    if (!s.ojek && !s.pakaiCuri && !s.buron && !s.tabrak.tunda && this.adaPesanan(k) && wadah.bensin > 0 && s.menit >= s.ojekBuka) { s.ojek = { jenis: k, i: k === 'ojek' ? s.ojekKe++ : s.pesananKe[k]++, tahap: 'tawar', goyang: 0, ...langgananBerikut(this, k) }; this.#umum('ojek'); }
  }
  pesananOjek() { const o = this.s.ojek; const d = o && daftarPesanan(o.jenis ?? 'ojek'); return o && (pesananLangganan(o) ?? d[(o.i + (this.s.hari - 1) * 3) % d.length]); }
  jarakOjek(p = this.pesananOjek()) { return rute(lokasi(p.dari).di, lokasi(p.ke).di).panjang; }
  tarifOjek(p = this.pesananOjek(), kerja = this.s.ojek?.jenis ?? 'ojek') { const K = ATUR.kerja[kerja]; return Math.round(((K.dasar ?? ATUR.tarif[p.jenis]) + (K.per100m ?? ATUR.per100m) * Math.round(this.jarakOjek(p) / 100)) * (kerja === 'becak' ? 1 : kaliTarif(this))); }
  terimaOjek() { this.s.ojek.tahap = 'jemput'; this.s.narik++; this.#umum('ojek'); }
  lewatiOjek() { const s = this.s; if (s.dilewati >= ATUR.lewati) return false; s.dilewati++; s.ojek = null; s.ojekBuka = s.menit + this.jedaOjek(); this.#umum('ojek'); return true; }
  /** Batalkan pesanan yang sudah diterima. Barang yang sudah dibawa harus diganti. */
  batalOjek() {
    const s = this.s, o = s.ojek, ganti = o.tahap === 'antar' && !this.pesananOjek().siapa ? ATUR.gantiBarang : 0;
    { const n = o.tahap === 'antar' ? 1 : 2; s.bintang.push(n); catatOrder(this, o.jenis ?? 'ojek', n); } s.ojek = null; s.ojekBuka = s.menit + this.jedaOjek();
    if (ganti) this.bayar(ganti, 'Ganti barang pesanan', 'wajib'); this.#umum('ojek');
  }
  jemput() { const o = this.s.ojek; o.tahap = 'antar'; o.mulai = this.s.menit; o.batas = (this.jarakOjek() / (ATUR.kerja[o.jenis ?? 'ojek'].laju ?? ATUR.laju) + ATUR.longgar) * 60 / ATUR.detikPerJam; this.#umum('ojek'); }
  sisaOjek() { const o = this.s.ojek; return o?.tahap === 'antar' ? o.batas - (this.s.menit - o.mulai) : 0; }
  /** Orang lebih percaya memanggil yang berjaket. */
  jedaOjek() { return (this.s.baju.pakai === 'jaketojek' ? ATUR.jedaOjek / 2 : ATUR.jedaOjek) * kaliJeda(this); }
  goyang() { const o = this.s.ojek; if (o?.tahap !== 'antar') return false; o.goyang++; return true; }
  selesaiOjek() {
    const s = this.s, o = s.ojek, p = this.pesananOjek(), telat = this.sisaOjek() < 0, tarif = this.tarifOjek(), goyang = p.jenis === 'paket' ? 0 : o.goyang, K = ATUR.kerja[o.jenis ?? 'ojek'], tip = !telat && !goyang ? K.tip ?? ATUR.tipOjek : 0;
    const uang = telat ? Math.round(tarif * ATUR.telatOjek) : tarif + tip, bintang = Math.max(1, 5 - (telat ? 1 : 0) - Math.min(2, goyang) - (this.bajuKotor() ? 1 : 0));
    s.bintang.push(bintang); catatOrder(this, o.jenis ?? 'ojek', bintang, o); s.ojek = null; s.ojekBuka = s.menit + this.jedaOjek(); this.dapat(uang, K.catat); this.#umum('ojek');
    return { uang, tip, telat, goyang: o.goyang, bintang };
  }
  bintang() { const b = this.s.bintang; return b.length ? b.reduce((a, c) => a + c, 0) / b.length : 5; }
  tilang() { const s = this.s; s.tanda.tilang = true; this.bayar(ATUR.tilang, 'Tilang', 'wajib'); }

  // ---- menyewa mobil dan becak ----
  /** KTP ditahan sampai kendaraannya kembali, jadi tidak perlu uang muka. */
  sewa(jenis, narik = false) {
    const s = this.s, t = lokasi(jenis === 'mobil' ? 'rental' : 'becak').di; s.narikSendiri = null; s.sewaan = { jenis, x: t[0] + (jenis === 'mobil' ? -3 : 3), z: jenis === 'mobil' ? -2.6 : t[1] + .4, h: jenis === 'mobil' ? 0 : -Math.PI / 2, bensin: jenis === 'mobil' ? ATUR.mobil.awal : 100, narik, penyok: 0 };
    s.ojekBuka = s.menit + this.jedaOjek(); this.#umum('sewa');
  }
  biayaSewa() { const k = this.s.sewaan; return k.jenis === 'becak' ? ATUR.becak.sewa : ATUR.mobil.sewa + Math.min(ATUR.mobil.maksPenyok, k.penyok * ATUR.mobil.penyok); }
  penyok() { const k = this.s.sewaan; k.penyok++; this.kabar(`Penyok. Nanti ditagih ${rp(ATUR.mobil.penyok)}.`, 'buruk'); }
  /** Yang kurang jadi utang. Mengembalikan kekurangannya. */
  kembaliSewa(denda = 0) {
    const s = this.s, becak = s.sewaan.jenis === 'becak', harga = this.biayaSewa() + denda, bayar = Math.min(harga, this.s.uang), untuk = becak ? 'Setoran becak' : 'Sewa mobil';
    s.sewaan = null; s.pakaiSewa = false; if (s.ojek) { s.ojek = null; this.#umum('ojek'); } if (bayar) this.bayar(bayar, untuk); if (bayar < harga) this.utang(harga - bayar, untuk); this.#umum('sewa'); return harga - bayar;
  }
  #cekSewa() { const mobil = this.s.sewaan.jenis === 'mobil'; if (this.jam() < ATUR.mobil.tutup) return; this.kabar(mobil ? 'Orang rental mengambil mobilnya sendiri. Ada dendanya.' : 'Juragan becak menjemput becaknya sendiri. Ada dendanya.', 'buruk'); this.namaBaik(-1); this.kembaliSewa(mobil ? ATUR.mobil.telat : ATUR.denda); }
  /** Mobil rental dijual ke penadah. KTP-nya di rental, jadi pasti ketahuan. */
  jualSewaan() { const s = this.s, n = ATUR.mobil.jual; s.sewaan = null; s.pakaiSewa = false; s.ojek = null; s.tanda.jualSewaan = true; s.maling.hasil += n; s.maling.dikenali = true; s.jejakKotor += 2; this.dapat(n, 'Jual mobil rental'); this.namaBaik(-3); this.#umum('ojek'); this.#umum('sewa'); this.#jadiBuron('Rentalnya memegang KTP-mu. Kamu buronan.'); }
  razia() { const s = this.s; s.tanda.razia = true; this.bayar(ATUR.becak.razia, 'Razia becak', 'wajib'); }

  naikBis() { this.bayar(ATUR.bis.ongkos, 'Ongkos bis', 'pokok'); this.s.tanda.bis = (this.s.tanda.bis ?? 0) + 1; }
  /** Tidak bayar. Mengembalikan true kalau kernetnya tahu. */
  bisGelap() { this.s.jejakKotor++; return this.acak() < ATUR.bis.gelapPeluang; }

  /** Ongkos becak sejauh sekian meter. */
  ongkosBecak(meter) { const B = ATUR.naikBecak; return B.dasar + Math.round(meter / 100 * B.per100m); }
  /** Bayar waktu turun. jenis: 'angkot' atau 'becak'; lebih: kembaliannya direlakan. */
  bayarNaik(jenis, n, lebih = 0) { this.bayar(n + lebih, `Ongkos ${jenis}`, 'pokok'); if (lebih) this.namaBaik(1); }
  /** Turun lalu lari tanpa bayar. */
  lariOngkos(jenis) { this.s.jejakKotor++; this.namaBaik(-1); if (this.coba ? !this.coba.menang : this.acak() < ATUR[jenis === 'becak' ? 'naikBecak' : 'naikAngkot'].lari) this.naikDicari(1); }

  /** Membantu warga berjadwal, sekali saja untuk selamanya. a: akibat di jadwal-data.js */
  bantu(id, n, a) {
    this.s.dibantu[id] = n; (this.s.hariBantu ??= {})[id] = true; if (a.menit) this.lewat(a.menit); if (a.lelah) this.lelah(a.lelah); if (a.uang > 0) this.dapat(a.uang, `Bantu ${ORANG[id].nama}`); else if (a.uang) this.bayar(-a.uang, `Bantu ${ORANG[id].nama}`);
    if (a.jejak) this.s.jejakKotor += a.jejak; if (a.nama) this.namaBaik(a.nama); if (a.dekat) this.dekat(id, a.dekat);
  }

  // ---- dicari: lima tingkat, versi kampung ----
  /** 0 sampai 5. asli: tanpa memperhitungkan ganti baju. */
  tingkat(asli = false) { const s = this.s, n = s.buron ? (s.buron.foto ? 5 : 4) : Math.max(s.lirik.n, s.curian?.dicari ? 2 : 0); return !asli && n > 1 && s.ganti > s.menit ? n - 1 : n; }
  naikDicari(n) {
    const s = this.s, l = s.lirik; s.reda = 0; if (s.buron) return; l.pada = s.menit; if (n <= l.n) return; Object.assign(l, { n, curiga: 0 });
    this.kabar({ 1: 'Orang mulai melirikmu', 2: 'Warga mencarimu', 3: 'Hansip di mulut gang mencarimu' }[n], 'buruk');
  }
  lupakan() { this.s.reda = 0; Object.assign(this.s.lirik, { n: 0, curiga: 0 }); }
  /** Menit yang dibutuhkan supaya turun satu tingkat dari yang sekarang. */
  #lamaReda() { const n = this.tingkatCatatan(); return n === 1 ? ATUR.dicari.lupa : ATUR.dicari.reda[n]; }
  /** Tingkat yang tercatat, tanpa kendaraan curian dan tanpa ganti baju. */
  tingkatCatatan() { const s = this.s; return s.buron ? (s.buron.foto ? 5 : 4) : s.lirik.n; }
  /** 0 sampai 1: seberapa dekat ke turun satu tingkat. */
  reda() { return this.tingkatCatatan() ? Math.min(1, this.s.reda / this.#lamaReda()) : 0; }
  /** Pencarian mereda sendiri. `lajuReda` diatur main.js: 0 waktu dikejar, lebih cepat di dalam ruangan. Baju lain juga mempercepatnya. */
  #mereda(menit) {
    const s = this.s; let sisa = menit * (this.lajuReda ?? 1) * (s.ganti > s.menit ? 1.5 : 1);
    while (sisa > 0 && this.tingkatCatatan()) { const kurang = this.#lamaReda() - s.reda; if (sisa < kurang) { s.reda += sisa; return; } sisa -= kurang; this.turunkan(); }
  }
  /** Turun satu tingkat. */
  turunkan() {
    const s = this.s, l = s.lirik; if (!this.tingkatCatatan()) return; s.reda = 0;
    if (s.buron?.foto) { s.buron.foto = false; s.buron.curiga = 0; } else if (s.buron) { s.buron = null; Object.assign(l, { n: 3, curiga: 0, pada: s.menit }); } else Object.assign(l, { n: l.n - 1, curiga: 0, pada: s.menit });
    const n = this.tingkatCatatan(); this.kabar(n ? `Pencarian mereda. ${{ 1: 'Tinggal beberapa orang yang melirikmu', 2: 'Tinggal warga yang mencarimu', 3: 'Polisi berhenti, tinggal hansip', 4: 'Fotomu sudah dicopot' }[n]}` : 'Kamu tidak dicari lagi', 'baik');
  }
  /** Ada yang bisa diselesaikan dengan minta maaf: tingkat dicari, atau laporan yang belum sampai ke polisi. */
  bisaMaaf() { return this.tingkatCatatan() > 0 || this.s.buronPada !== null; }
  hargaMaaf() { return ATUR.dicari.maafTingkat[Math.max(this.tingkatCatatan(), this.s.buronPada !== null ? 3 : 1)]; }
  // ---- gerobak sendiri ----
  beliGerobak(jenis, modal = ATUR.usaha.modal, cicil = 0) { if (modal) this.bayar(modal, 'Gerobak bekas'); Object.assign(this.s.usaha, { jenis, tempat: 'gang', harga: 'tetap', buka: false, tingkat: 1, modal: modal || cicil, cicil, cicilSejak: this.s.hari, langganan: 25, abai: 0, bahan: 0, sejak: this.s.hari, pegawai: null, jatah: 0, saing: null, ganggu: {} }); this.#umum('gerobak'); }
  nilaiUsahaku() { return nilaiJual(this.s.usaha); }
  jualGerobak() { const u = this.s.usaha, n = nilaiJual(u); Object.assign(u, { jenis: null, buka: false, tingkat: 1, merek: null, pegawai: null, cicil: 0, jatah: 0, tawar: u.tawar === 'jadi' ? 'tolak' : u.tawar }); if (n) this.dapat(n, 'Jual usaha'); this.#umum('gerobak'); }
  pindahGerobak(tempat) { this.lewat(25); this.lelah(8); this.s.usaha.tempat = tempat; this.#umum('gerobak', { pindah: true }); }
  hasilUsaha(n, dari = 'Hasil gerobak') { const s = this.s, u = s.usaha; if (n > 0) { this.dapat(n, dari); const p = bagiModal(this, n); if (p) { this.bayar(p, 'Cicil modal Mbak Sinta'); n -= p; } } u.buku[s.hari] = (u.buku[s.hari] ?? 0) + n; this.#umum('gerobak'); }
  beliLapak(jenis, harga) { this.bayar(harga, 'Oper lapak pasar'); Object.assign(this.s.lapak, { jenis, buka: false, kabar: null, abai: 0, sejak: this.s.hari }); this.#umum('gerobak'); }
  jualLapak() { Object.assign(this.s.lapak, { jenis: null, buka: false, kabar: null }); this.dapat(ATUR.lapak.modal / 2, 'Oper lapak pasar'); this.#umum('gerobak'); }
  titipLapak(upah) { Object.assign(this.s.lapak, { buka: 'titip', upah }); this.#umum('gerobak'); }
  ambilKredit() { this.bayar(ATUR.kredit.muka, 'Uang muka motor kredit'); this.s.kredit = { ada: this.s.hari, rusak: null, diam: null }; }
  lepasKredit() { this.s.kredit = { ada: null, rusak: null, diam: null }; }
  titipGerobak(upah) { const u = this.s.usaha; u.buka = 'titip'; u.upah = upah; this.#umum('gerobak'); }
  antreIzin() { const s = this.s, u = s.usaha, jadi = u.izin !== null && u.izin < s.hari; this.lewat(90); this.lelah(8); u.izin = jadi ? 'ada' : s.hari; return jadi; }
  caloIzin() { this.bayar(ATUR.usaha.calo, 'Izin lewat orang dalam'); this.s.jejakKotor++; this.s.usaha.izin = 'ada'; }
  /** Malam: hasil titipan disetor, dan gerobak yang bermalam di luar gang bisa kehilangan isinya. */
  #usahaMalam() {
    const s = this.s, u = s.usaha, A = ATUR.usaha, [, nama] = penjaganya(u); if (!u.jenis) return;
    if (u.buka === 'titip') {
      const upah = upahnya(u), kotor = Math.round((A.titip[0] + this.acak() * (A.titip[1] - A.titip[0])) * A.titip[2] * kaliUsaha(u) * (u.upah === 3 ? 1.12 : 1));
      if (!u.upah && this.acak() < A.kabur) { u.kabar = 'Mas Wawan kabur membawa hasil jualan kemarin, karena upahnya terlalu kecil.'; this.hasilUsaha(0); }
      else if (this.acak() < A.sial) { const jas = this.punya('jashujan'), rugi = jas ? Math.round(A.rugi * EFEK.jashujan) : A.rugi; this.bayar(rugi, 'Rugi gerobak', 'wajib'); u.buku[s.hari] = (u.buku[s.hari] ?? 0) - rugi; u.kabar = `Kemarin hujan seharian dan bahannya basi.${jas ? ' Separuhnya selamat di bawah jas hujan dari Ibu.' : ''} Rugi ${rp(rugi)}. ${nama} minta maaf, padahal bukan dia yang hujan.`; }
      else {
        const n = kotor - upah - u.jatah, potong = n < 0 ? (this.bayar(-n, 'Upah penjaga', 'wajib'), 0) : setorUsaha(this, n, 'Hasil usaha'); u.kabar = `${nama} setor ${rp(kotor)}, upahnya ${rp(upah)}.${u.jatah ? ` Bang Rompal mengambil ${rp(u.jatah)}.` : ''}${kataCicil(u, potong)}${['', ' Laci dan lantainya disapu.', ' Dia menghitungnya di depanmu, dua kali, tanpa diminta.', ' Semua angkanya dia tulis rapi di buku.'][u.upah]}`;
      }
    }
    if (u.tingkat === 1 && u.tempat !== 'gang' && s.rumah.id < 3 && this.acak() < A.hilang[0]) { this.bayar(A.hilang[1], 'Tabung gas gerobak', 'wajib'); u.kabar = `Gerobakmu bermalam di jalan. Tabung gasnya memilih ikut orang lain. Gantinya ${rp(A.hilang[1])}.`; }
    usahaTutup(this);
  }
  /** Pagi: sebagian bon dibayar. Sesudah tiga hari, yang belum bayar tidak akan bayar. */
  #bonPagi() { const s = this.s, u = s.usaha; u.buka = s.lapak.buka = false; let n = 0; u.bon = u.bon.filter(([hari, k]) => { if (this.acak() < ATUR.usaha.bonBayar) { n += k; return false; } return s.hari - hari < 3; }); if (n) { this.dapat(n, 'Bon pelanggan dibayar'); s.uangPagi = s.uang; } usahaPagi(this); this.#umum('gerobak'); }
  punyaBaju(id) { return this.s.baju.pakai === id || this.punya(id); }
  bajuKotor() { const b = this.s.baju; return b.kotor.includes(b.pakai); }
  beliBaju(id) { const b = this.s.baju; this.bayar(hargaUdin(this, BAJU[id].harga), BAJU[id].nama); this.ambil(id); if (id === 'kausbekas') b.teks = Math.floor(this.acak() * TULISAN.length); if (id === 'bola') b.klub = this.acak() < .5 ? 1 : 2; }
  /** Yang tadi dipakai masuk koper. Mengembalikan true kalau membuat orang yang mencarimu ragu; itu sekali sehari. */
  gantiBaju(id) {
    const s = this.s, b = s.baju, samar = this.tingkat(true) > 1 && !s.tanda.gantiBaju; if (id) { this.buang(id); this.ambil(b.pakai); b.pakai = id; } if (samar) { s.tanda.gantiBaju = true; s.ganti = s.menit + ATUR.dicari.baju; }
    this.lewat(10); this.#umum('baju'); return samar;
  }
  kotori() { const b = this.s.baju; if (!this.bajuKotor()) b.kotor.push(b.pakai); this.#umum('baju'); }
  cuciBaju(titip = false) { const b = this.s.baju; if (titip) this.bayar(hargaCuci(this, ATUR.cuci), 'Cuci baju'); this.lewat(titip ? 5 : 40); if (!titip) this.lelah(5); b.kotor = []; b.lama = {}; this.#umum('baju'); }
  /** Malam: jas kembali ke pemiliknya, dan baju yang dipakai tiga hari jadi kotor. */
  #bajuMalam() { const b = this.s.baju; b.lama[b.pakai] = (b.lama[b.pakai] ?? 0) + 1; if (b.lama[b.pakai] >= ATUR.bajuKotor) this.kotori(); if (b.pakai === 'jas') { b.pakai = this.s.koper.find((id) => BAJU[id] && id !== 'jas') ?? 'hitam'; this.buang(b.pakai); } else this.buang('jas'); b.kotor = b.kotor.filter((id) => id !== 'jas'); this.#umum('baju'); }
  hargaDamai() { return ATUR.dicari.damai * Math.max(1, this.s.lirik.n); }
  /** Uang damai ke hansip. Mengembalikan true kalau diterima; kalau tidak, uangnya tetap hilang. */
  damaiHansip() { this.bayar(this.hargaDamai(), 'Uang damai hansip'); this.s.jejakKotor++; const mau = this.acak() < ATUR.dicari.damaiMau; if (mau) this.lupakan(); return mau; }
  posRonda() { this.lupakan(); this.namaBaik(-1); this.lewat(ATUR.dicari.pos); }
  /** Minta maaf lewat Pak RT: laporan yang belum sampai ke polisi ikut dicabut. */
  mintaMaaf(ponsel = false) { this.bayar(this.hargaMaaf() + (ponsel ? ATUR.dicari.lewatPonsel : 0), 'Minta maaf ke korban'); this.lewat(40); this.lupakan(); this.s.buron = this.s.buronPada = null; this.kabar('Laporannya dicabut', 'baik'); }

  // ---- ponsel ----
  #pesanMasuk() {
    const s = this.s, j = this.jam(); if (s.sewa.status === 'belum') return;
    if (!this.melompat) for (const p of PESAN) { if (p.suara || p.dari === 'ibu' && ibuDiam(s) || j < p.jam || (p.hari !== null ? p.hari !== s.hari : j > p.jam + 6) || s.pesan.some((m) => m.id === p.id) || p.syarat && !p.syarat(s)) continue; s.pesan.push({ id: p.id, hari: s.hari, menit: s.menit, balas: null, baca: false }); this.#umum('pesan', { pesan: p }); }
    this.#suaraMasuk(j); gajian(this); for (const m of s.kantor.surat.filter((q) => q.hari < s.hari || q.hari === s.hari && q.jam <= j)) { s.kantor.surat.splice(s.kantor.surat.indexOf(m), 1); s.pesan.push({ id: `${m.dari}#${++s.kantor.nomor}`, teks: m.teks, hari: s.hari, menit: s.menit, balas: -1, baca: false }); suratSampai(this, m.aksi); this.#umum('pesan', { pesan: { dari: m.dari } }); }
  }
  /** Pesan suara Ibu tidak pernah hilang: kalau harinya sudah lewat (tidur cepat, atau simpanan lama), datangnya menyusul di tanggal aslinya. */
  #suaraMasuk(j) {
    const s = this.s, baru = PESAN_SUARA.filter((p) => (p.hari < s.hari || p.hari === s.hari && j >= p.jam) && !ibuDiam(s) && !s.pesan.some((m) => m.id === p.id)); if (!baru.length) return;
    for (const p of baru) s.pesan.push({ id: p.id, hari: p.hari, menit: p.jam * 60, balas: -1, baca: false, putar: false }); s.pesan.sort((a, b) => a.hari - b.hari || a.menit - b.menit); this.#umum('pesan', { pesan: baru.at(-1) });
  }
  belumDibaca() { return this.s.pesan.filter((m) => !m.baca).length; }
  #akibatPesan(a, nama) { if (!a) return; const s = this.s; for (const [id, n] of Object.entries(a.dekat ?? {})) this.dekat(id, n); if (a.uang) this.bayar(-a.uang, nama); if (a.nama) this.namaBaik(a.nama); if (a.sehat) s.sehat = jepit(s.sehat + a.sehat, 1, 10); if (a.kinerja && s.kantor.kerja) s.kantor.kerja.kinerja += a.kinerja; if (a.lelah) this.lelah(a.lelah); if (a.tanda) s.tanda[a.tanda] = true; if (a.menit) this.lewat(a.menit); }
  balasPesan(id, i) { const m = this.s.pesan.find((q) => q.id === id), p = cariPesan(id), b = p.balas[i]; if (!m || m.balas !== null) return; m.balas = i; this.#akibatPesan(b.akibat, `Kirim ke ${ORANG[p.dari].nama}`); }
  /** Waktu tidur: pesan hari ini yang tidak dibalas juga ada akibatnya. */
  pesanDidiamkan() { for (const m of this.s.pesan) if (m.balas === null && m.hari === this.s.hari) { m.balas = -1; this.#akibatPesan(cariPesan(m.id)?.diam); } }

  fotoMomen(k) { const m = this.s.momen; m.foto = [...new Set([...(m.foto ?? []), k.id])]; }

  // ---- kejadian acak ----
  /** Akibat memilih nomor i. Mengembalikan { baris, kejar, ganti }; ganti: baris menggantikan jawaban biasanya. */
  kejadianAcak(k, i) {
    const s = this.s, p = k.pilih[i], a = p.gagal && this.coba && !this.coba.menang ? p.gagal.akibat ?? {} : p.akibat, baris = [], untuk = k.nama; let kejar = false; (k.langka ? s.momen.temu : s.acak.hasil)[k.id] = i; if (p.gagal && this.coba && !this.coba.menang) (s.acak.gagal ??= {})[k.id] = true; catatRantai(this, k.id, i);
    if (a.surat && s.pakaiCuri) return { baris: [['polisi', 'Nama di surat sama nama di KTP kok beda jenis kelamin?']], kejar: 'gerebek', ganti: true };
    if (a.uang > 0) this.dapat(a.uang, untuk); else if (a.uang) this.bayar(-a.uang, untuk, a.makan > 0 ? 'pokok' : 'biasa'); if (a.lelah) this.lelah(a.lelah); if (a.makan) this.makan(a.makan, 1); if (a.jejak) s.jejakKotor += a.jejak; if (a.menit) this.lewat(a.menit);
    const kering = a.basah && this.punya('jashujan'); if (kering) baris.push(['layar', 'Jas hujan dari Ibu kebesaran dan bocor di satu jahitan. Tapi bajumu tidak basah.']);
    if (a.sehat && !kering) { s.sehat = jepit(s.sehat + a.sehat, 1, 10); this.kabar(a.sehat > 0 ? 'Sehatmu naik' : 'Sehatmu turun', a.sehat > 0 ? 'baik' : 'buruk'); }
    if (a.baik > 0) { const lama = Math.floor(s.acak.baik / 2); s.acak.baik += a.baik; const naik = Math.floor(s.acak.baik / 2) - lama; if (naik) this.namaBaik(naik); else this.kabar('Nama baikmu naik', 'baik'); }
    if (a.baik < 0) { s.acak.baik += a.baik; this.kabar('Nama baikmu turun. Kabarnya sudah menyebar di gang', 'buruk'); } if (a.utang) this.utang(a.utang[1], a.utang[0]);
    if (a.untung) { const kena = this.acak() < a.untung[0], [ya, tidak] = a.kata ?? ['Kamu menang. Hansipnya mengaku kalah.', 'Kamu kalah. Hansipnya memang jago.']; if (kena) this.dapat(a.untung[1], untuk); baris.push(['layar', kena ? ya : tidak]); }
    if (a.hansip && s.lirik.n) this.lupakan();
    if (a.basah && !kering) this.kotori(); if (a.ketahuan && s.baju.pakai !== 'batik' && this.acak() < a.ketahuan[0]) { baris.push(['warga', 'Yang amplopnya kosong siapa, ya? Nomor tujuh belas?']); this.namaBaik(a.ketahuan[1]); }
    if (a.nama) this.namaBaik(a.nama); if (a.lamar) s.lamar = true; if (p.jalur) { const l = (s.cerita.arah ??= { baik: 0, gelap: 0 }); l[p.jalur]++; }
    if (a.risiko && (p.main && this.coba ? !this.coba.menang : this.acak() < a.risiko[0])) { const [, r, kata] = a.risiko; baris.push(['layar', kata]); if (r.uang) this.bayar(r.uang, untuk, 'wajib'); if (r.nama) this.namaBaik(r.nama); if (r.level) { this.naikDicari(r.level); kejar = true; } }
    if (a.level) { this.naikDicari(a.level); kejar = true; }
    return { baris, kejar };
  }
  /** jauh: pemain cuma lewat dari kejauhan dan belum ditanya, jadi kejadiannya boleh datang lagi di hari lain. */
  lewatiKejadian(k, jauh = false) { (k.langka ? this.s.momen.temu : this.s.acak.hasil)[k.id] ??= jauh ? -2 : -1; }

  // ---- jualan keliling ----
  ambilDagangan(mahal) { this.bayar(ATUR.jualan.modal, 'Modal jualan'); this.s.shift.jualan++; this.s.jualan = { sisa: ATUR.jualan.isi, laku: 0, mahal, razia: false }; }
  laku(n) { const j = this.s.jualan; n = Math.min(n, j.sisa); j.sisa -= n; j.laku += n; this.s.shift.laku += n; this.dapat(n * ATUR.jualan.harga[j.mahal ? 1 : 0], 'Jualan'); if (!j.sisa) { this.s.jualan = null; this.kabar('Daganganmu habis', 'baik'); } }
  kembaliDagangan(uang) { this.s.jualan = null; if (uang) this.dapat(uang, 'Sisa dagangan'); }
  hilangDagangan() { this.s.jualan = null; this.kabar('Daganganmu disita', 'buruk'); }

  // ---- menabrak orang ----
  menabrak(saksi, id) { this.s.tabrak.tunda = { saksi, id }; if (this.goyang()) this.goyang(); }
  /** Tersenggol pelan: dimarahi. Yang ketiga kali jadi omongan. */
  menyenggol() { const t = this.s.tabrak; this.naikDicari(1); if (++t.senggol % 3 === 0) this.namaBaik(-1); }
  tolongKorban() { const s = this.s, T = ATUR.tabrak; s.tabrak.tunda = null; s.tabrak.tolong++; this.bayar(T.obat, 'Biaya puskesmas korban', 'wajib'); this.lewat(T.menit); }
  /** Mengembalikan true kalau korbannya mau. Kalau tidak, uangnya tetap hilang dan dia bisa melapor. */
  uangDamai(saksi, id) { const s = this.s, T = ATUR.tabrak, mau = this.acak() < T.damaiMau; s.tabrak.tunda = null; s.tabrak.damai++; this.bayar(T.damai, 'Uang damai'); if (mau) { s.jejakKotor++; if (saksi) this.namaBaik(-1); } else { this.namaBaik(-1); this.#dilaporkan(T.lapor[1]); } return mau; }
  tabrakLari(saksi, id) { const s = this.s, T = ATUR.tabrak; s.tabrak.tunda = null; s.tabrak.lari++; s.jejakKotor += T.jejak; if (saksi) this.namaBaik(-T.nama); this.#korban(id, saksi); this.#dilaporkan(T.lapor[saksi ? 0 : 1], saksi); }
  #dilaporkan(peluang, saksi = 0) { const s = this.s; if (s.buron || s.buronPada !== null || this.acak() >= peluang) return; s.buronPada = s.menit + ATUR.jedaBuron[saksi ? 0 : 1]; s.buronKarena = 'Korban tabrakan itu melapor, lengkap dengan pelat nomornya. Kamu buronan.'; this.naikDicari(3); }

  // ---- mencuri kendaraan ----
  mobilCurian() { return !!this.s.curian && nomorMobil(this.s.curian.i); }
  kataCurian() { return this.s.curian ? kataKendaraan(this.s.curian.i) : 'motor'; }
  gantiCurian() { return this.mobilCurian() ? ATUR.curiMobil.ganti : ATUR.gantiMotor; }
  /** Ambil motor parkir nomor i di { x, z, h }. saksi: banyaknya orang yang melihat. */
  curi(i, { x, z, h }, saksi = 0) {
    const s = this.s, mobil = i >= 100; if (!saksi && this.acak() < (mobil ? ATUR.curiMobil.alarm : ATUR.alarm)) { saksi = 1; this.kabar('Alarmnya berbunyi!', 'buruk'); }
    s.curian = { i, x, z, h, asal: [x, z, h], bensin: parkiran(i).bensin, lapor: s.menit + (mobil ? ATUR.curiMobil.lapor : ATUR.lapor), dicari: saksi > 0, curiga: 0 };
    s.hilang.push(i); s.maling.dicuri++; if (saksi) s.maling.dikenali = true; this.#umum('curian', { baru: true });
  }
  /** Kendaraan nomor i dirampas dari orangnya di jalan. Dia melihat wajahmu, jadi kamu langsung dikejar dan nanti dicari polisi. Kendaraan curian yang lama ditinggal. */
  rampasJalan(i, { x, z, h }) {
    const s = this.s; if (s.curian) this.#lepasCurian('ditinggal'); s.curian = { i, x, z, h, asal: [x, z, h], bensin: parkiran(i).bensin, lapor: s.menit + (nomorMobil(i) ? ATUR.curiMobil.lapor : ATUR.lapor), dicari: true, curiga: 0, rampas: true }; s.maling.dicuri++; s.maling.dikenali = true; s.maling.dirampas = (s.maling.dirampas ?? 0) + 1; s.jejakKotor += 2;
    this.namaBaik(-ATUR.rampas.nama); if (!s.buron && s.buronPada === null) s.buronPada = s.menit + ATUR.rampas.lapor; this.#umum('curian', { baru: true });
  }
  /** Jatuh dari atap setinggi t meter. */
  jatuhAtap(t) { const s = this.s; s.sehat = Math.max(1, s.sehat - (t > 5 ? 2 : 1)); this.lelah(10); this.kabar(`Kamu jatuh dari ketinggian ${Math.round(t)} meter. Badanmu sakit`, 'buruk'); }
  gagalRampas(kata = 'mobil') { const s = this.s; s.sehat = Math.max(1, s.sehat - 1); s.jejakKotor++; this.namaBaik(-2); this.kabar(`Kamu gagal merampas ${kata}. Orangnya melihat wajahmu`, 'buruk'); }
  #lepasCurian(akhir) { const s = this.s, i = s.curian.i, pulang = akhir !== 'dijual'; s.maling.motor.push({ i, akhir, ganti: false }); s.curian = null; s.pakaiCuri = false; if (pulang) s.hilang = s.hilang.filter((n) => n !== i); else s.maling.korban.push(i); this.#umum('curian', {}); }
  hargaCurian() { const c = this.s.curian; return Math.round(parkiran(c.i).harga * (c.dicari ? ATUR.dicariKena : 1) / 10) * 10; }
  jebakan() { const d = this.s.curian.dicari; return this.acak() < (this.mobilCurian() ? ATUR.curiMobil.jebakan[d ? 1 : 0] : d ? ATUR.jebakanDicari : ATUR.jebakan); }
  /** Polisi menunggu di bengkel: langsung jadi buronan dan dikejar. */
  digerebek() { this.s.maling.dikenali = true; this.#jadiBuron('Polisi sudah melihat wajahmu. Lari!'); this.#umum('dikejar'); }
  #jadiBuron(teks) { const s = this.s; s.buronPada = null; if (s.buron) return; s.buron = { curiga: 0, foto: !!(s.tanda.jualMobil || s.tanda.jualSewaan || this.mobilCurian()) }; this.lupakan(); if (s.buron.foto) teks += ' Fotonya ditempel di mana-mana.'; if (s.ojek) { s.ojek = null; this.#umum('ojek'); } this.kabar(teks, 'buruk'); this.#umum('buron'); }
  jualCurian() { const s = this.s, n = this.hargaCurian(), kata = this.kataCurian(), bocor = this.mobilCurian() ? ATUR.curiMobil.bocor : 0; if (bocor) s.tanda.jualMobil = true; this.#lepasCurian('dijual'); s.maling.dijual++; s.jejakKotor += 2; s.maling.hasil += n; this.dapat(n, `Jual ${kata} curian`); this.namaBaik(-2);
    const urut = s.maling.dikenali ? 0 : 1; if (!s.buron && s.buronPada === null && this.acak() < Math.max(bocor, ATUR.dibocorkan[urut])) s.buronPada = s.menit + ATUR.jedaBuron[urut];
    return n; }
  /** Mengembalikan true kalau ketahuan. */
  pulangkanCurian() { const s = this.s, tahu = s.curian.dicari; this.#lepasCurian('kembali'); s.maling.dikembalikan++; if (tahu) this.namaBaik(-1); return tahu; }
  /** Tertangkap warga. Yang kedua berakhir di kantor polisi. */
  tertangkap(bohong) {
    this.lupakan(); const s = this.s, ganti = this.gantiCurian(), rampas = s.curian.rampas, untuk = `Ganti rugi ${this.kataCurian()}`; this.#lepasCurian('tertangkap'); s.maling.tertangkap++; s.ditangkap++; if (bohong) s.jejakKotor++; s.maling.dikenali = true;
    s.sehat = Math.max(1, s.sehat - (bohong ? 3 : 1)); this.namaBaik(-2); this.dekat('yanto', -1); this.dekat('ida', -1);
    s.maling.motor.at(-1).ganti = s.uang >= ganti; this.bayar(ganti, untuk, 'wajib');
    if (rampas) s.buronPada = null; if (s.ditangkap > 1 || rampas) this.dipenjara(false, true); else this.lewat(120);
  }
  // ---- memukul dan memalak ----
  /** Uang hasil kejahatan yang belum disita. */
  hasilKotor() { return this.s.maling.hasil + this.s.jahat.hasil; }
  #sita() { const s = this.s, h = this.hasilKotor(); s.maling.hasil = s.jahat.hasil = 0; if (h) this.bayar(h, 'Disita polisi', 'wajib'); }
  /** Akibat yang sama untuk semua kekerasan: terlihat menurunkan nama, sepi hanya kamu yang tahu. Dua-duanya bisa dilaporkan. */
  #akibat(saksi, nama) {
    const s = this.s; if (saksi) this.namaBaik(-nama); else s.jejakKotor++;
    if (!s.buron && s.buronPada === null && this.acak() < (saksi ? ATUR.laporTerlihat : ATUR.laporSepi)) { s.buronPada = s.menit + ATUR.jedaBuron[saksi ? 0 : 1]; s.buronKarena = 'Korbanmu melapor, dan ingat wajahmu. Kamu buronan.'; }
  }
  /** Satu catatan per korban; dipukul lalu diambil uangnya tetap satu orang. */
  #korban(siapa, saksi, uang = 0, lanjut = false) { const l = this.s.jahat.korban, k = lanjut && l.at(-1)?.siapa === siapa ? l.at(-1) : null; if (k) { k.terlihat ||= saksi > 0; k.uang += uang; } else l.push({ siapa, terlihat: saksi > 0, uang, diganti: false }); }
  /** Memukul orang yang tidak menantang: naik bertahap, satu tingkat kalau dilihat dan satu lagi kalau korbannya melapor. Polisi baru mencari kalau sudah lewat dari hansip. */
  memukul(saksi, siapa) {
    const s = this.s; s.jahat.pukul++; this.#korban(siapa, saksi); if (saksi) this.namaBaik(-1); else s.jejakKotor++;
    const n = s.lirik.n + (saksi ? 1 : 0) + (this.acak() < (saksi ? ATUR.laporTerlihat : ATUR.laporSepi) ? 1 : 0); if (s.buron || n === s.lirik.n) return;
    if (n > 3 && s.buronPada === null) { s.buronPada = s.menit + ATUR.jedaBuron[saksi ? 0 : 1]; s.buronKarena = 'Sudah banyak yang melapor soal kamu. Sekarang polisi mencarimu.'; } this.naikDicari(Math.min(3, n));
  }
  /** Ganti biaya berobat warga yang pernah dipukul: dia mau melayani lagi. */
  damaiMusuh(id) { this.bayar(ATUR.damaiMusuh, 'Ganti biaya berobat'); delete this.s.musuh[id]; this.turunkan(); }
  palak(uang, saksi, siapa) { const s = this.s; this.#korban(siapa, saksi, uang); s.jahat.palak++; if (uang) { s.jahat.hasil += uang; this.dapat(uang, 'Hasil malak'); } this.#akibat(saksi, 1); }
  rampas(uang, saksi, siapa) { const s = this.s; this.#korban(siapa, saksi, uang, true); s.jahat.rampas++; s.jahat.hasil += uang; this.dapat(uang, 'Ambil dari dompet orang'); this.#akibat(saksi, 2); }
  /** Memukul warga yang namanya kamu tahu. */
  pukulKenal(id) { const s = this.s; if (s.musuh[id]) return false; s.musuh[id] = true; s.jahat.pukul++; this.#korban(id, 1); if (s.dekat[id]) this.dekat(id, -5); this.namaBaik(-2); return true; }
  /** Kalah dari warga: kantor polisi. Yang kedua, atau kalau sudah buronan, langsung ditahan. */
  dikeroyok() {
    this.lupakan(); const s = this.s; s.jahat.kantor++; s.ditangkap++; s.sehat = Math.max(1, s.sehat - 3); if (s.ditangkap > 1 || s.buron) return void this.dipenjara(false, true); this.#sita(); this.namaBaik(-2); s.buronPada = null;
    this.bayar(ATUR.dendaPukul, 'Denda dan ganti rugi', 'wajib'); this.lewat(240);
  }
  pingsan() { this.s.sehat = Math.max(1, this.s.sehat - 1); this.lelah(15); this.lewat(30); }
  // ---- melawan preman ----
  #dendam() { const s = this.s, [a, b] = ATUR.preman.dendam; s.preman.dendam ??= s.menit + a + (b - a) * this.acak(); }
  /** Orang yang mencari pemain, datang beberapa jam lagi. */
  dendam() { this.#dendam(); }
  /** Menang: nama baik dan patungan dari orang di sekitar, dan mungkin dilirik bosnya. tempat null: yang dilawan adalah mereka yang datang membalas, dan urusannya selesai di situ. */
  lawanPreman(tempat) {
    const s = this.s, [a, b] = ATUR.preman.hadiah, n = ADEGAN.find((q) => q.id === tempat)?.jumlah ?? 2; s.preman.menang++; this.namaBaik(tempat ? ATUR.preman.nama : 1); if (tempat) { s.preman.selesai[tempat] = 'lawan'; this.#dendam(); }
    this.dapat(n * Math.round((a + (b - a) * this.acak()) / 5) * 5, 'Patungan warga, preman kalah'); this.kabar('Orang-orang di sekitar patungan untukmu', 'baik'); if (tempat) dilirikBos(this); else bosKalah(this);
  }
  /** Kalah juga dihargai kalau yang dibela warga, tapi dompetnya tetap diambil. */
  kalahPreman(tempat) {
    const s = this.s, P = ATUR.preman, n = Math.min(P.rampasMaks, Math.round(this.s.uang * P.rampas / 5) * 5); s.preman.kalah++; if (n) this.bayar(n, 'Diambil preman');
    if (tempat) { s.preman.selesai[tempat] = 'kalah'; this.namaBaik(1); } this.pingsan();
  }
  /** Warga datang kalau namamu cukup baik. */
  panggilWarga(tempat) { const s = this.s; if (s.nama < ATUR.preman.warga) return false; s.preman.selesai[tempat] = 'warga'; this.namaBaik(1); return true; }
  bayarPreman(tempat) { this.bayar(ATUR.preman.jatah, 'Uang keamanan'); this.s.preman.selesai[tempat] = 'bayar'; this.#dendam(); }
  lewatPreman(tempat) { this.s.preman.selesai[tempat] = 'lewat'; this.namaBaik(-1); }
  balasDatang() { this.s.preman.dendam = null; }
  /** Bang Rompal: warga lain diam-diam senang, tapi dia tidak meminjami lagi dan utangnya jadi lebih mahal. */
  lawanRompal() { const s = this.s; if (s.musuh.rompal) return false; s.musuh.rompal = true; s.preman.menang++; this.namaBaik(1); if (s.tanda.rompal === 'pinjam') this.utang(50, 'Bang Rompal, “biaya sakit hati”'); this.#dendam(); return true; }

  /** Polisi datang ke tempat keributan. */
  keributan() { if (this.s.lirik.n > 2) this.#jadiBuron('Polisi datang. Lari!'); else this.naikDicari(3); this.#umum('dikejar'); }

  /** Akhir untuk buronan: uangnya disita, harinya selesai. */
  dipenjara(serah = false, terhitung = false) {
    const s = this.s; if (!terhitung) s.ditangkap++; this.#sita(); s.tanda[serah ? 'serah' : 'sel'] = true; this.namaBaik(serah ? -1 : -2); if (s.curian) this.#lepasCurian('tertangkap'); this.tamat();
  }
  kabur() { const s = this.s; this.bayar(ATUR.ongkosKabur, 'Tiket bus'); s.tanda.kabur = true; s.nama = 0; if (s.curian) this.#lepasCurian('ditinggal'); this.tamat(); }

  /** Masih ada hari berikutnya di musim ini. */
  bisaLanjut() { const s = this.s; return s.tamat && s.hari < HARI_TERAKHIR && !s.tanda.kabur && s.ditangkap < 3; }
  /** Bayar satu utang, penuh atau dicicil. */
  lunasi(i, n = this.s.utang[i][1]) {
    const s = this.s, u = s.utang[i], [nama, sisa] = u; this.bayar(n, `Bayar utang: ${nama}`); if (n < sisa) { u[1] = sisa - n; return; }
    s.utang.splice(i, 1); const id = kenalUtang(nama); if (/^Sewa/.test(nama)) s.rumah.nunggak = 0; if (id && (id !== 'ida' || s.rumah.id === 1)) this.dekat(id, 1); if (id === 'ida' && ['utang', 'tempo'].includes(s.sewa.status)) s.sewa.status = 'lunas'; this.kabar('Satu utang lunas', 'baik');
  }
  /** Tidur, lalu bangun di hari berikutnya. Yang diingat orang ikut, yang harian mulai lagi. */
  besok() {
    const s = this.s, a = awal(), T = s.tanda, tetap = ['kenalIda', 'kenalTini', 'kenalYanto', 'rompal', 'tertipu']; if (!this.bisaLanjut()) return false;
    s.kemarin = { sel: !!(T.sel || T.serah), dicuri: s.maling.dicuri > 0, preman: s.preman.menang > 0, nebeng: !!T.nebeng, harian: !!T.harian, dijual: s.maling.dijual > 0 }; if (T.ibu) s.ibu = T.ibu;
    s.sudah = [...new Set([...s.sudah, ...Object.keys(s.acak.hasil).filter((id) => s.acak.hasil[id] !== -2), ...Object.keys(s.momen.temu)])];
    if (s.titip?.datang) this.namaBaik(-1); s.titip = null; pinggirkan(this);      // kurirnya menunggu sampai malam
    this.#bajuMalam(); s.hari++; const lemah = s.sehat < 3, siang = s.sehat <= 1 && !s.kemarin.sel; s.sehat = Math.max(2, s.sehat);
    this.#usir(); this.#dicariOrang(); this.#penagih(); nasibPagi(this); rantaiPagi(this); pagiGadai(this); const p = this.pinjaman(); if (p && s.hari > p[2] && (s.hari - p[2]) % 7 === 1) p[1] = Math.round(p[1] * (1 + ATUR.pinjol.bunga));      // tumbuh tiap minggu sesudah jatuh tempo
    s.menit = (siang ? 9 : ATUR.mulaiJam) * 60; s.tenaga = lemah ? 45 : s.cerita.begadang === s.hari - 1 ? 40 : punya(this, 'springbed') ? 100 : RUMAH[s.rumah.id].pagi; s.tenaga = Math.min(100, s.tenaga + tidurNyenyak(this)); if (kampungPagi(this)) this.kabar('Kamu menatap foto keluarga lebih lama pagi ini. Sehat +1', 'baik'); s.uangPagi = s.uang;
    for (const k of ['makan', 'catatan', 'disapa', 'antar', 'antarKe', 'antarBuka', 'motor', 'motorKe', 'bensin', 'ojek', 'ojekKe', 'ojekBuka', 'narik', 'dilewati', 'bintang', 'sewaan', 'pakaiSewa', 'pakaiMilik', 'narikSendiri', 'pesananKe', 'tabrak', 'curian', 'pakaiCuri', 'hilang', 'jahat', 'shift', 'jualan', 'ganti', 'tuju', 'kejadian', 'tamat', 'alasan', 'buron']) s[k] = a[k];
    s.maling = { ...a.maling, dikenali: s.maling.dikenali, hasil: s.maling.hasil }; s.acak = { ...a.acak, baik: s.acak.baik }; s.momen.temu = {}; { const n = s.lirik.n; if (n > 1) this.kabar(n > 2 ? 'Hansip sudah berhenti mencarimu. Tinggal beberapa orang yang melirik' : 'Warga sudah berhenti mencarimu', 'baik'); s.reda = 0; s.lirik = { n: n > 2 ? 1 : 0, pada: ATUR.mulaiJam * 60, curiga: 0 }; } if (s.buronPada !== null) s.buronPada = 8 * 60;
    const dicari = bosMencari(this); s.preman = { ...a.preman, selesai: s.hari % 7 === 1 ? {} : Object.fromEntries(Object.entries(s.preman.selesai).filter(([, v]) => v === 'lawan' || v === 'warga')), dendam: s.preman.dendam === null && !dicari ? null : 16 * 60 };      // tiap minggu ada preman baru
    this.#bonPagi(); s.hariBantu = {}; s.tanda = Object.fromEntries(Object.entries(T).filter(([k]) => tetap.includes(k)));
    for (const id of ['galon', 'paket', 'botol']) while (this.punya(id)) this.buang(id);
    if (s.rumah.id === 3 || punya(this, 'dapur')) s.makan = 1; if (!s.rumah.id && s.uang > 20 && this.acak() < .25) { const n = Math.min(50, Math.floor(s.uang / 4)); s.uang -= n; s.uangPagi = s.uang; s.rumah.hilang = [s.hari, n]; }
    if (s.hari % 7 === 0) { s.sewa = { status: this.hargaSewa() ? 'jalan' : 'bebas', bayar: 0 }; if (masihCicil(s)) s.utang.push(['Cicilan motor', CERITA.cicilan]); } else if (s.sewa.status === 'jalan') s.sewa.status = 'utang';
    return true;
  }

  /** Kalimat tujuan yang tampil di layar. */
  tujuan() {
    const s = this.s, p = this.pesanan();
    if (s.sewa.status === 'belum') return 'Temui orang di depan pintu kamarmu';
    if (p) { const m = Math.ceil(this.sisaAntar()); return `Antar ${p.barang} ke ${p.petunjuk}. ${m > 0 ? `Sisa ${m} menit` : 'Sudah telat'}`; }
    if (s.curian && s.pakaiCuri) {
      if (s.curian.bensin <= 0) return `Bensin ${this.kataCurian()}nya habis. Dorong ke penjual bensin terdekat, atau tinggalkan`;
      return s.curian.dicari ? `${this.mobilCurian() ? 'Mobil' : 'Motor'} ini dicari. Jauhi orang, lalu jual di tepi kali atau kembalikan` : 'Milik orang. Jual di tepi kali, atau kembalikan sebelum pemiliknya sadar';
    }
    if (s.buron) return 'Kamu buronan. Jauhi orang sampai reda, atau buka ponsel dan pilih Dicari untuk menyelesaikannya';
    if (s.lirik.n >= 3) return `Hansip mencarimu. Jauhi orang sampai reda, atau minta maaf lewat ponsel, ${rp(this.hargaMaaf() + ATUR.dicari.lewatPonsel)}`;
    if (s.tabrak.tunda) return 'Ada orang tertabrak. Berhenti dan tolong dia, atau pergi';
    if (s.jualan && !s.motor.ada && !s.sewaan) return `Jualan: sisa ${s.jualan.sisa}. Dekati orang lewat dan tawarkan, atau kembalikan sisanya ke pasar`;
    if (siapMenolong(this)) return 'Ada kebakaran di gang! Cepat ke sana, warga butuh bantuan';
    if (s.motor.ada || s.sewaan || kerjaMilik(s)) {
      const k = this.kerja(), becak = k === 'becak', isi = this.wadahKerja().bensin, p = this.pesananOjek(), o = s.ojek;
      if (o && o.tahap !== 'tawar') {
        if (isi <= 0) return this.punya('botol') ? 'Tuang bensin botolnya di dekat kendaraanmu' : 'Bensin habis. Dorong ke penjual eceran atau SPBU, titip lewat ponsel, atau batalkan pesanannya';
        if (o.tahap === 'jemput') return p.jenis === 'penumpang' ? `Jemput ${ORANG[p.siapa].nama} di ${lokasi(p.dari).nama}` : `Ambil ${p.barang} di ${lokasi(p.dari).nama}`;
        const m = Math.ceil(this.sisaOjek()); return `Antar ${p.jenis === 'penumpang' ? ORANG[p.siapa].nama : p.barang} ke ${lokasi(p.ke).nama}. ${m > 0 ? `Sisa ${m} menit` : 'Sudah telat'}`;
      }
      if (isi < 12) return isi <= 0 && this.punya('botol') ? 'Tuang bensin botolnya di dekat kendaraanmu' : isi <= 0 ? 'Bensin habis. Dorong ke penjual eceran, beli sebotol jalan kaki, atau titip lewat ponsel' : 'Bensinnya tipis. Isi di SPBU, atau beli botolan di pinggir jalan';
      if (becak && s.tenaga < 12) return 'Tenagamu hampir habis. Makan di penjual terdekat, atau titip makanan lewat ponsel';
      if (!k) return `Mobil rental. Kembalikan sebelum jam ${ATUR.mobil.tutup}, atau jalan-jalan dulu`;
      if (!o && !this.adaPesanan(k)) return `Pesanan hari ini habis. Kembalikan ${{ ojek: 'motor ke Mas Yanto', taksi: 'mobil ke rental', becak: 'becak ke juragannya' }[k]}, atau jalan-jalan dulu`;
      return o ? 'Ada pesanan masuk. Terima atau lewati' : becak ? 'Tunggu penumpang. Boleh sambil keliling di jalan samping' : 'Tunggu ponselmu berbunyi. Keliling dulu juga boleh';
    }
    if (s.tanda.galon === 'bawa') return 'Antar galon ke Kakek Darmo, belok di gang samping';
    const kantor = !(s.sewa.status === 'jalan' && this.jam() >= 18) && tujuanKantor(this); if (kantor) return kantor;
    const cerita = tujuanCerita(this); if (cerita && !(s.sewa.status === 'jalan' && this.jam() >= 18)) return cerita;
    const ajakan = ajakMisi(this); if (ajakan) return ajakan.teks; const [jejak] = s.hari > 1 && s.sewa.status !== 'jalan' && !s.antar ? titikJejak(this) : []; if (jejak) return jejak.tujuan;
    if (s.sewa.status === 'jalan') {
      const k = this.sisaSewa();
      if (this.jam() >= ATUR.jamTagih) return s.rumah.id === 1 ? `Bu Ida menunggu di depan kamarmu. Kurang ${rp(k)}` : `${s.rumah.id === 4 ? 'Cicilan rumah' : 'Sewa'} ditagih malam ini, kurang ${rp(k)}. Bayar di rumah atau lewat Dompet`;
      if (s.uang >= k) return s.rumah.id === 1 ? 'Uangnya cukup. Bayar sewa ke Bu Ida' : `Uangnya cukup. Bayar ${this.kataSewa()} lewat Dompet`;
      if (!s.tanda.kenalTini && !s.tanda.kenalYanto) return 'Cari uang sewa. Jalan ke mulut gang, ada warung dan pangkalan ojol';
      return `Kumpulkan sewa Rp${k} ribu sebelum jam 20.00`;
    }
    if (s.uang < 15 && !s.makan && !s.tanda.masjid && this.jam() >= 15 && this.jam() < 19) return 'Belum makan? Ada nasi kotak di teras masjid, jam setengah lima sore';
    return this.jam() >= 19 ? ['Terminal masih buka. Tidur di bangku panjang', 'Pulang dan tidur di kamarmu'][s.rumah.id] ?? 'Pulang dan tidur di rumahmu' : 'Sisa hari ini milikmu. Tidurlah kapan saja kalau mau melewatinya';
  }

  tamat() {
    const s = this.s;
    if (s.tamat) return;
    if (s.sewa.status === 'jalan') this.gagalSewa();
    if (s.antar) this.batalAntar(); if (s.jualan) this.kembaliDagangan(Math.floor(s.jualan.sisa * ATUR.jualan.modal / ATUR.jualan.isi / 2));
    if (s.tabrak.tunda) this.tabrakLari(s.tabrak.tunda.saksi, s.tabrak.tunda.id);
    if (s.motor.ada) this.kembaliMotor(ATUR.denda); if (s.sewaan) this.kembaliSewa(s.sewaan.jenis === 'mobil' ? ATUR.mobil.telat : ATUR.denda);
    if (s.curian) s.maling.motor.push({ i: s.curian.i, akhir: 'ditinggal', ganti: false });
    tutupBabak(this); siapkanGantung(this); tetapMalam(this); gelapMalam(this); bebanMalam(this); this.#usahaMalam(); lapakMalam(this); tokoMalam(this); kreditMalam(this); armadaMalam(this); tutupHari(this); this.pesanDidiamkan(); s.alasan = []; const tempo = s.utang.find((u) => u[0] === TEMPO);
    if (tempo && s.hari >= 4) { tempo[0] = 'Sewa kamar'; s.sewa.status = 'utang'; s.tanda.tempoLewat = true; this.namaBaik(-1); }
    if (s.hari % 7 === 0 && s.utang.some(([k]) => !/^Kasbon/.test(k) && k !== PINJOL)) { s.tanda.bunga = true; for (const u of s.utang) if (!/^Kasbon/.test(u[0]) && u[0] !== PINJOL) u[1] = Math.round(u[1] * (1 + CERITA.bunga)); }
    if (s.makan >= 2 && s.tenaga >= 35 && s.sehat < 8 && s.hari > 1) s.sehat++;
    if (s.makan < 2) { s.sehat--; s.alasan.push(s.makan ? 'cuma makan sekali' : 'tidak makan'); }
    if (s.tenaga < 15 && s.rumah.id < 2) { s.sehat--; s.alasan.push('terlalu capek'); }
    s.sehat = Math.max(0, s.sehat); s.tamat = true;
    if (!this.bisaLanjut()) s.ending ??= tentukan(this);
    this.#umum('tamat');
  }
}
