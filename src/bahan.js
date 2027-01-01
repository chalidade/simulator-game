import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { titipBasah } from './lensa.js';
import { ambil } from './loader.js';
import { HP } from './perangkat.js';
import { GAMBAR } from './muka-rumah.js';
import { pembuatBayangan } from './bayangan.js';

// Bahan bangunan bersama: permukaan yang digambar sendiri, penggabung bentuk, dan papan tulisan.

let seed = 11;
export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const v = seed / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
export const benihkan = (n) => { seed = n; };
export const pick = (a) => a[Math.floor(rnd(a.length))];
export const makeCanvas = (w, h = w) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d')]; };
export const texture = (c, repeat) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

const RINCI = HP ? 512 : 1024;      // ukuran gambar permukaan buatan sendiri

// ---- surfaces: greyscale detail, tinted by vertex colour ---------------------
// gambar permukaan memakai pengacaknya sendiri, supaya mengubah gambar tidak menggeser letak rumah dan pohon
let benih = 7;
export const acak = (a = 1, b) => { benih = (benih * 16807) % 2147483647; const v = benih / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
/** Noda lembut yang menyambung di tepi gambar. */
function noda(g, n, r0, r1, warna, a0, a1) {
  for (let i = 0; i < n; i++) {
    const x = acak(512), y = acak(512), r = acak(r0, r1), a = acak(a0, a1);
    for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) {
      if (x + dx + r < 0 || x + dx - r > 512 || y + dy + r < 0 || y + dy - r > 512) continue;
      const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); q.addColorStop(0, `rgba(${warna},${a})`); q.addColorStop(1, `rgba(${warna},0)`); g.fillStyle = q; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
    }
  }
}
/** Retak rambut yang berbelok pelan. */
function retak(g, x, y, arah, n, warna) {
  g.strokeStyle = warna; for (let k = 0; k < n; k++) { g.lineWidth = .8 * (1 - k / n) + .25; g.beginPath(); g.moveTo(x, y); arah += acak(-.55, .55); g.lineTo(x += Math.cos(arah) * acak(4, 11), y += Math.sin(arah) * acak(4, 11)); g.stroke(); }
}
/** Celah antar ubin: gelap di tengah, kotor di sekitarnya. */
function sambungan(g, n, kuat = 1) {
  for (const [w, warna] of [[4, `rgba(60,53,43,${.18 * kuat})`], [1.5, `rgba(45,40,33,${.75 * kuat})`]]) { g.strokeStyle = warna; g.lineWidth = w; for (let i = 0; i <= n; i++) { const p = i * 512 / n; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.moveTo(0, p); g.lineTo(512, p); g.stroke(); } }
}
function speckle(g, n, lo, hi, a, size = 3) { for (let i = 0; i < n; i++) { const v = Math.floor(acak(lo, hi)); g.fillStyle = `rgba(${v},${v},${v},${a})`; g.fillRect(acak(512), acak(512), acak(1, size), acak(1, size)); } }
const DRAW = {
  plaster(g) {
    g.fillStyle = '#ececec'; g.fillRect(0, 0, 512, 512); speckle(g, 6000, 200, 255, .22); noda(g, 40, 30, 110, '120,112,100', .01, .06);
    for (let i = 0; i < 3; i++) retak(g, acak(512), acak(512), 1.3, 14, 'rgba(84,78,70,.3)');
  },
  brick(g) {
    g.fillStyle = '#b9b3aa'; g.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 16; r++) for (let c = -1; c < 8; c++) { const v = acak(175, 250); g.fillStyle = `rgb(${v},${v * .97},${v * .94})`; g.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); }
    speckle(g, 4000, 90, 255, .15);
  },
  ground(g) {
    g.fillStyle = '#d9d9d9'; g.fillRect(0, 0, 512, 512); speckle(g, 16000, 130, 255, .26); noda(g, 46, 14, 80, '70,64,55', .02, .1);
    sambungan(g, 2, .55);
    for (let i = 0; i < 3; i++) retak(g, acak(512), acak(512), acak(6.3), 16, 'rgba(70,65,58,.45)');
  },
  /** Trotoar: ubin beton 50 cm seperti di demo character-3d. */
  paving(g) {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `hsl(${32 + acak(8)} ${5 + acak(5)}% ${79 + acak(13)}%)`; g.fillRect(i * 64, j * 64, 64, 64); }
    noda(g, 90, 15, 80, '60,52,42', .02, .08); speckle(g, 5000, 120, 255, .16); sambungan(g, 8);
  },
  zinc(g) {
    for (let x = 0; x < 512; x++) { const v = 175 + 70 * Math.sin(x / 512 * Math.PI * 2 * 12); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, 512); }
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(150,82,40,${acak(.08, .35)})`; g.fillRect(acak(512), acak(512), acak(6, 50), acak(30, 200)); }
  },
  wood(g) {
    g.fillStyle = '#e2e2e2'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 500; i++) { const v = acak(130, 245); g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(acak(512), 0, acak(1, 4), 512); }
    g.fillStyle = 'rgba(50,40,30,.6)'; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 3, 512);
  },
  genteng(g) {
    g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) { const v = acak(180, 245), q = g.createLinearGradient(c * 32, 0, c * 32 + 32, 0); q.addColorStop(0, `rgb(${v * .6},${v * .6},${v * .6})`); q.addColorStop(.5, `rgb(${v},${v},${v})`); q.addColorStop(1, `rgb(${v * .7},${v * .7},${v * .7})`); g.fillStyle = q; g.fillRect(c * 32, r * 32, 32, 28); }
  },
  rumput(g) {
    g.fillStyle = '#a8a89a'; g.fillRect(0, 0, 512, 512); noda(g, 40, 15, 70, '96,80,52', .05, .22);
    for (let i = 0; i < 9000; i++) { const v = acak(90, 255), x = acak(512), y = acak(512); g.strokeStyle = `rgba(${v * .96},${v},${v * .8},.55)`; g.lineWidth = acak(.7, 1.8); g.beginPath(); g.moveTo(x, y); g.lineTo(x + acak(-5, 5), y - acak(3, 11)); g.stroke(); }
  },
  aspal(g) {
    g.fillStyle = '#c4c4c4'; g.fillRect(0, 0, 512, 512); speckle(g, 26000, 120, 235, .4, 2); noda(g, 30, 20, 90, '60,58,55', .02, .09);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,252,244,${acak(.2, .6)})`; g.fillRect(acak(512), acak(512), 1, 1); }
    for (let i = 0; i < 2; i++) retak(g, acak(512), acak(512), acak(6.3), 22, 'rgba(40,40,42,.5)');
  },
  tile(g) {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = acak(222, 250); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i * 64, j * 64, 64, 64); }
    g.strokeStyle = 'rgba(100,95,90,.8)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
  },
};
Object.assign(DRAW, GAMBAR);
const GRAIN = { rolling: .06, gelombang: .06, bukaan: .03, jendela: .03, isi: .03, ground: .17, paving: .16, aspal: .2, plaster: .1, tile: .03, zinc: .06 }, BUMP = { rolling: 4, gelombang: 5, bukaan: 1, ground: 1.4, paving: 1.6, aspal: 1.6, rumput: 2.5, plaster: 1.2, brick: 3, zinc: 4, wood: 1.5, tile: 1 };
/** Fine sand in the surface, so it holds up when the camera is close. */
function grain(g, amount) {
  const im = g.getImageData(0, 0, RINCI, RINCI), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const k = 1 + (acak() + acak() - 1) * amount - (acak() < .01 ? amount : 0); d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; }
  g.putImageData(im, 0, 0);
}
const SCALE = { genteng: 2.4, aspal: 5, rumput: 3, plaster: 2.6, brick: 1.7, ground: 3, paving: 4, zinc: 2, wood: 1.6, tile: 1.6 };

