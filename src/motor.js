import * as THREE from 'three';
import { ATUR } from './data.js';
import { rakit, standar } from './props.js';
import { tinggi } from './peta.js';

// klip: gerak pengemudinya; tamu: gerak penumpangnya dan tempat duduknya (null: kursi bawaan klip).
// titik: lingkaran tabrakan sepanjang badan, r jari-jarinya; panjang dipakai lalu lintas; dekat: jarak bisa dinaiki; samping: tempat berdiri setelah turun
const MUNDUR = .09;      // yang dibonceng duduk sedikit di belakang kursinya, supaya tidak menempel di punggung pengemudi
const RODA2 = { jenis: 'motor', tamu: ['RidePillion', null], titik: [.55, -.5], r: .32, panjang: 2, dekat: 1.5, samping: .75 };
export const MODEL = {
  'motor-matic': { ...RODA2, klip: 'RideScooter' }, 'motor-trail': { ...RODA2, klip: 'RideTrail' },
  // menyusul sesudah game bisa dimainkan; sebelum itu digambar sebagai motor-matic. kursi: pakai kursi motornya sendiri
  'motor-matic-ramping': { ...RODA2, klip: 'RideScooter', kursi: true }, ...Object.fromEntries(['bebek-standar', 'bebek-pedagang', 'bebek-harian', 'anti-banjir', 'ojek-paket'].map((n) => [`motor-${n}`, { ...RODA2, klip: 'RideTrail', kursi: true }])),
  'mobil-hatchback': { jenis: 'mobil', klip: 'Drive', tamu: ['SitIdle', 1], titik: [1.12, 0, -1.12], r: .84, panjang: 3.9, dekat: 2.3, samping: -1.45 },
  'mobil-keluarga': { jenis: 'mobil', klip: 'Drive', tamu: ['SitIdle', 1], titik: [1.32, 0, -1.32], r: .88, panjang: 4.4, dekat: 2.4, samping: -1.5 },
  becak: { jenis: 'becak', klip: 'Pedal', tamu: ['SitIdle', 0], titik: [.62, -.65], r: .5, panjang: 2.5, dekat: 1.8, samping: 1 },
};
const PUTAR = new THREE.Vector3();
const LAMA_BELOK = { motor: .17, mobil: .2, becak: .24 };      // detik; setang mengikuti tombol dengan awal dan akhir yang lembut

