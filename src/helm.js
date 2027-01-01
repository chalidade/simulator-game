import * as THREE from 'three';

// Helm separuh muka yang dipasang di kepala orang: batoknya pas di kepala, ada karet tepi, lapisan dalam, kaca yang diangkat, dan tali dagu.

const { sin, cos, PI, max, min, abs, sqrt } = Math, V = new THREE.Vector3(), M = new THREE.Matrix4(), halus = (x, a, b) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const KARET = '#17181b';

/** Ukuran kepala beserta rambut atau kerudungnya, dalam ruang tulang Head saat pose dasar. */
function ukur(orang) {
  let tulang; const titik = [];
  orang.object.traverse((m) => { if (!m.isSkinnedMesh) return; const i = m.skeleton.bones.findIndex((b) => b.name === 'Head'); if (i < 0) return; tulang ??= m.skeleton.bones[i];
    M.multiplyMatrices(m.skeleton.boneInverses[i], m.bindMatrix); const { position: p, skinIndex: s, skinWeight: w } = m.geometry.attributes;
    for (let k = 0; k < p.count; k++) { let berat = 0; for (let q = 0; q < 4; q++) if (s.getComponent(k, q) === i) berat += w.getComponent(k, q); if (berat > .35) titik.push(V.fromBufferAttribute(p, k).applyMatrix4(M).toArray()); } });
  const puncak = titik.reduce((a, t) => max(a, t[1]), -9), atas = titik.filter((t) => t[1] > puncak - .13 && t[1] < puncak - .03), semua = titik.filter((t) => t[1] > puncak - .2), urut = (f, l = semua) => l.map(f).sort((a, b) => a - b), x = urut((t) => abs(t[0])), z = urut((t) => t[2]), muka = urut((t) => t[2], atas), ambil = (l, q) => l[Math.floor((l.length - 1) * q)];
  return { tulang, puncak, lebar: ambil(x, .985), depan: ambil(muka, .985), belakang: ambil(z, .01) };
}

