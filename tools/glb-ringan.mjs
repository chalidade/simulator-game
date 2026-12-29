// Membaca berkas GLB dan menyederhanakan bentuknya. Dipakai ambil-kendaraan.mjs dan ambil-bangunan.mjs.
import { MeshoptSimplifier as S } from 'meshoptimizer';

await S.ready;

/** Buka GLB: { j: isi JSON, baca(nomor accessor), mime(gambar), gambar(nomor gambar) }. */
export function buka(b) {
  const n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), isi = b.subarray(28 + n);
  const T = { 5120: Int8Array, 5122: Int16Array, 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, U = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const baca = (i) => {
    const a = j.accessors[i], v = j.bufferViews[a.bufferView], C = T[a.componentType], u = U[a.type], w = C.BYTES_PER_ELEMENT, langkah = v.byteStride ?? u * w, out = new Float64Array(a.count * u), mulai = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), bagi = a.normalized ? 2 ** (8 * w - (a.componentType === 5120 || a.componentType === 5122 ? 1 : 0)) - 1 : 1;
    for (let k = 0; k < a.count; k++) { const p = new C(isi.buffer.slice(isi.byteOffset + mulai + k * langkah, isi.byteOffset + mulai + k * langkah + u * w)); for (let q = 0; q < u; q++) out[k * u + q] = p[q] / bagi; }
    return { d: out, u, n: a.count };
  };
  return { j, baca, mime: (i) => j.images[i].mimeType, gambar: (i) => { const v = j.bufferViews[j.images[i].bufferView]; return isi.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength); } };
}

/**
 * Pisahkan lembar yang dibuat dua kali, depan dan belakang, di tempat yang persis sama: { biasa, lembar }, nomor titik. Dari tiap pasangan
 * cukup satu yang masuk `lembar`. Kalau disederhanakan bersama, kedua sisinya saling menghapus dan lembarnya hilang.
 */
export function pisahLembar({ idx, pos }) {
  const nomor = new Map(), titik = (i) => { const k = [0, 1, 2].map((q) => Math.round(pos[i * 3 + q] * 2e4)).join(); if (!nomor.has(k)) nomor.set(k, nomor.size); return nomor.get(k); };
  // urutan titiknya diputar supaya yang terkecil di depan: kembarannya punya tiga titik yang sama dengan arah terbalik
  const putar = (a, b, c) => (a < b && a < c ? [a, b, c] : b < c ? [b, c, a] : [c, a, b]).join(), menunggu = new Map(), pasangan = new Map();
  for (let k = 0; k < idx.length; k += 3) { const [a, b, c] = [idx[k], idx[k + 1], idx[k + 2]].map(titik); if (a === b || b === c || a === c) continue; const balik = menunggu.get(putar(a, c, b)); if (balik?.length) { pasangan.set(balik.pop(), true); pasangan.set(k, false); } else { const n = putar(a, b, c); if (!menunggu.has(n)) menunggu.set(n, []); menunggu.get(n).push(k); } }
  const biasa = [], lembar = []; for (let k = 0; k < idx.length; k += 3) { const p = pasangan.get(k); if (p === undefined) biasa.push(idx[k], idx[k + 1], idx[k + 2]); else if (p) lembar.push(idx[k], idx[k + 1], idx[k + 2]); }
  return { biasa, lembar };
}

/** Sederhanakan satu bagian, buang titik yang tidak terpakai. Lembar dua sisi disederhanakan sebagai satu sisi, lalu sisi belakangnya dibuat lagi. */
export function ringkas(b, salah, rapat) {
  const { biasa, lembar } = pisahLembar(b); if (!lembar.length) return satuSisi(b, salah, rapat);
  const out = satuSisi({ ...b, idx: biasa }, salah, rapat), l = satuSisi({ ...b, idx: lembar }, salah, rapat);
  for (const s of [1, -1]) { const m = out.pos.length / 3; for (const a of ['pos', 'war', 'uv']) if (l[a]) for (const x of l[a]) out[a].push(x); for (const x of l.nor) out.nor.push(x * s); for (let k = 0; k < l.idx.length; k += 3) out.idx.push(l.idx[k] + m, l.idx[k + (s > 0 ? 1 : 2)] + m, l.idx[k + (s > 0 ? 2 : 1)] + m); }
  return out;
}
function satuSisi(b, salah, rapat) {
  // titik yang sama persis disatukan supaya permukaannya tersambung
  const ke = new Map(), pos = [], sifat = [], uv = [], idx = new Uint32Array(b.idx.length);
  b.idx.forEach((i, k) => { const kunci = [0, 1, 2].map((q) => Math.round(b.pos[i * 3 + q] * 2e4)).join() + [0, 1, 2].map((q) => Math.round(b.nor[i * 3 + q] * 24)).join() + (b.uv ? `${b.uv[i * 2].toFixed(4)},${b.uv[i * 2 + 1].toFixed(4)}` : ''); let n = ke.get(kunci); if (n === undefined) { n = ke.size; ke.set(kunci, n); for (let q = 0; q < 3; q++) pos.push(b.pos[i * 3 + q]); sifat.push(...[0, 1, 2].map((q) => b.nor[i * 3 + q]), ...[0, 1, 2].map((q) => b.war[i * 3 + q])); if (b.uv) uv.push(b.uv[i * 2], b.uv[i * 2 + 1]); } idx[k] = n; });
  const P = new Float32Array(pos), A = new Float32Array(sifat), t = salah;
  const [sisa] = S.simplifyWithAttributes(idx, P, 3, A, 6, [t * .5, t * .5, t * .5, t, t, t], null, 0, salah, rapat ? ['ErrorAbsolute', 'Prune'] : ['ErrorAbsolute', 'Prune', 'Permissive']);
  const baru = new Map(), out = { pos: [], nor: [], war: [], uv: b.uv && [], idx: [] };
  for (const i of sisa) { if (!baru.has(i)) { baru.set(i, baru.size); out.pos.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); out.nor.push(A[i * 6], A[i * 6 + 1], A[i * 6 + 2]); out.war.push(A[i * 6 + 3], A[i * 6 + 4], A[i * 6 + 5]); if (b.uv) out.uv.push(uv[i * 2], uv[i * 2 + 1]); } out.idx.push(baru.get(i)); }
  return out;
}

/** Susun GLB dari bagian yang sudah ringkas. Mengembalikan [isi berkas, jumlah segitiga, jumlah bahan]. */
export function tulis(extras, isi) {
  const j = { asset: { version: '2.0', generator: 'simulator-game tools/' }, extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'], scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: 'Bangunan', extras, children: [1] }], meshes: [{ primitives: [] }], materials: [], accessors: [], bufferViews: [] }, potong = []; let panjang = 0, segitiga = 0;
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
