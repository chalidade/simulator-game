// Buat salinan ringan bangunan dan lapak dari proyek character-3d untuk dipakai di game.
//   node tools/ambil-bangunan.mjs <folder berisi toko-lama.glb dan lainnya> [nama]
// Tiap bangunan jadi dua berkas di gedung/: yang dekat (dengan gambarnya), dan `_jauh` yang warnanya sudah pindah ke titik.
// Yang dekat hanya diunduh saat pemain mendekat, lihat src/gedung.js.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import jpeg from 'jpeg-js';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { POTONGAN, dalamPotongan } from '../src/perabot-markas.js';
import { buka, ringkas, tulis } from './glb-ringan.mjs';

// dekat, jauh: penyimpangan bentuk yang boleh, dalam meter. gambarJauh: bahan yang gambarnya tetap dibawa di versi jauh.
// utuh: bahan yang tidak disederhanakan, karena lembarnya terlalu tipis dan akan hilang.
// dari: memakai aset lain, misalnya tanpa papan namanya karena pemain memberi nama sendiri.
// halus: [bahan, penyimpangan dekat, jauh] untuk batang tipis seperti pagar dan tangga besi. tanpaJauh: bahan yang tidak dibawa di versi jauh.
// masuk: pintunya dibuka supaya pemain bisa masuk, dan kursinya ikut dicatat.
const RUANGAN = ['ruang-tamu-kampung', 'ruang-tamu-klasik', 'ruang-tamu-minimalis', 'ruang-keluarga-dapur', 'kamar-tidur-kampung', 'kamar-tidur-modern'];
const TIPIS = /^(Zinc|Tarp|Terpal|Leaves)/, ATAS = /^(Zinc|ZincOld|Leaves)$/;      // terpal dibiarkan utuh; seng dan daun yang berkulit dua cukup kulit atasnya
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
  'halte-bis': { masuk: true, utuh: /Roof/, dekat: .004, jauh: .05 },
  warteg: { masuk: true, dekat: .006, jauh: .08 },
  'kedai-kopi': { masuk: true, dekat: .006, jauh: .08 },
  minimarket: { masuk: true, dekat: .01, jauh: .16 },
  puskesmas: { masuk: true, dekat: .013, jauh: .14 },
  'sekolah-sd': { masuk: true, dekat: .01, jauh: .16 },
  'kantor-lurah': { masuk: true, dekat: .012, jauh: .14 },
  'masjid-kampung': { masuk: true, dekat: .012, jauh: .12 },
  'dealer-motor-bekas': { masuk: true, dekat: .012, jauh: .14, tanpaJauh: /^motor-.* (Rubber|Wheel|Rim|Spoke|Steel|Chrome|Mirror|Seam|Gold|Alloy|Silver|Exhaust)$/ },
  'toko-sepeda-ruko': { masuk: true, dekat: .009, jauh: .12, tanpaJauh: /^sepeda-|^(Rubber|Tyre|Roda|Chrome|Black|Dark|Red2|KuningM|PutihE|Hijau2|Orange2|BiruM|Pipe|MerahAlat|KarbonAbu)$/ },
  'rental-mobil': { masuk: true, dekat: .008, jauh: .12 },
  'rumah-angker-belanda': { masuk: true, utuh: /^(Jaring|Pecahan|Rumput)/, dekat: .042, jauh: .25 },
  // jajanan, warung, dan jasa pinggir jalan
  'tenda-pecel-lele': { utuh: TIPIS, kulit: ATAS, dekat: .005, jauh: .07 }, 'warkop-kayu': { utuh: TIPIS, kulit: ATAS, dekat: .005, jauh: .07 }, 'barbershop': { utuh: TIPIS, kulit: ATAS, dekat: .005, jauh: .07 }, 'warung-kelontong': { utuh: TIPIS, kulit: ATAS, dekat: .005, jauh: .07 }, 'warung-madura': { utuh: TIPIS, kulit: ATAS, dekat: .005, jauh: .07 }, 'angkringan-jogja': { utuh: TIPIS, kulit: ATAS, dekat: .005, jauh: .07 }, 'kios-duplikat-kunci': { utuh: TIPIS, kulit: ATAS, dekat: .005, jauh: .07 }, 'tambal-ban-pohon': { utuh: TIPIS, kulit: ATAS, dekat: .008, jauh: .07 }, 'cuci-motor-steam': { utuh: TIPIS, kulit: /^ZincOld$/, dekat: .005, jauh: .07 }, 'pangkas-rambut-pohon': { utuh: TIPIS, kulit: ATAS, dekat: .008, jauh: .07 }, 'gerobak-gorengan': { utuh: TIPIS, kulit: ATAS, dekat: .005, jauh: .07 }, 'gerobak-sate-madura': { utuh: TIPIS, kulit: ATAS, dekat: .005, jauh: .07 }, 'gerobak-bakso-mie': { utuh: TIPIS, kulit: ATAS, dekat: .005, jauh: .07 }, 'sepeda-kopi': { utuh: TIPIS, kulit: ATAS, dekat: .005, jauh: .07 },
  'gapura-makam': { masuk: true, dekat: .006, jauh: .05 },
  // usaha pemain (src/usaha-rupa.js): hanya diunduh kalau pemain punya usahanya. Teras samping kafe dibuang supaya muat di antara dua ruko
  'gerobak-warkop': { hanyaDekat: true, dekat: .005 }, 'kios-es': { dari: 'stand-kontainer', hanyaDekat: true, utuh: TIPIS, dekat: .006, buang: (x, y, z, bahan) => /Papan kopi/.test(bahan) }, 'kios-gorengan': { dari: 'booth-risol', hanyaDekat: true, dekat: .005, buang: (x, y, z, bahan) => bahan !== 'Roof' && y > 2.56 || /^(Letter|White|Dark)$/.test(bahan) && z > .8 && y > .5 && y < .9 }, 'kafe-ruko': { hanyaDekat: true, dekat: .012, buang: (x) => Math.abs(x) > 3.02 },
  // hanya untuk video pembuka: dilihat dari luar. Isi ruang tamunya dibuang karena dapur dan perabotnya sudah ada di panggung.js
  'rumah-ibu': { masuk: true, hanyaDekat: true, dekat: .006, buang: (x, y, z) => y > .3 && y < 3.12 && x > -3.42 && x < 5.62 && z > -5.52 && z < (x > 3.5 ? -2.46 : -.16) || y > 3 && y < 3.2 && z < -.2 && z > -5.5 && x > -3.4 && x < 3.4 || z < -5.7 && y < 3 },
  // isi rumah yang dimasuki diam-diam (src/ruang-orang.js): hanya diunduh waktu pemain masuk ke sana
  ...Object.fromEntries(RUANGAN.map((n) => [n, { masuk: true, hanyaDekat: true, utuh: /^(Tirai|Kelambu|PutihKain)/, dekat: .005 }])),
  // kanal di tepi kali (src/kanal.js): tanah, dasar, dan airnya dibuang karena kalinya memakai air sendiri. iris: hanya di antara dua x ini
  ...Object.fromEntries(Object.entries({
    lurus: { buang: (x, y, z) => z > 2.3 && (x > .7 || y > 1.75) }, outlet: {}, dok: {}, tangga: { iris: [-4, 1.55] }, 'pintu-air': { iris: [-1.2, 3], buang: (x, y, z) => z > 1.5 },
  }).map(([n, a]) => [`kanal-${n}`, { masuk: true, utuh: /^(Busa|Arus)/, dekat: .006, jauh: .03, halus: [/^(Galvan|Karat|KaratG|Leaf|Leaf2|Red|White|Pelampung|Lamp|LampuK)$/, .0012, .004], tanpaJauh: /^(Karat|KaratG|Leaf|Leaf2|Steel|Busa|Arus|BatuBulat|Rope|Black)/, ...a, buang: (x, y, z, bahan) => /^(AlasK|Bening|AirKanal|AirSisi|Garis|TanahKanal|BatuTanah|Lumpur)$/.test(bahan) || y < 1.25 && z > -1 || z < -3.98 || a.buang?.(x, y, z) }])),
  // yang dibawa hanya perabotnya, untuk lantai 3 di misi bongkar markas
  'markas-pinjol': { hanyaDekat: true, dekat: .005, buang: (x, y, z, bahan) => /^(Wall|Inner|Lantai|Ceiling|Beton|Kabel|Tanah|Kertas\d)/.test(bahan) || !Object.values(POTONGAN).some((p) => dalamPotongan(p, x, y, z)) },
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

