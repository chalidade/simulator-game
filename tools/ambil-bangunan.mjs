// Buat salinan ringan bangunan dan lapak dari proyek character-3d untuk dipakai di game.
//   node tools/ambil-bangunan.mjs <folder berisi toko-lama.glb dan lainnya> [nama]
// Tiap bangunan jadi dua berkas di gedung/: yang dekat (dengan gambarnya), dan `_jauh` yang warnanya sudah pindah ke titik.
// Yang dekat hanya diunduh saat pemain mendekat, lihat src/gedung.js.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import jpeg from 'jpeg-js';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { buka, ringkas } from './glb-ringan.mjs';

// dekat, jauh: penyimpangan bentuk yang boleh, dalam meter. gambarJauh: bahan yang gambarnya tetap dibawa di versi jauh.
// masuk: pintunya dibuka supaya pemain bisa masuk, dan kursinya ikut dicatat.
export const DAFTAR = {
  'warung-bu-tini': { dekat: .004, jauh: .06 },
  'toko-lama': { dekat: .005, jauh: .08 },
  'ruko-4-lantai': { dekat: .005, jauh: .12 },
  'ruko-hook': { dekat: .008, jauh: .12 },
  'kos-kosan': { dekat: .01, jauh: .12 },
  'kantor-tiga-lantai': { dekat: .008, jauh: .12 },
  'menara-kaca': { hanyaJauh: true, jauh: .3, gambarJauh: ['Facade', 'Core'] },
  spbu: { dekat: .008, jauh: .1 },
  'lapak-sayur': { dekat: .012, jauh: .09 },
  'kios-sayur': { dekat: .012, jauh: .09 },
  'kios-kopi': { dekat: .006, jauh: .06 },
  'stand-teh': { dekat: .005, jauh: .05 },
  'booth-risol': { dekat: .005, jauh: .05 },
  'gerobak-es': { dekat: .005, jauh: .05 },
  'gerobak-bakso': { dekat: .004, jauh: .05 },
  'gerobak-nasi-goreng': { dekat: .004, jauh: .05 },
  warteg: { masuk: true, dekat: .006, jauh: .08 },
  'kedai-kopi': { masuk: true, dekat: .006, jauh: .08 },
  minimarket: { masuk: true, dekat: .01, jauh: .16 },
  puskesmas: { masuk: true, dekat: .013, jauh: .14 },
  'sekolah-sd': { masuk: true, dekat: .01, jauh: .16 },
  'kantor-lurah': { masuk: true, dekat: .012, jauh: .14 },
  'masjid-kampung': { masuk: true, dekat: .012, jauh: .12 },
  'rental-mobil': { masuk: true, dekat: .008, jauh: .12 },
};
// pintu lipat berlipit tipis: kalau disederhanakan hilang. Yang dekat dibiarkan utuh, yang jauh jadi satu lembar rata
const LIPIT = ['Gate'];
// seng yang dibuat berkulit dua (atas dan bawah, tebal sekitar satu milimeter): kalau disederhanakan kedua kulitnya
// saling menghapus dan atapnya hilang. Jadi hanya kulit atasnya yang dibawa, terlihat dari dua sisi.
const SENG = 'Zinc';
const kulitAtas = (idx, pos) => { const sisa = []; for (let k = 0; k < idx.length; k += 3) { const [a, b, c] = [0, 1, 2].map((q) => idx[k + q] * 3); if ((pos[b + 2] - pos[a + 2]) * (pos[c] - pos[a]) - (pos[b] - pos[a]) * (pos[c + 2] - pos[a + 2]) > 1e-9) sisa.push(idx[k], idx[k + 1], idx[k + 2]); } return sisa; };
const KACA_JAUH = [.05, .06, .07];

/** Warna rata-rata satu gambar JPEG, dalam ruang linear seperti warna titik. */
function rata(b) {
  const { data } = jpeg.decode(b, { useTArray: true }), n = [0, 0, 0]; let k = 0;
  for (let i = 0; i < data.length; i += 4 * 17, k++) for (let q = 0; q < 3; q++) n[q] += (data[i + q] / 255) ** 2.2;
  return n.map((v) => v / k);
}

