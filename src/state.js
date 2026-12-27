import { ATUR, BARANG, KEJADIAN, KOPER_AWAL, OJEK, ORANG, PARKIRAN, PESANAN, rp } from './data.js';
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
  curian: null, pakaiCuri: false, hilang: [],   // curian: { i, x, z, h, asal, bensin, lapor, dicari, curiga }; hilang: nomor motor parkir yang tidak di tempatnya
  maling: { dicuri: 0, tertangkap: 0, dijual: 0, dikembalikan: 0, dikenali: false, hasil: 0, korban: [], motor: [] },   // motor: { i, akhir: dijual | kembali | tertangkap | ditinggal, ganti }, dipakai hari-hari berikutnya
  jahat: { pukul: 0, palak: 0, rampas: 0, hasil: 0, kantor: 0, korban: [] }, musuh: {}, ditangkap: 0,   // korban: { siapa, terlihat, uang, diganti }; ditangkap: semua kasus dihitung bersama
    // musuh: warga bernama yang pernah dipukul
  preman: { selesai: {}, menang: 0, kalah: 0, dendam: null },   // selesai: tempat ke lawan | kalah | bayar | lewat | lari; dendam: menit teman-temannya datang
  buron: null, buronPada: null,   // buron: { curiga }; buronPada: menit namamu sampai ke polisi
  jejakKotor: 0,                // yang sungguh dilakukan; nama baik adalah yang diketahui orang
  kejadian: 0, hantu: true, tamat: false,
});

/** Aturan hari: jam, uang, koper, tagihan. Tidak tahu apa-apa soal tampilan. */
export class Hari extends EventTarget {
  constructor(simpanan) { super(); const a = awal(); this.s = { ...a, ...simpanan, maling: { ...a.maling, ...simpanan?.maling }, jahat: { ...a.jahat, ...simpanan?.jahat }, preman: { ...a.preman, ...simpanan?.preman } }; }

  #umum(jenis, isi) { this.dispatchEvent(Object.assign(new Event(jenis), isi)); }
  kabar(teks, nada = 'biasa') { this.#umum('kabar', { teks, nada }); }

  /** Peluang; diganti di tes supaya hasilnya pasti. */
  acak() { return Math.random(); }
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
    if (s.curian && !s.curian.dicari && s.menit >= s.curian.lapor) { s.curian.dicari = true; this.kabar('Pemilik motor sudah lapor. Orang mulai memperhatikan motormu.', 'buruk'); }
    if (s.buronPada !== null && s.menit >= s.buronPada) this.#jadiBuron(s.buronKarena ?? (s.maling.dikenali ? 'Fotomu disebar di grup warga. Kamu buronan.' : 'Penadahnya tertangkap, dan menyebut namamu. Kamu buronan.'));
    if (s.menit >= 24 * 60) this.#umum('larut');
  }

