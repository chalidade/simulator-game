import * as THREE from 'three';
import { ATUR } from './data.js';
import { rakit, standar } from './props.js';
import { tinggi } from './peta.js';

/** Motor yang dikendarai pemain. Tidak tahu soal uang atau pesanan. */
export class Motor {
  /** rupa: [nama model, warna cat] */
  constructor(props, rupa) {
    this.object = new THREE.Group(); this.badan = new THREE.Group(); this.object.add(this.badan); this.object.visible = false; this.props = props; this.dipakai = false; this.rupa(rupa);
    this.x = 0; this.z = 0; this.h = 0; this.y = 0; this.v = 0; this.belok = 0; this.miring = 0;
  }
  rupa([nama, warna]) {
    if (this.nama !== nama) { if (this.bentuk) { this.badan.remove(this.bentuk.g); this.bentuk.cat.dispose(); } this.nama = nama; this.bentuk = rakit(this.props, nama, warna); this.badan.add(this.bentuk.g); const cari = (n) => this.bentuk.g.getObjectByName(n); this.setang = cari('Steer'); this.roda = [cari('WheelFront'), cari('WheelRear')]; this.jari = cari('Vehicle').userData.wheelRadius; standar(this.bentuk.g, !this.dipakai); }
    this.bentuk.cat.color.set(warna);
  }
  /** Standar dilipat saat dinaiki, diturunkan saat ditinggal. */
  pakai(ya) { if (ya === this.dipakai) return; this.dipakai = ya; standar(this.bentuk.g, !ya); }
  taruh(x, z, h) { Object.assign(this, { x, z, h, v: 0, belok: 0, miring: 0, y: tinggi(x, z) }); this.#pasang(0); }

  /** gas -1..1, belok -1..1 (positif ke kanan). geser(p) mendorong titik keluar dari tembok. Mengembalikan keras benturan. */
  update(dt, gas, belok, kosong, geser) {
    const M = ATUR.motor, maks = kosong ? M.dorong : M.maks, v0 = this.v;
    if (gas > 0) this.v += (this.v < 0 ? M.rem : M.gas * (1 - this.v / (maks + .01))) * gas * dt; else if (gas < 0) this.v = this.v > .2 ? Math.max(0, this.v + M.rem * gas * dt) : Math.max(-M.mundur, this.v + 3 * gas * dt); else this.v -= Math.sign(this.v) * Math.min(Math.abs(this.v), 1.6 * dt);
    if (this.v > maks) this.v = Math.max(maks, this.v - 6 * dt);
    this.belok += (belok - this.belok) * Math.min(1, dt * 7);
    this.h -= this.belok * Math.sign(this.v) * Math.min(1, Math.abs(this.v) / 1.6) * (2.3 / (1 + Math.abs(this.v) * .13)) * dt;
    const sx = Math.sin(this.h), sz = Math.cos(this.h), x0 = this.x, z0 = this.z; this.x += sx * this.v * dt; this.z += sz * this.v * dt;
    let dx = 0, dz = 0;
    for (const e of [.55, -.5]) { const p = { x: this.x + dx + sx * e, z: this.z + dz + sz * e }, a = p.x, b = p.z; geser(p); dx += p.x - a; dz += p.z - b; }
    this.x += dx; this.z += dz;
    let benturan = 0;
    if (dx || dz) { const maju = ((this.x - x0) * sx + (this.z - z0) * sz) / Math.max(dt, .001); if (Math.abs(maju) < Math.abs(this.v)) { this.v = Math.abs(maju) < .3 ? 0 : maju; benturan = Math.abs(v0) - Math.abs(this.v); } }
    this.#pasang(dt); return benturan;
  }
  #pasang(dt) {
    this.y += (tinggi(this.x, this.z) - this.y) * Math.min(1, dt * 14); this.miring += (this.belok * Math.min(1, Math.abs(this.v) / 7) * .42 - this.miring) * Math.min(1, dt * 6);
    this.object.position.set(this.x, this.y, this.z); this.object.rotation.set(0, this.h, 0); this.badan.rotation.z = this.miring;
    this.setang.rotation.y = -this.belok * .5 / (1 + Math.abs(this.v) * .35); this.roda.forEach((r, i) => { r.rotation.x = (r.rotation.x + this.v * dt / this.jari[i]) % (Math.PI * 2); });
  }
  /** Letakkan orang yang sedang memutar klip naik motor. Klipnya dibuat untuk tinggi 1, jadi joknya disamakan dulu. */
  dudukkan(orang) {
    const [, y, z] = orang.info[orang.current].seat, beda = 1 - (orang.look?.height ?? 1), sx = Math.sin(this.h), sz = Math.cos(this.h), o = orang.object;
    o.position.set(this.x + sx * z * beda, this.y + y * beda, this.z + sz * z * beda); o.rotation.set(0, this.h, this.miring);
  }
}
