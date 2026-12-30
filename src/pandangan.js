import * as THREE from 'three';
import { rinci } from './mutu.js';
import { HP } from './perangkat.js';

// Yang tidak terlihat tidak perlu digambar: di luar bidang kamera, atau di balik deretan rumah.

/**
 * Apakah garis pandang tertutup bangunan. Hanya kotak yang ditandai `buta` (dinding rumah, bukan pagar atau tiang).
 * @param dekat (x, z) => kotak[] di petak itu; petaknya 8 meter
 * @param y tinggi garis pandang; bangunan yang lebih rendah tidak menutupi
 */
export function tertutup(dekat, ax, az, bx, bz, y) {
  const dx = bx - ax, dz = bz - az, jauh = Math.hypot(dx, dz); let lalu = null;
  for (let s = 0; s < jauh + 3; s += 3) {
    const f = Math.min(1, s / jauh), petak = dekat(ax + dx * f, az + dz * f); if (petak === lalu) continue; lalu = petak;
    for (const b of petak) {
      if (!b.buta || b.h < y) continue; let t0 = 0, t1 = 1;
      for (const [o, v, lo, hi] of [[ax, dx, b.x0, b.x1], [az, dz, b.z0, b.z1]]) {
        if (Math.abs(v) < 1e-6) { if (o < lo || o > hi) t1 = -1; continue; }
        const p = (lo - o) / v, q = (hi - o) / v; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q));
      }
      if (t0 < t1) return true;
    }
  }
  return false;
}

/** Penyaring per gambar. Hasil "tertutup rumah" diingat beberapa gambar, dan dihitung bergiliran. */
export function buatPandangan(dekat) {
  const mata = { x: 0, y: 0, z: 0, ax: 0, az: 1, k: 1, n: 0 }, ingat = new WeakMap(); let giliran = 0;
  return {
    arahkan(camera, muka) { const p = camera.position, l = Math.hypot(muka.x, muka.z) || 1; Object.assign(mata, { x: p.x, y: p.y, z: p.z, ax: muka.x / l, az: muka.z / l, k: Math.tan(camera.fov * Math.PI / 360) * camera.aspect, n: mata.n + 1 }); },
    /** @param r jari-jari benda, @param tinggi puncaknya. Yang dekat selalu digambar karena bayangannya masih kelihatan. */
    terlihat(o, r = .6, tinggi = 1.9) {
      const dx = o.x - mata.x, dz = o.z - mata.z, d = Math.hypot(dx, dz); if (d < 14) return true;
      if (Math.abs(dx * mata.az - dz * mata.ax) > (dx * mata.ax + dz * mata.az) * mata.k * 1.15 + r + 3) return false;
      let c = ingat.get(o); if (!c) ingat.set(o, c = { giliran: giliran++ % 6, n: -99, ya: false }); if ((mata.n % 6 !== c.giliran) && mata.n - c.n < 8) return !c.ya; c.n = mata.n;
      // tepi kiri dan kanannya juga harus tertutup
      const y = Math.max(mata.y, tinggi), sx = -dz / d * (r + .4), sz = dx / d * (r + .4); c.ya = [0, 1, -1].every((s) => tertutup(dekat, mata.x, mata.z, o.x + sx * s, o.z + sz * s, y)); return !c.ya;
    },
  };
}

/**
 * Benda diam: yang terlalu kecil dari sini, atau di balik rumah, dilewati. Memakai `layers`, jadi `visible` tetap milik
 * bagian lain yang menyalakan dan mematikannya. Diperiksa sebagian tiap gambar.
 */
const DEKAT = HP ? .65 : 1;      // di HP benda kecil dan bentuk rinci hilang lebih cepat
export class Hemat {
  constructor(akar, dekat, lewati = []) {
    this.dekat = dekat; this.daftar = []; this.berubah = new Set(); this.i = 0; this.mata = new THREE.Vector3(1e6, 0, 0); akar.updateMatrixWorld(true); const M = new THREE.Matrix4(), S = new THREE.Vector3(), bola = new THREE.Sphere(), satu = new THREE.Sphere();
    const kumpul = (o) => {
      if (lewati.includes(o) || o.name === 'bayangan') return; for (const c of o.children) kumpul(c); if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || !o.frustumCulled) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); let r = 0; bola.makeEmpty();
      if (o.isInstancedMesh) for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, M); M.premultiply(o.matrixWorld); satu.copy(o.geometry.boundingSphere).applyMatrix4(M); r = Math.max(r, satu.radius); bola.union(satu); } else { bola.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); r = bola.radius; }
      if (r < 6 || o.userData.jarak) this.daftar.push({ o, p: bola.center.clone(), r: bola.radius, batas: o.userData.jarak?.map((j) => j * DEKAT) ?? [0, 14 + r * 75 * DEKAT] });
    }; kumpul(akar); this.tambah = (o) => { kumpul(o); this.acuan?.set(1e6, 0, 0); };      // untuk benda yang diunduh belakangan
    /** Satu benda di dalam BatchedMesh nomor `i`, diatur sendiri-sendiri seperti benda biasa. */
    this.titip = (batch, i, bola, jarak) => { const isi = batch.userData.tampak ??= new Map(), b = bola.clone(), atur = (ya) => { if (isi.has(i) === ya) return; if (ya) isi.set(i, b); else isi.delete(i); batch.setVisibleAt(i, ya); this.berubah.add(batch); }; isi.set(i, b); this.berubah.add(batch);
      this.daftar.push({ o: { userData: { jarak }, layers: { enable: () => atur(true), disable: () => atur(false) } }, p: bola.center.clone(), r: bola.radius, batas: jarak.map((j) => j * DEKAT) }); this.acuan?.set(1e6, 0, 0); };
  }
  periksa({ o, p, r, batas }) {
    const m = this.mata, d = Math.hypot(p.x - m.x, p.z - m.z), tepi = d - r, k = rinci.jarak; let ya = o.userData.jarak ? d >= batas[0] * k && d < batas[1] * k : tepi < batas[1] * k;
    if (ya && tepi > 14 && r < 7) { const y = Math.max(m.y, p.y + r), sx = -(p.z - m.z) / d * r, sz = (p.x - m.x) / d * r; ya = ![0, 1, -1].every((s) => tertutup(this.dekat, m.x, m.z, p.x + sx * s, p.z + sz * s, y)); }
    if (ya) o.layers.enable(0); else o.layers.disable(0);
  }
  update(kamera) {
    // berjalan enam meter berarti semuanya diperiksa lagi, dibagi ke belasan gambar supaya tidak tersendat; pindah jauh langsung sekaligus
    const total = this.daftar.length, jauh = kamera.position.distanceToSquared(this.acuan ?? this.mata); this.mata.copy(kamera.position); if (jauh > 36 || !this.acuan) { this.acuan = (this.acuan ?? new THREE.Vector3()).copy(kamera.position); this.sisa = total; }
    const n = Math.min(total, jauh > 900 ? total : this.sisa > 0 ? Math.max(60, Math.ceil(total / 14)) : 60); this.sisa -= n;
    for (let k = 0; k < n; k++) this.periksa(this.daftar[this.i = (this.i + 1) % this.daftar.length]);
    // kumpulan yang isinya sedang tidak tampak, atau semuanya di luar pandangan, tidak perlu disentuh sama sekali
    for (const b of this.berubah) { const l = b.userData.tampak; b.visible = l.size > 0; b.boundingSphere ??= new THREE.Sphere(); b.boundingSphere.makeEmpty(); for (const q of l.values()) b.boundingSphere.union(q); } this.berubah.clear();
  }
}