/** Buang bagian segitiga di luar x0..x1, tepat di garisnya. */
function irisan({ pos, nor, war, uv, idx }, [x0, x1]) {
  const r = { pos: [], nor: [], war: [], uv: uv && [], idx: [] }, tambah = (t) => { r.pos.push(...t.slice(0, 3)); r.nor.push(...t.slice(3, 6)); r.war.push(...t.slice(6, 9)); if (uv) r.uv.push(t[9], t[10]); return r.pos.length / 3 - 1; };
  const titik = (i) => [...pos.slice(i * 3, i * 3 + 3), ...nor.slice(i * 3, i * 3 + 3), ...war.slice(i * 3, i * 3 + 3), ...(uv ? [uv[i * 2], uv[i * 2 + 1]] : [])];
  const potong = (l, sisa) => l.flatMap((a, i) => { const b = l[(i + 1) % l.length], p = sisa(a[0]), q = sisa(b[0]), isi = p >= 0 ? [a] : []; if (p * q < 0) { const t = p / (p - q); isi.push(a.map((v, k) => v + (b[k] - v) * t)); } return isi; });
  for (let k = 0; k < idx.length; k += 3) { const l = potong(potong([0, 1, 2].map((q) => titik(idx[k + q])), (x) => x - x0), (x) => x1 - x), n = l.map(tambah); for (let q = 2; q < n.length; q++) r.idx.push(n[0], n[q - 1], n[q]); }
  return r;
}

