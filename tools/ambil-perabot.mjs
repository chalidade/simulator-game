// Susun perabot tempat tinggal pemain dari proyek character-3d menjadi satu berkas ringan per rumah: perabot/rumah-2.glb, rumah-3.glb, rumah-4.glb.
//   node tools/ambil-perabot.mjs <folder assets character-3d> [nomor rumah ...]
// Letaknya sudah jadi di berkasnya, dalam meter dari sudut barat laut rumahnya (lihat RUANG di src/rumah-data.js). Nama bahannya adalah nama rombongannya:
// "tetap", "s0" dan "s1" (menempel di dinding sekat), atau nama perabot yang dibeli pemain. Dipasang src/ruang-rumah.js.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { buka, ringkas, tulis } from './glb-ringan.mjs';

const KIRI = Math.PI / 2, KANAN = -Math.PI / 2, BALIK = Math.PI;
const KOST = 'kamar-kost', MODERN = 'ruang-rumah-modern', TIDUR = 'kamar-tidur-modern', DAPUR = 'ruang-keluarga-dapur', KAMPUNG = 'ruang-tamu-kampung', KAMAR = 'perabot-kamar', MASAK = 'perabot-dapur', TAMU = 'perintilan-rumah-tamu', ALAT = 'perintilan-rumah-dapur', BERSIH = 'perintilan-rumah-bersih';
/** [rombongan, berkas, yang diambil, x, y, z, putar, skala]. Yang diambil: nama simpul, atau kotak [x0, x1, y0, y1, z0, z1]: semua bentuk utuh di dalamnya,
 *  dengan titik nol di tengah kotak hasilnya (tingginya tetap). Perabot menghadap +z sebelum diputar; yang di dinding barat ruangan aset menghadap +x. */
