// Buat salinan ringan kendaraan dari proyek character-3d untuk dipakai di game.
//   node tools/ambil-kendaraan.mjs <folder berisi motor-matic.glb dan lainnya>
// Tiap kendaraan jadi dua berkas: yang dekat, dan `_jauh` untuk yang jauh. Bahan polos digabung
// menjadi beberapa kelompok (cat, logam, licin, kasar, kaca) dan warnanya pindah ke titik.
// Kelompok `cat` sengaja putih: warnanya dipilih game per kendaraan.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { buka, ringkas } from './glb-ringan.mjs';

// salah: penyimpangan bentuk yang boleh, dalam meter. gerak: bagian yang tetap terpisah supaya bisa diputar.
const RODA2 = ['Body', 'Steer', 'WheelFront', 'WheelRear', 'Stand'];
const RODA4 = ['SteerL', 'SteerR', 'WheelFrontL', 'WheelFrontR', 'WheelRearL', 'WheelRearR', 'SteeringWheel'], RODA3 = ['Steer', 'WheelFrontL', 'WheelFrontR', 'WheelRear', 'Crank'];
const SEPEDA = ['Crank', 'PedalL', 'PedalR', 'Steer', 'WheelFront', 'WheelRear', 'Stand'];
const DAFTAR = {
  'motor-matic': { dekat: .003, jauh: .018, gerak: RODA2, cat: ['Paint'] },
  'motor-trail': { dekat: .003, jauh: .018, gerak: RODA2, cat: ['Paint', 'Seat'] },
  // motor yang menyusul: folder motor/, diunduh sesudah gamenya bisa dimainkan
  ...Object.fromEntries(['bebek-standar', 'bebek-pedagang', 'bebek-harian', 'matic-ramping', 'anti-banjir', 'ojek-paket'].map((n) => [`motor-${n}`, { dekat: .004, jauh: .02, gerak: RODA2, cat: ['Paint'], ke: 'motor' }])),
  // yang dijual di toko dan dealer: folder dijual/, diunduh saat dilihat atau dimiliki. Tidak lewat di jalan, jadi tanpa versi jauh
  ...Object.fromEntries([['jengki', ['CatMerahS']], ['lipat', ['CatPerakS']], ['gunung', ['CatAbuS']], ['balap', ['CatPutihS']]].map(([n, cat]) => [`sepeda-${n}`, { dekat: .002, gerak: SEPEDA, cat, ke: 'dijual' }])),
  'motor-sport': { dekat: .004, gerak: RODA2, cat: ['Paint'], ke: 'dijual' },
  ...Object.fromEntries(['listrik-mini', 'kabin-ganda'].map((n) => [`mobil-${n}`, { dekat: .005, gerak: RODA4, cat: ['Paint'], ke: 'dijual' }])),
  becak: { dekat: .004, jauh: .02, gerak: RODA3, cat: [], putar: { Crank: -4.169 } },
  'mobil-hatchback': { dekat: .005, jauh: .024, gerak: RODA4, cat: ['Paint'] },
  'mobil-keluarga': { dekat: .005, jauh: .024, gerak: RODA4, cat: ['Paint'] },
  // mobil yang menyusul: folder mobil/, diunduh sesudah gamenya bisa dimainkan
  ...Object.fromEntries(['lcgc', 'mpv-besar', 'suv', 'boks'].map((n) => [`mobil-${n}`, { dekat: .006, jauh: .026, gerak: RODA4, cat: ['Paint'], ke: 'mobil' }])),
  // mobil pemadam: hanya muncul di malam kebakaran. menyala: lampu sirene, terpisah supaya bisa berkedip. gerak: pintu gulung lemari alat
  'mobil-damkar': { dekat: .01, gerak: ['RollingAL', 'RollingBL', 'RollingCL', 'RollingAR', 'RollingBR', 'RollingCR'], cat: [], ke: 'mobil', stiker: ['TulisanDepan', 'Damkar', 'Lencana', 'PlatH', 'Kaki', 'Belakang', 'Rescue', 'Darurat', 'Panel', 'Bordes'], menyala: ['StrobeMerah', 'StrobeBiru'] },
  // kendaraan dinas: ambulans dan mobil polisi yang parkir, motor patroli untuk polisi yang mengejar
  'mobil-ambulans': { dekat: .008, gerak: [], cat: [], ke: 'mobil', stiker: ['Ambulans', 'Darurat', 'Layanan', 'Siaga', 'Telepon', 'Bintang', 'BintangB', 'Perisai', 'Lencana', 'Monitor', 'BintangP', 'PlatA'], menyala: ['StrobeMerah', 'StrobeBiru'] },
  'mobil-polisi': { dekat: .008, gerak: [], cat: [], ke: 'mobil', stiker: ['Polisi', 'Patroli', 'PatroliB', 'Telepon', 'Lencana', 'PolisiT', 'Garis', 'GarisB', 'RadioP', 'SireneP', 'Peta', 'PlatB'], menyala: ['StrobeMerah', 'StrobeBiru'] },
  'motor-patroli': { dekat: .004, jauh: .02, gerak: RODA2, cat: [], stiker: ['Polisi', 'Lencana', 'Jam'], menyala: ['StrobeMerah', 'StrobeBiru'], ke: 'motor' },
  // bis: berkas terpisah di folder bis/, diunduh sesudah gamenya bisa dimainkan. stiker: gambar yang ikut dibawa; yang lain dibuang
  'bus-putih': { dekat: .008, jauh: .05, cat: [], stiker: ['Name', 'Big', 'Mark', 'MarkD', 'Stripe', 'PlateY'], buang: ['Tour'], ke: 'bis' },
  'bus-kuning': { dekat: .008, jauh: .05, cat: [], stiker: ['Name', 'Big', 'Tour', 'PlateY'], ke: 'bis' },
  ...Object.fromEntries([['angkot-biru', ['Word', 'Small', 'Sticker', 'PlateY']], ['angkot-merah', ['Word', 'Route', 'Rear', 'Emblem', 'Flash', 'PlateY']]].map(([n, stiker]) => [n, { dekat: .006, jauh: .03, cat: [], stiker, ke: 'bis' }])),
  ...Object.fromEntries([['bak', ['Stripe', 'Tulisan', 'PlateB']], ['terpal', ['PlateB', 'Canvas']], ['warung', ['PlateB', 'BoxA', 'BoxB', 'BoxC']]].map(([n, stiker]) => [`pikap-${n}`, { dekat: .006, jauh: .03, cat: [], stiker, ke: 'bis' }])),
};
const RATA = { Plate: [.72, .72, .7], PlateB: [.02, .02, .02], PlateW: [.72, .72, .7], Gauges: [.03, .03, .03], Radio: [.03, .03, .03], Wood: [.2, .075, .03] };   // pengganti gambar kecil
// Lampu menyala lewat kanal alfa warna titiknya: 1 berarti tidak menyala, makin kecil makin terang (lihat POLOS di src/props.js)
const nyalaBahan = (m) => { const e = m.emissiveFactor; if (!e || !Math.max(...e) || /Screen|Gauges/.test(m.name)) return 0; return e[0] > e[1] * 3 ? (e[1] / e[0] > .15 ? .12 : .9) : .35; };
const PELAT = /^Plate[BWY]?$/;      // pelat nomor: gambarnya dari game, supaya nomornya berbeda-beda
const KACA_JAUH = [.035, .04, .05], DALAM = /^(Seat|Gauges|Radio|Light)$/;