// ---- cuaca: bekas hujan, debu, dan cat terkelupas, dihitung dari letak di dunia supaya tidak ada dinding yang kembar ----
let bintik;
export function gambarBintik() {
  if (bintik) return bintik; const n = 256, v = new Float32Array(n * n);
  for (const [k, a] of [[4, .5], [8, .3], [16, .2], [32, .12], [64, .08]]) {
    const kisi = Float32Array.from({ length: k * k }, () => acak()), h = (t) => t * t * (3 - 2 * t);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * k, w = y / n * k, i = Math.floor(u), j = Math.floor(w), p = h(u - i), q = h(w - j), at = (c, d) => kisi[(d % k) * k + c % k]; v[y * n + x] += a * ((at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q); }
  }
  let lo = 9, hi = 0; for (const x of v) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
  const d = new Uint8Array(n * n * 4); v.forEach((x, i) => d.fill(255 * (x - lo) / (hi - lo), i * 4, i * 4 + 4));
  bintik = new THREE.DataTexture(d, n, n); bintik.wrapS = bintik.wrapT = THREE.RepeatWrapping; bintik.magFilter = THREE.LinearFilter; bintik.minFilter = THREE.LinearMipmapLinearFilter; bintik.generateMipmaps = true; bintik.needsUpdate = true; return bintik;
}
let retakan;
/** Pola retak, dihitung sekali. R: jarak ke retak rapat seperti kulit buaya; G: jarak ke retak panjang; B: butir kerikil. Nol tepat di retaknya. */
export function gambarRetak() {
  if (retakan) return retakan; const n = HP ? 256 : 512, d = new Uint8Array(n * n * 4).fill(255);
  const sel = (k, bidang, isi) => {
    const px = new Float32Array(k * k), py = new Float32Array(k * k); for (let i = 0; i < k * k; i++) { px[i] = acak(.1, .9); py[i] = acak(.1, .9); }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n * k, v = y / n * k, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9, ax = 0, ay = 0, bx = 0, by = 0;
      for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const c = ((j + q + k) % k) * k + (i + p + k) % k, dx = i + p + px[c] - u, dy = j + q + py[c] - v, r = dx * dx + dy * dy; if (r < a) { b = a; bx = ax; by = ay; a = r; ax = dx; ay = dy; } else if (r < b) { b = r; bx = dx; by = dy; } }
      const l = Math.hypot(bx - ax, by - ay) || 1; d[(y * n + x) * 4 + bidang] = 255 * Math.min(1, isi(Math.sqrt(a), (b - a) / (2 * l)));      // (b - a) / 2l: jarak sebenarnya ke garis batas dua sel
    }
  };
  sel(12, 0, (a, t) => t * 4); sel(3, 1, (a, t) => t * 4); sel(HP ? 24 : 44, 2, (a) => 1 - a * 1.3);
  retakan = new THREE.DataTexture(d, n, n); retakan.wrapS = retakan.wrapT = THREE.RepeatWrapping; retakan.magFilter = THREE.LinearFilter; retakan.minFilter = THREE.LinearMipmapLinearFilter; retakan.generateMipmaps = true; retakan.anisotropy = 8; retakan.needsUpdate = true; return retakan;
}
// Aspal lapuk: retak panjang, bercak retak rapat, dan di tengah bercak yang parah lapisan atasnya lepas. Reliefnya di TINGGI.aspal, polanya harus sama
const ASPAL_RETAK = `{ vec2 w = vP.xz + (vec2(texture2D(bintik, vP.xz * .23).r, texture2D(bintik, vP.zx * .19).r) - .5) * .7; vec3 r = texture2D(retakan, w * .4).rgb; float p = texture2D(retakan, w * .17 + .3).g, b = texture2D(bintik, vP.xz * .043 + .71).r + (texture2D(bintik, vP.zx * .31).r - .5) * .16;
  float rapat = smoothstep(.54, .66, b), lepas = smoothstep(.745, .76, b + (r.r - .5) * .03), garis = max(smoothstep(.17, .03, r.r) * rapat, smoothstep(.05, .008, p) * smoothstep(.38, .56, texture2D(bintik, vP.zx * .027 + .2).r)) * (1. - lepas);
  diffuseColor.rgb *= (1. - .68 * garis) * mix(1., .86, rapat); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.115, .108, .098) * (.55 + .75 * texture2D(retakan, vP.xz * 1.1).b), lepas * .85); diffuseColor.rgb *= 1. - .5 * lepas * (1. - smoothstep(.76, .8, b));
  #if PERMUKAAN > 2
    float batu = texture2D(retakan, vP.xz * 2.3).b, halus = texture2D(retakan, vP.zx * 5.1).b; diffuseColor.rgb *= .8 + .3 * batu + .14 * halus;
  #endif
}`;
const LANTAI_RETAK = `if (vQ.y > .5) { vec2 w = vP.xz + (texture2D(bintik, vP.xz * .29).rg - .5) * .4; float garis = smoothstep(.045, .008, texture2D(retakan, w * .21 + .6).g) * smoothstep(.5, .66, texture2D(bintik, vP.zx * .057 + .4).r); diffuseColor.rgb *= 1. - .55 * garis; }`;
/** Tembok: retak rambut, kucuran air dari atas, plester yang tidak rata, dan di tingkat tertinggi plesternya lepas sampai batanya kelihatan. Memakai h, m, s, k dari DINDING. */
const TEMBOK_RETAK = `{ float garis = smoothstep(.05, .008, texture2D(retakan, vec2(h + (k - .5) * .5, vP.y + (m - .5) * .6) * .19 + vP.x * .003).g) * smoothstep(.46, .62, m), kucur = smoothstep(.5, .85, texture2D(bintik, vec2(h * 1.3, vP.y * .021 + h * .01)).r) * smoothstep(.35, .7, texture2D(bintik, vec2(h * .09 + .4, vP.y * .12)).r);
  diffuseColor.rgb *= (1. - .5 * garis) * mix(vec3(1.), vec3(.68, .65, .6), kucur * .7);
}`;
const BATA = `
  #if PERMUKAAN > 2
  if (vP.x < 250. && !(vP.x < -1.78 && vP.x > -5. && vP.z < -23. && vP.z > -31.5)) { float a = texture2D(bintik, vec2(h * .11 + vP.x * .02, vP.y * .13 + .55)).r + (k - .5) * .22, buka = smoothstep(.72, .728, a) * smoothstep(4.2, 2.2, vP.y);
    vec2 b = vec2(h / .23, vP.y / .078); b.x += .5 * mod(floor(b.y), 2.); vec2 f = abs(fract(b) - .5); float nat = max(smoothstep(.44, .475, f.x), smoothstep(.37, .45, f.y)), acakan = fract(sin(dot(floor(b), vec2(12.99, 78.23))) * 4375.85);
    vec3 bata = mix(vec3(.3, .115, .065) * (.6 + .75 * acakan) * (.75 + .5 * k), vec3(.3, .275, .24), nat); diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .35 * smoothstep(.69, .72, a) * smoothstep(4.2, 2.2, vP.y)), bata, buka);  }
  #endif`;
