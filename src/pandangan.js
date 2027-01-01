import * as THREE from 'three';
import { rinci } from './mutu.js';
import { HP } from './perangkat.js';

// Yang tidak terlihat tidak perlu digambar: di luar bidang kamera, atau di balik deretan rumah.

const SELISIH = 1.2;      // meter; kotak tabrakan dibulatkan ke atas, dan atap yang miring di tepinya lebih rendah
/**
 * Apakah garis pandang tertutup bangunan. Hanya kotak yang ditandai `buta` (dinding rumah, bukan pagar atau tiang).
 * @param dekat (x, z) => kotak[] di petak itu; petaknya 8 meter
 * @param y tinggi mata, @param ke tinggi titik yang dilihat. Garisnya naik dari mata ke titik itu, jadi rumah biasa yang dekat bisa menutupi gedung tinggi yang jauh
 */
export function tertutup(dekat, ax, az, bx, bz, y, ke = y) {
  const dx = bx - ax, dz = bz - az, jauh = Math.hypot(dx, dz), rendah = Math.min(y, ke); let lalu = null;
  for (let s = 0; s < jauh + 3; s += 3) {
    const f = Math.min(1, s / jauh), petak = dekat(ax + dx * f, az + dz * f); if (petak === lalu) continue; lalu = petak;
    for (const b of petak) {
      const h = b.tutup ?? b.h - SELISIH; if (!b.buta || h < rendah) continue; let t0 = 0, t1 = 1;
      for (const [o, v, lo, hi] of [[ax, dx, b.x0, b.x1], [az, dz, b.z0, b.z1]]) {
        if (Math.abs(v) < 1e-6) { if (o < lo || o > hi) t1 = -1; continue; }
        const p = (lo - o) / v, q = (hi - o) / v; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q));
      }
      if (t0 < t1 && h >= Math.min(y + (ke - y) * t0, y + (ke - y) * t1)) return true;      // cukup satu sisi kotaknya lebih tinggi dari garisnya
    }
  }
  return false;
}

const V = new THREE.Vector3();
/**
 * Apakah seluruh kotak benda besar tertutup bangunan: garis ke sisi yang menghadap mata, tiap dua meter lebih, di puncaknya.
 * Yang puncaknya tertutup, bagian bawahnya juga tertutup. Kotaknya dilebihkan sedikit, supaya sudah digambar sebelum benar-benar muncul.
 */
export function kotakTertutup(dekat, mata, k, lebih = 1.5) {
  const x0 = k.min.x - lebih, x1 = k.max.x + lebih, z0 = k.min.z - lebih, z1 = k.max.z + lebih, dx = Math.max(x0 - mata.x, 0, mata.x - x1), dz = Math.max(z0 - mata.z, 0, mata.z - z1); if (dx * dx + dz * dz < 100) return false;
  const y = mata.y, puncak = k.max.y + .3, tutup = (x, z) => tertutup(dekat, mata.x, mata.z, x, z, y, puncak), sisir = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2.2); for (let i = 0; i <= n; i++) if (!tutup(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; };
  if (dx > 0 && !sisir(mata.x < x0 ? x0 : x1, z0, mata.x < x0 ? x0 : x1, z1)) return false; return !(dz > 0) || sisir(x0, mata.z < z0 ? z0 : z1, x1, mata.z < z0 ? z0 : z1);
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
      const sx = -dz / d * (r + .4), sz = dx / d * (r + .4); c.ya = [0, 1, -1].every((s) => tertutup(dekat, mata.x, mata.z, o.x + sx * s, o.z + sz * s, mata.y, tinggi)); return !c.ya;
    },
  };
}

/**
 * Benda diam: yang terlalu kecil dari sini, atau di balik rumah, dilewati. Memakai `layers`, jadi `visible` tetap milik
 * bagian lain yang menyalakan dan mematikannya. Diperiksa sebagian tiap gambar.
 */
