import * as THREE from 'three';
import { ikutPermukaan } from './bahan.js';

// Karakter ringan dari character-3d hanya punya satu bahan bernama Light: kulit, baju, dan rambut dalam satu gambar.
// Di sini tiap titik diberi tahu ia bagian apa, supaya cahaya jatuh di kulit seperti di kulit, dan baju orang lewat bisa berganti warna.
const KULIT = 1024, KOTAK = 256;      // titik gambar: kulit selalu di petak kiri atas, sisanya petak 512 atau 256, lihat tools/ringan.py di character-3d
/** Warna pengali untuk baju. Yang pertama warna aslinya. */
export const WARNA_BAJU = ['#ffffff', '#9dbbe0', '#e0a58c', '#a9c79a', '#e8cd86', '#bda6d2', '#94a3b3', '#e39aa6'].map((c) => new THREE.Color(c));

/** bagian per titik: x kulit, y kain, z atasan (yang boleh diwarnai). tulang: nama tulang per nomor. petaknya: [x0, y0, x1, y1, kulit] dalam pecahan, dibawa salinan halus. */
export function bagianTubuh(g, tulang, [lebar, tinggi], petaknya) {
  if (lebar <= 1024 && !petaknya) { lebar *= 2; tinggi *= 2; }      // gambar untuk HP sudah diperkecil separuh, petaknya ikut
  const uv = g.attributes.uv, J = g.attributes.skinIndex, W = g.attributes.skinWeight, n = uv.count, hasil = new Uint8Array(n * 4), petak = new Int32Array(n), besar = new Set();
  const kelas = tulang.map((t) => (/Head|Jaw|Eye|Hair/.test(t) ? 0 : /Spine|Shoulder|Arm/.test(t) ? 1 : /Hips/.test(t) ? 4 : /Leg/.test(t) ? 2 : 3));
  for (let i = 0; i < n; i++) { const x = Math.min(uv.getX(i) * lebar, lebar - 1), y = Math.min(uv.getY(i) * tinggi, tinggi - 1); petak[i] = x < KULIT && y < KULIT ? -1 : Math.floor(y / KOTAK) * 64 + Math.floor(x / KOTAK);
    if (petaknya) { const u = uv.getX(i), v = uv.getY(i), k = petaknya.findIndex(([a, b, c, d]) => u > a - .002 && u < c + .002 && v > b - .002 && v < d + .002); petak[i] = k < 0 ? 4000 : petaknya[k][4] ? -1 : k; } }
  const setengah = (p) => (p >> 7) * 128 + ((p & 63) >> 1);      // petak 512 yang memuatnya
  if (!petaknya) for (let t = 0; t < g.index.count; t += 3) { const a = petak[g.index.getX(t)]; for (const q of [1, 2]) { const b = petak[g.index.getX(t + q)]; if (a >= 0 && b >= 0 && a !== b && setengah(a) === setengah(b)) besar.add(setengah(a)); } }
  const jumlah = new Map(), kunci = (p) => (besar.has(setengah(p)) ? 1e5 + setengah(p) : p);
  for (let i = 0; i < n; i++) if (petak[i] >= 0) { const k = kunci(petak[i]), s = jumlah.get(k) ?? jumlah.set(k, [0, 0, 0, 0, 0]).get(k); let q = 0; for (let c = 1; c < 4; c++) if (W.getComponent(i, c) > W.getComponent(i, q)) q = c; s[kelas[J.getComponent(i, q)]]++; }
  for (let i = 0; i < n; i++) {
    if (petak[i] < 0) { hasil[i * 4] = 255; continue; } const [kepala, badan, kaki, lain, pinggul] = jumlah.get(kunci(petak[i])), semua = kepala + badan + kaki + lain + pinggul; if (kepala > semua * .3 || lain > semua * .5) continue;
    hasil[i * 4 + 1] = 255; if (badan > (semua - pinggul) * .6 && badan > semua * .3 && kepala < semua * .06 && semua > 120)      // baju panjang juga menempel di pinggul
      hasil[i * 4 + 2] = 255;
  }
  return new THREE.BufferAttribute(hasil, 4, true);
}

/** Warna tiap salinan hanya kena bagian yang boleh diwarnai. */
export const warnaPerSalinan = (bagian) => THREE.ShaderChunk.color_vertex.replace('vColor.rgb *= instanceColor.rgb;', `vColor.rgb *= mix(vec3(1.), instanceColor.rgb, ${bagian});`);
const PUTIH = new THREE.Color(1, 1, 1);
/** Pasang shader kulit dan kain. Panggil lagi untuk bahan hasil clone(), karena three.js tidak ikut menyalin shadernya. */
export function rincikanBahan(m) {
  const baju = m.userData.baju = { value: PUTIH }; ikutPermukaan(m);
  m.onBeforeCompile = (s) => {
    s.uniforms.baju = baju;
    s.vertexShader = `attribute vec4 bagian; varying vec3 vBagian;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBagian = bagian.xyz;').replace('#include <color_vertex>', warnaPerSalinan('bagian.z'));
    s.fragmentShader = `uniform vec3 baju; varying vec3 vBagian;\n${s.fragmentShader}`
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(vec3(1.), baju, vBagian.z);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n#ifdef CUACA\nroughnessFactor = mix(roughnessFactor, .56, vBagian.x);\n#endif')
      // lipatan kain: gambarnya sendiri dibaca sebagai tinggi rendah
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        #if PERMUKAAN > 1
        { const vec3 L = vec3(.3, .59, .11); vec2 u = vMapUv, dx = dFdx(u), dy = dFdy(u); float a = sqrt(dot(texture2D(map, u).rgb, L)); vec2 dh = vec2(sqrt(dot(texture2D(map, u + dx).rgb, L)), sqrt(dot(texture2D(map, u + dy).rgb, L))) - a;
          vec3 p = -vViewPosition, px = dFdx(p), py = dFdy(p), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1); vec3 g = .012 * vBagian.y * (dh.x * r1 + dh.y * r2) / (det + sign(det) * 1e-12); normal = normalize(normal - g * min(1., .5 / max(length(g), 1e-6))); }
        #endif`)
      // cahaya merembes di bawah kulit, merah paling jauh: tepi bayangannya hangat dan lembut. Kain sedikit terang di tepinya karena bulu halusnya
      .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', `vec3 irradiance = dotNL * directLight.color; vec3 kilap = irradiance;
        #ifdef CUACA
          vec3 rembes = vec3(.24, .09, .05) * vBagian.x; irradiance = pow(saturate((dot(geometryNormal, directLight.direction) + rembes) / (1. + rembes)), 1. + rembes) * directLight.color; irradiance *= 1. + .45 * vBagian.y * pow(1. - saturate(dot(geometryNormal, geometryViewDir)), 3.);
        #endif`).replace('reflectedLight.directSpecular += irradiance * specularBRDF', 'reflectedLight.directSpecular += kilap * specularBRDF'));
  };
  m.customProgramCacheKey = () => 'orang-nyata'; return m;
}
/** Sekali per karakter yang baru dimuat. */
export function rincikanOrang(akar) {
  akar.traverse((m) => {
    if (!m.isSkinnedMesh || m.material.name !== 'Light' || !m.material.map || m.geometry.attributes.bagian) return; const { width, height } = m.material.map.image;
    m.geometry.setAttribute('bagian', bagianTubuh(m.geometry, m.skeleton.bones.map((b) => b.name), [width, height], m.material.userData.parts)); if (!m.material.userData.baju) rincikanBahan(m.material);
  });
}