// Tinggi permukaan dalam meter di titik p (lantai: x, z; tembok: datar, tegak) dengan pola yang sama dengan warnanya. l: tingkat mip untuk skala 1
const TINGGI = {
  aspal: `float tinggiDi(vec2 p, float l) { vec2 q = p.yx, w = p + (vec2(textureLod(bintik, p * .23, l - 2.1).r, textureLod(bintik, q * .19, l - 2.4).r) - .5) * .7; vec2 r = vec2(textureLod(retakan, w * .4, l - 1.3).r, textureLod(retakan, w * .17 + .3, l - 2.5).g);
    float b = textureLod(bintik, p * .043 + .71, 0.).r + (textureLod(bintik, q * .31, l - 1.7).r - .5) * .16, lepas = smoothstep(.73, .775, b + (r.x - .5) * .03), garis = max(smoothstep(.22, .0, r.x) * smoothstep(.54, .66, b), smoothstep(.07, .0, r.y) * smoothstep(.38, .56, textureLod(bintik, q * .027 + .2, 0.).r)) * (1. - lepas), t = -garis * .0032 - lepas * .008;
    #if PERMUKAAN > 2
      t += textureLod(retakan, p * 2.3, l + 1.2).b * .0022;
    #endif
    if (vP.y < -.16) t = textureLod(retakan, p * 1.15, l).b * .02;      // kerikil di dasar lubang
    return t; }`,
  lantai: `float tinggiDi(vec2 p, float l) { vec2 w = p + (vec2(textureLod(bintik, p * .29, l - 1.8).r) - .5) * .4; return -.005 * smoothstep(.06, .0, textureLod(retakan, w * .21 + .6, l - 2.2).g) * smoothstep(.5, .66, textureLod(bintik, p.yx * .057 + .4, 0.).r); }`,
  tembok: `float tinggiDi(vec2 p, float l) { return textureLod(bintik, p * .9, l).r * .014 + textureLod(bintik, p.yx * 5.3, l + 2.4).r * .0025; }`,
};
/** Relief: kemiringan TINGGI dihitung dari tiga titik, bukan dari selisih antar titik gambar yang hasilnya kotak-kotak. Hanya yang dekat. */
const TIMBUL = `
  #if defined(CUACA) && PERMUKAAN > 1
  { bool datar = vQ.y > .5; vec2 p = datar ? vP.xz : vec2(vQ.x > .5 ? vP.z : vP.x, vP.y), f = fwidth(p); float lebar = max(f.x, f.y), jauh = smoothstep(34., 14., length(vViewPosition)), e = max(.006, lebar), l = log2(max(lebar * ${HP ? 256 : 512}., 1e-4));
    if (jauh > 0. && TEMPAT) { float a = tinggiDi(p, l); vec2 g = clamp((vec2(tinggiDi(p + vec2(e, 0.), l), tinggiDi(p + vec2(0., e), l)) - a) / e, -.42, .42) * jauh;
      normal = normalize(normal - mat3(viewMatrix) * (datar ? vec3(g.x, 0., g.y) : vec3(vQ.x > .5 ? 0. : g.x, g.y, vQ.x > .5 ? g.x : 0.))); } }
  #endif`;