const RUMAH = {
  // kos Bu Ratna: kamar kos rapi, kayu terang
  2: [
    ['tetap', KOST, [-2.04, .05, 0, 1, .55, 1.7], .62, 0, 1.08, KANAN, 1], ['tetap', KOST, [-2, -.75, 0, 1.2, -.95, .24], 2.36, 0, .67, KANAN, 1], ['tetap', KOST, [-1.88, -1.12, 0, 1.8, -1.79, -1.26], 3.33, 0, 2.3, KANAN, 1],
    ['tetap', KOST, [-2.01, -1.78, 1.55, 1.9, -.95, .15], .115, .04, 1.1, 0, 1], ['tetap', KOST, [-.53, .25, 1.4, 2.05, -1.81, -1.7], .72, -.06, .022, 0, 1], ['tetap', KOST, [.45, .91, .7, 2, -1.81, -1.76], 3.578, 0, 3.2, KANAN, 1],
    ['tetap', KOST, [-1.04, -.72, 1.4, 2, -1.81, -1.58], 3.49, 0, 2.86, KANAN, 1], ['tetap', KOST, [.64, 1.08, 0, 1.25, -1.78, -1.34], 3.33, 0, .98, KANAN, 1], ['tetap', KOST, [.13, .59, 0, 1.4, -1.69, -1.27], 1.5, 0, .3, .2, 1],
    ['tetap', MASAK, 'Rak sepatu', .22, 0, 3.4, KIRI, .92], ['tetap', BERSIH, 'Sandal jepit', 1.15, 0, 3.92, .2, 1], ['tetap', BERSIH, 'Keranjang cucian', .3, 0, 2.5, KIRI, .9],
  ],
  // kontrakan Haji Mamat: perabot kayu jati lama dan barang plastik
  3: [
    ['tetap', MASAK, 'Rak kompor', .5, 0, .36, 0, 1], ['tetap', MASAK, 'Lemari makan', .36, 0, 2.74, KIRI, .98], ['tetap', ALAT, 'Rak piring', 1.38, .88, .27, 0, .95], ['tetap', ALAT, 'Teko', .71, .88, .34, .5, 1], ['tetap', ALAT, 'Termos', 1.76, .88, .24, .7, 1], ['tetap', ALAT, 'Cobek', 1.86, .88, .46, .3, .9],
    ['tetap', TAMU, 'Kursi plastik', 2.78, 0, .32, .2, 1], ['tetap', 'elektronik-dapur', 'Penanak nasi', 2.78, .45, .32, -.2, 1], ['tetap', TAMU, 'Galon dan pompa', 3.45, 0, .32, .3, 1], ['tetap', ALAT, 'Tabung gas', 3.12, 0, .22, 0, 1], ['tetap', BERSIH, 'Sapu ijuk', 3.68, 0, 2.62, KANAN, 1], ['tetap', BERSIH, 'Ember pel', 3.58, 0, 2.95, 0, 1],
    ['s0', KAMAR, 'Lemari pakaian', 1.6, 0, 3.64, 0, 1], ['tetap', KAMAR, 'Laci plastik', .26, 0, 6.18, KIRI, 1], ['tetap', 'elektronik-ruang-tamu', 'Kipas berdiri', 1.72, 0, 5.95, BALIK + .5, .95], ['tetap', BERSIH, 'Keranjang cucian', 3.5, 0, 6.1, KANAN, 1], ['tetap', 'kamar-tidur-kampung', [1.16, 1.89, 1.15, 1.77, -1.81, -1.68], 3.735, 0, 5.0, KANAN, 1.15],
    ['s1', MASAK, 'Bufet televisi', 1.3, 0, 6.9, 0, 1], ['s1', 'televisi', 'Televisi tabung', 1.3, .53, 6.88, 0, 1], ['tetap', KAMPUNG, [.4, 1.51, -.02, .09, -.48, 1.58], 1.45, 0, 8.25, KANAN, 1], ['tetap', KAMPUNG, [-.78, -.21, 0, .59, -.41, .71], 1.45, .012, 8.25, KIRI, .92], ['s1', KAMPUNG, [-2.11, -2.05, 1.8, 2.2, .05, .45], 1.3, 0, 6.575, KANAN, 1], ['tetap', KAMPUNG, [-2.11, -2.08, 1.6, 2.12, -.7, -.3], .012, 0, 7.6, 0, 1],
    ['tetap', 'kursi-plastik', 'Building', .5, 0, 9.2, 2.4, 1], ['tetap', 'kursi-plastik', 'Building', 3.4, 0, 7.75, -1.3, 1], ['tetap', BERSIH, 'Sandal jepit', 2.2, 0, 9.55, .1, 1], ['s1', TAMU, 'Kaleng biskuit', 1.86, .52, 6.84, .3, .9],
  ],
  // rumah sendiri: perabot baru bergaya modern, sebagian baru ada sesudah dibeli
  4: [
    ['tetap', TIDUR, [-.96, .51, 0, 2.8, -2.01, -1.35], 2.8, 0, 1.4, KANAN, .9], ['tetap', DAPUR, [.555, 2.05, 0, .87, -2, -1.4], 3.95, 0, .31, 0, 1], ['tetap', DAPUR, [1.46, 1.56, .85, 1.15, -1.97, -1.78], 4.16, 0, .14, 0, 1], ['tetap', DAPUR, [.555, 1.1, 0, .865, 0, 1.06], 5.2, 0, .29, KANAN, 1], ['tetap', TAMU, 'Galon dan pompa', 3.42, 0, 1.0, .4, 1],
    ['springbed', TIDUR, [-2.39, -.15, 0, 1.07, -.83, 1.03], 1.0, 0, 1.03, KANAN, .92], ['springbed', TIDUR, [-2.36, -1.93, 0, .9, 1.04, 1.52], 2.12, 0, .24, KANAN, .92], ['springbed', TIDUR, [-.56, 1.16, 0, .013, -1.01, 1.31], 1.5, 0, 2.65, KANAN, .8],
    ['dapur', DAPUR, [.62, 1.06, .858, .93, .2, .88], 5.2, 0, .29, KANAN, 1], ['dapur', DAPUR, [.7, .82, .858, 1.1, .1, .26], 5.62, 0, .16, KANAN, 1], ['dapur', DAPUR, [.76, 1.18, .862, 1.18, -1.87, -1.57], 3.5, 0, .27, 0, 1], ['dapur', DAPUR, [.74, 1.96, 1.56, 2.12, -2, -1.76], 5.42, 0, .11, 0, .82], ['dapur', 'elektronik-dapur', 'Kulkas dua pintu', 6.2, 0, .42, 0, 1],
    ['makan', MODERN, [-2.97, -1.14, 0, .98, -1.56, -.34], 4.75, 0, 2.45, KIRI, .96], ['makan', ALAT, 'Tudung saji', 4.75, .72, 2.45, .3, 1],
    ['sofa', MODERN, [-.27, 1.36, 0, .86, -.26, 1.96], .84, 0, 6.05, BALIK, 1], ['sofa', MODERN, [-.83, -.27, 0, .67, .44, 1.46], 1.66, 0, 6.58, 0, .95], ['sofa', MODERN, [-1.26, .66, 0, .013, -.31, 2.21], 1.55, 0, 6.05, 0, 1],
    ['tv', MODERN, [-2.97, -2.5, -.02, 1.23, -.21, 1.71], 6.34, 0, 5.05, BALIK, .95], ['tv', MODERN, [-3.01, -2.79, 1.2, 2.21, 1.46, 1.9], 6.49, 0, 4.18, BALIK, .95],
    ['hias', MODERN, [-2.96, -2.28, 0, 1, 1.65, 2.36], 6.2, 0, 7.05, 0, 1.15],
  ],
};
const SALAH = .0022, asal = process.argv[2], mau = process.argv.slice(3), berkas = new Map(), letak = (n) => new Matrix4().compose(new Vector3(...(n.translation ?? [0, 0, 0])), new Quaternion(...(n.rotation ?? [0, 0, 0, 1])), new Vector3(...(n.scale ?? [1, 1, 1])));

