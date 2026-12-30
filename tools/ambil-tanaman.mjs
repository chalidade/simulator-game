// Buat salinan ringan tanaman, tiang listrik, dan perabot kecil dari proyek character-3d untuk dipajang banyak-banyak di kota.
//   node tools/ambil-tanaman.mjs <folder berisi pohon-mangga.glb dan lainnya> [nama]
// Yang dekat membawa gambarnya; `_jauh` hanya bentuk kasar dengan warna di titiknya. Letaknya diatur src/tanaman.js.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import jpeg from 'jpeg-js';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { buka, ringkas, tulis } from './glb-ringan.mjs';

// warna: warna daun bentuk jauhnya, kalau gambar daunnya PNG.
// daun: bahan yang terdiri dari banyak helai lepas. Dari tiap `satu` helai disimpan satu, dibesarkan `kali`, supaya rimbunnya tetap.
export const DAFTAR = {
  'pohon-mangga': { salah: .012, daun: /^Leaf|Grass/, dekat: [4, 1.5], jauhSalah: .08, jauh: [34, 4.2], buang: /Soil/ },
  'ketapang-kencana': { salah: .02, daun: /^Leaves/, dekat: [3, 1.6], jauhSalah: .07, jauh: [24, 3.6], warna: [.075, .15, .035], buang: /Kerb|Joint|Turf|Grass/ },
  'lidah-mertua': { salah: .003 },
  'paku-hias': { salah: .004 },
  bougenville: { salah: .004, daun: /^(Leaf|Petal|Bloom)/, dekat: [2, 1.3] },
  'sirih-gading': { salah: .004 },
  'pohon-pisang': { salah: .012, daun: /^Leaf|^Dry/, dekat: [1, 1], jauhSalah: .06, jauh: [1, 1], buang: /Grass/ },
  // isi kamar kos dan perlengkapan gang
  'kasur-busa': { salah: .003 }, 'kipas-berdiri': { salah: .003 }, 'koper-lawas': { salah: .003 }, 'rice-cooker': { salah: .003 }, 'galon-air': { salah: .003 }, 'blower-ac': { salah: .005, buang: /^(Fin|Wire)$/ },
  // rata: gambarnya diganti warna rata-ratanya, supaya satu benda cukup digambar sekali
  'toren-atap': { salah: .012, rata: /./ }, 'toren-menara': { salah: .016, rata: /./, buang: /Grass|Bolt/ }, 'kursi-plastik': { salah: .003, rata: /./ }, 'bangku-bakso': { salah: .003, rata: /./ },
  'payung-kotak': { salah: .005, rata: /./ }, 'payung-pelangi': { salah: .005, rata: /./ }, 'payung-lusuh': { salah: .006, rata: /./, buang: /^Bag$/ }, 'sangkar-burung': { salah: .002, rata: /./ },
  'jemuran-tali': { salah: .005, rata: /^(?!Batik|Handuk|Kain)/, buang: /Grass/ }, 'jemuran-lipat': { salah: .004, rata: /^(?!Blus|Handuk)/ }, 'jemuran-bulat': { salah: .003, rata: /./ },
  // pemakaman: bunga tabur dan rumputnya dibuang, karena rumputnya sudah ada di tanah
  ...Object.fromEntries(['kijing-putih', 'kijing-semen', 'makam-klasik', 'nisan-kayu'].map((n) => [n, { salah: .008, buang: /Rumput|Karat|Sulur/ }])), 'makam-cungkup': { salah: .008, buang: /Bunga|Rumput/ }, 'makam-beratap': { salah: .008, buang: /Bunga|Rumput/ },
  'pohon-kamboja': { salah: .006 }, 'sumur-genteng': { salah: .008, buang: /Rumput/ }, 'sumur-pompa': { salah: .008, buang: /Rumput/ }, 'sumur-timba': { salah: .008, buang: /Rumput/ },
  // dinding gang kampung dan barang di sekitar warung
  'jemuran-tarik': { salah: .004, rata: /^(?!Handuk|Lap)/ }, 'ac-dinding': { salah: .003, rata: /./ }, 'toren-gang': { salah: .01, rata: /./ }, 'bangku-kayu': { salah: .005 }, 'tumpukan-kursi': { salah: .005, rata: /./ },
  'perintilan-gudang': { salah: .005 }, 'perintilan-cuci': { salah: .005, rata: /./ }, 'perintilan-malam': { salah: .005 }, 'perintilan-rambu': { salah: .005 },
  'tiang-listrik': { salah: .012, jauhSalah: .05, jauh: [1, 1], buang: /^(Cable|Soil|Kertas4|Bahaya)$/ },
};
const rata = (b) => { const { data } = jpeg.decode(b, { useTArray: true }), n = [0, 0, 0]; let k = 0; for (let i = 0; i < data.length; i += 4 * 17, k++) for (let q = 0; q < 3; q++) n[q] += (data[i + q] / 255) ** 2.2; return n.map((v) => v / k); };

