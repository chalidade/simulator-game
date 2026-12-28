// Rumah gang dari proyek character-3d, dipotong supaya muat di gang selebar 3,4 meter.
//   node tools/ambil-gang.mjs <folder assets/ringan> [nama]
// Muka temboknya tepat di z = 0. Teras, pot, dan bangku di depannya dibuang supaya jalannya tidak tertutup;
// atap dan balkonnya dipendekkan. Letaknya di GANG (src/deret-data.js), dipasang src/rumah-gang.js.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { buka, tulis } from './glb-ringan.mjs';

// muka: letak tembok sampingnya. Benda yang menempel di luarnya (AC, meteran, tangga, pipa) dibuang seluruhnya, supaya tidak tersisa potongannya.
// lantai: tinggi lantai dalamnya di berkas asli, jadi permukaan jalan di game. bawah: yang lebih rendah dari ini di depan tembok dibuang.
// sisi, samping: tangga, tong, dan pipa di sisi rumah dibuang sampai setinggi ini, karena di gang rumahnya berimpitan.
export const RUMAH = { 'rumah-gang-bata': { muka: 1.75, lantai: .24, bawah: 1.75, sisi: 1.8, samping: 2.4 }, 'rumah-gang-kayu': { muka: 1.75, lantai: .14, bawah: 1.7, sisi: 1.78, samping: 4.4 }, 'rumah-gang-warung': { muka: 1.85, lantai: .14, bawah: .72, sisi: 1.9, samping: 3, tutup: true } };
const MAJU = .2, PENDEK = .52, BUANG = /^(Leaf2?|Goods|Toples|Permen|Renceng)$/;

/** Buang titik yang tidak dipakai lagi. Bentuknya tidak disederhanakan: atap sengnya setipis kertas dan akan bolong. */
function rapikan({ pos, nor, war, uv, idx }) {
  const ke = new Map(), out = { pos: [], nor: [], war: [], uv: uv && [], idx: [] };
  for (const i of idx) { if (!ke.has(i)) { ke.set(i, ke.size); for (let q = 0; q < 3; q++) { out.pos.push(pos[i * 3 + q]); out.nor.push(nor[i * 3 + q]); out.war.push(war[i * 3 + q]); } if (uv) out.uv.push(uv[i * 2], uv[i * 2 + 1]); } out.idx.push(ke.get(i)); }
  return out;
}

const [, , asal, hanya] = process.argv, tujuan = new URL('../deret/', import.meta.url); await mkdir(tujuan, { recursive: true });
for (const [nama, a] of Object.entries(RUMAH)) {
  if (hanya && nama !== hanya) continue; const { j, baca, gambar, mime } = buka(await readFile(`${asal}/${nama}.glb`)), isi = new Map();
  for (const n of j.nodes) if (n.mesh !== undefined) {
    if (n.translation || n.rotation || n.scale) throw new Error(`${nama}: ${n.name} punya letak sendiri`);
    for (const p of j.meshes[n.mesh].primitives) {
      const b = j.materials[p.material]; if (BUANG.test(b.name)) continue; const pbr = b.pbrMetallicRoughness ?? {}, g = pbr.baseColorTexture && j.textures[pbr.baseColorTexture.index].source, f = pbr.baseColorFactor ?? [1, 1, 1];
      const P = baca(p.attributes.POSITION).d, N = baca(p.attributes.NORMAL).d, C = p.attributes.COLOR_0 === undefined ? null : baca(p.attributes.COLOR_0), uv = g === undefined ? undefined : baca(p.attributes.TEXCOORD_0).d, idx = [...baca(p.indices).d], sisa = [];
      const semua = (k, uji) => [0, 1, 2].every((q) => { const i = idx[k + q] * 3; return uji(P[i], P[i + 1], P[i + 2]); });
      for (let k = 0; k < idx.length; k += 3) {
        if (b.name === 'Polos' && (nama === 'rumah-gang-bata' && semua(k, (x, y, z) => z > .22) || a.tutup && semua(k, (x, y, z) => x < .15 && z > .05 && y > .9))) continue;      // tali pot gantung dan stoples dagangan
        if ((b.name === 'Polos' || b.name === 'Wood' && nama === 'rumah-gang-kayu') && semua(k, (x, y, z) => x > a.muka - .005 && y < 3.7 && z < 0)) continue;
        if (semua(k, (x, y) => y < a.lantai + .02) || semua(k, (x, y, z) => z > MAJU && y < a.bawah + a.lantai) || semua(k, (x, y, z) => Math.abs(x) > a.sisi && y < a.samping)) continue; sisa.push(idx[k], idx[k + 1], idx[k + 2]);
      }
      if (!sisa.length) continue; const pos = [], war = [];
      for (let i = 0; i < P.length; i += 3) { const z = P[i + 2]; pos.push(P[i], Math.max(-.02, P[i + 1] - a.lantai), z > MAJU ? MAJU + (z - MAJU) * PENDEK : z); for (let q = 0; q < 3; q++) war.push((C ? C.d[i / 3 * C.u + q] : 1) * f[q]); }
      const data = g === undefined ? null : gambar(g), m = { name: b.name, pbrMetallicRoughness: { roughnessFactor: pbr.roughnessFactor ?? 1, metallicFactor: pbr.metallicFactor ?? 1 }, ...(b.doubleSided && { doubleSided: true }), ...(b.alphaMode && { alphaMode: b.alphaMode, alphaCutoff: b.alphaCutoff }) };
      const s = rapikan({ pos, nor: N, war, uv, idx: sisa }), lama = isi.get(b.name); if (!lama) { isi.set(b.name, { b: s, m, pic: data && { data, mime: mime(g), sidik: createHash('md5').update(data).digest('hex') } }); continue; }
      const d = lama.b.pos.length / 3; for (const k of ['pos', 'nor', 'war', 'uv']) for (const x of s[k] ?? []) lama.b[k].push(x); for (const x of s.idx) lama.b.idx.push(x + d);
    }
  }
  if (a.tutup) { // jendela warungnya ditutup papan, karena tidak ada yang berjualan di dalamnya
    const { b } = isi.get('Polos'); for (let i = 0; i < 9; i++) for (const [x0, x1, y0, y1, z, c] of [[-1.58 + i * .18, -1.41 + i * .18, .8, 2.12, i % 2 ? .012 : .02, i % 2 ? [.09, .2, .17] : [.12, .25, .21]]]) { const d = b.pos.length / 3; b.pos.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z); for (let k = 0; k < 4; k++) { b.nor.push(0, 0, 1); b.war.push(...c); } b.idx.push(d, d + 1, d + 2, d, d + 2, d + 3); }
  }
  const [data, n, bahan] = tulis({}, isi); await writeFile(new URL(`${nama}.glb`, tujuan), data); console.log(nama.padEnd(20), `${Math.round(data.length / 1024)} KB`, `${n} segitiga`, `${bahan} bahan`);
}
