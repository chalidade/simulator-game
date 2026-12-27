// Membaca berkas GLB dan menyederhanakan bentuknya. Dipakai ambil-kendaraan.mjs dan ambil-bangunan.mjs.
import { MeshoptSimplifier as S } from 'meshoptimizer';

await S.ready;

/** Buka GLB: { j: isi JSON, baca(nomor accessor), mime(gambar), gambar(nomor gambar) }. */
export function buka(b) {
  const n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), isi = b.subarray(28 + n);
  const T = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, U = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const baca = (i) => {
    const a = j.accessors[i], v = j.bufferViews[a.bufferView], C = T[a.componentType], u = U[a.type], w = C.BYTES_PER_ELEMENT, langkah = v.byteStride ?? u * w, out = new Float64Array(a.count * u), mulai = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), bagi = a.normalized ? 2 ** (8 * w) - 1 : 1;
    for (let k = 0; k < a.count; k++) { const p = new C(isi.buffer.slice(isi.byteOffset + mulai + k * langkah, isi.byteOffset + mulai + k * langkah + u * w)); for (let q = 0; q < u; q++) out[k * u + q] = p[q] / bagi; }
    return { d: out, u, n: a.count };
  };
  return { j, baca, mime: (i) => j.images[i].mimeType, gambar: (i) => { const v = j.bufferViews[j.images[i].bufferView]; return isi.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength); } };
}

/** Sederhanakan satu bagian, buang titik yang tidak terpakai. */
export function ringkas(b, salah, rapat) {
  // titik yang sama persis disatukan supaya permukaannya tersambung
  const ke = new Map(), pos = [], sifat = [], uv = [], idx = new Uint32Array(b.idx.length);
  b.idx.forEach((i, k) => { const kunci = [0, 1, 2].map((q) => Math.round(b.pos[i * 3 + q] * 2e4)).join() + [0, 1, 2].map((q) => Math.round(b.nor[i * 3 + q] * 24)).join() + (b.uv ? `${b.uv[i * 2].toFixed(4)},${b.uv[i * 2 + 1].toFixed(4)}` : ''); let n = ke.get(kunci); if (n === undefined) { n = ke.size; ke.set(kunci, n); for (let q = 0; q < 3; q++) pos.push(b.pos[i * 3 + q]); sifat.push(...[0, 1, 2].map((q) => b.nor[i * 3 + q]), ...[0, 1, 2].map((q) => b.war[i * 3 + q])); if (b.uv) uv.push(b.uv[i * 2], b.uv[i * 2 + 1]); } idx[k] = n; });
  const P = new Float32Array(pos), A = new Float32Array(sifat), t = salah;
  const [sisa] = S.simplifyWithAttributes(idx, P, 3, A, 6, [t * .5, t * .5, t * .5, t, t, t], null, 0, salah, rapat ? ['ErrorAbsolute', 'Prune'] : ['ErrorAbsolute', 'Prune', 'Permissive']);
  const baru = new Map(), out = { pos: [], nor: [], war: [], uv: b.uv && [], idx: [] };
  for (const i of sisa) { if (!baru.has(i)) { baru.set(i, baru.size); out.pos.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); out.nor.push(A[i * 6], A[i * 6 + 1], A[i * 6 + 2]); out.war.push(A[i * 6 + 3], A[i * 6 + 4], A[i * 6 + 5]); if (b.uv) out.uv.push(uv[i * 2], uv[i * 2 + 1]); } out.idx.push(baru.get(i)); }
  return out;
}