const [, , asal, hanya] = process.argv, tujuan = new URL('../vendor/kendaraan/', import.meta.url);
await mkdir(tujuan, { recursive: true }); for (const f of ['bis', 'motor', 'mobil', 'dijual']) await mkdir(new URL(`../../${f}/`, tujuan), { recursive: true });

function kelompok(m, aturan, jauh) {
  if (aturan.menyala?.includes(m.name)) return m.name;
  if (PELAT.test(m.name) && !aturan.stiker) return jauh ? 'licin' : 'pelat';
  if (nyalaBahan(m)) return 'licin';
  if (jauh && aturan.ke === 'motor' && !aturan.cat.includes(m.name)) return 'licin';      // dua kali gambar saja per model
  const p = m.pbrMetallicRoughness ?? {}, M = p.metallicFactor ?? 1, R = p.roughnessFactor ?? 1;
  if (aturan.cat.includes(m.name)) return 'cat';
  if (m.alphaMode === 'BLEND') return jauh ? 'licin' : 'kaca';
  return M > .5 ? 'logam' : R < .46 ? 'licin' : 'kasar';
}

function tulis(simpul, extras, gambar) {
  const j = { asset: { version: '2.0', generator: 'simulator-game tools/ambil-kendaraan.mjs' }, extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'], scene: 0, scenes: [{ nodes: [0] }], nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [] }, potong = []; let panjang = 0, segitiga = 0;
  const view = (d, target, langkah) => { const b = Buffer.from(d.buffer ?? d, d.byteOffset, d.byteLength); potong.push(b, Buffer.alloc(-b.length & 3)); j.bufferViews.push({ buffer: 0, byteOffset: panjang, byteLength: b.length, ...(target && { target }), ...(langkah && { byteStride: langkah }) }); panjang += b.length + (-b.length & 3); return j.bufferViews.length - 1; };
  const acc = (d, type, componentType, count, lain) => { j.accessors.push({ bufferView: view(d, type === 'SCALAR' ? 34963 : 34962, lain?.langkah), componentType, count, type, ...lain?.isi }); return j.accessors.length - 1; };
  const bahan = new Map(), untuk = (nama) => { if (!bahan.has(nama)) { bahan.set(nama, j.materials.length); const m = { name: nama, pbrMetallicRoughness: {} }; if (nama === 'kaca') m.alphaMode = 'BLEND'; if (gambar?.[nama]) { j.images ??= []; j.textures ??= []; j.images.push({ mimeType: gambar[nama].mime ?? 'image/jpeg', bufferView: view(gambar[nama]) }); if (gambar[nama].mime === 'image/png') m.alphaMode = 'BLEND'; j.textures.push({ source: j.images.length - 1 }); m.pbrMetallicRoughness = { baseColorTexture: { index: j.textures.length - 1 }, metallicFactor: 0, roughnessFactor: .55 }; } j.materials.push(m); } return bahan.get(nama); };
  const pasang = (s) => {
    const n = { name: s.nama, ...(s.t && { translation: s.t }), ...(s.r && { rotation: s.r }), ...(s.extras && { extras: s.extras }) }, i = j.nodes.push(n) - 1, anak = [];
    if (s.isi?.size) {
      const prim = [], skala = Math.min(8192, Math.floor(32767 / Math.max(...[...s.isi.values()].map((b) => b.pos.reduce((a, x) => Math.max(a, Math.abs(x)), 0)))));      // angka 16 bit: bagian yang lebih dari 4 meter dari titik asalnya butuh skala lebih kecil
      for (const [nama, b] of s.isi) {
        const N = b.pos.length / 3; if (!b.idx.length) continue; segitiga += b.idx.length / 3;
        const p = new Int16Array(N * 4), no = new Int8Array(N * 4), w = new Uint16Array(N * 4).fill(65535), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
        for (let k = 0; k < N; k++) for (let q = 0; q < 3; q++) { const v = p[k * 4 + q] = Math.round(b.pos[k * 3 + q] * skala); lo[q] = Math.min(lo[q], v); hi[q] = Math.max(hi[q], v); no[k * 4 + q] = Math.round(b.nor[k * 3 + q] * 127); w[k * 4 + q] = Math.round(Math.min(1, Math.max(0, b.war[k * 3 + q])) * 1023) * 64; w[k * 4 + 3] = 65535 * (1 - (b.nyala?.[k] ?? 0)); }
        const at = { POSITION: acc(p, 'VEC3', 5122, N, { langkah: 8, isi: { min: lo, max: hi } }), NORMAL: acc(no, 'VEC3', 5120, N, { langkah: 4, isi: { normalized: true } }) };
        at.COLOR_0 = acc(w, 'VEC4', 5123, N, { isi: { normalized: true } });
        if (b.uv) at.TEXCOORD_0 = acc(new Float32Array(b.uv), 'VEC2', 5126, N);
        const besar = N > 65535; prim.push({ attributes: at, indices: acc(besar ? new Uint32Array(b.idx) : new Uint16Array(b.idx), 'SCALAR', besar ? 5125 : 5123, b.idx.length), material: untuk(nama) });
      }
      if (prim.length) { j.meshes.push({ primitives: prim }); anak.push(j.nodes.push({ mesh: j.meshes.length - 1, scale: [1 / skala, 1 / skala, 1 / skala] }) - 1); }
    }
    for (const a of s.anak ?? []) anak.push(pasang(a)); if (anak.length) n.children = anak; return i;
  };
  pasang({ ...simpul, extras }); j.buffers = [{ byteLength: panjang }];
  let t = Buffer.from(JSON.stringify(j)); t = Buffer.concat([t, Buffer.alloc(-t.length & 3, 32)]);
  const isi = Buffer.concat(potong), kepala = Buffer.alloc(20), kepala2 = Buffer.alloc(8); kepala.write('glTF'); kepala.writeUInt32LE(2, 4); kepala.writeUInt32LE(28 + t.length + isi.length, 8); kepala.writeUInt32LE(t.length, 12); kepala.write('JSON', 16); kepala2.writeUInt32LE(isi.length); kepala2.write('BIN\0', 4);
  return [Buffer.concat([kepala, t, kepala2, isi]), segitiga];
}

for (const [nama, aturan] of Object.entries(DAFTAR)) {
  if (hanya && (DAFTAR[hanya] ? nama !== hanya : !nama.startsWith(hanya))) continue; const { j, baca, gambar, mime } = buka(await readFile(`${asal}/${nama}.glb`));
  const rata = {}; if (/^(motor|dijual)$/.test(aturan.ke) || nama.startsWith('pikap')) for (const b of j.materials) { const t = b.pbrMetallicRoughness?.baseColorTexture; if (t && !RATA[b.name]) rata[b.name] = (await sharp(gambar(j.textures[t.index].source)).stats()).channels.slice(0, 3).map((c, i) => (c.mean / 255) ** 2.2 * (b.pbrMetallicRoughness.baseColorFactor?.[i] ?? 1)); }      // gambar diganti warna rata-ratanya
  for (const jauh of aturan.jauh ? [false, true] : [false]) {
    const gerak = jauh ? [] : aturan.gerak ?? [], salah = jauh ? aturan.jauh : aturan.dekat, pics = {};
    const memuat = (i) => gerak.includes(j.nodes[i].name) || (j.nodes[i].children ?? []).some(memuat);     // bagian lain, seperti pintu, menyatu dengan badannya
    const telusur = (i, induk, M) => {
      const n = { ...j.nodes[i] }; if (aturan.putar?.[n.name]) n.rotation = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), aturan.putar[n.name]).toArray();      // pedal pas dengan kaki pengayuh
      const lokal = new Matrix4().compose(new Vector3(...(n.translation ?? [0, 0, 0])), new Quaternion(...(n.rotation ?? [0, 0, 0, 1])), new Vector3(...(n.scale ?? [1, 1, 1]))); let s = induk, m = new Matrix4().multiplyMatrices(M, lokal);
      if (!induk || (n.mesh === undefined && memuat(i))) { s = { nama: n.name, t: n.translation, r: n.rotation, isi: new Map(), anak: [] }; induk?.anak.push(s); m = new Matrix4(); }
      if (n.mesh !== undefined) for (const p of j.meshes[n.mesh].primitives) {
        const b = j.materials[p.material], pbr = b.pbrMetallicRoughness ?? {}, f = pbr.baseColorFactor ?? [1, 1, 1, 1]; if (jauh && DALAM.test(b.name) && /^(mobil|bus)/.test(nama)) continue; if (b.name === 'Lens' && f[3] < .3 && /^mobil/.test(nama)) continue; if (jauh && b.alphaMode === 'BLEND' && f[3] < .3) continue;
        if (aturan.buang?.includes(b.name) || jauh && aturan.stiker?.includes(b.name) && !/Name|Big|Stripe/.test(b.name)) continue;
        const stiker = aturan.stiker?.includes(b.name), batik = stiker || b.name === 'Batik' && !jauh, k = stiker ? `stiker-${b.name}` : batik ? 'gambar' : kelompok(b, aturan, jauh), P = baca(p.attributes.POSITION), N = baca(p.attributes.NORMAL), C = baca(p.attributes.COLOR_0), v = new Vector3();
        const warna = k === 'cat' ? [1, 1, 1] : stiker ? f : b.name === 'Batik' ? (batik ? [1, 1, 1] : [.24, .12, .06]) : RATA[b.name] ?? rata[b.name] ?? (b.alphaMode === 'BLEND' && jauh ? KACA_JAUH : f), pos = [], nor = [], war = []; if (batik) { const g = j.textures[pbr.baseColorTexture.index].source; pics[k] = Object.assign(gambar(g), { mime: mime(g) }); }
        for (let q = 0; q < P.n; q++) { v.fromArray(P.d, q * 3).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromArray(N.d, q * 3).transformDirection(m); nor.push(v.x, v.y, v.z); for (let w = 0; w < 3; w++) war.push(C.d[q * C.u + w] * warna[w]); }
        const r = ringkas({ pos, nor, war, uv: batik && baca(p.attributes.TEXCOORD_0).d, idx: p.indices === undefined ? Array.from({ length: P.n }, (_, q) => q) : [...baca(p.indices).d] }, stiker ? .002 : k === 'cat' && !jauh ? salah * .5 : salah, k === 'cat');      // cat paling kelihatan, jadi jangan sampai retak
        r.nyala = Array(r.pos.length / 3).fill(nyalaBahan(b));
        if (k === 'pelat') {      // satu gambar untuk depan dan satu untuk belakang, dibaca dari luar
          const kotak = {}; for (let q = 0; q < r.pos.length; q += 3) { const d = r.pos[q + 2] > 0, o = kotak[d] ??= [9, -9, 9, -9]; o[0] = Math.min(o[0], r.pos[q]); o[1] = Math.max(o[1], r.pos[q]); o[2] = Math.min(o[2], r.pos[q + 1]); o[3] = Math.max(o[3], r.pos[q + 1]); }
          r.uv = []; for (let q = 0; q < r.pos.length; q += 3) { const d = r.pos[q + 2] > 0, o = kotak[d], u = (r.pos[q] - o[0]) / (o[1] - o[0] || 1); r.uv.push(d ? u : 1 - u, (r.pos[q + 1] - o[2]) / (o[3] - o[2] || 1)); }
        }
        const isi = s.isi.get(k); if (!isi) s.isi.set(k, r); else { const g = isi.pos.length / 3; for (const a of ['pos', 'nor', 'war', 'uv', 'nyala']) for (const x of r[a] || []) isi[a].push(x); for (const x of r.idx) isi.idx.push(x + g); }
      }
      for (const a of n.children ?? []) telusur(a, s, m);
      return s;
    };
    const [data, n] = tulis(telusur(j.scenes[0].nodes[0], null, new Matrix4()), j.nodes[j.scenes[0].nodes[0]].extras, pics), berkas = nama + (jauh ? '_jauh' : '');
    await writeFile(new URL(`${aturan.ke ? `../../${aturan.ke}/` : ''}${berkas}.glb`, tujuan), data); console.log(berkas.padEnd(24), `${Math.round(data.length / 1024)} KB`, `${n} segitiga`);
  }
}
