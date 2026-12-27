import * as THREE from 'three';
import { ATUR } from './data.js';
import { single } from './props.js';
import { tinggi } from './peta.js';

/** Motor yang dikendarai pemain. Tidak tahu soal uang atau pesanan. */
export class Motor {
  constructor(props) {
    this.object = new THREE.Group(); this.badan = single(props.underbone_motorcycle); this.object.add(this.badan); this.object.visible = false;
    this.x = 0; this.z = 0; this.h = 0; this.y = 0; this.v = 0; this.belok = 0; this.miring = 0;
  }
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
  }
  /** Dudukkan orang di motor. mundur: jarak ke belakang dari pengemudi. */
  dudukkan(orang, mundur = 0) {
    const sx = Math.sin(this.h), sz = Math.cos(this.h), f = ATUR.motor.duduk.maju - mundur, o = orang.object, naik = ATUR.motor.duduk.naik * (orang.look?.height ?? 1) + (mundur ? .05 : 0);
    o.position.set(this.x + sx * f - sz * this.miring * -.3, this.y + naik, this.z + sz * f + sx * this.miring * -.3); o.rotation.set(0, this.h, this.miring);
  }
}