const TANAH = `float m = texture2D(bintik, vP.xz * .037).r, n = texture2D(bintik, vP.zx * .23).r; diffuseColor.rgb *= mix(.74, 1.16, m) * mix(.86, 1.08, n);`;
// Jalan Raya: aspal abu-abu kusam, dua jalur licin bekas ban di tiap lajur, tetesan oli di tengahnya, dan tambalan galian
const RAYA = `float rz = vP.z - 8.1, diRaya = step(abs(rz), 4.91) * step(.5, vQ.y) * step(vP.y, -.05), sudut = min(abs(abs(vP.x) - 60.), abs(abs(vP.x) - 140.)); if (diRaya > .5) {
  float alur = texture2D(bintik, vP.xz * vec2(.013, .83)).r, halus = texture2D(bintik, vP.xz * .41 + .3).r, lajur = abs(rz) - 2.75, ban = abs(abs(lajur) - .74), jauhSimpang = smoothstep(4., 9., sudut);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), .75) * vec3(.84, .85, .87);
  diffuseColor.rgb *= 1. - jauhSimpang * (.3 * exp(-ban * ban * 11.) * (.35 + alur) + .26 * exp(-lajur * lajur * 20.) * smoothstep(.35, .75, halus * .5 + alur * .5));
  float petak = floor(vP.x / 13.), h = fract(sin(petak * 91.7 + sign(rz) * 13.1) * 4375.85), h2 = fract(h * 57.3); vec2 q = vec2((fract(vP.x / 13.) - .5) * 13. - (h2 - .5) * 6., abs(rz) - 1.2 - h2 * 2.4), s = vec2(.7 + h2 * 1.9, .45 + h * .5); float tepi = max(abs(q.x) - s.x, abs(q.y) - s.y) + (halus - .5) * .08;
  if (h > .5) { diffuseColor.rgb *= mix(1., .74 + .12 * m, smoothstep(.03, -.03, tepi)); diffuseColor.rgb *= 1. - .45 * exp(-tepi * tepi * 700.); }
  float celah = abs(rz + (texture2D(bintik, vec2(vP.x * .11, .3)).r - .5) * .5 + .32); diffuseColor.rgb *= 1. - .4 * smoothstep(.022, .0, celah) * smoothstep(.45, .6, alur);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.19, .175, .15), smoothstep(4.25, 4.95, abs(rz) + (halus - .5) * .9) * .5);
}`;
/** Di dalam lubang lapisan atasnya sudah hilang: kerikil dan tanah. Letaknya diketahui dari tingginya, karena permukaan jalan selalu di -.12. */
const ISI_LUBANG = `{ float isi = smoothstep(-.158, -.172, vP.y), patah = smoothstep(-.136, -.142, vP.y) * (1. - isi); if (isi + patah > 0.) { float b = texture2D(retakan, vP.xz * 1.15).b, b2 = texture2D(retakan, vP.zx * 2.9).b, d = texture2D(bintik, vP.xz * .9).r;
  diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .45 * patah), mix(vec3(.21, .2, .185), vec3(.15, .115, .085), smoothstep(.45, .7, d)) * (.25 + 1.25 * b * (.5 + b2)) * vColor.rgb * 3.4, isi); } }`;
/** Marka Jalan Raya digambar langsung di aspalnya, jadi ikut aus, ikut basah, dan tidak menambah gambar. */
const MARKA = `{ float mz = vP.z - 8.1; vec2 lebar = max(vec2(fwidth(vP.x), fwidth(vP.z)), vec2(1e-4)); if (abs(mz) < 4.91 && vQ.y > .5 && vP.y < -.05 && vP.y > -.13) {
  float simpang = min(abs(abs(vP.x) - 60.), abs(abs(vP.x) - 140.)), k = mod(vP.x, 6.), putus = clamp((1.5 - abs(k - 3.)) / lebar.x + .5, 0., 1.), tengah = clamp((.065 - abs(mz)) / lebar.y + .5, 0., 1.) * min(1., .13 / lebar.y) * max(putus, step(simpang, 17.)), pinggir = clamp((.055 - abs(abs(mz) - 4.42)) / lebar.y + .5, 0., 1.) * min(1., .11 / lebar.y);
  float aus = smoothstep(.2, .52, texture2D(bintik, vP.xz * vec2(.57, 1.7)).r * .55 + texture2D(bintik, vP.zx * .073).r * .45);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.6, .59, .55), max(tengah, pinggir) * step(6.4, simpang) * (.25 + .67 * aus)); } }`;
// lantai Gang Sempit: tepinya berlumut dan bertanah, tengahnya bernoda tumpahan
const LANTAI_GANG = `if (vQ.y > .5 && vP.y < .1 && vP.z < 0. && vP.z > -36.) {
  float utama = step(abs(vP.x), 1.71), tepi = utama > .5 ? 1.7 - abs(vP.x) : (vP.x > 1.7 && vP.x < 14. && vP.z < -16. && vP.z > -18.4 ? min(vP.z + 18.4, -16. - vP.z) : 9.);
  float g = texture2D(bintik, vP.xz * .31 + .2).r, l = smoothstep(.62, .0, tepi + (g - .5) * .9), t = smoothstep(.62, .74, texture2D(bintik, vP.zx * .12 + .6).r) * step(tepi, 2.);
  diffuseColor.rgb *= mix(vec3(1.), vec3(.6, .55, .46), max(l * .85, t * .5)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.085, .115, .035) * (.6 + n), l * smoothstep(.5, .68, n * .6 + g * .45) * .85);
}`;
/** Lumut dan rembesan di tembok luar: di Gang Sempit di mana-mana, di kota di beberapa tempat. Memakai h, m, s, k dari DINDING. */
const LUMUT = `if (vP.x < 250. && !(vP.x < -1.78 && vP.x > -5. && vP.z < -23. && vP.z > -31.5)) {      // tidak di kamar kos dan ruang markas
  float gang = step(vP.z, 0.) * step(-37., vP.z) * step(-1.78, vP.x) * step(vP.x, 14.5), a = mix(smoothstep(.35, .6, m), 1., gang) * smoothstep(.95, .0, vP.y + (k - .5) * 1.1 + (m - .5) * .8), r = smoothstep(.55, .85, s) * smoothstep(3.4, 1.2, vP.y);
  diffuseColor.rgb *= mix(vec3(1.), vec3(.46, .43, .36), max(r * .85, smoothstep(.42, .7, m) * .2)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.09, .12, .04) * (.55 + k), a * smoothstep(.3, .58, k) * .85);
}`;
/** Keadaan jalan: basah 0..1, hujan 0..1 (riak di genangan), waktu untuk geraknya. */
export const jalan = { basah: { value: .12 }, hujan: { value: 0 }, waktu: { value: 0 } };
// genangan mengumpul di cekungan yang tetap tempatnya; aspal lembap di sekelilingnya
const BASAH = `if (vQ.y > .5 && vP.y < .6) { float c = texture2D(bintik, vP.xz * .061 + .37).r * .7 + texture2D(bintik, vP.zx * .27).r * .3, a = mix(.86, .5, basah);
  c += (texture2D(bintik, vP.xz * .83).r - .5) * .06; if (abs(vP.z - 8.1) < 4.91) c -= .16 * (1. - smoothstep(.12, .3, basah)); /* lubang */ genang = smoothstep(a - .01, a + .06, c); lembap = max(genang, clamp(basah * 1.3 - .25, 0., 1.) * mix(.55, 1., smoothstep(a - .3, a, c))); lembap = max(lembap, smoothstep(a - .07, a, c) * .8);
  diffuseColor.rgb *= mix(1., .5, lembap); }`;
