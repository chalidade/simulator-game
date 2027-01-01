import * as THREE from 'three';
import { HP } from './perangkat.js';
import { sela } from './sela.js';

// Satu bangunan dari aset bisa tersusun dari 20 sampai 40 bahan, dan tiap bahan satu kali gambar. Prosesor laptop habis untuk itu, bukan kartu grafisnya.
// Di sini bagian yang hanya punya warna atau satu gambar biasa disatukan: gambarnya ditumpuk jadi lapisan-lapisan satu tekstur,
// dan tiap titik membawa nomor lapisan, kekasaran, kelogaman, dan urutannya sendiri.

const UKURAN = [128, 256, 512, 1024, 2048];
/** Bahan ini cukup diwakili gambar, kekasaran, dan kelogaman? Yang menyala, tembus pandang, atau punya shader sendiri tidak. */
export const bisaDipadatkan = (m) => m.isMeshStandardMaterial && !m.isMeshPhysicalMaterial && !m.transparent && !(m.alphaTest > 0) && !m.alphaMap && !m.normalMap && !m.bumpMap && !m.roughnessMap && !m.metalnessMap && !m.aoMap && !m.emissiveMap && !m.userData.malam && !(m.emissive.r + m.emissive.g + m.emissive.b > 0) && !Object.hasOwn(m, 'onBeforeCompile') && !Object.hasOwn(m, 'customProgramCacheKey');
/** Kelas ukuran lapisan untuk satu gambar: yang terkecil yang tidak mengurangi ketajamannya. */
export const kelasUkuran = (w, h) => UKURAN.find((u) => u >= Math.max(w, h)) ?? UKURAN.at(-1);
const ulangan = (t) => `${t.wrapS},${t.wrapT}`;

/** Kelompok bagian yang bisa jadi satu benda: [{ ukuran, isi: bagian[], gambar: Texture[] }]. Yang polos ikut kelompok terbesar dengan sisi yang sama. */
export function kelompokkan(bagian, terkecil = 0) {
  const per = new Map(), polos = []; for (const b of bagian) { const m = b.material; if (!bisaDipadatkan(m)) continue; if (!m.map) { polos.push(b); continue; } if (!m.map.image?.width || m.map.matrixAutoUpdate && (m.map.repeat.x !== 1 || m.map.repeat.y !== 1 || m.map.offset.x || m.map.offset.y || m.map.rotation)) continue;
    const u = Math.max(terkecil, kelasUkuran(m.map.image.width, m.map.image.height)), k = `${m.side}/${u}/${ulangan(m.map)}/${m.map.flipY}`; if (!per.has(k)) per.set(k, { sisi: m.side, ukuran: u, isi: [], gambar: [] }); const q = per.get(k); q.isi.push(b); if (!q.gambar.includes(m.map)) q.gambar.push(m.map); }
  const l = [...per.values()].sort((a, b) => b.isi.length - a.isi.length);
  for (const b of polos) { let q = l.find((x) => x.sisi === b.material.side); if (!q) l.push(q = { sisi: b.material.side, ukuran: 0, isi: [], gambar: [] }); q.isi.push(b); }
  return l.filter((q) => q.isi.length > 1);
}

