import * as THREE from 'three';

// Hampir semua yang membuat bayangan di kota tidak pernah bergerak: rumah, pohon, tiang, lapak. Bayangannya digambar sekali ke peta
// sendiri, lalu tiap kali tinggal disalin; yang digambar ulang hanya orang, kendaraan, dan benda yang baru saja berubah.
// Petanya dibuat lagi waktu pusat atau arah mataharinya bergeser (world.js menahannya supaya tidak terus bergeser) dan waktu isinya berubah.

const TENANG = 20, MENUNGGU = 6, JEDA = 700;      // berapa kali pemeriksaan tanpa perubahan sebelum dianggap diam; berapa benda diam di luar peta, dan jarak waktunya, sebelum petanya dibuat lagi

/** Membedakan pembuat bayangan yang diam dari yang bergerak, dari perubahan letak, bentuk, dan jumlahnya. Tidak menyentuh kartu grafis. */
export class PemilahDiam {
  constructor() { this.catatan = new Map(); this.kali = 0; this.rusak = this.lunak = true; this.gerak = []; this.diam = []; this.menunggu = 0; }
  #berubah(o, c) {
    const g = o.geometry, M = o.matrixWorld.elements, iv = o.instanceMatrix?.version ?? 0, gv = g.attributes.position?.version ?? 0, n = o.count ?? 0; let ya = c.g !== g || c.iv !== iv || c.gv !== gv || c.n !== n || c.b !== o.material;
    for (let i = 0; i < 16; i++) if (c.M[i] !== M[i]) { ya = true; c.M[i] = M[i]; }
    c.g = g; c.iv = iv; c.gv = gv; c.n = n; c.b = o.material; return ya;
  }
  #lihat(o, lapis) {
    if (!o.visible) return;
    if (o.castShadow && (o.isMesh || o.isLine || o.isPoints)) {
      let c = this.catatan.get(o); if (!c) this.catatan.set(o, c = { M: new Float64Array(16), tenang: 0, ambang: TENANG, peta: false, kali: 0, isi: o.userData.versiIsi }); const putus = c.kali !== this.kali - 1; c.kali = this.kali;
      const hidup = o.isSkinnedMesh || o.morphTargetInfluences?.length > 0, ubah = this.#berubah(o, c);
      if (hidup || ubah) { c.tenang = 0; /* yang sesekali bergerak harus diam lebih lama dulu */ if (c.peta) { c.peta = false; this.rusak = true; c.ambang *= 8; } } else c.tenang = putus ? 1 : c.tenang + 1;
      if (c.isi !== o.userData.versiIsi) { c.isi = o.userData.versiIsi; if (c.peta) this.lunak = true; }      // kumpulan yang sebagian isinya baru muncul: cukup menyusul, lihat Hemat di pandangan.js
      if (o.layers.test(lapis)) { if (c.tenang >= c.ambang) this.diam.push(o); if (!c.peta) { this.gerak.push(o); if (c.tenang >= c.ambang) this.menunggu++; } }
    }
    for (const a of o.children) this.#lihat(a, lapis);
  }
  /** Periksa semuanya. Sesudahnya `gerak` berisi yang harus digambar sekarang, dan `rusak` berarti petanya sudah tidak benar. */
  periksa(akar, lapis) {
    this.kali++; this.gerak.length = this.diam.length = this.menunggu = 0; this.#lihat(akar, lapis);
    for (const [o, c] of this.catatan) if (c.kali !== this.kali) { if (c.peta) this.rusak = true; this.catatan.delete(o); }      // dibuang atau disembunyikan
  }
  /** Masukkan semua yang diam ke peta. */
  simpan() { for (const [, c] of this.catatan) c.peta = false; for (const o of this.diam) this.catatan.get(o).peta = true; this.gerak = this.gerak.filter((o) => !this.catatan.get(o).peta); this.rusak = this.lunak = false; this.menunggu = 0; }
}

/** Pasang di renderer. Hanya untuk matahari di `scene` ini; adegan dan ruangan lain memakai cara biasa. */
export function pasangBayanganDiam(renderer, scene, matahari) {
  const S = renderer.shadowMap, asli = S.render, pilah = new PemilahDiam(), kunci = new Float64Array(9), B = new Float64Array(9), sendiri = new WeakMap(), V = new THREE.Vector3(); let peta = null, lalu = -1e9, buat = 0;
  const polos = (o) => { if (!o.children.length) return o; let p = sendiri.get(o); if (!p) sendiri.set(o, p = Object.create(o, { children: { value: [] } })); return p; };      // tanpa anak-anaknya, yang diperiksa sendiri-sendiri
  const daftar = { visible: true, layers: { test: () => false }, children: [] }, gambar = (l, lampu, kamera) => { daftar.children = l.map(polos); S.needsUpdate = true; asli.call(S, lampu, daftar, kamera); };
  const buang = () => { peta?.depthTexture?.dispose(); peta?.dispose(); peta = null; pilah.rusak = true; };
  /** Ganti isi peta bayangan yang sedang dipakai dengan salinan peta yang diam. Dipanggil di tempat peta itu biasanya dikosongkan. */
  function salin() {
    const gl = renderer.getContext(), dari = renderer.properties.get(peta).__webglFramebuffer, ke = renderer.properties.get(matahari.shadow.map).__webglFramebuffer, s = renderer.state, { width: w, height: h } = peta;
    s.bindFramebuffer(gl.READ_FRAMEBUFFER, dari); s.bindFramebuffer(gl.DRAW_FRAMEBUFFER, ke); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST); s.bindFramebuffer(gl.READ_FRAMEBUFFER, ke); s.bindFramebuffer(gl.FRAMEBUFFER, ke);
  }
  S.render = function (lampu, akar, kamera) {
    if (!S.enabled || !S.autoUpdate && !S.needsUpdate || !hasil.aktif || akar !== scene || lampu.length !== 1 || lampu[0] !== matahari) return asli.call(S, lampu, akar, kamera);
    const B_ = matahari.shadow, c = B_.camera, kini = performance.now(); pilah.periksa(scene, (c.layers.mask & 0xFFFFFFFE) !== 0 ? c.layers : kamera.layers);
    V.setFromMatrixPosition(matahari.matrixWorld).toArray(B, 0); V.setFromMatrixPosition(matahari.target.matrixWorld).toArray(B, 3); B[6] = c.right; B[7] = c.far; B[8] = B_.mapSize.x;
    const geser = B.some((v, i) => v !== kunci[i]); if (peta && kunci[8] !== B[8]) buang();
    if (geser || pilah.rusak || !peta || (pilah.lunak || pilah.menunggu >= MENUNGGU) && kini - lalu > JEDA) {
      kunci.set(B); lalu = kini; buat++; pilah.simpan(); const m = B_.map; B_.map = peta; gambar(pilah.diam, lampu, kamera); peta = B_.map; B_.map = m;
    }
    const kosongkan = renderer.clear; renderer.clear = salin; try { gambar(pilah.gerak, lampu, kamera); } finally { renderer.clear = kosongkan; }
  };
  const hasil = { aktif: true, get buat() { return buat; }, pilah, buang }; return hasil;
}