const DINDING = `if (vQ.y < .5) {
  float h = vQ.x > .5 ? vP.z : vP.x, m = texture2D(bintik, vec2(h * .06 + vP.x * .013, vP.y * .07)).r, s = texture2D(bintik, vec2(h * .34 + vP.y * .02, vP.y * .035 + .3)).r, k = texture2D(bintik, vec2(h * .42, vP.y * .42 + h * .05)).r;
  diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), diffuseColor.rgb, .8) * mix(.8, 1.1, m);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.56, .52, .45), smoothstep(.56, .95, s) * smoothstep(.3, .75, m) * .5);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.5, .45, .38), smoothstep(1.2, -.1, vP.y + (k - .5) * 1.5) * .62);
  TEMBOK_RETAK
  LUMUT
  KELUPAS
}`.replace('TEMBOK_RETAK', TEMBOK_RETAK).replace('LUMUT', LUMUT);
const KAYU = `{ float h = vQ.x > .5 ? vP.z : vP.x, m = texture2D(bintik, vec2(h * .13, vP.y * .11 + vP.x * .05)).r, k = texture2D(bintik, vec2(h * .9, vP.y * .16)).r;
  diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), diffuseColor.rgb, mix(.5, 1., m)) * mix(.62, 1.12, k) * mix(1., .55, smoothstep(.7, .0, vP.y + (k - .5) * .6)); }`;
const SENG = `{ float m = texture2D(bintik, vP.xz * .23 + vP.y * .1).r, k = texture2D(bintik, vec2(vP.z * .9 + vP.x * .1, vP.x * .5)).r;
  diffuseColor.rgb *= mix(.7, 1.1, k); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.85, .45, .24), smoothstep(.45, .75, m * .7 + k * .35) * .85); }`;
const CUACA = { gangKayu: KAYU, gangSeng: SENG, ground: TANAH + LANTAI_GANG + LANTAI_RETAK, paving: TANAH + LANTAI_RETAK, aspal: TANAH + RAYA + ASPAL_RETAK + ISI_LUBANG, rumput: TANAH, brick: DINDING.replace('KELUPAS', ''), zinc: `diffuseColor.rgb *= mix(.75, 1.1, texture2D(bintik, vP.xz * .11).r);`, genteng: `diffuseColor.rgb *= mix(.68, 1.14, texture2D(bintik, vP.xz * .13 + vP.y * .05).r);`,
  plaster: DINDING.replace('KELUPAS', 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.3, .275, .24), smoothstep(.7, .73, k * (.62 + .7 * m)) * smoothstep(1.9, .5, vP.y + m) * .75);' + BATA) };