/** Semua bagian di bawah simpul i, titiknya sudah dalam meter. */
function kumpulkan(B, i, m) {
  const n = B.j.nodes[i], out = [];
  if (n.mesh !== undefined) for (const p of B.j.meshes[n.mesh].primitives) {
    const P = B.baca(p.attributes.POSITION), N = B.baca(p.attributes.NORMAL), C = p.attributes.COLOR_0 === undefined ? null : B.baca(p.attributes.COLOR_0), v = new Vector3(), t = { bahan: B.j.materials[p.material], pos: [], nor: [], war: [], uv: p.attributes.TEXCOORD_0 === undefined ? null : B.baca(p.attributes.TEXCOORD_0).d, idx: [...B.baca(p.indices).d] };
    for (let q = 0; q < P.n; q++) { t.pos.push(...v.fromArray(P.d, q * 3).applyMatrix4(m)); t.nor.push(...v.fromArray(N.d, q * 3).transformDirection(m)); for (let c = 0; c < 3; c++) t.war.push(C ? C.d[q * C.u + c] : 1); } out.push(t);
  }
  for (const c of n.children ?? []) out.push(...kumpulkan(B, c, m.clone().multiply(letak(B.j.nodes[c])))); return out;
}
/** Tandai tiap segitiga dengan kotak bentuk utuh yang memuatnya. Titik yang berimpit dianggap tersambung. */
function bentukUtuh(t) {
  if (t.utuh) return t.utuh; const nomor = new Map(), ke = [], induk = [], cari = (a) => { while (induk[a] !== a) a = induk[a] = induk[induk[a]]; return a; };
  for (let q = 0; q < t.pos.length; q += 3) { const k = [0, 1, 2].map((c) => Math.round(t.pos[q + c] * 1000)).join(); if (!nomor.has(k)) { nomor.set(k, induk.length); induk.push(induk.length); } ke.push(nomor.get(k)); }
  for (let k = 0; k < t.idx.length; k += 3) { induk[cari(ke[t.idx[k]])] = cari(ke[t.idx[k + 1]]); induk[cari(ke[t.idx[k + 1]])] = cari(ke[t.idx[k + 2]]); }
  const kotak = new Map(); ke.forEach((n, i) => { const r = cari(n); if (!kotak.has(r)) kotak.set(r, [9, -9, 9, -9, 9, -9]); const b = kotak.get(r); for (let c = 0; c < 3; c++) { b[c * 2] = Math.min(b[c * 2], t.pos[i * 3 + c]); b[c * 2 + 1] = Math.max(b[c * 2 + 1], t.pos[i * 3 + c]); } });
  return (t.utuh = (k) => kotak.get(cari(ke[t.idx[k]])));
}
/** Bagian yang diambil, digeser supaya titik nolnya pas. */
function ambil(B, yang, nama) {
  if (typeof yang === 'string') { const i = B.j.nodes.findIndex((n) => n.name === yang); if (i < 0) throw new Error(`${nama}: ${yang} tidak ada`); return [kumpulkan(B, i, letak({ ...B.j.nodes[i], translation: yang === 'Building' ? B.j.nodes[i].translation : [0, 0, 0] })), 0, 0]; }
  B.semua ??= B.j.scenes[0].nodes.flatMap((i) => kumpulkan(B, i, letak(B.j.nodes[i]))); const E = .002, out = [], b = [9, -9, 9, -9];
  for (const t of B.semua) { const utuh = bentukUtuh(t), idx = []; for (let k = 0; k < t.idx.length; k += 3) { const q = utuh(k); if (q[0] < yang[0] - E || q[1] > yang[1] + E || q[2] < yang[2] - E || q[3] > yang[3] + E || q[4] < yang[4] - E || q[5] > yang[5] + E) continue; idx.push(t.idx[k], t.idx[k + 1], t.idx[k + 2]); b[0] = Math.min(b[0], q[0]); b[1] = Math.max(b[1], q[1]); b[2] = Math.min(b[2], q[4]); b[3] = Math.max(b[3], q[5]); } if (idx.length) out.push({ ...t, idx }); }
  if (!out.length) throw new Error(`${nama}: kotak ${yang} kosong`); return [out, (b[0] + b[1]) / 2, (b[2] + b[3]) / 2];
}
for (const [id, daftar] of Object.entries(RUMAH)) {
  if (mau.length && !mau.includes(id)) continue; const isi = new Map(), berat = [];
  for (const [rombongan, f, yang, x, y, z, putar, s] of daftar) {
    if (!berkas.has(f)) berkas.set(f, buka(await readFile(`${asal}/${f}.glb`))); const B = berkas.get(f), [bagian, ox, oz] = ambil(B, yang, f), v = new Vector3(); let segitiga = 0;
    const m = new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), putar), new Vector3(s, s, s)).multiply(new Matrix4().makeTranslation(-ox, 0, -oz));
    for (const p of bagian) {
      const b = p.bahan, pbr = b.pbrMetallicRoughness ?? {}, tembus = b.alphaMode === 'BLEND', w = pbr.baseColorFactor ?? [1, 1, 1, 1], sumber = pbr.baseColorTexture && B.j.textures[pbr.baseColorTexture.index].source; let pic = null; if (sumber !== undefined) { const data = B.gambar(sumber); pic = { data, mime: B.mime(sumber), sidik: createHash('md5').update(data).digest('hex') }; }
      const kasar = Math.round((pbr.roughnessFactor ?? 1) * 4) / 4, logam = (pbr.metallicFactor ?? 1) > .5 ? .8 : 0, k = `${rombongan}|${pic?.sidik ?? ''}|${kasar}|${logam}|${tembus ? w[3] : b.alphaMode ?? ''}`, t = { pos: [], nor: [], war: [], uv: pic && p.uv, idx: p.idx };
      for (let q = 0; q < p.pos.length; q += 3) { t.pos.push(...v.fromArray(p.pos, q).applyMatrix4(m)); t.nor.push(...v.fromArray(p.nor, q).transformDirection(m)); for (let c = 0; c < 3; c++) t.war.push(p.war[q + c] * w[c]); }
      const r = ringkas(t, SALAH); if (!r.idx.length) continue; segitiga += r.idx.length / 3; const lama = isi.get(k);
      if (lama) { const g = lama.b.pos.length / 3; for (const a of ['pos', 'nor', 'war', 'uv']) for (const q of r[a] ?? []) lama.b[a].push(q); for (const q of r.idx) lama.b.idx.push(q + g); lama.m.doubleSided ||= !!b.doubleSided; continue; }
      const mat = { name: rombongan, pbrMetallicRoughness: { roughnessFactor: kasar, metallicFactor: logam } }; if (b.doubleSided) mat.doubleSided = true; if (b.alphaMode === 'MASK') Object.assign(mat, { alphaMode: 'MASK', alphaCutoff: b.alphaCutoff ?? .5 }); if (tembus) { mat.alphaMode = 'BLEND'; mat.pbrMetallicRoughness.baseColorFactor = [1, 1, 1, w[3]]; } isi.set(k, { b: r, m: mat, pic });
    }
    berat.push([segitiga, `${f}:${typeof yang === 'string' ? yang : yang.slice(0, 2)}`]);
  }
  const [data, n, bahan] = tulis({}, isi), keluar = `perabot/rumah-${id}.glb`; await writeFile(new URL(`../${keluar}`, import.meta.url), data); console.log(keluar, `${Math.round(data.length / 1024)} KB`, `${n} segitiga`, `${bahan} bahan`); if (process.env.RINCI) console.log(berat.sort((a, b) => b[0] - a[0]).slice(0, 8).map((q) => q.join(' ')).join('\n'));
}