/** Satu lembar tegak seukuran bagian itu, menghadap ke arah tipisnya. */
function lembar(pos, nor, war) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; pos.forEach((v, i) => { lo[i % 3] = Math.min(lo[i % 3], v); hi[i % 3] = Math.max(hi[i % 3], v); });
  const a = hi[0] - lo[0] > hi[2] - lo[2] ? 0 : 2, c = 2 - a, t = (lo[c] + hi[c]) / 2, w = [0, 1, 2].map((q) => war.reduce((n, v, i) => (i % 3 === q ? n + v : n), 0) * 3 / war.length), n = [0, 0, 0]; n[c] = 1;
  const titik = [[lo[a], lo[1]], [hi[a], lo[1]], [hi[a], hi[1]], [lo[a], hi[1]]].map(([u, y]) => { const p = [0, y, 0]; p[a] = u; p[c] = t; return p; });
  return { pos: titik.flat(), nor: titik.flatMap(() => n), war: titik.flatMap(() => w), idx: a ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3] };
}


const blok = {}, lantai = {}, kursi = {}, [, , asal, hanya] = process.argv, tujuan = new URL('../gedung/', import.meta.url);
await mkdir(tujuan, { recursive: true });
for (const [nama, aturan] of Object.entries(DAFTAR)) {
  if (hanya && nama !== hanya) continue; const { j, baca, gambar, mime } = buka(await readFile(`${asal}/${aturan.dari ?? nama}.glb`)), rataan = new Map(), info = j.nodes[j.scenes[0].nodes[0]].extras;
  const pintu = [info.shut ?? []].flat(info.shut?.[0]?.length ? 1 : 0).filter((b) => b.length); blok[nama] = [...info.blocks, ...(aturan.masuk ? [] : pintu)].filter((b) => !(b[5] > 1.6)).map((b) => b.slice(0, 5).map((v) => +v.toFixed(2)));      // [x0, x1, z0, z1, tinggi]
  lantai[nama] = (info.floors ?? []).filter((b) => b[4] > .02 && b[5] === undefined).map((b) => b.map((v) => +v.toFixed(2)));
  if (aturan.masuk || nama === 'warung-bu-tini') kursi[nama] = info.seats.map((b) => b.map((v) => +v.toFixed(2)));
  for (const jauh of aturan.hanyaJauh ? [true] : aturan.hanyaDekat ? [false] : [false, true]) {
    const isi = new Map(), salah = jauh ? aturan.jauh : aturan.dekat;
    const telusur = (i, M) => {
      const n = j.nodes[i], m = new Matrix4().multiplyMatrices(M, new Matrix4().compose(new Vector3(...(n.translation ?? [0, 0, 0])), aturan.masuk && n.extras?.openAngle ? new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), n.extras.openAngle) : new Quaternion(...(n.rotation ?? [0, 0, 0, 1])), new Vector3(...(n.scale ?? [1, 1, 1]))));
      if (n.mesh !== undefined) for (const p of j.meshes[n.mesh].primitives) {
        const b = j.materials[p.material], pbr = b.pbrMetallicRoughness ?? {}, tembus = b.alphaMode === 'BLEND', malam = b.extras?.night, bolong = aturan.kulit && b.alphaMode === 'MASK', seng = b.name === SENG && !b.doubleSided || aturan.kulit?.test(b.name), dua = b.doubleSided || seng, R = pbr.roughnessFactor ?? 1, M_ = pbr.metallicFactor ?? 1; let f = pbr.baseColorFactor ?? [1, 1, 1, 1];
        const sumber = pbr.baseColorTexture && j.textures[pbr.baseColorTexture.index].source, bawa = sumber !== undefined && (!jauh || aturan.gambarJauh?.includes(b.name)); let pic = null; const bawaGambar = (g) => { const data = gambar(g); return { data, mime: mime(g), sidik: createHash('md5').update(data).digest('hex') }; };
        if (jauh && aturan.tanpaJauh?.test(b.name)) continue; if (jauh && tembus) { if (f[3] < .3 && sumber === undefined) continue; f = KACA_JAUH; }
        if (bawa) pic = bawaGambar(sumber); else if (sumber !== undefined) { if (!rataan.has(sumber)) rataan.set(sumber, mime(sumber) === 'image/jpeg' ? rata(gambar(sumber)) : bolong ? [.1, .2, .05] : [.5, .5, .5]); f = f.map((v, q) => (q < 3 ? v * rataan.get(sumber)[q] : v)); }
        const kasar = Math.round(R * 5) / 5, logam = M_ > .5 ? .8 : 0, sendiri = bolong && !jauh || !jauh && (malam || tembus) || jauh && bawa, k = sendiri ? `${b.name}` : jauh ? 'jauh' : `${pic?.sidik ?? ''}|${kasar}|${logam}|${dua || ''}`;
        const P = baca(p.attributes.POSITION), N = baca(p.attributes.NORMAL), C = p.attributes.COLOR_0 === undefined ? null : baca(p.attributes.COLOR_0), v = new Vector3(), pos = [], nor = [], war = [];
        for (let q = 0; q < P.n; q++) { v.fromArray(P.d, q * 3).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromArray(N.d, q * 3).transformDirection(m); nor.push(v.x, v.y, v.z); for (let w = 0; w < 3; w++) war.push((C ? C.d[q * C.u + w] : 1) * f[w]); }
        const titik = p.indices === undefined ? Array.from({ length: P.n }, (_, q) => q) : [...baca(p.indices).d], semua = seng ? kulitAtas(titik, pos) : titik, idx = aturan.buang ? semua.filter((_, q) => { const k = q - q % 3, t = (s) => (pos[semua[k] * 3 + s] + pos[semua[k + 1] * 3 + s] + pos[semua[k + 2] * 3 + s]) / 3; return !aturan.buang(t(0), t(1), t(2), b.name); }) : semua; if (!idx.length) continue;
        const asli = { pos, nor, war, uv: pic && baca(p.attributes.TEXCOORD_0).d, idx }, bahanBaku = aturan.iris ? irisan(asli, aturan.iris) : asli; if (!bahanBaku.idx.length) continue;
        const lipit = LIPIT.includes(b.name), r = lipit && jauh ? lembar(pos, nor, war) : ringkas(bahanBaku, lipit || aturan.utuh?.test(b.name) ? 0 : aturan.halus?.[0].test(b.name) ? aturan.halus[jauh ? 2 : 1] : salah);
        const lama = isi.get(k); if (lama) { const g = lama.b.pos.length / 3; for (const a of ['pos', 'nor', 'war', 'uv']) for (const x of r[a] ?? []) lama.b[a].push(x); for (const x of r.idx) lama.b.idx.push(x + g); continue; }
        const mat = { name: sendiri ? b.name : k === 'jauh' ? 'Jauh' : pic ? 'Gambar' : 'Polos', pbrMetallicRoughness: { roughnessFactor: jauh ? .85 : kasar, metallicFactor: jauh ? 0 : logam } }; if (dua || jauh) mat.doubleSided = true;
        if (!jauh && tembus) { mat.alphaMode = 'BLEND'; mat.pbrMetallicRoughness.baseColorFactor = [1, 1, 1, f[3]]; }
        if (bolong && !jauh) { mat.alphaMode = 'MASK'; mat.alphaCutoff = b.alphaCutoff ?? .5; }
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
if (hanya) { const { BLOK_GEDUNG, LANTAI_GEDUNG, KURSI_GEDUNG } = await import('../src/gedung-blok.js'); for (const [baru, lama] of [[blok, BLOK_GEDUNG], [lantai, LANTAI_GEDUNG], [kursi, KURSI_GEDUNG]]) { const isi = { ...baru }; for (const k in baru) delete baru[k]; Object.assign(baru, lama, isi); } }      // satu bangunan: yang lain tetap
await writeFile(new URL('../src/gedung-blok.js', import.meta.url), `// Dibuat tools/ambil-bangunan.mjs dari aset character-3d. Muka bangunan ke +z.
/** Kotak tabrakan: [x0, x1, z0, z1, tinggi]. */
export const BLOK_GEDUNG = {\n${daftar(blok)}\n};
/** Teras dan undakan yang bisa dipijak: [x0, x1, z0, z1, tinggi]. */
export const LANTAI_GEDUNG = {\n${daftar(lantai)}\n};
/** Kursi di bangunan yang bisa dimasuki: [x, tinggi lantai, z, arah hadap]. */
export const KURSI_GEDUNG = {\n${daftar(kursi)}\n};\n`);
