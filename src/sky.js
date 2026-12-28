import * as THREE from 'three';
import { UltraHDRLoader } from 'three/addons/loaders/UltraHDRLoader.js';
import { tertanam } from './loader.js';

// The photographed sky from the character's demo, so that he is lit here exactly as he is there.

const picture = (data, width, height, type) => Object.assign(new THREE.DataTexture(data, width, height, THREE.RGBAFormat, type), {
  mapping: THREE.EquirectangularReflectionMapping, colorSpace: THREE.LinearSRGBColorSpace,
  minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, flipY: true, needsUpdate: true });

/** Returns the photo and a softer copy of it to use as a light source. */
export async function loadSky() {
  const bytes = await tertanam('sky') ?? await (await fetch(new URL('../vendor/character-3d/park.hdr.jpg', import.meta.url))).arrayBuffer();
  const d = await new Promise((done, fail) => new UltraHDRLoader().parse(bytes, done, fail));
  return { photo: picture(d.data, d.width, d.height, d.type), light: skyLight(d) };
}

/** Small, without the sun (that is a lamp here) and less golden than the photo. */
function skyLight(image) {
  const w = 512, h = 256, step = image.width / w, data = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const rgb = [0, 0, 0];
    for (const [dx, dy] of [[.25, .25], [.75, .25], [.25, .75], [.75, .75]]) {
      const i = (Math.floor((y + dy) * step) * image.width + Math.floor((x + dx) * step)) * 4;
      for (let k = 0; k < 3; k++) rgb[k] += Math.min(THREE.DataUtils.fromHalfFloat(image.data[i + k]), 6) / 4;
    }
    const grey = rgb[0] * .3 + rgb[1] * .6 + rgb[2] * .1, o = (y * w + x) * 4;
    for (let k = 0; k < 3; k++) data[o + k] = grey + (rgb[k] - grey) * .32;
    data[o + 3] = 1;
  }
  return picture(data, w, h, THREE.FloatType);
}

/** Cahaya sekitar mengikuti langit yang sedang tampak: fotonya di siang hari, warna senja dan malam sesudahnya. */
export function buatCahayaLangit(scene, foto) {
  const w = 128, h = 64, kecil = new Float32Array(w * h * 3), D = foto.image.data, s = foto.image.width / w; let rata = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) { let v = 0; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) v += D[((y * s + j) * foto.image.width + x * s + i) * 4 + k]; kecil[(y * w + x) * 3 + k] = v /= s * s; rata += v / (w * h * 3); }
  const lama = new THREE.Vector4(9), kini = new THREE.Vector4(), c = new THREE.Color(); let buatan = null, jeda = 0;
  return (dt, atas, bawah, siang) => {
    jeda -= dt; if (siang > .985) { if (scene.environment !== foto) { scene.environment = foto; buatan?.dispose(); buatan = null; lama.set(9, 9, 9, 9); } return; }
    kini.set(atas.r + bawah.r, atas.g + bawah.g, atas.b + bawah.b, siang); const beda = lama.sub(kini).length(); if (beda < .05 || (jeda > 0 && beda < .6)) { lama.add(kini); return; } lama.copy(kini); jeda = 1.5;
    const data = new Float32Array(w * h * 4), terangnya = (q) => q.r * .3 + q.g * .6 + q.b * .1, bagi = Math.max(.02, terangnya(atas) * .4 + terangnya(bawah) * .6) / rata;
    for (let y = 0; y < h; y++) { const t = Math.sin(((h / 2 - y - .5) / h) * Math.PI), naik = THREE.MathUtils.smoothstep(t, 0, .55); c.copy(bawah).lerp(atas, naik).multiplyScalar(1 / bagi); if (t < 0) c.multiplyScalar(.45); const l = terangnya(c); c.setRGB(l + (c.r - l) * .5, l + (c.g - l) * .5, l + (c.b - l) * .5);
      for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, i = (y * w + x) * 3; data[o] = c.r + (kecil[i] - c.r) * siang; data[o + 1] = c.g + (kecil[i + 1] - c.g) * siang; data[o + 2] = c.b + (kecil[i + 2] - c.b) * siang; data[o + 3] = 1; } }
    const baru = picture(data, w, h, THREE.FloatType); scene.environment = baru; buatan?.dispose(); buatan = baru;
  };
}

let spot;
/** A blurred dark patch for where something meets the ground. */
export function softSpot(width, depth, strength) {
  if (!spot) {
    const n = 64, data = new Uint8Array(n * n * 4);
    for (let i = 0; i < n * n; i++) data[i * 4 + 3] = 255 * Math.max(0, 1 - Math.hypot((i % n + .5) / n * 2 - 1, (Math.floor(i / n) + .5) / n * 2 - 1)) ** 1.6;
    spot = Object.assign(new THREE.DataTexture(data, n, n), { magFilter: THREE.LinearFilter, needsUpdate: true });
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, depth).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: spot, transparent: true, opacity: strength, depthWrite: false }));
  m.position.y = .008;
  return m;
}
