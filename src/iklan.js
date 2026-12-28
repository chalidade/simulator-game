import * as THREE from 'three';
import { ambil } from './loader.js';
import { FONT, makeCanvas, smile, texture } from './bahan.js';
import { SLOT, isiSlot } from './sponsor.js';

export function gambarIklan(isi, w, h) {
  const [c, g] = makeCanvas(Math.round(w), Math.round(h)), t = texture(c); g.textAlign = 'center'; g.textBaseline = 'middle';
  const label = () => { if (!isi.sponsor) return; const s = Math.max(16, h * .07); g.font = `700 ${s}px Figtree, sans-serif`; const l = g.measureText('Sponsor').width + s; g.fillStyle = '#fff'; g.fillRect(w - l, 0, l, s * 1.5); g.fillStyle = '#1b1b2a'; g.fillText('Sponsor', w - l / 2, s * .8); };
  g.fillStyle = isi.warna ?? '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = isi.tulisan ?? '#1b1b2a';
  const kata = isi.nama.split(' '), baris = w > h * 2.5 ? [isi.nama] : kata.reduce((a, k) => { const n = a.at(-1); if (n && (n + k).length < (w > h ? 14 : 8)) a[a.length - 1] = `${n} ${k}`; else a.push(k); return a; }, []);
  const tinggi = Math.min(h * .62 / baris.length, w * .17); g.font = `${tinggi * .88}px ${FONT}`; baris.forEach((b, i) => g.fillText(b, w / 2, h * .42 + (i - (baris.length - 1) / 2) * tinggi, w * .92));
  g.font = `${Math.min(h * .13, w * .06)}px ${FONT}`; g.fillText(isi.kalimat ?? '', w / 2, h * .86, w * .92); label();
  if (isi.gambar) { const im = new Image(); im.onload = () => { g.drawImage(im, 0, 0, w, h); label(); t.needsUpdate = true; }; im.src = window.IKLAN?.[isi.gambar] ?? new URL(`../iklan/${isi.gambar}`, import.meta.url).href; }
  return new THREE.MeshStandardMaterial({ map: t, roughness: .7 });
}

/** Poster orang yang dicari polisi. */
export function gambarPoster() {
  const [c, g] = makeCanvas(512, 716), map = texture(c); g.textAlign = 'center'; g.fillStyle = '#ece4ce'; g.fillRect(0, 0, 512, 716); g.fillStyle = '#a8231f'; g.fillRect(0, 0, 512, 118); g.fillStyle = '#fff'; g.font = `88px ${FONT}`; g.fillText('DICARI', 256, 92);
  g.fillStyle = '#1b1b2a'; g.font = `42px ${FONT}`; g.fillText('PENDATANG BARU', 256, 582); g.font = '700 32px Figtree, sans-serif'; g.fillText('Membawa koper, beroda tiga.', 256, 632); g.fillText('Hadiah: ucapan terima kasih', 256, 680);
  sketsa('sketsa-pemain', map, 66, 132, 380); return new THREE.MeshStandardMaterial({ map, roughness: .8 });
}
/** Sketsa pensil buatan polisi, digambar ke kanvas sebuah poster begitu terunduh. */
export function sketsa(nama, map, x, y, lebar) {
  ambil(`permukaan/${nama}.webp`).then((b) => createImageBitmap(new Blob([b]))).then((q) => { map.image.getContext('2d').drawImage(q, x, y, lebar, lebar * q.height / q.width); map.needsUpdate = true; }).catch(() => { /* posternya tetap terbaca */ });
}

/** Stiker pinjol Senyum Rakyat yang ditempel di dinding kota, sama semua. */
export function gambarStiker() {
  const [c, g] = makeCanvas(336, 240); g.textAlign = 'center'; g.fillStyle = '#ffc914'; g.fillRect(0, 0, 336, 240); g.strokeStyle = '#c9302c'; g.lineWidth = 12; g.strokeRect(6, 6, 324, 228); smile(g, 168, 52, 92);
  g.fillStyle = '#1b1b2a'; g.font = `50px ${FONT}`; g.fillText('BUTUH DANA?', 168, 142, 300); g.font = '700 25px Figtree, sans-serif'; g.fillText('Cair 5 menit. Tanpa tanya.', 168, 176, 300); g.fillStyle = '#c9302c'; g.font = `30px ${FONT}`; g.fillText('SENYUMCASH', 168, 214, 300);
  return new THREE.MeshStandardMaterial({ map: texture(c), roughness: .7 });
}

/** Pasang semua slot sponsor di dunia. Mengembalikan tabrakan tiangnya. */
export function pasangIklan(scene, block) {
  const tiang = new THREE.MeshStandardMaterial({ color: '#55595c', roughness: .6 }), malam = [];
  for (const [id, s] of Object.entries(SLOT)) {
    if (!s.di) continue;
    const [x, y, z] = s.di, isi = isiSlot(id);
    if (s.jenis === 'produk') { const u = s.ukuran, m = gambarIklan(isi, 256, 256), n = new THREE.InstancedMesh(new THREE.BoxGeometry(u, u, u * .6), m, s.jumlah), M = new THREE.Matrix4(); for (let i = 0; i < s.jumlah; i++) n.setMatrixAt(i, M.makeRotationY(-Math.PI / 2).setPosition(x, y + (i > 2 ? u : 0), z + (i > 2 ? i - 2.5 : i) * u * 1.12)); n.receiveShadow = true; scene.add(n); continue; }
    const [w, h] = s.ukuran, g = new THREE.Group(), bahan = gambarIklan(isi, 1024 * Math.min(1, w / h), 1024 * Math.min(1, h / w)), kaki = s.jenis === 'papan' ? 3.1 : 0; g.position.set(x, y, z); g.rotation.y = s.putar;
    bahan.emissiveMap = bahan.map; bahan.emissive.set('#ffffff'); bahan.emissiveIntensity = 0; malam.push(bahan);
    const muka = new THREE.Mesh(new THREE.PlaneGeometry(w, h), bahan); muka.position.set(0, kaki ? kaki + h / 2 : 0, kaki ? .08 : 0); g.add(muka);
    if (kaki) { const belakang = muka.clone(); belakang.rotation.y = Math.PI; belakang.position.z = -.08; g.add(belakang); const b = new THREE.Mesh(new THREE.BoxGeometry(w + .16, h + .16, .14), tiang); b.position.y = kaki + h / 2; b.castShadow = true; g.add(b); const k = new THREE.Mesh(new THREE.CylinderGeometry(.13, .16, kaki, 10), tiang); k.position.y = kaki / 2; k.castShadow = true; g.add(k); block(x - .2, x + .2, z - .2, z + .2, 4); }
    if (s.tiang) for (const e of [-w / 2 + .3, w / 2 - .3]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, s.tiang, 8), tiang); k.position.set(e, h / 2 - y + s.tiang / 2 - .1, -.08); k.castShadow = true; g.add(k); block(x + e - .12, x + e + .12, z - .2, z + .1, 4); }
    scene.add(g);
  }
  return (n) => { for (const m of malam) m.emissiveIntensity = n * .55; };
}
