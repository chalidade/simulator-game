// Ruko sempit dan rumah kampung untuk deretan di pinggir jalan, dari proyek character-3d.
//   node tools/ambil-deret.mjs <folder assets/ringan> [nama]
// Yang dekat dipakai apa adanya; bentuk jauhnya dibuat di sini: tanpa gambar, warnanya pindah ke titik,
// dan temboknya dipisah supaya tiap rumah bisa dicat sendiri. Dipakai src/deret.js.
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import jpeg from 'jpeg-js';
import { buka, ringkas, tulis } from './glb-ringan.mjs';

export const DERET = ['ruko-sempit-balkon', 'ruko-sempit-kanopi-seng', 'ruko-sempit-rolling-door', 'rumah-kampung-modern', 'rumah-kampung-semi-permanen', 'rumah-kampung-tradisional', 'rumah-padat-kampung', 'rumah-padat-moderen'];
const TANPA = /^(Papan|Leaf|Etalase|Kawat|Keramik)/, SALAH = .1, [, , asal, hanya] = process.argv, tujuan = new URL('../deret/', import.meta.url);
/** Warna rata-rata satu gambar, dalam ruang linear seperti warna titik. */
function rata(b) { const { data } = jpeg.decode(b, { useTArray: true }), n = [0, 0, 0]; let k = 0; for (let i = 0; i < data.length; i += 4 * 17, k++) for (let q = 0; q < 3; q++) n[q] += (data[i + q] / 255) ** 2.2; return n.map((v) => v / k); }

await mkdir(tujuan, { recursive: true });
for (const nama of DERET) {
  if (hanya && nama !== hanya) continue; const dari = `${asal}/${nama}.glb`, { j, baca, gambar, mime } = buka(await readFile(dari)), isi = new Map();
  for (const n of j.nodes) if (n.mesh !== undefined) {
    if (n.translation || n.rotation || n.scale) throw new Error(`${nama}: ${n.name} punya letak sendiri`);
    for (const p of j.meshes[n.mesh].primitives) {
      const b = j.materials[p.material], pbr = b.pbrMetallicRoughness ?? {}, g = pbr.baseColorTexture && j.textures[pbr.baseColorTexture.index].source; if (TANPA.test(b.name)) continue;
      const cat = b.name === 'Cat', kaca = b.name === 'Kaca', k = cat ? 'Cat' : kaca ? 'Kaca' : 'Jauh', f = (cat ? [1, 1, 1] : pbr.baseColorFactor ?? [1, 1, 1]).slice(0, 3), r = g === undefined ? [1, 1, 1] : mime(g) === 'image/jpeg' ? rata(gambar(g)) : [.5, .5, .5];
      const P = baca(p.attributes.POSITION), N = baca(p.attributes.NORMAL), C = p.attributes.COLOR_0 === undefined ? null : baca(p.attributes.COLOR_0), war = []; for (let i = 0; i < P.n; i++) for (let q = 0; q < 3; q++) war.push((C ? C.d[i * C.u + q] : 1) * f[q] * (kaca ? .25 : r[q]));
      const s = ringkas({ pos: [...P.d], nor: [...N.d], war, idx: [...baca(p.indices).d] }, kaca ? .02 : SALAH), lama = isi.get(k);
      if (!lama) isi.set(k, { b: s, m: { name: k, doubleSided: true, pbrMetallicRoughness: { roughnessFactor: kaca ? .3 : .9, metallicFactor: 0 } } });
      else { const d = lama.b.pos.length / 3; for (const a of ['pos', 'nor', 'war']) for (const x of s[a]) lama.b[a].push(x); for (const x of s.idx) lama.b.idx.push(x + d); }
    }
  }
  const [data, n] = tulis({}, isi); await writeFile(new URL(`${nama}_jauh.glb`, tujuan), data); await copyFile(dari, new URL(`${nama}.glb`, tujuan)); console.log(nama.padEnd(28), `${Math.round(data.length / 1024)} KB`, `${n} segitiga`);
}