const DEKAT = HP ? .65 : 1;      // di HP benda kecil dan bentuk rinci hilang lebih cepat
export class Hemat {
  tutupi = true;
  constructor(akar, dekat, lewati = []) {
    this.dekat = dekat; this.daftar = []; this.besar = []; this.ib = 0; this.nanti = new THREE.Vector3(); this.arah = new THREE.Vector3(); this.melaju = false; this.berubah = new Set(); this.i = 0; this.mata = new THREE.Vector3(1e6, 0, 0); akar.updateMatrixWorld(true); const M = new THREE.Matrix4(), S = new THREE.Vector3(), bola = new THREE.Sphere(), satu = new THREE.Sphere();
    const kumpul = (o) => {
      if (lewati.includes(o) || o.name === 'bayangan') return; for (const c of o.children) kumpul(c); if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || !o.frustumCulled) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); let r = 0; bola.makeEmpty();
      if (o.isInstancedMesh) for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, M); M.premultiply(o.matrixWorld); satu.copy(o.geometry.boundingSphere).applyMatrix4(M); r = Math.max(r, satu.radius); bola.union(satu); } else { bola.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); r = bola.radius; }
      if (r < 6 || o.userData.jarak) this.daftar.push({ o, p: bola.center.clone(), r: bola.radius, batas: o.userData.jarak?.map((j) => j * DEKAT) ?? [0, 14 + r * 75 * DEKAT] }); else this.#simpanBesar(o);
    }; kumpul(akar); this.tambah = (o) => { kumpul(o); this.acuan?.set(1e6, 0, 0); };      // untuk benda yang diunduh belakangan
    /** Satu benda di dalam BatchedMesh nomor `i`, diatur sendiri-sendiri seperti benda biasa. */
    this.titip = (batch, i, bola, jarak) => { const isi = batch.userData.tampak ??= new Map(), b = bola.clone(), atur = (ya) => { if (isi.has(i) === ya) return; if (ya) isi.set(i, b); else isi.delete(i); batch.setVisibleAt(i, ya); this.berubah.add(batch); }; isi.set(i, b); this.berubah.add(batch);
      this.daftar.push({ o: { userData: { jarak }, layers: { enable: () => atur(true), disable: () => atur(false) } }, p: bola.center.clone(), r: bola.radius, batas: jarak.map((j) => j * DEKAT) }); this.acuan?.set(1e6, 0, 0); };
  }
  /** Benda besar yang diam, misalnya satu petak rumah: hilang hanya kalau seluruhnya tertutup. Lantai dan yang seluas kota dilewati. */
  #simpanBesar(o) {
    const g = o.geometry, kotak = new THREE.Box3(), satu = new THREE.Box3(), M = new THREE.Matrix4(); if (!g.boundingBox) g.computeBoundingBox();
    if (o.isInstancedMesh) for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, M); kotak.union(satu.copy(g.boundingBox).applyMatrix4(M.premultiply(o.matrixWorld))); } else kotak.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
    this.titipBesar(kotak, [o]);
  }
  /** isi: benda-benda di dalam kotak itu; daftarnya boleh berubah sesudahnya. */
  titipBesar(kotak, isi) { kotak.getSize(V); if (V.y > .5 && Math.max(V.x, V.z) < 70) this.besar.push({ kotak, isi }); }
  /** Apakah ada bagian kotak ini yang mungkin terlihat dari letak kamera terakhir. */
  tampakKotak(kotak) { return !this.tutupi || !this.acuan || !(kotakTertutup(this.dekat, this.mata, kotak) && (!this.melaju || kotakTertutup(this.dekat, this.nanti, kotak))); }
  periksaBesar({ kotak, isi }) { const ya = this.tampakKotak(kotak); for (const o of isi) if (o.name !== 'bayangan' && o.layers.isEnabled(0) !== ya) { if (ya) o.layers.enable(0); else o.layers.disable(0); } }
  periksa(q) {
    const { o, p, r, batas } = q, m = this.mata, d = Math.hypot(p.x - m.x, p.z - m.z), tepi = d - r, k = rinci.jarak; let ya = o.userData.jarak ? d >= batas[0] * k && d < batas[1] * k + 1 /* bentuk dekat dan jauhnya tumpang tindih satu meter, supaya tidak ada saat keduanya hilang */ : tepi < batas[1] * k;
    if (ya && this.tutupi && tepi > 14 && r < 7) { const e = r + .8, sx = -(p.z - m.z) / d * e, sz = (p.x - m.x) / d * e; const sembunyi = (a) => [0, 1, -1].every((s) => tertutup(this.dekat, a.x, a.z, p.x + sx * s, p.z + sz * s, a.y, p.y + r + .5)); ya = !(sembunyi(m) && (!this.melaju || sembunyi(this.nanti))); }
    q.ya = ya; if (ya) o.layers.enable(0); else o.layers.disable(0);
  }
  update(kamera) {
    // berjalan enam meter berarti semuanya diperiksa lagi, dibagi ke belasan gambar supaya tidak tersendat; pindah jauh langsung sekaligus
    // letak kamera kira-kira setengah detik lagi: yang akan muncul dari balik rumah sudah digambar sebelum sampai
    V.copy(kamera.position).sub(this.mata); if (V.lengthSq() < 4) this.arah.lerp(V, .15); else this.arah.set(0, 0, 0); this.nanti.copy(kamera.position).addScaledVector(this.arah, 18); this.melaju = this.arah.lengthSq() > 4e-4;
    const total = this.daftar.length, jauh = kamera.position.distanceToSquared(this.acuan ?? this.mata); this.mata.copy(kamera.position); if (jauh > 36 || !this.acuan) { this.acuan = (this.acuan ?? new THREE.Vector3()).copy(kamera.position); this.sisa = total; }
    const n = Math.min(total, jauh > 900 ? total : this.sisa > 0 ? Math.max(60, Math.ceil(total / 14)) : 60); this.sisa -= n;
    for (let k = 0; k < n; k++) this.periksa(this.daftar[this.i = (this.i + 1) % this.daftar.length]);
    for (let n = jauh > 900 ? this.besar.length : Math.ceil(this.besar.length / 6); n > 0; n--) this.periksaBesar(this.besar[this.ib = (this.ib + 1) % this.besar.length]);      // semuanya tiap enam gambar, karena yang besar paling kelihatan kalau terlambat muncul
    // pohon dan tiang yang sedang tidak digambar diperiksa lebih sering: tajuknya muncul di atas atap, jadi terlambat sebentar saja kelihatan
    if (total !== this.hitungTinggi) { this.hitungTinggi = total; this.tinggi = this.daftar.filter((q) => q.p.y + q.r > 3 && q.r > 1); this.it = 0; }
    for (let n = Math.ceil(this.tinggi.length / 8); n > 0; n--) { const q = this.tinggi[this.it = (this.it + 1) % this.tinggi.length]; if (!q.ya) this.periksa(q); }
    // kumpulan yang isinya sedang tidak tampak, atau semuanya di luar pandangan, tidak perlu disentuh sama sekali
    for (const b of this.berubah) { b.userData.versiIsi = (b.userData.versiIsi ?? 0) + 1; const l = b.userData.tampak; b.visible = l.size > 0; b.boundingSphere ??= new THREE.Sphere(); b.boundingSphere.makeEmpty(); for (const q of l.values()) b.boundingSphere.union(q); } this.berubah.clear();
  }
}