/** Bentuk-bentuknya: [geometri, warna, kilap][]; tanpa warna: kacanya saja. Dipakai bersama oleh semua salinan pengendaranya. */
function bentuk({ puncak, lebar, depan, belakang }, warna) {
  const B = warna ? 1 : 0, rx = lebar + .016 * B, rz = (depan - belakang) / 2 + .016 * B, cz = (depan + belakang) / 2 - .003 * B, atas = puncak + .014 * B, cy = atas - .125, hasil = [];
  /** Tepi bawah batok di arah th: alis di depan, rahang di samping, tengkuk di belakang. */
  const tepi = (th) => { const a = abs(th); return cy + .03 - .15 * halus(a, .92, 1.3) + .035 * halus(a, 2.1, PI); };
  const titik = (th, y, tebal = 0) => { const t = (y - cy) / (y > cy ? .125 + tebal : .27), k = sqrt(max(0, 1 - abs(t) ** (y > cy ? 2.25 : 2))), gemuk = 1 + (warna ? .035 : 0) * sin(2 * th) ** 2, turun = y < cy ? 1 - .1 * halus(cy - y, .02, .16) * (1 - abs(cos(th))) : 1; return [sin(th) * (rx + tebal) * k * turun * gemuk, y, cz + cos(th) * (rz + tebal) * k * gemuk]; };
  const kisi = (nu, nv, f, balik = false) => { const p = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...f(i / nu, j / nv)); if (i && j) { const a = (j - 1) * (nu + 1) + i - 1, b = a + nu + 1; idx.push(...(balik ? [a, a + 1, b, a + 1, b + 1, b] : [a, b, a + 1, a + 1, b, b + 1])); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const sudut = (u) => -PI + u * 2 * PI, y = (th, v, t = 0) => { const b = tepi(th), h = atas + t - b; return b + h * (v < .5 ? 1 - 2 * v * v * .62 : 1 - (.31 + (v - .5) * 1.38)); };      // lebih rapat di puncak
  const batok = (tebal, geser = 0) => (u, v) => { const th = sudut(u); return titik(th, y(th, v, tebal) + geser, tebal); };
  const jahit = (g, n) => { const a = g.attributes.normal; for (let j = 0; j * (n + 1) < a.count; j++) { const p = j * (n + 1), q = p + n; V.fromBufferAttribute(a, p); const b = new THREE.Vector3().fromBufferAttribute(a, q); V.add(b).normalize(); a.setXYZ(p, ...V); a.setXYZ(q, ...V); } for (let i = 0; i <= n; i++) a.setXYZ(i, 0, 1, 0); return g; };
  if (warna) { hasil.push([jahit(kisi(44, 14, batok(0)), 44), warna, .24], [kisi(36, 8, batok(-.009), true), '#22242a', .95]);
  // karet di sepanjang tepinya
  hasil.push([kisi(72, 6, (u, v) => { const th = sudut(u), w = v * 2 * PI, [x, h, z] = titik(th, tepi(th), -.004), s = 1 + cos(w) * .0068 / rx; return [x * s, h + sin(w) * .0062, cz + (z - cz) * s]; }, true), KARET, .6]);
  // dua garis dari dahi ke tengkuk
  const lain = new THREE.Color(warna).getHSL({}).l > .6 ? '#c62828' : '#eef0f2';
  for (const e of [-1, 1]) hasil.push([kisi(3, 26, (u, v) => { const a = (v - .5) * 2.15, x = e * (.026 + .006 * cos(a)) + (u - .5) * .011, q = titik(a > 0 ? 0 : PI, atas - .125 + .125 * cos(a * .98)); const t = sqrt(max(0, 1 - (x / rx) ** 2)); return [x, cy + (q[1] - cy) * t + .0012, cz + (q[2] - cz) * t + sin(a) * .0012]; }, true), lain, .3]);
  }
  // kaca gelap yang diangkat ke dahi, engselnya di samping
  const kaca = (tebal) => (u, v) => { const th = (u - .5) * 2.75, naik = cy + .024 + .062 * v * (1 - .55 * (abs(u - .5) * 2) ** 3) + .012 * (abs(u - .5) * 2) ** 2, q = titik(th, naik, tebal + .012 * (1 - v)); return q; };
  hasil.push([kisi(28, 5, kaca(.0075), true), '#2a3138', .08], [kisi(28, 2, (u, v) => { const q = kaca(.0095)(u, v * .09); return q; }, true), KARET, .5]);
  for (const e of [-1, 1]) { const [x, h, z] = titik(e * 1.37, cy + .034, .008), g = new THREE.CylinderGeometry(.016, .018, .009, 20); g.rotateZ(PI / 2); g.translate(x, h, z); hasil.push([g, KARET, .45]); }
  if (!warna) return hasil;
  // tali dagu: turun dari samping lalu lewat di bawah dagu
  hasil.push([kisi(24, 1, (u, v) => { const a = (u - .5) * PI, [x, h, z] = titik(1.5, tepi(1.5) + .012, -.008); return [sin(a) * x, h - .062 * cos(a) ** .7, z + .03 * cos(a) + (v - .5) * .016]; }), KARET, .8]);
  return hasil;
}

/** Pasang helm di kepala orang bertulang mana saja; tanpa warna: hanya kacanya, untuk yang asetnya sudah berhelm. Mengembalikan cara melepasnya. */
export function helm(orang, warna) {
  const u = ukur(orang), grup = new THREE.Group(), per = new Map();
  for (const [g, w, kilap] of bentuk(u, warna)) { const k = w + kilap; if (!per.has(k)) per.set(k, new THREE.MeshStandardMaterial({ color: w, roughness: kilap, side: THREE.DoubleSide })); grup.add(new THREE.Mesh(g, per.get(k))); }
  u.tulang.add(grup); return () => grup.removeFromParent();
}
