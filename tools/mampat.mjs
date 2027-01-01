// Mengecilkan aset saat build: bentuknya dirapikan lalu dimampatkan, dan untuk HP gambarnya diperkecil.
import { MeshoptEncoder as E } from 'meshoptimizer';
import sharp from 'sharp';

await E.ready;
const U = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }, B = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };

/** Gambar diperkecil sampai sisi panjangnya paling besar `sisi` (di bawah 1: sebagian dari ukuran aslinya), disimpan sebagai webp. Yang malah membesar dibiarkan. */
export async function kecilkan(data, sisi, mutu = 80) {
  if (sisi < 1) { const { width, height } = await sharp(data).metadata(); sisi = Math.round(Math.max(width, height) * sisi); }
  const baru = await sharp(data).resize(sisi, sisi, { fit: 'inside', withoutEnlargement: true }).webp({ quality: mutu, alphaQuality: 90 }).toBuffer(), m = await sharp(data).metadata();
  return Math.max(m.width, m.height) <= sisi && baru.length >= data.length ? null : baru;
}

const jenisAngka = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
/**
 * Siapkan bentuk supaya termampat rapat. Titik dan segitiganya diurutkan ulang menurut kedekatannya, dan angkanya dibulatkan:
 * letak titik ke 1/16.000 ukuran bendanya (sekitar 0,1 mm untuk tubuh orang), gambar dan arah permukaan sehalus itu juga.
 */
function rapikan(j, isi) {
  const A = j.accessors ?? [], letak = (a) => { const v = j.bufferViews[a.bufferView], w = B[a.componentType], u = U[a.type]; return { mulai: (v.byteOffset ?? 0) + (a.byteOffset ?? 0), langkah: v.byteStride ?? u * w, besar: u * w, u, w }; };
  const bagian = (j.meshes ?? []).flatMap((m) => m.primitives), sifat = (p) => [p.attributes, ...(p.targets ?? [])].flatMap((t) => Object.values(t)), pakai = new Map(); for (const p of bagian) for (const i of [p.indices, ...sifat(p)]) pakai.set(i, (pakai.get(i) ?? 0) + 1);
  for (const p of bagian) {
    const l = sifat(p), I = A[p.indices]; if ((p.mode ?? 4) !== 4 || !I || I.count % 3 || j.materials?.[p.material]?.alphaMode === 'BLEND') continue;
    if ([p.indices, ...l].some((i) => pakai.get(i) > 1 || A[i].sparse || A[i].bufferView === undefined) || new Set(l).size < l.length) continue;
    const q = letak(I), idx = new Uint32Array(I.count), baca = new jenisAngka[I.componentType](isi.buffer.slice(isi.byteOffset + q.mulai, isi.byteOffset + q.mulai + I.count * q.w)); idx.set(baca);
    const [ke, unik] = E.reorderMesh(idx, true, false), n = A[l[0]].count; if (unik !== n) continue;      // ada titik yang tidak terpakai: biarkan
    baca.set(idx); Buffer.from(baca.buffer).copy(isi, q.mulai);
    for (const i of l) { const r = letak(A[i]), d = Buffer.alloc(n * r.besar); for (let k = 0; k < n; k++) isi.copy(d, ke[k] * r.besar, r.mulai + k * r.langkah, r.mulai + k * r.langkah + r.besar); for (let k = 0; k < n; k++) d.copy(isi, r.mulai + k * r.langkah, k * r.besar, (k + 1) * r.besar); }
  }
  const bulat = new Map(); for (const p of bagian) for (const t of [p.attributes, ...(p.targets ?? [])]) for (const [nama, i] of Object.entries(t)) if (/^(POSITION|NORMAL|TEXCOORD)/.test(nama)) bulat.set(i, nama);
  for (const [i, nama] of bulat) {
    const a = A[i]; if (a.componentType !== 5126 || a.bufferView === undefined) continue; const r = letak(a), f = (k, u) => r.mulai + k * r.langkah + u * 4; let besar = 0;
    for (let k = 0; k < a.count; k++) for (let u = 0; u < r.u; u++) besar = Math.max(besar, Math.abs(isi.readFloatLE(f(k, u)))); if (!besar || !Number.isFinite(besar)) continue;
    const s = 2 ** (Math.ceil(Math.log2(besar)) - (nama === 'NORMAL' ? 9 : 14)), lo = Array(r.u).fill(Infinity), hi = Array(r.u).fill(-Infinity);
    for (let k = 0; k < a.count; k++) for (let u = 0; u < r.u; u++) { const v = Math.round(isi.readFloatLE(f(k, u)) / s) * s + 0; isi.writeFloatLE(v, f(k, u)); lo[u] = Math.min(lo[u], v); hi[u] = Math.max(hi[u], v); }
    if (a.min) { a.min = lo; a.max = hi; }
  }
}

/** Gambar untuk laptop: ukurannya tetap, hanya disimpan sebagai webp bermutu tinggi. Peta arah permukaan (relief) lebih teliti, karena cacat kecilnya terlihat sebagai bintik di cahaya. */
async function ringankan(data, relief) { const baru = await sharp(data).webp({ quality: relief ? 93 : 87, alphaQuality: 95, smartSubsample: true }).toBuffer(); return baru.length < data.length * .95 ? baru : null; }

