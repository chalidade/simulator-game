// Susun perabot dapur kampung dari proyek character-3d menjadi satu berkas ringan: perabot/dapur.glb.
//   node tools/ambil-dapur.mjs <folder berisi perabot-dapur.glb, elektronik-dapur.glb, dan perintilan-rumah-dapur.glb>
// Letaknya sudah jadi di berkasnya (dalam meter, dinding belakang di z -1.6), jadi satu dapur cukup beberapa kali gambar. Ruangnya dibuat src/dapur.js.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { buka, ringkas, tulis } from './glb-ringan.mjs';

/** [berkas, nama simpul, x, y, z, putar, skala] */
const LETAK = [
  ['perabot-dapur', 'Rak kompor', .2, 0, -1.27, 0, 1], ['perabot-dapur', 'Lemari makan', -1.4, 0, .16, Math.PI / 2, 1],
  ['elektronik-dapur', 'Kulkas satu pintu', -1.26, 0, -1.2, 0, 1.12], ['elektronik-dapur', 'Penanak nasi', 1.4, .85, -1.32, -.3, 1],
  ['perintilan-rumah-dapur', 'Rak piring', -.56, .85, -1.34, 0, .95], ['perintilan-rumah-dapur', 'Teko', .41, .88, -1.29, .5, 1],
  ['perintilan-rumah-dapur', 'Cobek', .93, .85, -1.16, .3, 1], ['perintilan-rumah-dapur', 'Kecap dan saus', .8, .85, -1.42, 0, 1], ['perintilan-rumah-dapur', 'Piring', 1.12, .85, -1.42, 0, .85], ['perintilan-rumah-dapur', 'Termos', 1.44, .85, -1.0, .7, 1],
];
const SALAH = .002, asal = process.argv[2], isi = new Map(), berkas = new Map(), letak = (n) => new Matrix4().compose(new Vector3(...(n.translation ?? [0, 0, 0])), new Quaternion(...(n.rotation ?? [0, 0, 0, 1])), new Vector3(...(n.scale ?? [1, 1, 1])));
for (const [f, nama, x, y, z, putar, s] of LETAK) {
  if (!berkas.has(f)) berkas.set(f, buka(await readFile(`${asal}/${f}.glb`))); const { j, baca, gambar, mime } = berkas.get(f);
  const telusur = (i, m) => {
    const n = j.nodes[i];
    if (n.mesh !== undefined) for (const p of j.meshes[n.mesh].primitives) {
      const b = j.materials[p.material], pbr = b.pbrMetallicRoughness ?? {}, tembus = b.alphaMode === 'BLEND', w = pbr.baseColorFactor ?? [1, 1, 1, 1], sumber = pbr.baseColorTexture && j.textures[pbr.baseColorTexture.index].source; let pic = null; if (sumber !== undefined) { const data = gambar(sumber); pic = { data, mime: mime(sumber), sidik: createHash('md5').update(data).digest('hex') }; }
      const kasar = Math.round((pbr.roughnessFactor ?? 1) * 4) / 4, logam = (pbr.metallicFactor ?? 1) > .5 ? .8 : 0, k = `${pic?.sidik ?? ''}|${kasar}|${logam}|${tembus ? w[3] : b.alphaMode ?? ''}`, P = baca(p.attributes.POSITION), N = baca(p.attributes.NORMAL), C = p.attributes.COLOR_0 === undefined ? null : baca(p.attributes.COLOR_0), v = new Vector3(), t = { pos: [], nor: [], war: [], uv: pic && baca(p.attributes.TEXCOORD_0).d, idx: [...baca(p.indices).d] };
      for (let q = 0; q < P.n; q++) { t.pos.push(...v.fromArray(P.d, q * 3).applyMatrix4(m)); t.nor.push(...v.fromArray(N.d, q * 3).transformDirection(m)); for (let c = 0; c < 3; c++) t.war.push((C ? C.d[q * C.u + c] : 1) * w[c]); }
      const r = ringkas(t, SALAH); if (!r.idx.length) continue; const lama = isi.get(k);
      if (lama) { const g = lama.b.pos.length / 3; for (const a of ['pos', 'nor', 'war', 'uv']) for (const q of r[a] ?? []) lama.b[a].push(q); for (const q of r.idx) lama.b.idx.push(q + g); lama.m.doubleSided ||= !!b.doubleSided; continue; }
      const mat = { name: 'Dapur', pbrMetallicRoughness: { roughnessFactor: kasar, metallicFactor: logam } }; if (b.doubleSided) mat.doubleSided = true; if (b.alphaMode === 'MASK') Object.assign(mat, { alphaMode: 'MASK', alphaCutoff: b.alphaCutoff ?? .5 }); if (tembus) { mat.alphaMode = 'BLEND'; mat.pbrMetallicRoughness.baseColorFactor = [1, 1, 1, w[3]]; } isi.set(k, { b: r, m: mat, pic });
    }
    for (const c of n.children ?? []) telusur(c, m.clone().multiply(letak(j.nodes[c])));
  };
  const i = j.nodes.findIndex((n) => n.name === nama); if (i < 0) throw new Error(`${f}: ${nama} tidak ada`);
  telusur(i, new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), putar), new Vector3(s, s, s)));
}
const [data, n, bahan] = tulis({}, isi); await writeFile(new URL('../perabot/dapur.glb', import.meta.url), data); console.log('perabot/dapur.glb', `${Math.round(data.length / 1024)} KB`, `${n} segitiga`, `${bahan} bahan`);