/** Satu bentuk dari semua bagian. urutan(b): yang lebih besar digambar di atas bidang yang sama, pengganti polygonOffset. */
export async function satukanBentuk(isi, gambar, urutan = () => 0, istirahat = sela) {
  const nt = isi.reduce((n, b) => n + b.geometry.attributes.position.count, 0), ni = isi.reduce((n, b) => n + (b.geometry.index ?? b.geometry.attributes.position).count, 0);
  const pos = new Float32Array(nt * 3), nor = new Float32Array(nt * 3), uv = new Float32Array(nt * 2), warna = new Float32Array(nt * 3), rupa = new Float32Array(nt * 4), idx = new (nt > 65535 ? Uint32Array : Uint16Array)(ni), V = new THREE.Vector3(), N = new THREE.Matrix3(); let n = 0, k = 0, mulai = performance.now();
  for (const b of isi) {
    const { geometry: g, material: m, matrix: M } = b, { position: p, normal: no, uv: t, color: c } = g.attributes, awal = k, balik = M && M.determinant() < 0, lapis = m.map ? gambar.indexOf(m.map) : -1, u = urutan(b); if (M) N.getNormalMatrix(M);
    if (g.index) for (let i = 0; i < g.index.count; i++) idx[k++] = g.index.getX(i) + n; else for (let i = 0; i < p.count; i++) idx[k++] = i + n;
    if (balik) for (let i = awal; i < k; i += 3) { const s = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = s; }
    for (let i = 0; i < p.count; i++, n++) {
      V.fromBufferAttribute(p, i); if (M) V.applyMatrix4(M); pos[n * 3] = V.x; pos[n * 3 + 1] = V.y; pos[n * 3 + 2] = V.z;
      if (no) { V.fromBufferAttribute(no, i); if (M) V.applyMatrix3(N); V.normalize(); } else V.set(0, 1, 0); nor[n * 3] = V.x; nor[n * 3 + 1] = V.y; nor[n * 3 + 2] = V.z;
      if (t) { uv[n * 2] = t.getX(i); uv[n * 2 + 1] = t.getY(i); }
      const w = m.vertexColors && c; warna[n * 3] = m.color.r * (w ? c.getX(i) : 1); warna[n * 3 + 1] = m.color.g * (w ? c.getY(i) : 1); warna[n * 3 + 2] = m.color.b * (w ? c.getZ(i) : 1);
      rupa[n * 4] = lapis; rupa[n * 4 + 1] = m.roughness; rupa[n * 4 + 2] = m.metalness; rupa[n * 4 + 3] = u;
      if (n % 512 === 0 && performance.now() - mulai > 3) { await istirahat(); mulai = performance.now(); }      // sedikit demi sedikit, supaya permainan tidak berhenti
    }
  }
  const g = new THREE.BufferGeometry(); for (const [nama, a, s] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', warna, 3], ['rupa', rupa, 4]]) g.setAttribute(nama, new THREE.BufferAttribute(a, s)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}

/** cuaca: memasang shader bekas cuaca lebih dulu. berwarna: salinannya punya warna sendiri, hanya untuk titik yang `cat`-nya di atas nol. */
function bahanPadat(sisi, lapisan, cuaca = null, berwarna = false) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: sisi, roughness: 1, metalness: 1, envMapIntensity: .9 }), G = !!lapisan; m.name = 'Padat'; m.userData.lapisan = lapisan; cuaca?.(m); const lama = cuaca && m.onBeforeCompile, kunci = `padat-${G}-${berwarna}${cuaca ? `-${m.customProgramCacheKey()}` : ''}`;
  m.onBeforeCompile = (s, r) => {
    lama?.(s, r); if (berwarna) s.vertexShader = `attribute float cat;\n${s.vertexShader.replace('#include <color_vertex>', THREE.ShaderChunk.color_vertex.replace('vColor.rgb *= instanceColor.rgb;', 'vColor.rgb *= cat > 0. ? instanceColor.rgb * cat : vec3(1.);'))}`;
    if (G) s.uniforms.lapisan = { value: lapisan };
    s.vertexShader = `attribute vec4 rupa;varying vec3 vRupa;varying vec2 vUvPadat;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRupa = rupa.xyz; vUvPadat = uv;').replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.z -= rupa.w * 9.5e-7 * gl_Position.w;');
    s.fragmentShader = `${G ? 'uniform highp sampler2DArray lapisan;\n' : ''}varying vec3 vRupa;varying vec2 vUvPadat;\n${s.fragmentShader}`
      .replace('#include <map_fragment>', G ? 'diffuseColor.rgb *= mix(vec3(1.), texture(lapisan, vec3(vUvPadat, max(0., floor(vRupa.x + .5)))).rgb, step(-.5, vRupa.x));' : '')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor *= vRupa.y;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= vRupa.z;');
  };
  m.customProgramCacheKey = () => kunci; return m;
}

/** Tumpuk gambar-gambar ini jadi satu tekstur, satu lapisan tiap kali supaya tidak tersendat. */
async function tumpuk(renderer, gambar, ukuran, giliran = sela) {
  const t = new THREE.DataArrayTexture(null, ukuran, ukuran, gambar.length), a = gambar[0]; Object.assign(t, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, colorSpace: THREE.SRGBColorSpace, wrapS: a.wrapS, wrapT: a.wrapT, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4 }); t.flipY = false;
  t.source.dataReady = false; t.needsUpdate = true; renderer.initTexture(t);      // tempatnya saja, isinya menyusul
  for (const [i, g] of gambar.entries()) {
    const b = await createImageBitmap(!g.flipY && g.source.berkas || g.image, { resizeWidth: ukuran, resizeHeight: ukuran, resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: g.flipY ? 'flipY' : 'none' }), s = new THREE.Texture(b); await giliran(); t.generateMipmaps = i === gambar.length - 1;
    renderer.copyTextureToTexture(s, t, null, new THREE.Vector3(0, 0, i)); b.close();
  }
  return t;
}

/**
 * Padatkan bagian { geometry, material, matrix? } satu bangunan. Bagian yang tidak bisa disatukan dikembalikan apa adanya.
 * terkecil: gambar yang lebih kecil dari ini dibesarkan, supaya kelompoknya lebih sedikit.
 * Bentuk dan gambar aslinya tidak dihapus di sini. Kalau gagal, bagian aslinya yang dipakai.
 */
export async function padatkan(renderer, bagian, terkecil = 0, giliran = sela) {
  if (typeof createImageBitmap !== 'function') return bagian; const jadi = [], sudah = new Set(), urutan = (b) => (b.material.polygonOffset ? -b.material.polygonOffsetUnits / 8 : 0);
  try {
    for (const q of kelompokkan(bagian, terkecil)) {
      const lapisan = q.gambar.length ? await tumpuk(renderer, q.gambar, q.ukuran, giliran) : null, material = bahanPadat(q.sisi, lapisan); jadi.push({ geometry: null, material, matrix: new THREE.Matrix4(), padat: true });
      jadi.at(-1).geometry = await satukanBentuk(q.isi, q.gambar, urutan, giliran); for (const b of q.isi) sudah.add(b);
    }
  } catch (e) { console.warn('bagian bangunan tidak jadi disatukan:', e); for (const b of jadi) lepasPadat(b); return bagian; }
  return [...jadi, ...bagian.filter((b) => !sudah.has(b))];
}
/**
 * Padatkan bagian rumah yang tembok, atap, dan kayunya punya bekas cuaca sendiri (CUACA_GANG, CUACA_KOTA di bahan.js): satu benda untuk tiap jenis bekasnya.
 * bagian: { geometry, material, matrix?, cat? }. cat: bagian warna salinannya (instanceColor) yang dipakai, 0 untuk yang bukan tembok bercat; null kalau tidak ada salinan.
 * Mengembalikan { geometry, material, matrix, isi: [{ bagian, dari }] }; `dari` nomor titik pertamanya. Yang tidak bisa disatukan berisi dirinya sendiri.
 */
export async function padatkanCuaca(renderer, bagian, { jenis, pasang }, terkecil = 0, giliran = sela) {
  const sendiri = (b) => ({ ...b, material: pasang(b.material), isi: [{ bagian: b, dari: 0 }] }); if (typeof createImageBitmap !== 'function') return bagian.map(sendiri); const jadi = [], sudah = new Set(), per = new Map(), berwarna = bagian.some((b) => b.cat !== undefined);
  for (const b of bagian) { if (b.material.name === 'Kaca') continue; /* menyala sendiri di malam hari */ const k = jenis(b.material); if (!per.has(k)) per.set(k, []); per.get(k).push(b); }
  try {
    for (const [k, l] of per) for (const q of kelompokkan(l, terkecil)) {
      const material = bahanPadat(q.sisi, q.gambar.length ? await tumpuk(renderer, q.gambar, q.ukuran, giliran) : null, k ? (m) => pasang(m, k) : null, berwarna), b = { geometry: null, material, matrix: new THREE.Matrix4(), padat: true, isi: [] }; jadi.push(b);
      b.geometry = await satukanBentuk(q.isi, q.gambar, (x) => (x.material.polygonOffset ? -x.material.polygonOffsetUnits / 8 : 0), giliran); let dari = 0; const cat = berwarna && new Float32Array(b.geometry.attributes.position.count);
      for (const x of q.isi) { const n = x.geometry.attributes.position.count; b.isi.push({ bagian: x, dari }); cat && cat.fill(x.cat ?? 0, dari, dari + n); dari += n; sudah.add(x); } if (cat) b.geometry.setAttribute('cat', new THREE.BufferAttribute(cat, 1));
    }
  } catch (e) { console.warn('bagian rumah tidak jadi disatukan:', e); for (const b of jadi) lepasPadat(b); return bagian.map(sendiri); }
  return [...jadi, ...bagian.filter((b) => !sudah.has(b)).map(sendiri)];
}
/** Seperti padatkan, untuk beberapa tempat yang memakai bahan yang sama: teksturnya satu, bentuknya satu per tempat. Mengembalikan daftar bagian per tempat. */
export async function padatkanPetak(renderer, petak, terkecil = 0) {
  if (typeof createImageBitmap !== 'function') return petak; const hasil = petak.map(() => []), sudah = new Set(), jadi = [];
  try {
    for (const q of kelompokkan(petak.flat(), terkecil)) {
      const material = bahanPadat(q.sisi, q.gambar.length ? await tumpuk(renderer, q.gambar, q.ukuran) : null); jadi.push({ material });
      for (const [i, l] of petak.entries()) { const isi = l.filter((b) => q.isi.includes(b)); if (!isi.length) continue; hasil[i].push({ geometry: await satukanBentuk(isi, q.gambar), material, padat: true }); for (const b of isi) sudah.add(b); }
    }
  } catch (e) { console.warn('tanaman tidak jadi disatukan:', e); for (const b of jadi) lepasPadat(b); return petak; }
  return hasil.map((l, i) => [...l, ...petak[i].filter((b) => !sudah.has(b))]);
}
export function lepasPadat({ geometry, material }) { geometry?.dispose(); material.userData.lapisan?.dispose(); material.dispose(); }
