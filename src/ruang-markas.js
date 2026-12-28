import * as THREE from 'three';
import { Builder, FONT, board, kakiDinding } from './bahan.js';
import { ASAL, DALAM, DENAH, LEBAR } from './markas-data.js';
import { ambilGlb } from './loader.js';
import { LANTAI_ASET, POTONGAN, PUSAT, dalamPotongan } from './perabot-markas.js';
import { softSpot } from './sky.js';

/**
 * Lantai 3 ruko Senyum Rakyat, tempat SenyumCash menelepon. Berdiri sendiri di luar kota dan hanya digambar selama dikunjungi.
 * @param dari Builder kota yang meminjamkan bahannya. Kotak tabrakannya masuk ke solid, lampunya ke lampu.
 */
export function buatRuangMarkas(scene, dari, solid, lampu) {
  const b = new Builder({ dari }), lama = new Builder({ dari }), perabotLama = new THREE.Group(), [X, Z] = ASAL, grup = new THREE.Group(), T = 3; grup.name = 'markas'; scene.add(grup);
  const box = (k, c, x0, x1, y0, y1, z0, z1) => b.box(k, c, X + x0, X + x1, y0, y1, Z + z0, Z + z1), kotak = [];
  const perabot = (k, c, x0, x1, y0, y1, z0, z1) => lama.box(k, c, X + x0, X + x1, y0, y1, Z + z0, Z + z1);      // tampil sampai perabot dari asetnya terunduh
  const halang = (x0, x1, z0, z1, h) => { const o = { x0: X + x0, x1: X + x1, z0: Z + z0, z1: Z + z1, h, buta: h >= 3 }; solid.push(o); kotak.push([o.x0, o.x1, o.z0, o.z1, h > 2 ? .5 : .22, h > 2 ? .4 : .3, h < 1]); };
  const dinding = (x0, x1, z0, z1, warna = '#d9d3c2') => { box('plaster', warna, x0, x1, 0, T, z0, z1); box('plain', '#6d665a', x0 - .012, x1 + .012, 0, .12, z0 - .012, z1 + .012); halang(x0, x1, z0, z1, T); };

  // lantai, langit-langit yang hanya terlihat dari bawah, dan dinding luar
  box('tile', '#a9a294', 0, LEBAR, -.1, 0, 0, DALAM); { const g = new THREE.PlaneGeometry(LEBAR, DALAM).rotateX(Math.PI / 2); b.add(g, 'markasLangit', '#a5a298', X + LEBAR / 2, T, Z + DALAM / 2); }
  for (const d of [[-.2, LEBAR + .2, -.2, 0], [-.2, LEBAR + .2, DALAM, DALAM + .2], [-.2, 0, 0, DALAM], [LEBAR, LEBAR + .2, 0, DALAM]]) dinding(...d);
  // ruang pengawas (barat laut) dan ruang arsip (timur laut), masing-masing dengan celah pintu
  dinding(0, 2.1, 4.9, 5.05); dinding(3.5, 5.05, 4.9, 5.05); dinding(4.9, 5.05, 0, 4.9); dinding(14.95, 15.1, 0, 2.2); dinding(14.95, 15.1, 3.6, 5.05); dinding(15.1, LEBAR, 4.9, 5.05);
  box('kaca', '#8aa2ac', 5.06, 5.08, 1.2, 2.2, .9, 4.2); box('plain', '#5a5348', 5.05, 5.1, 1.12, 1.2, .85, 4.25); box('plain', '#5a5348', 5.05, 5.1, 2.2, 2.28, .85, 4.25);
  for (const [x, z, w, d] of [[2.8, 4.97, 1.5, .2], [15.02, 2.9, .2, 1.5]]) box('plain', '#5a5348', x - w / 2, x + w / 2, 2.15, 2.25, z - d / 2, z + d / 2);
  box('plaster', '#d9d3c2', 2.1, 3.5, 2.25, T, 4.9, 5.05); box('plaster', '#d9d3c2', 14.95, 15.1, 2.25, T, 2.2, 3.6);

  // dua baris bilik telepon; sekatnya lebih tinggi dari mata orang yang duduk, lebih rendah dari kamera
  for (const z of [7.6, 12.2]) {
    box('cloth', '#5f7287', 4, 16.6, 0, 1.28, z - .04, z + .04); box('plain', '#3c4650', 4, 16.6, 1.28, 1.32, z - .05, z + .05); halang(4, 16.6, z - .06, z + .06, 1.32);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const x = 5.5 + i * 3, m = (a, c) => [Math.min(z + s * a, z + s * c), Math.max(z + s * a, z + s * c)];
      perabot('wood', '#b59468', x - .8, x + .8, .7, .74, ...m(.05, .72)); for (const e of [-.76, .72]) perabot('plain', '#4a4f55', x + e, x + e + .04, 0, .7, ...m(.6, .66)); halang(x - .8, x + .8, ...m(.05, .94), .74);
      perabot('plain', '#1d2126', x - .26, x + .26, .86, 1.18, ...m(.16, .2)); perabot('markasLayar', '#bcd9e6', x - .235, x + .235, .885, 1.155, ...m(.2, .206)); perabot('plain', '#1d2126', x - .04, x + .04, .74, .88, ...m(.14, .18));
      perabot('plain', '#33383a', x + .42, x + .64, .74, .8, ...m(.3, .5)); perabot('plain', '#a8283a', x + .4, x + .46, .8, .84, ...m(.28, .52)); perabot('plain', '#e8e2c8', x - .62, x - .4, .745, .752, ...m(.3, .56)); perabot('plain', ['#ffd23f', '#f08a8a', '#9fd6a0', '#ffd23f'][i], x - .55, x - .45, .95, 1.05, ...m(.045, .05));
      perabot('cloth', '#2e3338', x - .22, x + .22, .42, .47, ...m(1.03, 1.45)); perabot('cloth', '#2e3338', x - .2, x + .2, .55, .98, ...m(1.44, 1.48)); perabot('plain', '#22262a', x - .03, x + .03, .06, .42, ...m(1.2, 1.26)); perabot('plain', '#22262a', x - .2, x + .2, .02, .06, ...m(1.21, 1.25)); perabot('plain', '#22262a', x - .02, x + .02, .02, .06, ...m(1.03, 1.43));
    }
  }
  // ruang pengawas: meja, komputer, lampu merah
  perabot('wood', '#6b4a30', 1.1, 3.3, 0, .76, .5, 1.25); halang(1.1, 3.3, .5, 1.25, .76); perabot('plain', '#1d2126', 1.9, 2.5, .9, 1.28, .72, .76); perabot('markasLayar', '#a8f0c0', 1.93, 2.47, .93, 1.25, .76, .766); perabot('plain', '#1d2126', 2.15, 2.25, .76, .92, .7, .74); perabot('plain', '#33383a', 1.95, 2.45, .765, .785, .9, 1.06);
  // arsip: lemari besi berderet
  for (let i = 0; i < 4; i++) { const x = 15.35 + i * 1.12; perabot('shiny', '#7f8d84', x, x + 1.05, 0, 1.9, .05, .6); for (const y of [.15, .6, 1.05, 1.5]) { perabot('plain', '#5f6b64', x + .06, x + .99, y, y + .34, .6, .612); perabot('plain', '#d8d2c0', x + .4, x + .65, y + .2, y + .28, .612, .62); } }
  halang(15.35, 19.8, .05, .6, 1.9); for (const [x, y, z] of [[15.6, 0, 4.2], [15.6, .3, 4.2], [16.2, 0, 4.3], [19.4, 0, 4.1]]) perabot('wood', '#b0946c', x - .25, x + .25, y, y + .3, z - .2, z + .2); halang(15.35, 16.45, 4, 4.5, .6); halang(19.15, 19.65, 3.9, 4.3, .3);
  // sudut minum dan pintu tangga
  box('wood', '#8a6a48', 12.6, 14.4, 0, .9, .05, .6); halang(12.6, 14.4, .05, .6, .9); box('plain', '#5a9bc9', 13.1, 13.4, .9, 1.35, .18, .48); box('plain', '#e9e9e4', 13.7, 14, .9, 1.15, .2, .45);
  box('plain', '#4e5a50', .9, 2.1, 0, 2.1, DALAM - .06, DALAM); box('shiny', '#c9b46a', 1.95, 2, 1, 1.12, DALAM - .1, DALAM - .06); box('markasLayar', '#5fe08a', 1.1, 1.9, 2.2, 2.4, DALAM - .05, DALAM - .01);
  for (const [x, z] of [[4.2, 3.5], [10, 3.5], [15.6, 3.5], [4.2, 9.9], [10, 9.9], [15.6, 9.9], [4.2, 14.7], [10, 14.7], [15.6, 14.7]]) box('markasLampu', '#ffffff', x - .6, x + .6, T - .05, T - .01, z - .14, z + .14);
  halang(LEBAR - .55, LEBAR, 6.6, 14.4, .9); halang(11.98, 12.34, .05, .42, 1.3);
  b.mats.markasLayar = new THREE.MeshBasicMaterial({ vertexColors: true }); b.mats.markasLangit = b.mats.markasLampu = new THREE.MeshBasicMaterial({ vertexColors: true });
  b.finish(grup, { material: (k) => (k.startsWith('markas') ? b.mats[k] : dari.material(k)) }); lama.finish(perabotLama, { material: (k) => (k.startsWith('markas') ? b.mats[k] : dari.material(k)) }); grup.add(perabotLama); grup.add(kakiDinding(kotak, .008));
  for (const [x, z] of [[5, 9.9], [15, 9.9], [2.6, 3], [17.5, 3], [10, 3], [2.6, 14.6], [10, 14.6], [17.6, 14.6]]) lampu.push([X + x, 2.7, Z + z, 9, '#eef3ff', .75, 'nyala']);

  // tulisan
  const papan = (w, h, x, y, z, ry, lukis) => { const p = board(w, h, lukis, 160); p.position.set(X + x, y, Z + z); p.rotation.y = ry; grup.add(p); };
  papan(3, 1.3, 10, 1.6, .02, 0, (g, w, h) => { g.fillStyle = '#c9ccce'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbfbf8'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#23262d'; g.font = `${h * .13}px ${FONT}`; g.fillText('NASKAH TELEPON', w / 2, h * .16); g.textAlign = 'left'; g.font = `700 ${h * .1}px sans-serif`; ['1. Sapa pakai nama kecil', '2. Sebut nama ibunya'].forEach((t, i) => g.fillText(t, w * .08, h * (.34 + i * .14))); g.fillStyle = '#a8283a'; g.font = `${h * .15}px ${FONT}`; g.fillText('3. TUTUP DENGAN SENYUM', w * .08, h * .67); g.fillStyle = '#1762a8'; g.font = `600 ${h * .07}px sans-serif`; g.textAlign = 'right'; g.fillText('sandi: senyum123', w * .95, h * .9); });
  papan(4.4, .8, 10.3, 2.3, DALAM - .02, Math.PI, (g, w, h) => { g.fillStyle = '#a8283a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `${h * .42}px ${FONT}`; g.fillText('SENYUM DULU, BARU TEKAN', w / 2, h * .54, w * .94); });
  papan(1.9, 1.5, .02, 1.75, 9.9, Math.PI / 2, (g, w, h) => { g.fillStyle = '#23262d'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.font = `${h * .13}px ${FONT}`; g.fillText('PENCAPAIAN HARI INI', w / 2, h * .16, w * .9); g.font = `700 ${h * .12}px sans-serif`; [['Telepon', '1.204'], ['Janji bayar', '318'], ['Menangis', '96'], ['Maaf', '0']].forEach(([a, c], i) => { const y = h * (.37 + i * .17); g.textAlign = 'left'; g.fillStyle = '#e9e6dc'; g.fillText(a, w * .08, y); g.textAlign = 'right'; g.fillStyle = i === 3 ? '#ff8a7a' : '#9fe0b0'; g.fillText(c, w * .92, y); }); });
  papan(1.5, .4, 2.8, 2.55, 5.07, 0, (g, w, h) => { g.fillStyle = '#23262d'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `${h * .5}px ${FONT}`; g.fillText('PENGAWAS', w / 2, h * .54); }); papan(1.5, .4, 14.93, 2.55, 2.9, -Math.PI / 2, (g, w, h) => { g.fillStyle = '#23262d'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `${h * .5}px ${FONT}`; g.fillText('ARSIP', w / 2, h * .54); });

  // perabot dari aset character-3d: satu berkas, dipotong menjadi meja, lemari, dan lainnya, lalu ditaruh di tempat yang sama
  const PI = Math.PI, meja = [...DENAH.staf, ...DENAH.kosong].map(([x, z, h], i) => [`meja${i % 3}`, x - X, z - Z, h + PI / 2]);
  const TARUH = [...meja, ['pengawas', 2.2, .88, PI], ...Array.from({ length: 6 }, (_, i) => ['lemari', 15.75 + i * .73, .05, -PI / 2]), ['air', 12.16, .06, 0], ['tumpukan', LEBAR, 10.5, 0], ['target', 7.2, .03, -PI / 2], ['tagih', 13.5, .03, -PI / 2]];
  let janji = null; const pasangPerabot = async () => {
    const { scene: isi } = await ambilGlb('gedung/markas-pinjol.glb'), v = new THREE.Vector3(), M = new THREE.Matrix4(), baru = new THREE.Group(); isi.updateMatrixWorld(true);
    isi.traverse((o) => {
      if (!o.isMesh) return; const p = o.geometry.attributes.position, ix = o.geometry.index, titik = Array.from({ length: p.count }, (_, i) => v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray()), bagian = {};
      for (let t = 0; t < ix.count; t += 3) { const s = [ix.getX(t), ix.getX(t + 1), ix.getX(t + 2)], c = [0, 1, 2].map((q) => (titik[s[0]][q] + titik[s[1]][q] + titik[s[2]][q]) / 3), nama = Object.keys(POTONGAN).find((n) => dalamPotongan(POTONGAN[n], ...c)); if (nama) (bagian[nama] ??= []).push(...s); }
      for (const [nama, l] of Object.entries(bagian)) {
        const g = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(o.geometry.attributes)) g.setAttribute(k, a); g.setIndex(l); const di = TARUH.filter((t) => t[0] === nama), m = new THREE.InstancedMesh(g, o.material, di.length), [a, c] = PUSAT[nama];
        di.forEach(([, x, z, h], i) => m.setMatrixAt(i, M.makeRotationY(h).setPosition(X + x, -LANTAI_ASET, Z + z).multiply(new THREE.Matrix4().makeTranslation(-a, 0, -c)).multiply(o.matrixWorld))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; baru.add(m);
      }
    });
    grup.add(baru); perabotLama.visible = false;
  };

  grup.visible = false; const staf = [];
  return {
    grup,
    /** Unduh perabotnya, sekali saja. Kalau gagal, perabot kotak yang tampil. */
    siapkan() { return (janji ??= location.protocol.startsWith('http') ? pasangPerabot().catch((e) => { janji = null; console.warn('perabot markas lama dipakai:', e); }) : Promise.resolve()); },
    /** Isi kursinya dengan salinan orang yang sudah didudukkan. buat(n) mengembalikan benda atau null. */
    isi(buat) { if (staf.length) return; DENAH.staf.forEach(([x, z, h], n) => { const o = buat(n); if (!o) return; o.position.set(x, 0, z); o.rotation.set(0, h, 0); o.visible = true; o.add(softSpot(.7, .7, .6)); let kepala = null; o.traverse((q) => { q.layers.enable(0); if (q.isBone && /Head$/.test(q.name)) kepala = q; }); grup.add(o); staf.push({ o, kepala, y: kepala?.rotation.y ?? 0, x: kepala?.rotation.x ?? 0, n }); }); },
    /** Kepala mereka mengangguk dan menoleh sedikit, supaya ruangannya bernapas. */
    update(t) { for (const { kepala, x, y, n } of staf) if (kepala) { kepala.rotation.y = y + Math.sin(t * .6 + n * 2.1) * .16; kepala.rotation.x = x + Math.sin(t * 1.7 + n) * .05; } },
  };
}
