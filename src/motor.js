import * as THREE from 'three';
import { ATUR } from './data.js';
import { rakit, standar } from './props.js';
import { tinggi } from './peta.js';
import { REM } from './props.js';

// klip: gerak pengemudinya; tamu: gerak penumpangnya dan tempat duduknya (null: kursi bawaan klip).
// titik: lingkaran tabrakan sepanjang badan, r jari-jarinya; panjang dipakai lalu lintas; dekat: jarak bisa dinaiki; samping: tempat berdiri setelah turun
const MUNDUR = .09;      // yang dibonceng duduk sedikit di belakang kursinya, supaya tidak menempel di punggung pengemudi
const RODA2 = { jenis: 'motor', roda2: true, tamu: ['RidePillion', null], titik: [.55, -.5], r: .32, panjang: 2, dekat: 1.5, samping: .75 };
export const MODEL = {
  'motor-matic': { ...RODA2, klip: 'RideScooter' }, 'motor-trail': { ...RODA2, klip: 'RideTrail' },
  // menyusul sesudah game bisa dimainkan; sebelum itu digambar sebagai motor-matic. kursi: pakai kursi motornya sendiri
  'motor-matic-ramping': { ...RODA2, klip: 'RideScooter', kursi: true }, ...Object.fromEntries(['bebek-standar', 'bebek-pedagang', 'bebek-harian', 'anti-banjir', 'ojek-paket'].map((n) => [`motor-${n}`, { ...RODA2, klip: 'RideTrail', kursi: true }])),
  'motor-patroli': { ...RODA2, klip: 'RideTrail', kursi: true },      // hanya dipakai polisi yang mengejar
  // yang bisa dibeli, dimuat dari folder dijual/ (lihat milik.js). cepat: pengali laju tertinggi
  'motor-sport': { ...RODA2, klip: 'RideTrail', kursi: true, cepat: 1.2 },
  ...Object.fromEntries([['jengki', 1], ['lipat', .92], ['gunung', 1.08], ['balap', 1.3]].map(([n, cepat]) => [`sepeda-${n}`, { ...RODA2, jenis: 'sepeda', klip: 'Pedal', kursi: true, titik: [.5, -.45], r: .28, panjang: 1.7, cepat, condong: n === 'gunung' ? .16 : 0 }])),      // condong: tambahan membungkuk supaya tangannya sampai ke setang
  ...Object.fromEntries([['listrik-mini', .85, .95, .74, 2.9], ['lcgc', 1, 1.05, .82, 3.6], ['kabin-ganda', 1, 1.6, .92, 4.7]].map(([n, cepat, t, r, panjang]) => [`mobil-${n}`, { jenis: 'mobil', klip: 'Drive', kursiSopir: true, tamu: ['SitIdle', 0], titik: [t, 0, -t], r, panjang, dekat: 2.4, samping: -1.5, cepat }])),
  'mobil-hatchback': { jenis: 'mobil', klip: 'Drive', tamu: ['SitIdle', 1], titik: [1.12, 0, -1.12], r: .84, panjang: 3.9, dekat: 2.3, samping: -1.45 },
  'mobil-keluarga': { jenis: 'mobil', klip: 'Drive', kursiSopir: true, tamu: ['SitIdle', 1], titik: [1.32, 0, -1.32], r: .88, panjang: 4.4, dekat: 2.4, samping: -1.5 },
  // dari lalu lintas, rodanya dipisahkan waktu dimuat (roda.js). setir: angka gas dan rem di ATUR.setir; kamera: mundurnya kamera
  ...Object.fromEntries(['angkot-biru', 'angkot-merah', 'pikap-bak', 'pikap-terpal', 'pikap-warung'].map((n) => [n, { jenis: 'mobil', setir: 'niaga', klip: 'Drive', kursiSopir: true, tamu: ['SitIdle', 0], titik: [1.1, 0, -1.1], r: .84, panjang: 4, dekat: 2.4, samping: -1.5, kamera: 3.8 }])),
  'bus-putih': { jenis: 'mobil', setir: 'bis', klip: 'Drive', kursiSopir: true, tamu: ['SitIdle', 0], titik: [3.3, 1.65, 0, -1.65, -3.3], r: 1.18, panjang: 9, dekat: 4.6, samping: -1.95, maju: 3.5, kamera: 7.5, atas: .9, rendah: .17 },
  becak: { jenis: 'becak', klip: 'Pedal', tamu: ['SitIdle', 0], titik: [.62, -.65], r: .5, panjang: 2.5, dekat: 1.8, samping: 1 },
};
// Setiap `jenis` di MODEL harus ada di sini: yang tertinggal membuat letak kamera bukan angka, dan layarnya gelap
/** Mundurnya kamera dari yang dinaiki, meter. */
export const mundurKamera = (m) => ({ motor: 1.2, sepeda: 1.1, becak: 1.8, mobil: m.kamera ?? 3 })[m.jenis];
/** Jari-jari yang tetap tajam di sekitar yang dinaiki waktu ngebut, meter. */
export const jariTajam = (m) => ({ motor: 1.7, sepeda: 1.6, becak: 2.2, mobil: Math.max(3.2, m.panjang * .7) })[m.jenis];
const PUTAR = new THREE.Vector3(), TAPAK = new THREE.Vector3(), ATAS = new THREE.Vector3(0, 1, 0), DEPAN = new THREE.Vector3(0, 0, 1);
const QK = new THREE.Quaternion(), QO = new THREE.Quaternion(), QT = new THREE.Quaternion(), EK = new THREE.Euler(0, 0, 0, 'YXZ');
const PEGAS = { angguk: [10, .42], ayun: [13, .32], miring: [7.5, .8] };      // [kekakuan, redaman]: redaman di bawah 1 membuatnya berayun sedikit lalu diam
const REBAH = 1.32;       // rad; motor tergeletak di sisi kanannya
const LAMA_BELOK = { motor: .17, sepeda: .2, mobil: .2, becak: .24 };      // detik; setang mengikuti tombol dengan awal dan akhir yang lembut

