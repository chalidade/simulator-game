import { ATUR, BARANG, KEJADIAN, KOPER_AWAL, OJEK, ORANG, PESANAN } from './data.js';
import { lokasi, rute } from './peta.js';

const jepit = (x, a, b) => Math.min(b, Math.max(a, x));

export const VERSI = 2;
export const awal = () => ({
  versi: VERSI, menit: ATUR.mulaiJam * 60, uang: ATUR.uang, sehat: ATUR.sehat, nama: ATUR.namaBaik, tenaga: ATUR.tenaga,
  makan: 0, utang: [], koper: [...KOPER_AWAL], catatan: [],
  dekat: { tini: 1, ida: 0, yanto: 0, kakek: 0, dodi: 0 }, obrolan: {}, disapa: {}, tanda: {},
  sewa: { status: 'belum', bayar: 0 },          // belum | jalan | lunas | tempo | utang
  antar: null, antarKe: 0, antarBuka: 0,
  motor: { ada: false, x: -6.3, z: 4.6, h: Math.PI / 2 }, motorKe: 0, bensin: ATUR.bensinAwal,
  ojek: null, ojekKe: 0, ojekBuka: 0, narik: 0, dilewati: 0, bintang: [],   // ojek: { i, tahap: tawar | jemput | antar, mulai, batas, goyang }
  kejadian: 0, hantu: true, tamat: false,
});

/** Aturan hari: jam, uang, koper, tagihan. Tidak tahu apa-apa soal tampilan. */
export class Hari extends EventTarget {
  constructor(simpanan) { super(); this.s = simpanan ?? awal(); }