  #catat(jumlah, untuk) { this.s.catatan.push([Math.floor(this.s.menit), untuk, jumlah]); this.#umum('uang', { jumlah, untuk }); }
  dapat(n, untuk) { this.s.uang += n; this.#catat(n, untuk); }
  bayar(n, untuk) {
    if (n > this.s.uang) throw new Error(`uang kurang untuk ${untuk}`);
    this.s.uang -= n; this.#catat(-n, untuk);
  }
  utang(n, kepada) { this.s.utang.push([kepada, n]); this.kabar(`Utang bertambah ${rp(n)}`, 'buruk'); }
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
  /** Yang menyimpan bensin motor yang sedang dipakai: motor pinjaman atau motor curian. */
  tangki() { return this.s.pakaiCuri && this.s.curian ? this.s.curian : this.s; }
  isiBensin(harga = ATUR.bensin) { this.bayar(harga, 'Bensin'); this.#tuang(harga); }
  ngutangBensin() { this.utang(ATUR.bensinUtang, 'Bensin, petugas SPBU'); this.#tuang(ATUR.bensinUtang); }
  #tuang(harga) { const t = this.tangki(); t.bensin = Math.min(100, t.bensin + harga / ATUR.bensin * 100); }
  jalanMotor(meter) { const s = this.tangki(), a = s.bensin; s.bensin = Math.max(0, a - meter * ATUR.bensinPerMeter); if (a > 0 && !s.bensin) this.kabar('Bensinnya habis. Dorong sampai SPBU.', 'buruk'); else if (a > 6 && s.bensin <= 6) this.kabar('Bensinnya tinggal sedikit', 'buruk'); }
  #cekMotor() {
    const s = this.s;
    if (this.jam() >= ATUR.jamKembali) { this.kabar('Mas Yanto menjemput motornya sendiri. Ada dendanya.', 'buruk'); this.dekat('yanto', -1); this.kembaliMotor(ATUR.denda); return; }
    if (!s.ojek && !s.pakaiCuri && !s.buron && s.bensin > 0 && s.menit >= s.ojekBuka && s.ojekKe < OJEK.length && this.sisaJatah() > 0) { s.ojek = { i: s.ojekKe++, tahap: 'tawar', goyang: 0 }; this.#umum('ojek'); }
  }
  pesananOjek() { return this.s.ojek && OJEK[this.s.ojek.i]; }
  jarakOjek(p = this.pesananOjek()) { return rute(lokasi(p.dari).di, lokasi(p.ke).di).panjang; }
  tarifOjek(p = this.pesananOjek()) { return ATUR.tarif[p.jenis] + ATUR.per100m * Math.round(this.jarakOjek(p) / 100); }
  terimaOjek() { this.s.ojek.tahap = 'jemput'; this.s.narik++; this.#umum('ojek'); }
  lewatiOjek() { const s = this.s; if (s.dilewati >= ATUR.lewati) return false; s.dilewati++; s.ojek = null; s.ojekBuka = s.menit + ATUR.jedaOjek; this.#umum('ojek'); return true; }
  /** Batalkan pesanan yang sudah diterima. Barang yang sudah dibawa harus diganti. */
  batalOjek() {
    const s = this.s, o = s.ojek, ganti = o.tahap === 'antar' && !this.pesananOjek().siapa ? ATUR.gantiBarang : 0, bayar = Math.min(ganti, s.uang);
    s.bintang.push(o.tahap === 'antar' ? 1 : 2); s.ojek = null; s.ojekBuka = s.menit + ATUR.jedaOjek;
    if (bayar) this.bayar(bayar, 'Ganti barang pesanan'); if (bayar < ganti) this.utang(ganti - bayar, 'Barang pesanan, aplikasi'); this.#umum('ojek');
  }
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

  // ---- mencuri motor ----
  /** Ambil motor parkir nomor i di { x, z, h }. saksi: banyaknya orang yang melihat. */
  curi(i, { x, z, h }, saksi = 0) {
    const s = this.s; if (!saksi && this.acak() < ATUR.alarm) { saksi = 1; this.kabar('Alarmnya berbunyi!', 'buruk'); }
    s.curian = { i, x, z, h, asal: [x, z, h], bensin: PARKIRAN[i % PARKIRAN.length].bensin, lapor: s.menit + ATUR.lapor, dicari: saksi > 0, curiga: 0 };
    s.hilang.push(i); s.maling.dicuri++; if (saksi) s.maling.dikenali = true; this.#umum('curian', { baru: true });
  }
  #lepasCurian(akhir) { const s = this.s, i = s.curian.i, pulang = akhir !== 'dijual'; s.maling.motor.push({ i, akhir, ganti: false }); s.curian = null; s.pakaiCuri = false; if (pulang) s.hilang = s.hilang.filter((n) => n !== i); else s.maling.korban.push(i % PARKIRAN.length); this.#umum('curian', {}); }
  hargaCurian() { const c = this.s.curian; return Math.round(PARKIRAN[c.i % PARKIRAN.length].harga * (c.dicari ? ATUR.dicariKena : 1) / 10) * 10; }
  jebakan() { return this.acak() < (this.s.curian.dicari ? ATUR.jebakanDicari : ATUR.jebakan); }
  /** Polisi menunggu di bengkel: langsung jadi buronan dan dikejar. */
  digerebek() { this.s.maling.dikenali = true; this.#jadiBuron('Polisi sudah melihat wajahmu. Lari!'); this.#umum('dikejar'); }
  #jadiBuron(teks) { const s = this.s; s.buronPada = null; if (s.buron) return; s.buron = { curiga: 0 }; if (s.ojek) { s.ojek = null; this.#umum('ojek'); } this.kabar(teks, 'buruk'); this.#umum('buron'); }
  jualCurian() { const s = this.s, n = this.hargaCurian(); this.#lepasCurian('dijual'); s.maling.dijual++; s.jejakKotor += 2; s.maling.hasil += n; this.dapat(n, 'Jual motor curian'); this.namaBaik(-2);
    const urut = s.maling.dikenali ? 0 : 1; if (!s.buron && s.buronPada === null && this.acak() < ATUR.dibocorkan[urut]) s.buronPada = s.menit + ATUR.jedaBuron[urut];
    return n; }
  /** Mengembalikan true kalau ketahuan. */
  pulangkanCurian() { const s = this.s, tahu = s.curian.dicari; this.#lepasCurian('kembali'); s.maling.dikembalikan++; if (tahu) this.namaBaik(-1); return tahu; }
  /** Tertangkap warga. Yang kedua berakhir di kantor polisi. */
  tertangkap(bohong) {
    const s = this.s; this.#lepasCurian('tertangkap'); s.maling.tertangkap++; s.ditangkap++; if (bohong) s.jejakKotor++; s.maling.dikenali = true;
    s.sehat = Math.max(1, s.sehat - (bohong ? 3 : 1)); this.namaBaik(-2); this.dekat('yanto', -1); this.dekat('ida', -1);
    const n = Math.min(ATUR.gantiMotor, s.uang); if (n) this.bayar(n, 'Ganti rugi motor'); s.maling.motor.at(-1).ganti = n === ATUR.gantiMotor; if (n < ATUR.gantiMotor) this.utang(ATUR.gantiMotor - n, 'Ganti rugi motor');
    if (s.ditangkap > 1) this.dipenjara(false, true); else this.lewat(120);
  }
  // ---- memukul dan memalak ----
  /** Uang hasil kejahatan yang belum disita. */
  hasilKotor() { return this.s.maling.hasil + this.s.jahat.hasil; }
  #sita() { const s = this.s, h = this.hasilKotor(), n = Math.min(h, s.uang); s.maling.hasil = s.jahat.hasil = 0; if (n) this.bayar(n, 'Disita polisi'); if (n < h) this.utang(h - n, 'Ganti rugi korban'); }
  /** Akibat yang sama untuk semua kekerasan: terlihat menurunkan nama, sepi hanya kamu yang tahu. Dua-duanya bisa dilaporkan. */
  #akibat(saksi, nama) {
    const s = this.s; if (saksi) this.namaBaik(-nama); else s.jejakKotor++;
    if (!s.buron && s.buronPada === null && this.acak() < (saksi ? ATUR.laporTerlihat : ATUR.laporSepi)) { s.buronPada = s.menit + ATUR.jedaBuron[saksi ? 0 : 1]; s.buronKarena = 'Korbanmu melapor, dan ingat wajahmu. Kamu buronan.'; }
  }
  /** Satu catatan per korban; dipukul lalu diambil uangnya tetap satu orang. */
  #korban(siapa, saksi, uang = 0, lanjut = false) { const l = this.s.jahat.korban, k = lanjut && l.at(-1)?.siapa === siapa ? l.at(-1) : null; if (k) { k.terlihat ||= saksi > 0; k.uang += uang; } else l.push({ siapa, terlihat: saksi > 0, uang, diganti: false }); }
  memukul(saksi, siapa) { this.s.jahat.pukul++; this.#korban(siapa, saksi); this.#akibat(saksi, 1); }
  palak(uang, saksi, siapa) { const s = this.s; this.#korban(siapa, saksi, uang); s.jahat.palak++; if (uang) { s.jahat.hasil += uang; this.dapat(uang, 'Hasil malak'); } this.#akibat(saksi, 1); }
  rampas(uang, saksi, siapa) { const s = this.s; this.#korban(siapa, saksi, uang, true); s.jahat.rampas++; s.jahat.hasil += uang; this.dapat(uang, 'Ambil dari dompet orang'); this.#akibat(saksi, 2); }
  /** Memukul warga yang namanya kamu tahu. */
  pukulKenal(id) { const s = this.s; if (s.musuh[id]) return false; s.musuh[id] = true; s.jahat.pukul++; this.#korban(id, 1); if (s.dekat[id]) this.dekat(id, -5); this.namaBaik(-2); return true; }
  /** Kalah dari warga: kantor polisi. Yang kedua, atau kalau sudah buronan, langsung ditahan. */
  dikeroyok() {
    const s = this.s; s.jahat.kantor++; s.ditangkap++; s.sehat = Math.max(1, s.sehat - 3); if (s.ditangkap > 1 || s.buron) return void this.dipenjara(false, true); this.#sita(); this.namaBaik(-2); s.buronPada = null;
    const n = Math.min(ATUR.dendaPukul, s.uang); if (n) this.bayar(n, 'Denda dan ganti rugi'); if (n < ATUR.dendaPukul) this.utang(ATUR.dendaPukul - n, 'Denda dan ganti rugi'); this.lewat(240);
  }
  pingsan() { this.s.sehat = Math.max(1, this.s.sehat - 1); this.lelah(15); this.lewat(30); }
  // ---- melawan preman ----
  #dendam() { const s = this.s, [a, b] = ATUR.preman.dendam; s.preman.dendam ??= s.menit + a + (b - a) * this.acak(); }
  /** Menang. tempat null: yang dilawan adalah mereka yang datang membalas, dan urusannya selesai di situ. */
  lawanPreman(tempat) { const s = this.s; s.preman.menang++; this.namaBaik(tempat ? ATUR.preman.nama : 1); if (tempat) { s.preman.selesai[tempat] = 'lawan'; this.#dendam(); } }
  /** Kalah juga dihargai kalau yang dibela warga, tapi dompetnya tetap diambil. */
  kalahPreman(tempat) {
    const s = this.s, P = ATUR.preman, n = Math.min(P.rampasMaks, Math.round(s.uang * P.rampas / 5) * 5); s.preman.kalah++; if (n) this.bayar(n, 'Diambil preman');
    if (tempat) { s.preman.selesai[tempat] = 'kalah'; this.namaBaik(1); } this.pingsan();
  }
  bayarPreman(tempat) { this.bayar(ATUR.preman.jatah, 'Uang keamanan'); this.s.preman.selesai[tempat] = 'bayar'; this.#dendam(); }
  lewatPreman(tempat) { this.s.preman.selesai[tempat] = 'lewat'; this.namaBaik(-1); }
  balasDatang() { this.s.preman.dendam = null; }
  /** Bang Rompal: warga lain diam-diam senang, tapi dia tidak meminjami lagi dan utangnya jadi lebih mahal. */
  lawanRompal() { const s = this.s; if (s.musuh.rompal) return false; s.musuh.rompal = true; s.preman.menang++; this.namaBaik(1); if (s.tanda.rompal === 'pinjam') this.utang(50, 'Bang Rompal, “biaya sakit hati”'); this.#dendam(); return true; }

  /** Polisi datang ke tempat keributan. */
  keributan() { this.#jadiBuron('Polisi datang. Lari!'); this.#umum('dikejar'); }

  /** Akhir untuk buronan: uangnya disita, harinya selesai. */
  dipenjara(serah = false, terhitung = false) {
    const s = this.s; if (!terhitung) s.ditangkap++; this.#sita(); s.tanda[serah ? 'serah' : 'sel'] = true; this.namaBaik(serah ? -1 : -2); if (s.curian) this.#lepasCurian('tertangkap'); this.tamat();
  }
  kabur() { const s = this.s; this.bayar(ATUR.ongkosKabur, 'Tiket bus'); s.tanda.kabur = true; s.nama = 0; if (s.curian) this.#lepasCurian('ditinggal'); this.tamat(); }

  /** Kalimat tujuan yang tampil di layar. */
  tujuan() {
    const s = this.s, p = this.pesanan();
    if (s.sewa.status === 'belum') return 'Temui orang di depan pintu kamarmu';
    if (p) { const m = Math.ceil(this.sisaAntar()); return `Antar ${p.barang} ke ${p.petunjuk}. ${m > 0 ? `Sisa ${m} menit` : 'Sudah telat'}`; }
    if (s.curian && s.pakaiCuri) {
      if (s.curian.bensin <= 0) return 'Motor curian, bensin habis. Dorong ke SPBU, atau tinggalkan';
      return s.curian.dicari ? 'Motor ini dicari. Jauhi orang, lalu jual di tepi kali atau kembalikan' : 'Motor orang. Jual di tepi kali, atau kembalikan sebelum pemiliknya sadar';
    }
    if (s.buron) return 'Kamu buronan. Jauhi orang. Kabur lewat terminal, atau menyerahkan diri di Layanan warga';
    if (s.motor.ada) {
      const p = this.pesananOjek(), o = s.ojek;
      if (o && o.tahap !== 'tawar') {
        if (s.bensin <= 0) return 'Bensin habis. Dorong ke SPBU, atau batalkan pesanannya';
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
    if (s.curian) s.maling.motor.push({ i: s.curian.i, akhir: 'ditinggal', ganti: false });
    s.alasan = [];
    if (s.makan < 2) { s.sehat--; s.alasan.push(s.makan ? 'cuma makan sekali' : 'tidak makan'); }
    if (s.tenaga < 15) { s.sehat--; s.alasan.push('terlalu capek'); }
    s.sehat = Math.max(0, s.sehat); s.tamat = true;
    this.#umum('tamat');
  }
}