/** Kendaraan yang dikendarai pemain: motor, mobil, atau becak. Tidak tahu soal uang atau pesanan. */
export class Motor {
  /** rupa: [nama model, warna cat] */
  constructor(props, rupa) {
    this.object = new THREE.Group(); this.badan = new THREE.Group(); this.object.add(this.badan); this.object.visible = false; this.props = props; this.dipakai = false; this.rupa(rupa);
    this.x = 0; this.z = 0; this.h = 0; this.y = 0; this.v = 0; this.belok = this.lajuBelok = 0; this.miring = 0; this.sudut = 0; this.kayuh = 0; this.genjot = 0; this.gas = 0; this.jalan = 0; this.rebah = 0; this.tenang();
  }
  /** Suspensi dan badan pengendara kembali diam. */
  tenang() { this.gerak = { angguk: [0, 0], ayun: [0, 0], miring: [0, 0] }; this.dorong = this.tunduk = this.oleng = 0; this.rem = 0; this.vRem = this.v; this.vLama = this.v; this.napak = this.dipakai && this.model?.roda2 ? 1 : 0; }
  rupa([nama, warna]) {
    this.ingin = [nama, warna]; if (!this.props.rakitan[nama]) nama = 'motor-matic';
    if (this.nama !== nama) {
      if (this.bentuk) { this.badan.remove(this.bentuk.g); this.bentuk.cat.dispose(); this.bentuk.licin?.dispose(); } this.nama = nama; this.model = MODEL[nama]; this.bentuk = rakit(this.props, nama, warna); this.badan.add(this.bentuk.g);
      const cari = (...n) => n.map((k) => this.bentuk.g.getObjectByName(k)).filter(Boolean); this.info = cari('Vehicle')[0].userData; const [a, b] = [this.info.wheelRadius].flat();
      this.setang = cari('Steer', 'SteerL', 'SteerR'); this.setir = cari('SteeringWheel')[0]; this.pedal = cari('Crank')[0]; this.injakan = cari('PedalL', 'PedalR'); this.roda = [...cari('WheelFront', 'WheelFrontL', 'WheelFrontR').map((o) => [o, a]), ...cari('WheelRear', 'WheelRearL', 'WheelRearR').map((o) => [o, b ?? a])]; standar(this.bentuk.g, !this.dipakai);
    }
    this.bentuk.cat.color.set(warna);
  }
  /** Standar dilipat saat dinaiki, diturunkan saat ditinggal. */
  pakai(ya) { if (ya === this.dipakai) return; this.dipakai = ya; standar(this.bentuk.g, !ya); if (ya) this.jatuh = false, this.rebah = 0; this.tenang(); this.segarkan(); }
  /** Ganti ke model yang diminta kalau sudah terunduh dan sedang tidak dinaiki. */
  segarkan() { if (!this.dipakai && this.ingin[0] !== this.nama && this.props.rakitan[this.ingin[0]]) this.rupa(this.ingin); }
  taruh(x, z, h) { Object.assign(this, { x, z, h, v: 0, belok: 0, lajuBelok: 0, miring: 0, gas: 0, rebah: 0, jatuh: false, y: tinggi(x, z) }); this.tenang(); this.#pasang(0); }
  /** Titik-titik tengah lingkaran tabrakannya. */
  badanDi() { return this.model.titik.map((e) => ({ x: this.x + Math.sin(this.h) * e, z: this.z + Math.cos(this.h) * e })); }

  /** gas -1..1, belok -1..1 (positif ke kanan). geser(p, r) mendorong titik keluar dari tembok. Mengembalikan keras benturan. */
  update(dt, gas, belok, kosong, geser, lincah = 1) {
    const roda2 = !!this.model.roda2, M = roda2 ? ATUR[this.model.jenis] : ATUR.setir[this.model.setir ?? this.model.jenis], maks = kosong ? M.dorong : M.maks * (this.model.cepat ?? 1), v0 = this.v; if (roda2) gas = this.gas += (gas - this.gas) * (1 - Math.exp(-dt * (Math.abs(gas) < Math.abs(this.gas) ? 14 : 7)));      // putaran gas dan tarikan rem tidak langsung penuh
    if (gas > 0) this.v += (this.v < 0 ? M.rem : M.gas * (1 - this.v / (maks + .01))) * gas * dt; else if (gas < 0) this.v = this.v > .2 ? Math.max(0, this.v + M.rem * gas * dt) : Math.max(-M.mundur, this.v + 3 * gas * dt); else this.v -= Math.sign(this.v) * Math.min(Math.abs(this.v), 1.6 * dt);
    if (this.v > maks) this.v = Math.max(maks, this.v - 6 * dt);
    // pegas teredam: tombol yang hanya bisa penuh atau lepas tetap terasa seperti setang yang diputar pelan
    const w = 2 * lincah / LAMA_BELOK[this.model.jenis], e = Math.exp(-w * dt), beda = this.belok - belok, laju = (this.lajuBelok + w * beda) * dt; this.lajuBelok = (this.lajuBelok - w * laju) * e; this.belok = belok + (beda + laju) * e; const h0 = this.h;
    if (roda2) this.h -= this.belok * Math.sign(this.v) * Math.min(1, Math.abs(this.v) / 1.6) * (2.3 / (1 + Math.abs(this.v) * .13 / lincah)) * dt;
    else { this.sudut = -this.belok * .62 / (1 + Math.abs(this.v) * .1 / lincah); this.h += this.v / this.info.wheelbase * Math.tan(this.sudut) * dt; }
    const sx = Math.sin(this.h), sz = Math.cos(this.h), x0 = this.x, z0 = this.z, poros = this.info.wheelbase / 2 || .6; this.x += (sx - Math.sin(h0)) * poros; this.z += (sz - Math.cos(h0)) * poros;      // berputar di roda belakang, jadi buntutnya tidak terlempar keluar
    this.x += sx * this.v * dt; this.z += sz * this.v * dt;
    let dx = 0, dz = 0;
    for (const e of this.model.titik) { const p = { x: this.x + dx + sx * e, z: this.z + dz + sz * e }, a = p.x, b = p.z; geser(p, this.model.r); dx += p.x - a; dz += p.z - b; }
    this.x += dx; this.z += dz;
    let benturan = 0;
    if (dx || dz) { const maju = ((this.x - x0) * sx + (this.z - z0) * sz) / Math.max(dt, .001); if (Math.abs(maju) < Math.abs(this.v)) { this.v = Math.abs(maju) < .3 ? 0 : maju; benturan = Math.abs(v0) - Math.abs(this.v); this.gerak.angguk[1] += Math.min(1.1, benturan * .13); } }
    if (gas < -.08 && this.v > -.1) this.rem = .22; this.#pasang(dt); return benturan;
  }
  /** Tidak sedang dikendarai: rebah setelah jatuh, atau diam di standarnya. */
  diamkan(dt) { const t = this.jatuh ? 1 : 0; if (this.dipakai || this.rebah === t) return; this.rebah = t ? Math.min(1, this.rebah + dt * 2.6) : 0; this.#pasang(dt); }
  /** Untuk motor yang digerakkan dari luar: x, z, h, dan v sudah diisi. */
  gambar(dt) { this.#pasang(dt); }
  /** Sentakan dari jalan: lubang, polisi tidur, trotoar. kuat: 0..1 */
  sentak(kuat) { this.gerak.ayun[1] -= kuat * .9; this.gerak.angguk[1] += kuat * .5; }
  #pegas(nama, tuju, dt) { const p = this.gerak[nama], [w, z] = PEGAS[nama]; for (let sisa = Math.min(dt, .1); sisa > 0; sisa -= .008) { const h = Math.min(sisa, .008); p[1] += (w * w * (tuju - p[0]) - 2 * z * w * p[1]) * h; p[0] += p[1] * h; } return p[0]; }
  #pasang(dt) {
    const roda2 = !!this.model.roda2, sepeda = this.model.jenis === 'sepeda', laju = Math.abs(this.v), setang = roda2 ? -this.belok * .5 / (1 + laju * .35) : this.sudut ?? 0, y0 = this.y;
    // tinggi jalan dibaca di tiap roda, jadi roda depan masuk lubang dulu, lalu yang belakang
    const poros = (this.info.wheelbase || 1.2) / 2, sx = Math.sin(this.h), sz = Math.cos(this.h), lebar = roda2 ? 0 : (this.info.track ?? 1.3) / 2, roda = (e, k) => tinggi(this.x + sx * e + sz * k, this.z + sz * e - sx * k), [dk, da, bk, ba] = roda2 ? [roda(poros, 0), 0, roda(-poros, 0), 0] : [roda(poros, lebar), roda(poros, -lebar), roda(-poros, lebar), roda(-poros, -lebar)], depan = roda2 ? dk : (dk + da) / 2, buntut = roda2 ? bk : (bk + ba) / 2, ikut = 1 - Math.exp(-dt * 22);
    this.y += ((depan + buntut) / 2 - this.y) * Math.min(1, dt * 18); this.tunduk += (Math.atan2(buntut - depan, poros * 2) - this.tunduk) * ikut; this.oleng += ((roda2 ? 0 : Math.atan2(dk + bk - da - ba, lebar * 4)) - this.oleng) * ikut; this.jalan += laju * dt;
    // lampu rem: rem ditarik, melambat lebih cepat daripada melepas gas, atau berhenti menahan rem. Padam waktu ditinggal
    if (dt) { this.rem = laju < .25 || laju < Math.abs(this.vRem) - 2.4 * dt ? .22 : Math.max(0, this.rem - dt); this.vRem = this.v; } if (this.bentuk?.nyala) this.bentuk.nyala.value = !this.dipakai ? 0 : this.rem > 0 ? REM : 1.4;
    if (roda2 && dt) {
      // percepatan yang dihaluskan: mengerem membuat depan menunduk, menarik gas membuatnya mendongak
      this.dorong += ((this.v - this.vLama) / dt - this.dorong) * (1 - Math.exp(-dt * 12)); this.vLama = this.v; if (Math.abs(this.y - y0) / dt > .5) this.sentak(Math.min(.35, Math.abs(this.y - y0) * 1.6));
      this.napak += ((laju < (sepeda ? .35 : .9) ? 1 : 0) - this.napak) * (1 - Math.exp(-dt * (laju < .9 ? 6 : 9)));      // berhenti: kaki kiri turun menahan motor atau sepedanya
      const kasar = Math.min(1, laju / 8) * (Math.sin(this.jalan * 1.1 + 2) * .45 + Math.sin(this.jalan * 2.9) * .5 + Math.sin(this.jalan * 7.3 + 1) * .3), lenggang = Math.min(1, laju / 6) * (Math.sin(this.jalan * .31) * .013 + Math.sin(this.jalan * .13 + 1) * .011), goyah = laju > .3 && laju < 2.5 ? Math.sin(this.jalan * 3.1) * .02 : 0;
      this.#pegas('angguk', THREE.MathUtils.clamp(-this.dorong * .0075, -.05, .075) + kasar * .005, dt); this.#pegas('ayun', kasar * .014 - Math.min(.012, Math.abs(this.miring) * .03), dt);
      // semakin kencang dan semakin tajam beloknya, semakin rebah, seperti menahan gaya keluar
      this.miring = this.#pegas('miring', this.dipakai ? this.belok * Math.min(1, laju / 6.5) * .56 + goyah + lenggang * (1 - Math.min(1, Math.abs(this.belok) * 2)) - this.napak * (sepeda ? .11 : .055) : 0, dt);
    } else if (!roda2) this.miring += -this.miring * (1 - Math.exp(-dt * 9));
    this.object.position.set(this.x, this.y, this.z); this.object.rotation.set(0, this.h, 0);
    this.badan.rotation.set((roda2 ? this.gerak.angguk[0] : 0) + this.tunduk, 0, this.oleng + this.miring + this.rebah * REBAH); this.badan.position.y = (roda2 ? Math.max(-.045, Math.min(.055, this.gerak.ayun[0])) : 0) + this.rebah * .16;
    for (const s of this.setang) s.rotation.y = setang; if (this.setir) this.setir.rotation.z = -setang * 3;
    if (roda2) for (const [i, [r]] of this.roda.entries()) { r.asalY ??= r.position.y; r.position.y = r.asalY + THREE.MathUtils.clamp((i ? -1 : 1) * this.gerak.angguk[0] * poros - this.badan.position.y * (1 - this.rebah), -.05, .06); }      // peredam kejut: badannya turun naik, rodanya tetap di jalan
    for (const [r, jari] of this.roda) r.rotation.x = (r.rotation.x + this.v * dt / jari) % (Math.PI * 2);
    if (this.pedal) { this.genjot += ((this.model.jenis !== 'sepeda' || this.gas > .05 ? 1 : 0) - this.genjot) * (1 - Math.exp(-dt * 7)); this.kayuh = (this.kayuh + this.v * this.genjot * dt /      // sepeda meluncur: pedalnya diam
       this.info.wheelRadius[1] / 2.35 / (Math.PI * 2) + 1) % 1; this.pedal.rotation.x = -4.169 + this.kayuh * Math.PI * 2; for (const o of this.injakan) o.rotation.x = -this.pedal.rotation.x; }
  }
  /** Letakkan orang yang sedang memutar klip naik kendaraan. Klipnya dibuat untuk tinggi 1, jadi kursinya disamakan dulu. tamu: duduk di kursi penumpang. */
  dudukkan(orang, tamu = false) {
    const klip = orang.info[orang.current], asal = Array.isArray(klip.seat) ? klip.seat : [0, klip.seat, klip.back], s = orang.look?.height ?? 1, kursi = (this.model.kursi ? this.info[tamu ? 'pillion' : 'seat'] : tamu ? this.model.tamu[1] === null ? null : this.info.passengers[this.model.tamu[1]] : this.model.kursiSopir ? this.info.seat : null) ?? asal, o = orang.object;
    if (this.pedal && !tamu) { const a = orang.actions.Pedal; a.timeScale = 0; a.time = this.kayuh * orang.info.Pedal.duration; }
    const depan = tamu && this.model.jenis === 'becak'; PUTAR.set((depan ? 0 : kursi[0]) - asal[0] * s, kursi[1] - asal[1] * s, kursi[2] - asal[2] * s - (tamu && this.model.roda2 ? MUNDUR : 0)); let h = this.h;
    if (depan) { const p = this.setang[0].getWorldPosition(new THREE.Vector3()), c = Math.cos(this.h), d = Math.sin(this.h), lx = (p.x - this.x) * c - (p.z - this.z) * d, lz = (p.x - this.x) * d + (p.z - this.z) * c; PUTAR.x -= lx; PUTAR.z -= lz; PUTAR.applyAxisAngle(ATAS, this.sudut); PUTAR.x += lx; PUTAR.z += lz; h += this.sudut; }      // kabin depan ikut berbelok
    // ikut badan motornya: miring, menunduk, dan mengayun
    o.position.copy(PUTAR).applyQuaternion(this.badan.quaternion).add(this.badan.position).applyAxisAngle(ATAS, this.h); o.position.x += this.x; o.position.y += this.y; o.position.z += this.z; o.quaternion.setFromAxisAngle(ATAS, h).multiply(this.badan.quaternion);
    if (this.model.roda2) this.#lenturkan(orang, tamu);
  }
  /** Kepala pengendara hidup sendiri: menoleh ke arah belokan, tetap tegak saat motornya miring atau mengangguk, dan menengok kiri kanan waktu berhenti. Dipanggil sesudah orangnya di-update. */
  tengok(orang, dt, tamu = false) {
    const k = orang.tulangKepala ??= orang.object.getObjectByName('Head'); if (!k || !dt) return; const e = orang.kepala ??= { q: null, asal: new THREE.Quaternion(), y: 0, p: 0, r: 0, t: 0 };
    if (!e.q || !k.quaternion.equals(e.q)) e.asal.copy(k.quaternion); else k.quaternion.copy(e.asal);      // klipnya hanya menulis kalau angkanya berubah
    e.t += dt; const laju = Math.min(1, Math.abs(this.v) / 5), santai = Math.sin(e.t * .47 + (tamu ? 2 : 0)) * Math.max(0, Math.sin(e.t * .19 + (tamu ? 1 : 0))), redam = 1 - Math.exp(-dt * 5.5);
    e.y += (-this.belok * .42 * laju + santai * (.5 - .36 * laju) - e.y) * redam; e.p += (-this.badan.rotation.x * .75 + this.gerak.ayun[1] * .05 + Math.sin(e.t * 1.7) * .008 - e.p) * (1 - Math.exp(-dt * 11)); e.r += (-this.miring * .42 - e.r) * redam;
    k.parent.updateWorldMatrix(true, false); k.parent.getWorldQuaternion(QK); orang.object.getWorldQuaternion(QO); QT.setFromEuler(EK.set(e.p, e.y, e.r)).premultiply(QO).multiply(QO.invert()); k.quaternion.premultiply(QK.clone().invert().multiply(QT).multiply(QK)); (e.q ??= new THREE.Quaternion()).copy(k.quaternion);
  }
  /** Badan pengendara tidak menempel kaku: condong saat ngebut, terdorong saat mengerem, tegak lagi melawan miringnya motor. */
  #lenturkan(orang, tamu) {
    const g = orang.sway; if (!g) return; const laju = Math.min(1, Math.abs(this.v) / 9), a = THREE.MathUtils.clamp(this.dorong, -9, 6);
    g.pitch = (tamu ? 0 : (this.info.lean ?? 0) + (this.model.condong ?? 0)) + laju * (tamu ? .05 : .13) - a * (tamu ? .017 : .014) - this.gerak.ayun[1] * .16 - this.tunduk * .5 + Math.sin(this.jalan * .8) * .008 * laju; g.roll = -this.miring * .38 + Math.sin(this.jalan * .31) * .018 * laju; if (this.pedal && !tamu) g.roll += Math.sin(this.pedal.rotation.x + .55) * .035 * this.genjot * Math.min(1, laju * 2);      // bahu condong ke kaki yang sedang menekan
    const kiri = !tamu && this.model.jenis === 'motor' && orang.holds?.[2]; if (!kiri) return; kiri.asal ??= kiri.at.clone(); TAPAK.set(.33, .1 - this.badan.position.y, .02).applyAxisAngle(DEPAN, -this.miring); kiri.at.copy(kiri.asal).lerp(TAPAK, this.napak); kiri.at.y += Math.sin(this.napak * Math.PI) * .05;
  }
}