/** Kendaraan yang dikendarai pemain: motor, mobil, atau becak. Tidak tahu soal uang atau pesanan. */
export class Motor {
  /** rupa: [nama model, warna cat] */
  constructor(props, rupa) {
    this.object = new THREE.Group(); this.badan = new THREE.Group(); this.object.add(this.badan); this.object.visible = false; this.props = props; this.dipakai = false; this.rupa(rupa);
    this.x = 0; this.z = 0; this.h = 0; this.y = 0; this.v = 0; this.belok = this.lajuBelok = 0; this.miring = 0; this.sudut = 0; this.kayuh = 0;
  }
  rupa([nama, warna]) {
    this.ingin = [nama, warna]; if (!this.props.rakitan[nama]) nama = 'motor-matic';
    if (this.nama !== nama) {
      if (this.bentuk) { this.badan.remove(this.bentuk.g); this.bentuk.cat.dispose(); } this.nama = nama; this.model = MODEL[nama]; this.bentuk = rakit(this.props, nama, warna); this.badan.add(this.bentuk.g);
      const cari = (...n) => n.map((k) => this.bentuk.g.getObjectByName(k)).filter(Boolean); this.info = cari('Vehicle')[0].userData; const [a, b] = [this.info.wheelRadius].flat();
      this.setang = cari('Steer', 'SteerL', 'SteerR'); this.setir = cari('SteeringWheel')[0]; this.pedal = cari('Crank')[0]; this.roda = [...cari('WheelFront', 'WheelFrontL', 'WheelFrontR').map((o) => [o, a]), ...cari('WheelRear', 'WheelRearL', 'WheelRearR').map((o) => [o, b ?? a])]; standar(this.bentuk.g, !this.dipakai);
    }
    this.bentuk.cat.color.set(warna);
  }
  /** Standar dilipat saat dinaiki, diturunkan saat ditinggal. */
  pakai(ya) { if (ya === this.dipakai) return; this.dipakai = ya; standar(this.bentuk.g, !ya); this.segarkan(); }
  /** Ganti ke model yang diminta kalau sudah terunduh dan sedang tidak dinaiki. */
  segarkan() { if (!this.dipakai && this.ingin[0] !== this.nama && this.props.rakitan[this.ingin[0]]) this.rupa(this.ingin); }
  taruh(x, z, h) { Object.assign(this, { x, z, h, v: 0, belok: 0, lajuBelok: 0, miring: 0, y: tinggi(x, z) }); this.#pasang(0); }
  /** Titik-titik tengah lingkaran tabrakannya. */
  badanDi() { return this.model.titik.map((e) => ({ x: this.x + Math.sin(this.h) * e, z: this.z + Math.cos(this.h) * e })); }

  /** gas -1..1, belok -1..1 (positif ke kanan). geser(p, r) mendorong titik keluar dari tembok. Mengembalikan keras benturan. */
  update(dt, gas, belok, kosong, geser, lincah = 1) {
    const roda2 = this.model.jenis === 'motor', M = roda2 ? ATUR.motor : ATUR.setir[this.model.jenis], maks = kosong ? M.dorong : M.maks, v0 = this.v;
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
    if (dx || dz) { const maju = ((this.x - x0) * sx + (this.z - z0) * sz) / Math.max(dt, .001); if (Math.abs(maju) < Math.abs(this.v)) { this.v = Math.abs(maju) < .3 ? 0 : maju; benturan = Math.abs(v0) - Math.abs(this.v); } }
    this.#pasang(dt); return benturan;
  }
  #pasang(dt) {
    const roda2 = this.model.jenis === 'motor', setang = roda2 ? -this.belok * .5 / (1 + Math.abs(this.v) * .35) : this.sudut ?? 0;
    this.y += (tinggi(this.x, this.z) - this.y) * Math.min(1, dt * 14); this.miring += ((roda2 ? this.belok * Math.min(1, Math.abs(this.v) / 7) * .42 : 0) - this.miring) * (1 - Math.exp(-dt * 9));
    this.object.position.set(this.x, this.y, this.z); this.object.rotation.set(0, this.h, 0); this.badan.rotation.z = this.miring;
    for (const s of this.setang) s.rotation.y = setang; if (this.setir) this.setir.rotation.z = -setang * 3;
    for (const [r, jari] of this.roda) r.rotation.x = (r.rotation.x + this.v * dt / jari) % (Math.PI * 2);
    if (this.pedal) { this.kayuh = (this.kayuh + this.v * dt / this.info.wheelRadius[1] / 2.35 / (Math.PI * 2) + 1) % 1; this.pedal.rotation.x = -4.169 + this.kayuh * Math.PI * 2; }
  }
  /** Letakkan orang yang sedang memutar klip naik kendaraan. Klipnya dibuat untuk tinggi 1, jadi kursinya disamakan dulu. tamu: duduk di kursi penumpang. */
  dudukkan(orang, tamu = false) {
    const klip = orang.info[orang.current], asal = Array.isArray(klip.seat) ? klip.seat : [0, klip.seat, klip.back], s = orang.look?.height ?? 1, kursi = (this.model.kursi ? this.info[tamu ? 'pillion' : 'seat'] : tamu ? this.model.tamu[1] === null ? null : this.info.passengers[this.model.tamu[1]] : this.nama === 'mobil-keluarga' ? this.info.seat : null) ?? asal, o = orang.object;
    if (this.pedal && !tamu) { const a = orang.actions.Pedal; a.timeScale = 0; a.time = this.kayuh * orang.info.Pedal.duration; }
    const depan = tamu && this.model.jenis === 'becak'; PUTAR.set((depan ? 0 : kursi[0]) - asal[0] * s, kursi[1] - asal[1] * s, kursi[2] - asal[2] * s - (tamu && this.model.jenis === 'motor' ? MUNDUR : 0)); let h = this.h;
    if (depan) { const p = this.setang[0].getWorldPosition(new THREE.Vector3()), c = Math.cos(this.h), d = Math.sin(this.h), lx = (p.x - this.x) * c - (p.z - this.z) * d, lz = (p.x - this.x) * d + (p.z - this.z) * c; PUTAR.x -= lx; PUTAR.z -= lz; PUTAR.applyAxisAngle(o.up, this.sudut); PUTAR.x += lx; PUTAR.z += lz; h += this.sudut; }      // kabin depan ikut berbelok
    const sx = Math.sin(this.h), sz = Math.cos(this.h); o.position.set(this.x + PUTAR.x * sz + PUTAR.z * sx, this.y + PUTAR.y, this.z - PUTAR.x * sx + PUTAR.z * sz); o.rotation.set(0, h, this.miring);
  }
}