/** Pisah jadi helai yang tidak bersambung, sisakan sebagian, lalu besarkan yang tersisa dari tengahnya. */
function jarangkan({ pos, nor, war, uv, idx }, satu, kali) {
  const n = pos.length / 3, induk = Int32Array.from({ length: n }, (_, i) => i), cari = (i) => { while (induk[i] !== i) i = induk[i] = induk[induk[i]]; return i; }, sama = new Map();
  for (let i = 0; i < n; i++) { const k = [0, 1, 2].map((q) => Math.round(pos[i * 3 + q] * 5e3)).join(); if (sama.has(k)) induk[cari(i)] = cari(sama.get(k)); else sama.set(k, i); }
  for (let k = 0; k < idx.length; k += 3) { induk[cari(idx[k])] = cari(idx[k + 1]); induk[cari(idx[k + 1])] = cari(idx[k + 2]); }
  const helai = new Map(); for (let k = 0; k < idx.length; k += 3) { const a = cari(idx[k]); if (!helai.has(a)) helai.set(a, []); helai.get(a).push(idx[k], idx[k + 1], idx[k + 2]); }
  const out = { pos: [], nor: [], war: [], uv: uv && [], idx: [] }; let u = 0;
  for (const t of helai.values()) {
    if ((u++ * 7919) % satu) continue; const c = [0, 0, 0]; for (const i of t) for (let q = 0; q < 3; q++) c[q] += pos[i * 3 + q] / t.length; const ke = new Map();
    for (const i of t) { if (!ke.has(i)) { ke.set(i, out.pos.length / 3); for (let q = 0; q < 3; q++) { out.pos.push(c[q] + (pos[i * 3 + q] - c[q]) * kali); out.nor.push(nor[i * 3 + q]); out.war.push(war[i * 3 + q]); } if (uv) out.uv.push(uv[i * 2], uv[i * 2 + 1]); } out.idx.push(ke.get(i)); }
  }
  return out;
}

const [, , asal, hanya] = process.argv, tujuan = new URL('../tanaman/', import.meta.url); await mkdir(tujuan, { recursive: true });
for (const [nama, a] of Object.entries(DAFTAR)) {
  if (hanya && nama !== hanya) continue; const { j, baca, gambar, mime } = buka(await readFile(`${asal}/${nama}.glb`));
  for (const jauh of a.jauh ? [false, true] : [false]) {
    const isi = new Map(), salah = jauh ? a.jauhSalah : a.salah;
    const telusur = (i, M) => {
      const n = j.nodes[i]; if (n.name === 'Lipat') return;      // payung dan jemuran punya bentuk terlipat; yang dipakai yang terbuka
      const m = new Matrix4().multiplyMatrices(M, new Matrix4().compose(new Vector3(...(n.translation ?? [0, 0, 0])), new Quaternion(...(n.rotation ?? [0, 0, 0, 1])), new Vector3(...(n.scale ?? [1, 1, 1]))));
      if (n.mesh !== undefined) for (const p of j.meshes[n.mesh].primitives) {
        const b = j.materials[p.material]; if (a.buang?.test(b.name) || (jauh && b.alphaMode === 'BLEND')) continue;
        const pbr = b.pbrMetallicRoughness ?? {}, tembus = b.alphaMode === 'BLEND', daun = a.daun?.test(b.name), sumber = pbr.baseColorTexture && j.textures[pbr.baseColorTexture.index].source, bawa = sumber !== undefined && !jauh && !a.rata?.test(b.name); let f = pbr.baseColorFactor ?? [1, 1, 1, 1], pic = null;
        if (bawa) { const data = gambar(sumber); pic = { data, mime: mime(sumber), sidik: createHash('md5').update(data).digest('hex') }; } else if (sumber !== undefined && mime(sumber) === 'image/jpeg') { const r = rata(gambar(sumber)); f = f.map((v, q) => (q < 3 ? v * r[q] : v)); }
        const sama = a.rata?.source === '.' && !tembus, kasar = sama ? .6 : Math.round((pbr.roughnessFactor ?? 1) * 5) / 5, logam = !sama && (pbr.metallicFactor ?? 1) > .5 ? .8 : 0, k = jauh ? (daun ? 'daun' : 'jauh') : `${pic?.sidik ?? ''}|${kasar}|${logam}|${sama || b.doubleSided || ''}`;
        const P = baca(p.attributes.POSITION), N = baca(p.attributes.NORMAL), C = p.attributes.COLOR_0 === undefined ? null : baca(p.attributes.COLOR_0), v = new Vector3(); let t = { pos: [], nor: [], war: [], uv: pic && baca(p.attributes.TEXCOORD_0).d, idx: p.indices === undefined ? Array.from({ length: P.n }, (_, q) => q) : [...baca(p.indices).d] };
        for (let q = 0; q < P.n; q++) { v.fromArray(P.d, q * 3).applyMatrix4(m); t.pos.push(v.x, v.y, v.z); v.fromArray(N.d, q * 3).transformDirection(m); t.nor.push(v.x, v.y, v.z); for (let w = 0; w < 3; w++) t.war.push((C ? C.d[q * C.u + w] : 1) * (jauh && daun && a.warna ? a.warna[w] : f[w])); }
        if (daun) t = jarangkan(t, ...(jauh ? a.jauh : a.dekat)); const r = ringkas(t, salah); if (!r.idx.length) continue;
        const lama = isi.get(k); if (lama) { const g = lama.b.pos.length / 3; for (const x of ['pos', 'nor', 'war', 'uv']) for (const y of r[x] ?? []) lama.b[x].push(y); for (const x of r.idx) lama.b.idx.push(x + g); continue; }
        const mat = { name: daun ? 'Daun' : 'Benda', pbrMetallicRoughness: { roughnessFactor: jauh ? .85 : kasar, metallicFactor: jauh ? 0 : logam } }; if (b.doubleSided || jauh || sama) mat.doubleSided = true; if (tembus) mat.alphaMode = 'BLEND';
        isi.set(k, { b: r, m: mat, pic });
      }
      for (const c of n.children ?? []) telusur(c, m);
    };
    telusur(j.scenes[0].nodes[0], new Matrix4()); const [data, n, bahan] = tulis({}, isi), berkas = nama + (jauh ? '_jauh' : ''); await writeFile(new URL(`${berkas}.glb`, tujuan), data);
    console.log(berkas.padEnd(20), `${Math.round(data.length / 1024)} KB`, `${n} segitiga`, `${bahan} bahan`);
  }
}