CUACA.gangCat = CUACA.plaster; CUACA.jauh = CUACA.brick;
// trotoar dan tanah kota: bercak tumpahan dan lumut tipis di beberapa tempat
if (!HP) { const bercak = `if (vQ.y > .5) { float g = texture2D(bintik, vP.xz * .19 + .2).r, t = smoothstep(.6, .75, texture2D(bintik, vP.zx * .071 + .6).r); diffuseColor.rgb *= mix(vec3(1.), vec3(.66, .62, .54), t * .6); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.1, .13, .045) * (.6 + n), smoothstep(.6, .8, g * .7 + n * .4) * smoothstep(.45, .65, m) * .6); }`; CUACA.paving += bercak; }
/** Daun, kain jemuran, dan payung ikut menyala saat matahari ada di baliknya. */
export function tembusCahaya(m, kuat = .55) {
  if (m.userData.tembus) return m; m.userData.tembus = true;
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS > 0
    { vec3 arah = directionalLights[0].direction; float balik = max(0., -dot(normal, arah)), lurus = pow(max(0., dot(-geometryViewDir, arah)), 5.);
      reflectedLight.directDiffuse += directionalLights[0].color * diffuseColor.rgb * vec3(1.1, 1.05, .6) * (balik * .5 + lurus * .7) * RECIPROCAL_PI * ${kuat.toFixed(2)}; }
    #endif`); };
  m.customProgramCacheKey = () => `tembus-${kuat}`; return m;
}
const bercuaca = new Set(); let permukaan = 1;
/** dunia: titiknya masih dalam koordinat bendanya sendiri (rumah yang digambar beramai-ramai), jadi letaknya di dunia dihitung dulu. */
function cuaca(m, key, dunia = false) {
  ikutPermukaan(m);
  m.onBeforeCompile = (s) => {
    const tanah = CUACA[key].startsWith(TANAH); Object.assign(s.uniforms, { bintik: { value: gambarBintik() }, retakan: { value: gambarRetak() }, ...(tanah && { basah: jalan.basah, hujan: jalan.hujan, waktu: jalan.waktu, titip: titipBasah }) }); const v = 'varying vec3 vP;varying vec3 vQ;\n';
    s.vertexShader = v + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vQ = abs(normal);');
    if (dunia) s.vertexShader = s.vertexShader.replace('vP = position; vQ = abs(normal);', '').replace('#include <project_vertex>', `#include <project_vertex>
      { mat4 kota = modelMatrix;
      #ifdef USE_BATCHING
        kota = kota * batchingMatrix;
      #endif
      #ifdef USE_INSTANCING
        kota = kota * instanceMatrix;
      #endif
      vP = (kota * vec4(transformed, 1.)).xyz; vQ = abs(normalize(mat3(kota) * objectNormal)); }`);
    const rupa = key === 'aspal' ? 'aspal' : tanah ? 'lantai' : CUACA[key].includes(TEMBOK_RETAK) ? 'tembok' : null, timbul = rupa ? TIMBUL.replace('TEMPAT', rupa === 'tembok' ? '!datar' : 'datar') : '';
    s.fragmentShader = `uniform sampler2D bintik;uniform sampler2D retakan;${v}${rupa ? `\n#if PERMUKAAN > 1\n${TINGGI[rupa]}\n#endif\n` : ''}` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n#ifdef CUACA\n${CUACA[key]}\n#endif${key === 'aspal' ? `\n${MARKA}` : ''}${tanah ? `\nfloat genang = 0., lembap = 0.;\n${key === 'aspal' ? BASAH.replace('/* lubang */', 'c += smoothstep(-.17, -.215, vP.y) * (.06 + 1.1 * basah);') : BASAH}` : ''}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>${timbul}`);
    if (tanah) s.fragmentShader = 'uniform float basah;uniform float hujan;uniform float waktu;uniform float titip;' + s.fragmentShader
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, mix(.36, .07, genang), lembap);')
      .replace(timbul, () => `${timbul}
        { vec2 r = (texture2D(bintik, vP.xz * 1.3 + waktu * vec2(.31, .17)).rg + texture2D(bintik, vP.zx * 1.9 - waktu * vec2(.23, .37)).rg - 1.) * hujan * .22; normal = normalize(mix(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz + (viewMatrix * vec4(r.x, 0., r.y, 0.)).xyz), genang)); }`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a = 1. - titip * max(genang, lembap * .4);');
  };
  m.customProgramCacheKey = () => `cuaca-${key}${dunia ? '-dunia' : ''}`;
}
/** Bekas cuaca untuk rumah gang dari aset. Titiknya harus sudah dalam koordinat dunia. Di HP hanya tembok dan sengnya. */
const jenisGang = (nama) => ({ Cat: 'gangCat', Aduk: 'gangCat', Zinc: 'gangSeng', ...(!HP && { Wood: 'gangKayu', 'Papan kayu': 'gangKayu', Polos: 'gangKayu', Tiles: 'gangSeng' }) })[nama];
export function kusamkan(m, k = jenisGang(m.name)) { if (k) cuaca(m, k); return m; }
/** Sama, untuk deretan rumah dan ruko di kota. Bentuk jauhnya satu bahan untuk semua bagian, jadi atapnya tidak ikut (hanya bidang tegak). Di HP hanya tembok bentuk rincinya. */
const jenisKota = (nama) => ({ Cat: 'gangCat', 'Cat bawah': 'gangCat', ...(!HP && { Semen: 'gangCat', Zinc: 'gangSeng', Atap: 'gangSeng', Tiles: 'gangSeng', Wood: 'gangKayu' }) })[nama];
export function kusamkanKota(m, jauh = false, k = jauh ? !HP && 'jauh' : jenisKota(m.name)) { if (k) cuaca(m, k, true); return m; }
/** Untuk bagian rumah yang disatukan (padat.js): nama bekas cuacanya, dan cara memasangnya ke bahan gabungan. */
export const CUACA_GANG = { jenis: (m) => jenisGang(m.name) ?? '', pasang: kusamkan }, CUACA_KOTA = { jenis: (m) => jenisKota(m.name) ?? '', pasang: (m, k) => kusamkanKota(m, false, k) };
/** Bahan ini ikut berganti saat tingkat grafiknya diganti. */
export function ikutPermukaan(m) { bercuaca.add(m); m.defines = { ...m.defines, PERMUKAAN: permukaan, ...(permukaan && { CUACA: 1 }) }; }
/** Jalankan kerja seolah-olah permukaannya sudah n, hanya untuk bahan-bahan ini. Dipakai siaga.js untuk menyiapkan tingkat berikutnya. */
export function andaiPermukaan(n, bahan, kerja) {
  const l = n === permukaan ? [] : bahan.filter((m) => bercuaca.has(m)), pasang = (m, v) => { m.defines.PERMUKAAN = v; if (v) m.defines.CUACA = 1; else delete m.defines.CUACA; };
  for (const m of l) pasang(m, n); try { kerja(); } finally { for (const m of l) { pasang(m, permukaan); m.needsUpdate = true; } }
}
/** Seberapa rinci permukaan jalan dan tembok, lihat mutu.js: 0 mematikan hitungannya di setiap titik gambar. Mengembalikan apakah ada yang berubah. */
export function aturPermukaan(n) { if (n === permukaan) return false; permukaan = n; for (const m of bercuaca) { m.defines.PERMUKAAN = n; if (n) m.defines.CUACA = 1; else delete m.defines.CUACA; m.needsUpdate = true; } return true; }

/** Bayangan lembut di tanah sepanjang kaki dinding: satu lembar untuk semua kotak [x0, x1, z0, z1, lebar, gelap, isi]. `isi` untuk benda berkaki yang bawahnya kelihatan. */
export function kakiDinding(kotak, y = .006) {
  const p = [], c = [], titik = (x, z, a) => { p.push(x, y, z); c.push(.05, .045, .04, a); }, segi = (a, b, d, e) => { for (const t of [a, d, b, a, e, d]) titik(...t); };
  for (const [x0, x1, z0, z1, l, k = .5, isi = false] of kotak) {
    const A = x0 - l, B = x1 + l, C = z0 - l, D = z1 + l, dalam = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    // dua cincin supaya memudarnya melengkung, gelap hanya tepat di kaki
    const cincin = (t, a) => [[x0 + (A - x0) * t, z0 + (C - z0) * t, a], [x1 + (B - x1) * t, z0 + (C - z0) * t, a], [x1 + (B - x1) * t, z1 + (D - z1) * t, a], [x0 + (A - x0) * t, z1 + (D - z1) * t, a]];
    if (isi) segi(...dalam.map((q) => [...q, k]));
    const r = [dalam.map((q) => [...q, k]), cincin(.35, k * .42), cincin(1, 0)];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) segi(r[i][j], r[i][(j + 1) % 4], r[i + 1][(j + 1) % 4], r[i + 1][j]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); m.renderOrder = 1; m.name = 'kaki-dinding'; return m;
}