/** Satu lembar tegak seukuran bagian itu, menghadap ke arah tipisnya. */
function lembar(pos, nor, war) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; pos.forEach((v, i) => { lo[i % 3] = Math.min(lo[i % 3], v); hi[i % 3] = Math.max(hi[i % 3], v); });
  const a = hi[0] - lo[0] > hi[2] - lo[2] ? 0 : 2, c = 2 - a, t = (lo[c] + hi[c]) / 2, w = [0, 1, 2].map((q) => war.reduce((n, v, i) => (i % 3 === q ? n + v : n), 0) * 3 / war.length), n = [0, 0, 0]; n[c] = 1;
  const titik = [[lo[a], lo[1]], [hi[a], lo[1]], [hi[a], hi[1]], [lo[a], hi[1]]].map(([u, y]) => { const p = [0, y, 0]; p[a] = u; p[c] = t; return p; });
  return { pos: titik.flat(), nor: titik.flatMap(() => n), war: titik.flatMap(() => w), idx: a ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3] };
}

function tulis(extras, isi) {
  const j = { asset: { version: '2.0', generator: 'simulator-game tools/ambil-bangunan.mjs' }, extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'], scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: 'Bangunan', extras, children: [1] }], meshes: [{ primitives: [] }], materials: [], accessors: [], bufferViews: [] }, potong = []; let panjang = 0, segitiga = 0;
  const view = (d, target, langkah) => { const b = Buffer.from(d.buffer ?? d, d.byteOffset, d.byteLength); potong.push(b, Buffer.alloc(-b.length & 3)); j.bufferViews.push({ buffer: 0, byteOffset: panjang, byteLength: b.length, ...(target && { target }), ...(langkah && { byteStride: langkah }) }); panjang += b.length + (-b.length & 3); return j.bufferViews.length - 1; };
  const acc = (d, type, componentType, count, lain) => { j.accessors.push({ bufferView: view(d, type === 'SCALAR' ? 34963 : 34962, lain?.langkah), componentType, count, type, ...lain?.isi }); return j.accessors.length - 1; };
  let besar = 0; for (const { b } of isi.values()) for (const x of b.pos) besar = Math.max(besar, Math.abs(x)); const skala = Math.min(8192, Math.floor(32767 / besar)); j.nodes.push({ mesh: 0, scale: [1 / skala, 1 / skala, 1 / skala] });
  const gambar = new Map();
  for (const { b, m, pic, nyala } of isi.values()) {
    const N = b.pos.length / 3; if (!b.idx.length) continue; segitiga += b.idx.length / 3;
    const p = new Int16Array(N * 4), no = new Int8Array(N * 4), w = new Uint8Array(N * 4).fill(255), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let k = 0; k < N; k++) for (let q = 0; q < 3; q++) { const v = p[k * 4 + q] = Math.round(b.pos[k * 3 + q] * skala); lo[q] = Math.min(lo[q], v); hi[q] = Math.max(hi[q], v); no[k * 4 + q] = Math.round(b.nor[k * 3 + q] * 127); w[k * 4 + q] = Math.round(Math.min(1, Math.max(0, b.war[k * 3 + q])) * 255); }
    const at = { POSITION: acc(p, 'VEC3', 5122, N, { langkah: 8, isi: { min: lo, max: hi } }), NORMAL: acc(no, 'VEC3', 5120, N, { langkah: 4, isi: { normalized: true } }), COLOR_0: acc(w, 'VEC4', 5121, N, { isi: { normalized: true } }) };
    if (b.uv) at.TEXCOORD_0 = acc(new Float32Array(b.uv), 'VEC2', 5126, N);
    const pasang = (g) => { if (!gambar.has(g.sidik)) { (j.images ??= []).push({ mimeType: g.mime, bufferView: view(g.data) }); (j.textures ??= []).push({ source: j.images.length - 1 }); gambar.set(g.sidik, j.textures.length - 1); } return { index: gambar.get(g.sidik) }; };
    if (pic) m.pbrMetallicRoughness.baseColorTexture = pasang(pic); if (nyala) m.emissiveTexture = pasang(nyala);
    j.materials.push(m); const banyak = N > 65535; j.meshes[0].primitives.push({ attributes: at, indices: acc(banyak ? new Uint32Array(b.idx) : new Uint16Array(b.idx), 'SCALAR', banyak ? 5125 : 5123, b.idx.length), material: j.materials.length - 1 });
  }
  j.buffers = [{ byteLength: panjang }]; let t = Buffer.from(JSON.stringify(j)); t = Buffer.concat([t, Buffer.alloc(-t.length & 3, 32)]);
  const data = Buffer.concat(potong), a = Buffer.alloc(20), c = Buffer.alloc(8); a.write('glTF'); a.writeUInt32LE(2, 4); a.writeUInt32LE(28 + t.length + data.length, 8); a.writeUInt32LE(t.length, 12); a.write('JSON', 16); c.writeUInt32LE(data.length); c.write('BIN\0', 4);
  return [Buffer.concat([a, t, c, data]), segitiga, j.materials.length];
}