  #umum(jenis, isi) { this.dispatchEvent(Object.assign(new Event(jenis), isi)); }
  kabar(teks, nada = 'biasa') { this.#umum('kabar', { teks, nada }); }

  jam() { return this.s.menit / 60; }
  jamTeks(m = this.s.menit) { return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}.${String(Math.floor(m % 60)).padStart(2, '0')}`; }

  /** Jalankan jam. dt dalam detik sungguhan. */
  jalan(dt, lari = false) {
    const s = this.s;
    if (s.tamat) return;
    if (lari) s.tenaga = Math.max(0, s.tenaga - ATUR.lari * dt);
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
    if (s.sewa.status === 'jalan' && this.jam() >= ATUR.jamBatas) { this.gagalSewa(); this.kabar('Bu Ida pulang tanpa uang. Sisanya jadi utang.', 'buruk'); }
    if (s.motor.ada) this.#cekMotor();
    if (s.menit >= 24 * 60) this.#umum('larut');
  }

  #catat(jumlah, untuk) { this.s.catatan.push([Math.floor(this.s.menit), untuk, jumlah]); this.#umum('uang', { jumlah, untuk }); }
  dapat(n, untuk) { this.s.uang += n; this.#catat(n, untuk); }
  bayar(n, untuk) {
    if (n > this.s.uang) throw new Error(`uang kurang untuk ${untuk}`);
    this.s.uang -= n; this.#catat(-n, untuk);
  }
  utang(n, kepada) { this.s.utang.push([kepada, n]); this.kabar(`Utang bertambah Rp${n} ribu`, 'buruk'); }
  totalUtang() { return this.s.utang.reduce((a, u) => a + u[1], 0); }

  tagihanBaru() { this.s.sewa.status = 'jalan'; this.#umum('tagihan'); }
  sisaSewa() { const w = this.s.sewa; return w.status === 'jalan' ? ATUR.sewa - w.bayar : 0; }
  bayarSewa(n) {
    this.bayar(n, 'Sewa kamar');
    this.s.sewa.bayar += n;
    if (this.s.sewa.bayar >= ATUR.sewa) { this.s.sewa.status = 'lunas'; this.ambil('sukuan'); this.kabar('Sewa minggu ini lunas', 'baik'); }
  }
  tempo() { this.utang(this.sisaSewa(), 'Sewa, tempo tiga hari'); this.s.sewa.status = 'tempo'; }
  gagalSewa() { this.utang(this.sisaSewa(), 'Sewa kamar'); this.s.sewa.status = 'utang'; this.namaBaik(-1); }

  punya(id) { return this.s.koper.includes(id); }
  penuh() { return this.s.koper.some((id) => BARANG[id].berat); }
  ambil(id) { if (this.s.koper.length >= 12) { this.kabar('Kopermu penuh', 'buruk'); return false; } this.s.koper.push(id); this.#umum('koper'); return true; }
  buang(id) { const i = this.s.koper.indexOf(id); if (i >= 0) this.s.koper.splice(i, 1); this.#umum('koper'); }
  pakai(id) { const b = BARANG[id]; if (!b.tenaga || !this.punya(id)) return false; this.buang(id); this.makan(b.tenaga, b.makan); return true; }

  makan(tenaga, porsi = 0) { this.s.makan += porsi; this.istirahat(tenaga); }
  istirahat(n) { this.s.tenaga = jepit(this.s.tenaga + n, 0, 100); }
  lelah(n) { this.istirahat(-n); }
  dekat(id, n) { this.s.dekat[id] = jepit(this.s.dekat[id] + n, 0, 5); }
  dekatHariIni(id) { if (this.s.disapa[id]) return false; this.s.disapa[id] = true; this.dekat(id, 1); return true; }
  namaBaik(n) { this.s.nama = Math.max(0, this.s.nama + n); this.kabar(n > 0 ? 'Nama baikmu naik' : 'Nama baikmu turun', n > 0 ? 'baik' : 'buruk'); }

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
  pinjamMotor() { const s = this.s; s.motorKe++; Object.assign(s.motor, { ada: true, x: -6.3, z: 4.6, h: Math.PI / 2 }); s.bensin = ATUR.bensinAwal; s.ojekBuka = s.menit + ATUR.jedaOjek; this.#umum('motor'); }
  /** Bayar setoran; yang kurang jadi utang. Mengembalikan kekurangannya. */
  kembaliMotor(denda = 0) {
    const s = this.s, harga = ATUR.setoran + denda, bayar = Math.min(harga, s.uang);
    if (bayar) this.bayar(bayar, 'Setoran motor'); if (bayar < harga) this.utang(harga - bayar, 'Setoran, Mas Yanto');
    s.motor.ada = false; s.ojek = null; if (!denda) this.dekat('yanto', 1); this.#umum('motor'); return harga - bayar;
  }
  isiBensin() { this.bayar(ATUR.bensin, 'Bensin'); this.s.bensin = 100; }
  jalanMotor(meter) { const s = this.s, a = s.bensin; s.bensin = Math.max(0, a - meter * ATUR.bensinPerMeter); if (a > 0 && !s.bensin) this.kabar('Bensinnya habis. Dorong sampai SPBU.', 'buruk'); else if (a > 6 && s.bensin <= 6) this.kabar('Bensinnya tinggal sedikit', 'buruk'); }
  #cekMotor() {
    const s = this.s;
    if (this.jam() >= ATUR.jamKembali) { this.kabar('Mas Yanto menjemput motornya sendiri. Ada dendanya.', 'buruk'); this.dekat('yanto', -1); this.kembaliMotor(ATUR.denda); return; }
    if (!s.ojek && s.bensin > 0 && s.menit >= s.ojekBuka && s.ojekKe < OJEK.length && this.sisaJatah() > 0) { s.ojek = { i: s.ojekKe++, tahap: 'tawar', goyang: 0 }; this.#umum('ojek'); }
  }
  pesananOjek() { return this.s.ojek && OJEK[this.s.ojek.i]; }
  jarakOjek(p = this.pesananOjek()) { return rute(lokasi(p.dari).di, lokasi(p.ke).di).panjang; }
  tarifOjek(p = this.pesananOjek()) { return ATUR.tarif[p.jenis] + ATUR.per100m * Math.round(this.jarakOjek(p) / 100); }
  terimaOjek() { this.s.ojek.tahap = 'jemput'; this.s.narik++; this.#umum('ojek'); }
  lewatiOjek() { const s = this.s; if (s.dilewati >= ATUR.lewati) return false; s.dilewati++; s.ojek = null; s.ojekBuka = s.menit + ATUR.jedaOjek; this.#umum('ojek'); return true; }
  jemput() { const o = this.s.ojek; o.tahap = 'antar'; o.mulai = this.s.menit; o.batas = (this.jarakOjek() / ATUR.laju + ATUR.longgar) * 60 / ATUR.detikPerJam; this.#umum('ojek'); }
  sisaOjek() { const o = this.s.ojek; return o?.tahap === 'antar' ? o.batas - (this.s.menit - o.mulai) : 0; }
  goyang() { const o = this.s.ojek; if (o?.tahap !== 'antar') return false; o.goyang++; return true; }
  selesaiOjek() {
    const s = this.s, o = s.ojek, p = this.pesananOjek(), telat = this.sisaOjek() < 0, tarif = this.tarifOjek(), goyang = p.jenis === 'paket' ? 0 : o.goyang, tip = !telat && !goyang ? ATUR.tipOjek : 0;
    const uang = telat ? Math.round(tarif * ATUR.telatOjek) : tarif + tip, bintang = Math.max(1, 5 - (telat ? 1 : 0) - Math.min(2, goyang));
    s.bintang.push(bintang); s.ojek = null; s.ojekBuka = s.menit + ATUR.jedaOjek; this.dapat(uang, 'Ngojek'); this.#umum('ojek');
    return { uang, tip, telat, goyang: o.goyang, bintang };
  }
  bintang() { const b = this.s.bintang; return b.length ? b.reduce((a, c) => a + c, 0) / b.length : 5; }
  tilang() { const s = this.s; s.tanda.tilang = true; const b = Math.min(ATUR.tilang, s.uang); if (b) this.bayar(b, 'Tilang'); if (b < ATUR.tilang) this.utang(ATUR.tilang - b, 'Denda tilang'); }

  /** Kalimat tujuan yang tampil di layar. */
  tujuan() {
    const s = this.s, p = this.pesanan();
    if (s.sewa.status === 'belum') return 'Temui orang di depan pintu kamarmu';
    if (p) { const m = Math.ceil(this.sisaAntar()); return `Antar ${p.barang} ke ${p.petunjuk}. ${m > 0 ? `Sisa ${m} menit` : 'Sudah telat'}`; }
    if (s.motor.ada) {
      const p = this.pesananOjek(), o = s.ojek;
      if (o && o.tahap !== 'tawar') {
        if (o.tahap === 'jemput') return p.jenis === 'penumpang' ? `Jemput ${ORANG[p.siapa].nama} di ${lokasi(p.dari).nama}` : `Ambil ${p.barang} di ${lokasi(p.dari).nama}`;
        const m = Math.ceil(this.sisaOjek()); return `Antar ${p.jenis === 'penumpang' ? ORANG[p.siapa].nama : p.barang} ke ${lokasi(p.ke).nama}. ${m > 0 ? `Sisa ${m} menit` : 'Sudah telat'}`;
      }
      if (s.bensin < 12) return 'Bensinnya tipis. Isi di SPBU, belok kanan dari gang';
      if (!o && (this.sisaJatah() <= 0 || s.ojekKe >= OJEK.length)) return 'Pesanan hari ini habis. Kembalikan motor ke Mas Yanto, atau jalan-jalan dulu';
      return o ? 'Ada pesanan masuk. Terima atau lewati' : 'Tunggu ponselmu berbunyi. Keliling dulu juga boleh';
    }
    if (s.tanda.galon === 'bawa') return 'Antar galon ke Kakek Darmo, belok di gang samping';
    if (s.sewa.status === 'jalan') {
      const k = this.sisaSewa();
      if (this.jam() >= ATUR.jamTagih) return `Bu Ida menunggu di depan kamarmu. Kurang Rp${k} ribu`;
      if (s.uang >= k) return 'Uangnya cukup. Bayar sewa ke Bu Ida';
      if (!s.tanda.kenalTini && !s.tanda.kenalYanto) return 'Cari uang sewa. Jalan ke mulut gang, ada warung dan pangkalan ojol';
      return `Kumpulkan sewa Rp${k} ribu sebelum jam 20.00`;
    }
    return this.jam() >= 19 ? 'Pulang dan tidur di kamarmu' : 'Sisa hari ini milikmu. Setelah jam 19.00 bisa tidur';
  }

  tamat() {
    const s = this.s;
    if (s.tamat) return;
    if (s.sewa.status === 'jalan') this.gagalSewa();
    if (s.antar) this.batalAntar();
    if (s.motor.ada) this.kembaliMotor(ATUR.denda);
    s.alasan = [];
    if (s.makan < 2) { s.sehat--; s.alasan.push(s.makan ? 'cuma makan sekali' : 'tidak makan'); }
    if (s.tenaga < 15) { s.sehat--; s.alasan.push('terlalu capek'); }
    s.tamat = true;
    this.#umum('tamat');
  }
}