const WARNA = new THREE.Color(), KUBUS = (() => { const { position: p, normal: n, uv: u } = new THREE.BoxGeometry(1, 1, 1).toNonIndexed().attributes; return { p: p.array, n: n.array, u: u.array }; })();
const semuaBuilder = new Set();
/** Collects static boxes and shapes, then merges them into one mesh per surface. */
export class Builder {
  /** ringan: tanpa relief, untuk bangunan yang jarang dilihat dari dekat. `dari` meminjamkan gambarnya. kosong: tidak membuat apa-apa, untuk bentuk sementara yang penggantinya sudah ada. */
  constructor({ ringan = false, dari = null, kosong = false } = {}) { this.kosong = kosong; semuaBuilder.add(this); this.parts = {}; this.mats = {}; this.ringan = ringan; this.dari = dari; }
  material(key) {
    if (this.mats[key]) return this.mats[key];
    if (key === 'jendela') { // jendela yang malamnya menyala: gambarnya sama, cahayanya dari gambar kedua
      const m = this.mats[key] = this.material('bukaan').clone(), [c, g] = makeCanvas(RINCI); g.scale(RINCI / 512, RINCI / 512); DRAW.jendelaNyala(g); m.emissiveMap = texture(c, true); m.emissive = new THREE.Color('#fff'); m.emissiveIntensity = 0; m.ringan = this.ringan; return m;
    }
    const o = { vertexColors: true, roughness: .92, side: THREE.FrontSide };
    if (this.ringan && this.dari?.mats[key]?.map) o.map = this.dari.mats[key].map;
    else if (DRAW[key]) {
      const [c, g] = makeCanvas(RINCI); g.scale(RINCI / 512, RINCI / 512); DRAW[key](g); if (!HP) grain(g, GRAIN[key] ?? .1);
      o.map = texture(c, true); if (!this.ringan) { o.bumpMap = o.map; o.bumpScale = BUMP[key] ?? 1; }
    }
    if (key === 'zinc' || key === 'tile') o.roughness = .55; if (key === 'gelombang' || key === 'rolling') Object.assign(o, { roughness: .6, metalness: .15 }); if (key === 'bukaan') o.roughness = .35; if (key === 'kaca' || key === 'window') Object.assign(o, { roughness: .14, metalness: .5 });
    if (key === 'shiny') o.roughness = .3;
    if (key === 'cloth' || key === 'leaf' || key === 'gelombang') o.side = THREE.DoubleSide;
    const m = this.mats[key] = new THREE.MeshStandardMaterial(o);
    if (key === 'window') { m.emissive = new THREE.Color('#ffc36b'); m.emissiveIntensity = 0; }
    if (key === 'isi') { m.emissive = new THREE.Color('#fff'); m.emissiveMap = m.map; m.emissiveIntensity = .3; }
    if (key === 'lampuToko') { m.emissive = new THREE.Color('#fff3d6'); m.emissiveIntensity = .5; }
    if (CUACA[key]) cuaca(m, key); if (o.side === THREE.DoubleSide && key !== 'gelombang') tembusCahaya(m, key === 'leaf' ? .8 : .5); m.ringan = this.ringan;
    if (key === 'lamp') { m.emissive = new THREE.Color('#fff0c8'); m.emissiveIntensity = 0; }
    return m;
  }
  add(geo, key, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (this.kosong) return;
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
    const p = g.attributes.position, n = g.attributes.normal, c = new THREE.Color(color), col = new Float32Array(p.count * 3), s = SCALE[key] ?? 1;
    for (let i = 0; i < p.count; i++) {
      c.toArray(col, i * 3);
      if (SCALE[key]) { // project by the main axis of the face
        const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
        g.attributes.uv.setXY(i, (ax > az && ax > ay ? p.getZ(i) : p.getX(i)) / s, (ay > ax && ay > az ? p.getZ(i) : p.getY(i)) / s);
      }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    (this.parts[key] ??= []).push(g);
  }
  /** Balok sejajar sumbu. Hampir seluruh kota tersusun dari ini, jadi titiknya ditulis langsung tanpa lewat BoxGeometry. */
  box(key, color, x0, x1, y0, y1, z0, z1) {
    if (this.kosong) return;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, l = Math.abs(x1 - x0), t = y1 - y0, d = Math.abs(z1 - z0), n = KUBUS.p.length / 3, s = SCALE[key], pos = new Float32Array(n * 3), uv = new Float32Array(KUBUS.u), col = new Float32Array(n * 3); WARNA.set(color);
    for (let i = 0; i < n; i++) {
      const j = i * 3, x = pos[j] = KUBUS.p[j] * l + cx, y = pos[j + 1] = KUBUS.p[j + 1] * t + cy, z = pos[j + 2] = KUBUS.p[j + 2] * d + cz; col[j] = WARNA.r; col[j + 1] = WARNA.g; col[j + 2] = WARNA.b;
      if (s) { uv[i * 2] = (KUBUS.n[j] ? z : x) / s; uv[i * 2 + 1] = (KUBUS.n[j + 1] ? z : y) / s; }
    }
    const g = new THREE.BufferGeometry(), A = (v, u) => new THREE.BufferAttribute(v, u); g.setAttribute('position', A(pos, 3)); g.setAttribute('normal', A(new Float32Array(KUBUS.n), 3)); g.setAttribute('uv', A(uv, 2)); g.setAttribute('color', A(col, 3)); (this.parts[key] ??= []).push(g);
  }
  finish(parent, shared) {
    const g = new THREE.Group(), bayang = [];
    for (const [k, list] of Object.entries(this.parts)) {
      const m = new THREE.Mesh(mergeGeometries(list), shared ? shared.material(k) : this.material(k));
      if (!['window', 'kaca', 'bukaan', 'jendela', 'isi', 'lampuToko', 'ground', 'paving', 'aspal', 'rumput', 'lamp'].includes(k)) bayang.push(m); m.receiveShadow = true;
      g.add(m);
    }
    if (bayang.length > 1) g.add(...pembuatBayangan(bayang)); else for (const m of bayang) m.castShadow = true;
    parent.add(g);
    return g;
  }
}

// Foto permukaan asli dari folder permukaan/, dipasang di atas gambar tangan begitu selesai diunduh. Angkanya lebar satu foto dalam meter dan kuatnya relief.
export const fotoSiap = {};      // jenis: { map, normalMap, roughnessMap } begitu terpasang; dipakai juga oleh panggung video
const FOTO = { aspal: [2.6, 1], ground: [3, .9], paving: [1.35, 1], plaster: [2.4, .8], brick: [1.7, 1], genteng: [1.9, 1], wood: [1.6, .8], rumput: [2.8, 1], tile: [2.4, .6] };
/** Mengganti gambar tangan di semua Builder dengan foto: warna, relief, celah, dan kasar. `siap(tekstur)` dipanggil sebelum dipasang. */
export async function pasangFoto(siap = async () => {}, gantiIsi = async (bahan, isi) => { for (const q of bahan) { Object.assign(q, isi(q)); q.needsUpdate = true; } }) {
  const foto = async (n, warna) => { const t = new THREE.Texture(await createImageBitmap(new Blob([await ambil(`permukaan/${n}.webp`)]), { imageOrientation: 'flipY', colorSpaceConversion: 'none' })); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (warna) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  for (const [k, [lebar, relief]] of Object.entries(FOTO)) {
    const m = [...semuaBuilder].map((b) => b.mats[k]).filter(Boolean); if (!m.length) continue;
    const gambar = await Promise.all([foto(`${k}-warna`, true), foto(`${k}-relief`), foto(`${k}-kasar`)]); for (const t of gambar) { t.repeat.setScalar(SCALE[k] / lebar); await siap(t); }
    const [map, normalMap, roughnessMap] = gambar, lama = new Set(); fotoSiap[k] = { map, normalMap, roughnessMap, relief };
    for (const q of m) if (q.map) lama.add(q.map); await gantiIsi(m, (q) => ({ map, bumpMap: null, roughness: 1, roughnessMap, ...(q.ringan ? {} : { normalMap, aoMap: roughnessMap }) })); for (const q of m) if (!q.ringan) q.normalScale.setScalar(relief);
    for (const t of lama) t.dispose();
  }
}

/** Foto kayu, tembok, dan ubin untuk panggung adegan. Di tingkat Low kotanya tidak memakai foto, tapi adegan dilihat dari dekat dan isinya sedikit. */
const fotoPanggung = {}; let unduhPanggung = null, diPanggung = false;
export const muatFotoPanggung = () => (unduhPanggung ??= Promise.all(['wood', 'plaster', 'tile'].map(async (k) => {
  if (fotoSiap[k]) return; const [lebar, relief] = FOTO[k], gambar = await Promise.all(['warna', 'relief', 'kasar'].map(async (n) => { const t = new THREE.Texture(await createImageBitmap(new Blob([await ambil(`permukaan/${k}-${n}.webp`)]), { imageOrientation: 'flipY', colorSpaceConversion: 'none' })); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (n === 'warna') t.colorSpace = THREE.SRGBColorSpace; t.repeat.setScalar(SCALE[k] / lebar); t.needsUpdate = true; return t; }));
  fotoPanggung[k] = { map: gambar[0], normalMap: gambar[1], roughnessMap: gambar[2], relief };
})).catch((e) => { unduhPanggung = null; console.warn('foto panggung:', e); }));
/** Selama kerja() berjalan, bahanFoto memakai foto panggung. */
export const denganFotoPanggung = (kerja) => { diPanggung = true; try { return kerja(); } finally { diPanggung = false; } };
export const lepasFotoPanggung = () => { for (const f of Object.values(fotoPanggung)) for (const t of [f.map, f.normalMap, f.roughnessMap]) t.dispose(); };

/** Balok yang gambarnya mengikuti ukuran sebenarnya. */
export const papanFoto = (jenis, l, t, d) => { const g = new THREE.BoxGeometry(l, t, d), p = g.attributes.position, n = g.attributes.normal, s = SCALE[jenis]; for (let i = 0; i < p.count; i++) { const x = Math.abs(n.getX(i)) > .5, y = Math.abs(n.getY(i)) > .5; g.attributes.uv.setXY(i, (x ? p.getZ(i) : p.getX(i)) / s, (y ? p.getZ(i) : p.getY(i)) / s); } return g; };
/** Bahan dari foto permukaan, diberi warna. Kalau fotonya belum ada, warnanya saja. */
export const bahanFoto = (jenis, warna, lain = {}) => { const f = fotoSiap[jenis] ?? (diPanggung ? fotoPanggung[jenis] : null); return new THREE.MeshStandardMaterial({ color: warna, roughness: f ? 1 : .85, ...(f ? { map: f.map, normalMap: f.normalMap, roughnessMap: f.roughnessMap, normalScale: new THREE.Vector2(1, 1).multiplyScalar(f.relief * (jenis === 'plaster' ? .35 : 1)) } : {}), ...lain }); };
/** Text on a flat board. */
export function board(w, h, draw, res = 256) {
  const [c, g] = makeCanvas(Math.round(w * res), Math.round(h * res));
  g.textAlign = 'center'; g.textBaseline = 'middle';
  draw(g, c.width, c.height);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: texture(c), roughness: .9, side: THREE.DoubleSide, transparent: true, alphaTest: .4, forceSinglePass: true }));
}
/** Karung goni lunak, rebah memanjang ke z, lehernya terikat di ujung +z. Panjang 1. */
export function bentukKarung(gemuk = .42) {
  const g = new THREE.SphereGeometry(1, 36, 28).rotateX(Math.PI / 2), p = g.attributes.position, tumpul = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(y, x), r = Math.hypot(x, y), t = tumpul(z, .8) * .5, leher = Math.min(1, Math.max(0, (t - .36) / .1)), l = r ** .55 * gemuk * (1 - .72 * Math.sin(leher * Math.PI / 2) * (t < .47 ? 1 : .8)) * (1 + .035 * Math.sin(a * 5 + z * 4) + .02 * Math.sin(a * 9 - z * 7) + leher * .12 * Math.sin(a * 11));
    p.setXYZ(i, Math.cos(a) * l, Math.sin(a) * l * .84 - .05 * (1 - (t * 2) ** 2), t);
  }
  g.computeVertexNormals(); return g;
}
let goni;
export function bahanKarung() {
  if (goni) return goni; const [c, g] = makeCanvas(256, 256); g.fillStyle = '#c3a26c'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 4) { g.fillStyle = `rgba(92, 66, 32, ${.1 + rnd(0, .16)})`; g.fillRect(i, 0, 1.6, 256); g.fillStyle = `rgba(245, 224, 176, ${.08 + rnd(0, .14)})`; g.fillRect(0, i, 256, 1.6); }
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(88, 62, 30, ${rnd(.03, .1)})`; g.beginPath(); g.ellipse(rnd(0, 256), rnd(0, 256), rnd(8, 34), rnd(5, 18), rnd(0, 3), 0, 7); g.fill(); }
  const t = texture(c, true); t.repeat.set(5, 4); return goni = new THREE.MeshStandardMaterial({ map: t, roughness: 1 });
}
export const FONT = '"Lilita One", "Arial Rounded MT Bold", "Arial Black", sans-serif';
export function smile(g, x, y, s) {
  g.fillStyle = '#d7263d'; g.beginPath(); g.moveTo(x - s, y - s * .25); g.quadraticCurveTo(x, y + s * .1, x + s, y - s * .25); g.quadraticCurveTo(x, y + s * 1.25, x - s, y - s * .25); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - s * .72, y - s * .03); g.quadraticCurveTo(x, y + s * .22, x + s * .72, y - s * .03); g.quadraticCurveTo(x, y + s * .62, x - s * .72, y - s * .03); g.fill();
}