const blok = {}, lantai = {}, kursi = {}, [, , asal, hanya] = process.argv, tujuan = new URL('../gedung/', import.meta.url);
await mkdir(tujuan, { recursive: true });
for (const [nama, aturan] of Object.entries(DAFTAR)) {
  if (hanya && nama !== hanya) continue; const { j, baca, gambar, mime } = buka(await readFile(`${asal}/${nama}.glb`)), rataan = new Map(), info = j.nodes[j.scenes[0].nodes[0]].extras;
  const pintu = [info.shut ?? []].flat(info.shut?.[0]?.length ? 1 : 0).filter((b) => b.length); blok[nama] = [...info.blocks, ...(aturan.masuk ? [] : pintu)].filter((b) => !(b[5] > 1.6)).map((b) => b.slice(0, 5).map((v) => +v.toFixed(2)));      // [x0, x1, z0, z1, tinggi]
  lantai[nama] = (info.floors ?? []).filter((b) => b[4] > .02 && b[5] === undefined).map((b) => b.map((v) => +v.toFixed(2)));
  if (aturan.masuk) kursi[nama] = info.seats.map((b) => b.map((v) => +v.toFixed(2)));
  for (const jauh of aturan.hanyaJauh ? [true] : [false, true]) {
    const isi = new Map(), salah = jauh ? aturan.jauh : aturan.dekat;
    const telusur = (i, M) => {
      const n = j.nodes[i], m = new Matrix4().multiplyMatrices(M, new Matrix4().compose(new Vector3(...(n.translation ?? [0, 0, 0])), aturan.masuk && n.extras?.openAngle ? new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), n.extras.openAngle) : new Quaternion(...(n.rotation ?? [0, 0, 0, 1])), new Vector3(...(n.scale ?? [1, 1, 1]))));
      if (n.mesh !== undefined) for (const p of j.meshes[n.mesh].primitives) {
        const b = j.materials[p.material], pbr = b.pbrMetallicRoughness ?? {}, tembus = b.alphaMode === 'BLEND', malam = b.extras?.night, seng = b.name === SENG && !b.doubleSided, dua = b.doubleSided || seng, R = pbr.roughnessFactor ?? 1, M_ = pbr.metallicFactor ?? 1; let f = pbr.baseColorFactor ?? [1, 1, 1, 1];
        const sumber = pbr.baseColorTexture && j.textures[pbr.baseColorTexture.index].source, bawa = sumber !== undefined && (!jauh || aturan.gambarJauh?.includes(b.name)); let pic = null; const bawaGambar = (g) => { const data = gambar(g); return { data, mime: mime(g), sidik: createHash('md5').update(data).digest('hex') }; };
        if (jauh && tembus) { if (f[3] < .3 && sumber === undefined) continue; f = KACA_JAUH; }
        if (bawa) pic = bawaGambar(sumber); else if (sumber !== undefined) { if (!rataan.has(sumber)) rataan.set(sumber, mime(sumber) === 'image/jpeg' ? rata(gambar(sumber)) : [.5, .5, .5]); f = f.map((v, q) => (q < 3 ? v * rataan.get(sumber)[q] : v)); }
        const kasar = Math.round(R * 5) / 5, logam = M_ > .5 ? .8 : 0, sendiri = !jauh && (malam || tembus) || jauh && bawa, k = sendiri ? `${b.name}` : jauh ? 'jauh' : `${pic?.sidik ?? ''}|${kasar}|${logam}|${dua || ''}`;
        const P = baca(p.attributes.POSITION), N = baca(p.attributes.NORMAL), C = p.attributes.COLOR_0 === undefined ? null : baca(p.attributes.COLOR_0), v = new Vector3(), pos = [], nor = [], war = [];
        for (let q = 0; q < P.n; q++) { v.fromArray(P.d, q * 3).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromArray(N.d, q * 3).transformDirection(m); nor.push(v.x, v.y, v.z); for (let w = 0; w < 3; w++) war.push((C ? C.d[q * C.u + w] : 1) * f[w]); }
        const titik = p.indices === undefined ? Array.from({ length: P.n }, (_, q) => q) : [...baca(p.indices).d], idx = seng ? kulitAtas(titik, pos) : titik;
        const lipit = LIPIT.includes(b.name), r = lipit && jauh ? lembar(pos, nor, war) : ringkas({ pos, nor, war, uv: pic && baca(p.attributes.TEXCOORD_0).d, idx }, lipit ? 0 : salah);
        const lama = isi.get(k); if (lama) { const g = lama.b.pos.length / 3; for (const a of ['pos', 'nor', 'war', 'uv']) for (const x of r[a] ?? []) lama.b[a].push(x); for (const x of r.idx) lama.b.idx.push(x + g); continue; }
        const mat = { name: sendiri ? b.name : k === 'jauh' ? 'Jauh' : pic ? 'Gambar' : 'Polos', pbrMetallicRoughness: { roughnessFactor: jauh ? .85 : kasar, metallicFactor: jauh ? 0 : logam } }; if (dua || jauh) mat.doubleSided = true;
        if (!jauh && tembus) { mat.alphaMode = 'BLEND'; mat.pbrMetallicRoughness.baseColorFactor = [1, 1, 1, f[3]]; }
        if (malam && (!jauh || bawa)) { mat.extras = { malam }; mat.emissiveFactor = b.emissiveFactor ?? [1, 1, 1]; }
        isi.set(k, { b: r, m: mat, pic, nyala: mat.extras && bawa && b.emissiveTexture && bawaGambar(j.textures[b.emissiveTexture.index].source) });
      }
      for (const a of n.children ?? []) telusur(a, m);
    };
    telusur(j.scenes[0].nodes[0], new Matrix4());
    const [data, n, bahan] = tulis({ ukuran: info.size }, isi), berkas = nama + (jauh ? '_jauh' : ''); await writeFile(new URL(`${berkas}.glb`, tujuan), data);
    console.log(berkas.padEnd(24), `${Math.round(data.length / 1024)} KB`, `${n} segitiga`, `${bahan} bahan`);
  }
}
const daftar = (o) => Object.entries(o).map(([k, v]) => `  '${k}': ${JSON.stringify(v)},`).join('\n');
if (!hanya) await writeFile(new URL('../src/gedung-blok.js', import.meta.url), `// Dibuat tools/ambil-bangunan.mjs dari aset character-3d. Muka bangunan ke +z.
/** Kotak tabrakan: [x0, x1, z0, z1, tinggi]. */
export const BLOK_GEDUNG = {\n${daftar(blok)}\n};
/** Teras dan undakan yang bisa dipijak: [x0, x1, z0, z1, tinggi]. */
export const LANTAI_GEDUNG = {\n${daftar(lantai)}\n};
/** Kursi di bangunan yang bisa dimasuki: [x, tinggi lantai, z, arah hadap]. */
export const KURSI_GEDUNG = {\n${daftar(kursi)}\n};\n`);
