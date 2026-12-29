import * as THREE from 'three';

// Angkot, pikap, dan bis di jalan rodanya menyatu dengan badannya. Waktu dikendarai pemain, rodanya dipisahkan supaya bisa berputar dan berbelok.
/** Letak poros depan dan belakang (z), dibaca dari titik ban yang menyentuh jalan. */
export function porosRoda(bagian, { wheelRadius: R, wheelbase }) {
  let n = 0, z = 0; for (const { geometry: { attributes: { position: p } } } of bagian) for (let i = 0; i < p.count; i++) if (p.getY(i) < R * .12 && p.getZ(i) > 0) { n++; z += p.getZ(i); }
  const depan = n ? z / n : wheelbase / 2; return [depan, depan - wheelbase];
}
/**
 * @param bagian { geometry, material }[] dalam ruang kendaraannya
 * @param info isi userData simpul Vehicle: wheelRadius, wheelbase
 * @returns Group dengan nama simpul yang sama seperti mobil lain: Vehicle, SteerL/R, WheelFrontL/R, WheelRearL/R
 */
export function pisahRoda(bagian, info) {
  const R = info.wheelRadius, poros = porosRoda(bagian, info), akar = new THREE.Group(), badan = new THREE.Group(), roda = [[], [], [], []], lebar = []; badan.name = 'Vehicle'; badan.userData = { ...info }; akar.add(badan);
  const taruh = (induk, g, nomor, material, geser) => { const b = new THREE.BufferGeometry(); for (const n in g.attributes) b.setAttribute(n, g.attributes[n]); b.setIndex(nomor); const m = new THREE.Mesh(b, material); m.castShadow = !material.transparent; m.receiveShadow = true; if (geser) m.position.set(...geser); induk.add(m); };
  for (const { geometry: g, material } of bagian) {
    const p = g.attributes.position, n = g.index?.count ?? p.count, ke = (i) => (g.index ? g.index.getX(i) : i), sisa = [], milik = [[], [], [], []];
    for (let i = 0; i < n; i += 3) {
      const T = [ke(i), ke(i + 1), ke(i + 2)], x = p.getX(T[0]), k = poros.findIndex((z) => T.every((t) => Math.hypot(p.getZ(t) - z, p.getY(t) - R) < R * 1.03 && Math.abs(p.getX(t)) > R && p.getX(t) * x > 0));
      if (k < 0) sisa.push(...T); else { milik[k * 2 + (x < 0)].push(...T); for (const t of T) lebar.push(Math.abs(p.getX(t))); }
    }
    if (sisa.length) taruh(badan, g, sisa, material); milik.forEach((l, i) => { if (l.length) roda[i].push([g, l, material]); });
  }
  const x = lebar.reduce((a, b) => a + b, 0) / (lebar.length || 1);
  roda.forEach((l, i) => { const sisi = i % 2 ? -1 : 1, depan = i < 2, letak = [sisi * x, R, poros[depan ? 0 : 1]], putar = new THREE.Group(), kemudi = new THREE.Group(); putar.name = `Wheel${depan ? 'Front' : 'Rear'}${sisi > 0 ? 'L' : 'R'}`; if (depan) kemudi.name = `Steer${sisi > 0 ? 'L' : 'R'}`; kemudi.position.set(...letak); kemudi.add(putar); for (const [g, nomor, material] of l) taruh(putar, g, nomor, material, letak.map((v) => -v)); badan.add(kemudi); });
  return akar;
}