/** @param sisi ukuran gambar terbesar; tanpa ini ukurannya tetap */
export async function mampatkan(b, sisi) {
  const n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), isi = Buffer.from(b.subarray(28 + n)), potong = [], gambar = new Map((j.images ?? []).map((g) => [g.bufferView, g])); let panjang = 0, asli = 0; rapikan(j, isi);
  const relief = new Set((j.materials ?? []).flatMap((m) => m.normalTexture ? [j.images[j.textures[m.normalTexture.index].extensions?.EXT_texture_webp?.source ?? j.textures[m.normalTexture.index].source]] : []));
  const taruh = (d) => { const di = panjang; potong.push(d, Buffer.alloc(-d.length & 3)); panjang += d.length + (-d.length & 3); return di; };
  const pakai = new Map(); j.accessors.forEach((a) => { if (a.bufferView !== undefined) (pakai.get(a.bufferView) ?? pakai.set(a.bufferView, []).get(a.bufferView)).push(a); for (const s of [a.sparse?.indices, a.sparse?.values]) if (s) pakai.set(s.bufferView, []); });
  const indeks = new Set(j.meshes?.flatMap((m) => m.primitives.filter((p) => (p.mode ?? 4) === 4).map((p) => j.accessors[p.indices]?.bufferView)));
  for (const [i, v] of (j.bufferViews ?? []).entries()) {
    let d = isi.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength); const g = gambar.get(i), a = pakai.get(i) ?? [];
    if (g) { const k = sisi ? await kecilkan(d, sisi) : g.mimeType === 'image/webp' ? null : await ringankan(d, relief.has(g)); if (k) { d = k; g.mimeType = 'image/webp'; } } else if (a.length) {
      const langkah = v.byteStride ?? U[a[0].type] * B[a[0].componentType], sama = v.byteStride || a.every((q) => U[q.type] * B[q.componentType] === langkah), banyak = v.byteLength / langkah, segitiga = indeks.has(i);
      const boleh = sama && Number.isInteger(banyak) && (segitiga ? banyak % 3 === 0 && langkah > 1 : langkah % 4 === 0 && langkah <= 256);
      if (boleh) { const mode = segitiga ? 'TRIANGLES' : 'ATTRIBUTES', k = Buffer.from(E.encodeGltfBuffer(new Uint8Array(d), banyak, langkah, mode, 0)); if (k.length < d.length) { v.extensions = { ...v.extensions, EXT_meshopt_compression: { buffer: 0, byteOffset: taruh(k), byteLength: k.length, byteStride: langkah, count: banyak, mode } }; v.buffer = 1; v.byteOffset = asli; asli += v.byteLength + (-v.byteLength & 3); continue; } }
    }
    v.buffer = 0; v.byteOffset = taruh(d); v.byteLength = d.length;
  }
  j.buffers = [{ byteLength: panjang }];
  if (asli) { j.buffers.push({ byteLength: asli, extensions: { EXT_meshopt_compression: { fallback: true } } }); for (const k of ['extensionsUsed', 'extensionsRequired']) j[k] = [...j[k] ?? [], 'EXT_meshopt_compression']; }
  let t = Buffer.from(JSON.stringify(j)); t = Buffer.concat([t, Buffer.alloc(-t.length & 3, 32)]); const data = Buffer.concat(potong), a = Buffer.alloc(20), c = Buffer.alloc(8);
  a.write('glTF'); a.writeUInt32LE(2, 4); a.writeUInt32LE(28 + t.length + data.length, 8); a.writeUInt32LE(t.length, 12); a.write('JSON', 16); c.writeUInt32LE(data.length); c.write('BIN\0', 4); return Buffer.concat([a, t, c, data]);
}

/** Foto langit HDR (JPEG dengan peta terang di belakangnya) dalam ukuran lebih kecil. Kedua gambarnya diperkecil, keterangannya disalin. */
export async function kecilkanLangit(b, lebar) {
  const kepala = (d) => { const l = []; let i = 2; while (d[i] === 0xff && (d[i + 1] & 0xf0) === 0xe0) { const p = d.readUInt16BE(i + 2) + 2; l.push(d.subarray(i, i + p)); i += p; } return l; };
  const mpf = (l) => l.find((s) => s[1] === 0xe2 && s.toString('latin1', 4, 7) === 'MPF'), seg = kepala(b), M = mpf(seg); if (!M) throw new Error('bukan foto HDR');
  const le = M.readUInt32BE(8) === 0x49492a00, r = (d, o) => (le ? d.readUInt32LE(o) : d.readUInt32BE(o)), w = (d, v, o) => (le ? d.writeUInt32LE(v, o) : d.writeUInt32BE(v, o));
  const dasar = M.byteOffset - b.byteOffset + 8, utama = b.subarray(0, r(M, 62)), awal = dasar + r(M, 82), terang = b.subarray(awal, awal + r(M, 78)); if (terang.readUInt16BE(0) !== 0xffd8) throw new Error('peta terang tidak ketemu');
  const kecil = async (d, sisi, l) => { const k = await sharp(d).resize(sisi).jpeg({ quality: 85 }).toBuffer(), polos = k.subarray(2 + kepala(k).reduce((s, q) => s + q.length, 0)); return Buffer.concat([k.subarray(0, 2), ...l, polos]); };
  const baru = Buffer.from(M), l = seg.map((s) => (s === M ? baru : s)), { width } = await sharp(terang).metadata(), t = await kecil(terang, Math.min(width, lebar / 2), kepala(terang)), u = await kecil(utama, lebar, l);
  const di = u.indexOf(baru); w(u, u.length, di + 62); w(u, t.length, di + 78); w(u, u.length - di - 8, di + 82); return Buffer.concat([u, t]);
}
