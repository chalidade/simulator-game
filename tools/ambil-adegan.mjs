// Perabot dan ruangan untuk panggung adegan (ruang di src/kegiatan.js), diambil dari proyek character-3d: perabot/adegan-<nama>.glb.
//   node tools/ambil-adegan.mjs <folder assets character-3d> [nama ...]
// Dilihat dari dekat, jadi bentuk dan gambarnya hampir utuh (bandingkan ambil-perabot.mjs yang dilihat sambil berjalan).
// Nama bahannya adalah nama bendanya; titik nol tiap benda di tengah alasnya, mukanya ke +z. Dipasang src/aset-adegan.js.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { buka, ringkas, tulis } from './glb-ringan.mjs';

const KANAN = -Math.PI / 2, KOST = 'kamar-kost', DESA = 'kamar-tidur-kampung', KAMAR = 'perabot-kamar', KANTOR = 'perabot-kantor', SURAT = 'perintilan-kantor', DAPUR = 'ruang-keluarga-dapur', MASAK = 'perabot-dapur', ALAT = 'perintilan-rumah-dapur', TAMU = 'perintilan-rumah-tamu', JATI = 'perabot-ruang-tamu', SEDERHANA = 'ruang-tamu-sederhana', MANDI = 'kamar-mandi-tradisional';
/** Lantai dan dinding ruangan aset, disaring menurut bahannya. Titik nolnya di sudut kiri belakang. */
const cangkang = (f, x, z, tembok, ubin, plint, lain = '') => [[`lantai${lain}`, f, { bahan: ubin, x, z }], [`kiri${lain}`, f, { bahan: tembok, x, z, sisi: 'kiri' }], [`belakang${lain}`, f, { bahan: tembok, x, z, sisi: 'belakang' }], ...(plint ? [[`plint-kiri${lain}`, f, { bahan: plint, x, z, sisi: 'kiri', besar: true }], [`plint-belakang${lain}`, f, { bahan: plint, x, z, sisi: 'belakang', besar: true }]] : [])];
/** [nama, berkas, yang diambil, putar, tanpa bahan]. Yang diambil: nama simpul, kotak bentuk utuh ({ kotak, y } kalau lantainya di y), atau cangkang. Tanpa bahan yang diawali = berarti hanya bahan itu. */
const BERKAS = {
  kamar: [
    ...cangkang(DESA, -2, -1.8, 'KremTua', 'UbinPutih', 'Panel'), ...cangkang(KOST, -2, -1.8, 'PutihDinding', 'UbinPutih', null, '-putih').slice(1),
    ['jendela', DESA, [-1.46, -.24, .91, 2.23, -1.86, -1.67], 0, 'Glass'], ['nakas', DESA, [-1.95, -1.53, 0, .67, 1, 1.44], KANAN], ['gantungan', DESA, [1.16, 1.89, 1.15, 1.77, -1.81, -1.68]], ['keranjang', DESA, [1.37, 1.91, 0, .34, -1.15, -.69]], ['kalender', DESA, [-2.01, -1.98, 1.65, 2.11, .64, .96], KANAN],
    ['ranjang', KOST, [-2.04, .05, 0, 1, .55, 1.7], KANAN], ['meja-belajar', KOST, [-2, -1.39, 0, 1.2, -.95, .24], KANAN], ['lemari-plastik', KOST, [-1.88, -1.12, 0, 1.8, -1.79, -1.26]], ['rak-buku', KOST, [-2.01, -1.78, 1.55, 1.9, -.95, .15], KANAN], ['papan', KOST, [-.53, .25, 1.4, 2.05, -1.81, -1.7]], ['cermin', KOST, [.45, .91, .7, 2, -1.81, -1.76]], ['ransel', KOST, [-2, -1.79, 1.1, 1.65, .4, .7], KANAN], ['tas', KOST, [-1.04, -.72, 1.4, 2, -1.81, -1.58]], ['kursi', KOST, [-1.41, -.75, -.01, .9, -.6, 0], Math.PI / 2], ['kipas', KOST, [.13, .59, 0, 1.4, -1.69, -1.27]], ['galon', KOST, [.64, 1.08, 0, 1.25, -1.78, -1.34]],
    ['lemari', KAMAR, 'Lemari pakaian'], ['kain-selimut', KOST, { bahan: 'KainBiru', kecil: true, x: 0, z: 0 }], ['laci', KAMAR, 'Laci plastik'], ['kasur-busa', 'kasur-busa', 'semua'],
  ],
  kantor: [
    ...cangkang(KOST, -2, -1.8, 'PutihDinding', 'UbinPutih', null), ['meja', KANTOR, 'Meja kerja'], ['meja-kosong', KANTOR, 'Meja kerja', 0, '=Oak Steel'], ['kursi', KANTOR, 'Kursi kantor'], ['rak-stempel', KANTOR, 'Rak stempel'], ['arsip', KANTOR, 'Lemari arsip'], ['map', KANTOR, 'Lemari map'], ['galon', KANTOR, 'Galon air'], ['sampah', KANTOR, 'Tempat sampah'], ['foto', KANTOR, 'Dinding foto dan jam', 0, 'Plaster Oak'],
    ['surat', SURAT, 'Tumpukan surat'], ['map-cokelat', SURAT, 'Map cokelat'], ['teh', SURAT, 'Teh'], ['jam', DESA, [1.41, 1.69, 2.16, 2.44, -1.81, -1.75]],
  ],
  rumah: [
    ...cangkang(SEDERHANA, -2.1, -1.9, 'KremTua', 'UbinPutih', 'Panel'), ['jendela', DESA, [-1.46, -.24, .91, 2.23, -1.86, -1.67], 0, 'Glass'],
    ['lemari-hias', JATI, 'Lemari hias'], ['meja-tamu', JATI, 'Meja tamu'], ['kursi-jati', JATI, 'Kursi jati'], ['sofa', JATI, 'Sofa jati'], ['kalender', SEDERHANA, [-2.11, -2.08, 1.5, 1.96, .44, .76], KANAN], ['hiasan', SEDERHANA, [-2.11, -2.06, 1.67, 2.22, -.7, .2], KANAN], ['kursi-plastik', TAMU, 'Kursi plastik'], ['meja-makan', JATI, 'Meja makan'], ['kursi-makan', JATI, 'Kursi makan 1'], ['bufet', MASAK, 'Bufet televisi'], ['tv', 'elektronik-ruang-tamu', 'Televisi datar'], ['nakas-termos', SEDERHANA, [-1.98, -1.46, 0, .94, -1.79, -1.29]],
  ],
  dapur: [
    ...cangkang(DESA, -2, -1.8, 'KremTua', 'UbinPutih', 'Panel'), ['jendela', DESA, [-1.46, -.24, .91, 2.23, -1.86, -1.67], 0, 'Glass'],
    ['kabinet', DAPUR, [.55, 2.06, 0, 2.13, -2.01, -1.29]], ['lemari-makan', MASAK, 'Lemari makan'], ['rak-kompor', MASAK, 'Rak kompor'], ['rak-piring', ALAT, 'Rak piring'], ['teko', ALAT, 'Teko'], ['termos', ALAT, 'Termos'], ['tudung', ALAT, 'Tudung saji'], ['cobek', ALAT, 'Cobek'], ['kecap', ALAT, 'Kecap dan saus'], ['tabung', ALAT, 'Tabung gas'], ['kursi-plastik', TAMU, 'Kursi plastik'], ['biskuit', TAMU, 'Kaleng biskuit'], ['jam', DESA, [1.41, 1.69, 2.16, 2.44, -1.81, -1.75]], ['meja-makan', JATI, 'Meja makan'], ['kulkas', 'elektronik-dapur', 'Kulkas satu pintu'], ['mangkuk', 'perintilan-saji', 'Mangkuk ayam jago'], ['kerupuk', 'perintilan-saji', 'Kerupuk'],
  ],
  warung: [['meja', 'warteg', { kotak: [-2.71, .23, .2, 1.4, -1.16, -.44], y: .2 }, 0, '=Top Wood'], ['teko-tisu', 'warteg', { kotak: [-2.31, -1.6, .94, 1.3, -1, -.55], y: .2 }], ['sendok-kecap', 'warteg', { kotak: [-1.11, -.5, .94, 1.3, -1, -.55], y: .2 }], ['bangku', 'warteg', { kotak: [-2.56, .08, .18, .66, -1.62, -1.22], y: .2 }], ['etalase', 'warteg', { kotak: [-1.36, 1.46, .2, 1.9, -3.45, -2.5], y: .2 }]],
  mandi: [['mandi', MANDI, 'semua']],
  cuci: [...cangkang(KOST, -2, -1.8, 'PutihDinding', 'UbinPutih', null), ['mesin', 'elektronik-cuci', 'Mesin cuci'], ['mesin-buka', 'elektronik-cuci', 'Mesin cuci', 0, 'KacaBiru'], ['rak', 'minimarket', { kotak: [.89, 3.31, .15, 2.04, -8.25, -7.6], y: .15 }, 0, '=Rack Price'], ['setrika', 'elektronik-cuci', 'Setrika'], ['keranjang', 'perintilan-rumah-bersih', 'Keranjang cucian'], ['ember', 'perintilan-rumah-bersih', 'Ember pel'], ['meja', JATI, 'Meja makan']],
};
const SALAH = .0006, asal = process.argv[2], mau = process.argv.slice(3), berkas = new Map(), letak = (n) => new Matrix4().compose(new Vector3(...(n.translation ?? [0, 0, 0])), new Quaternion(...(n.rotation ?? [0, 0, 0, 1])), new Vector3(...(n.scale ?? [1, 1, 1])));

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
/** Benda di berkas pajangan berdiri agak menyerong. Sudut yang membuatnya lurus: yang kotak luarnya paling kecil. */
function luruskan(bagian) {
  const luas = (a) => { const c = Math.cos(a), s = Math.sin(a), b = [9, -9, 9, -9]; for (const t of bagian) for (const k of t.idx) { const x = t.pos[k * 3] * c + t.pos[k * 3 + 2] * s, z = t.pos[k * 3 + 2] * c - t.pos[k * 3] * s; b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], z); } return (b[1] - b[0]) * (b[3] - b[2]); };
  let pas = 0, kecil = luas(0) * .96; for (let d = -44; d <= 44; d++) { const l = luas(d * Math.PI / 180); if (l < kecil) { kecil = l; pas = d; } } return pas * Math.PI / 180;
}
/** Bagian yang diambil, digeser supaya titik nolnya pas. */
function ambil(B, yang, nama) {
  if (yang === 'semua' || yang.bahan) B.semua ??= B.j.scenes[0].nodes.flatMap((i) => kumpulkan(B, i, letak(B.j.nodes[i])));
  if (yang === 'semua') return [B.semua, 0, 0];
  if (yang.bahan) {
    const out = []; for (const t of B.semua) { if (t.bahan.name !== yang.bahan) continue; const utuh = bentukUtuh(t), idx = []; for (let k = 0; k < t.idx.length; k += 3) { const q = utuh(k); if (!yang.kecil && Math.max(q[1] - q[0], q[5] - q[4]) < 2.7) continue; if (yang.sisi) { const c = [0, 2].map((a) => (t.pos[t.idx[k] * 3 + a] + t.pos[t.idx[k + 1] * 3 + a] + t.pos[t.idx[k + 2] * 3 + a]) / 3), kiri = c[0] < yang.x + .03; if (kiri !== (yang.sisi === 'kiri')) continue; } idx.push(t.idx[k], t.idx[k + 1], t.idx[k + 2]); } if (idx.length) out.push({ ...t, idx }); }
    if (!out.length) throw new Error(`${nama}: ${yang.bahan} kosong`); return [out, yang.x, yang.z];
  }
  if (yang.kotak) return [...ambil(B, yang.kotak, nama), yang.y];
  if (typeof yang === 'string') { const i = B.j.nodes.findIndex((n) => n.name === yang); if (i < 0) throw new Error(`${nama}: ${yang} tidak ada`); return [kumpulkan(B, i, letak({ ...B.j.nodes[i], translation: yang === 'Building' ? B.j.nodes[i].translation : [0, 0, 0] })), 0, 0]; }
  B.semua ??= B.j.scenes[0].nodes.flatMap((i) => kumpulkan(B, i, letak(B.j.nodes[i]))); const E = .002, out = [], b = [9, -9, 9, -9];
  for (const t of B.semua) { const utuh = bentukUtuh(t), idx = []; for (let k = 0; k < t.idx.length; k += 3) { const q = utuh(k); if (q[0] < yang[0] - E || q[1] > yang[1] + E || q[2] < yang[2] - E || q[3] > yang[3] + E || q[4] < yang[4] - E || q[5] > yang[5] + E) continue; idx.push(t.idx[k], t.idx[k + 1], t.idx[k + 2]); b[0] = Math.min(b[0], q[0]); b[1] = Math.max(b[1], q[1]); b[2] = Math.min(b[2], q[4]); b[3] = Math.max(b[3], q[5]); } if (idx.length) out.push({ ...t, idx }); }
  if (!out.length) throw new Error(`${nama}: kotak ${yang} kosong`); return [out, (b[0] + b[1]) / 2, (b[2] + b[3]) / 2];
}
for (const [id, daftar] of Object.entries(BERKAS)) {
  if (mau.length && !mau.includes(id)) continue; const isi = new Map(), berat = [];
  for (const [nama, f, yang, putar = 0, tanpa] of daftar) {
    if (!berkas.has(f)) berkas.set(f, buka(await readFile(`${asal}/${f}.glb`))); const B = berkas.get(f), [bagian, ox, oz, oy = 0] = ambil(B, yang, `${nama} ${f}`), v = new Vector3(); let segitiga = 0; const kotak = [9, -9, 9, -9, 9, -9];
    const lurus = typeof yang === 'string' && yang !== 'semua' ? luruskan(bagian) : 0, m = new Matrix4().makeRotationY(putar + lurus).multiply(new Matrix4().makeTranslation(-ox, -oy, -oz));
    for (const p of bagian) {
      const b = p.bahan; if (tanpa && (tanpa[0] === '=') !== tanpa.replace('=', '').split(' ').includes(b.name)) continue; const pbr = b.pbrMetallicRoughness ?? {}, tembus = b.alphaMode === 'BLEND', w = pbr.baseColorFactor ?? [1, 1, 1, 1], sumber = pbr.baseColorTexture && B.j.textures[pbr.baseColorTexture.index].source; let pic = null; if (sumber !== undefined) { const data = B.gambar(sumber); pic = { data, mime: B.mime(sumber), sidik: createHash('md5').update(data).digest('hex') }; }
      const kasar = Math.round((pbr.roughnessFactor ?? 1) * 5) / 5, logam = (pbr.metallicFactor ?? 1) > .5 ? .8 : 0, k = `${nama}|${pic?.sidik ?? ''}|${kasar}|${logam}|${tembus ? w[3] : b.alphaMode ?? ''}`, t = { pos: [], nor: [], war: [], uv: pic && p.uv, idx: p.idx };
      for (let q = 0; q < p.pos.length; q += 3) { t.pos.push(...v.fromArray(p.pos, q).applyMatrix4(m)); t.nor.push(...v.fromArray(p.nor, q).transformDirection(m)); for (let c = 0; c < 3; c++) t.war.push(p.war[q + c] * w[c]); }
      const r = ringkas(t, SALAH, true); if (!r.idx.length) continue; for (let q = 0; q < r.pos.length; q++) { const c = q % 3; kotak[c * 2] = Math.min(kotak[c * 2], r.pos[q]); kotak[c * 2 + 1] = Math.max(kotak[c * 2 + 1], r.pos[q]); } segitiga += r.idx.length / 3; const lama = isi.get(k);
      if (lama) { const g = lama.b.pos.length / 3; for (const a of ['pos', 'nor', 'war', 'uv']) for (const q of r[a] ?? []) lama.b[a].push(q); for (const q of r.idx) lama.b.idx.push(q + g); lama.m.doubleSided ||= !!b.doubleSided; continue; }
      const mat = { name: nama, pbrMetallicRoughness: { roughnessFactor: kasar, metallicFactor: logam } }; if (b.doubleSided) mat.doubleSided = true; if (b.alphaMode === 'MASK') Object.assign(mat, { alphaMode: 'MASK', alphaCutoff: b.alphaCutoff ?? .5 }); if (tembus) { mat.alphaMode = 'BLEND'; mat.pbrMetallicRoughness.baseColorFactor = [1, 1, 1, w[3]]; } isi.set(k, { b: r, m: mat, pic });
    }
    berat.push(`${nama} ${segitiga | 0} [${kotak.map((q) => q.toFixed(2)).join(' ')}]`);
  }
  const [data, n, bahan] = tulis({}, isi), keluar = `perabot/adegan-${id}.glb`; await writeFile(new URL(`../${keluar}`, import.meta.url), data); console.log(keluar, `${Math.round(data.length / 1024)} KB`, `${n} segitiga`, `${bahan} bahan`); if (process.env.RINCI) console.log(berat.join('\n'));
}
