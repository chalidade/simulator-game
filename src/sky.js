import * as THREE from 'three';
import { UltraHDRLoader } from 'three/addons/loaders/UltraHDRLoader.js';

// The photographed sky from the character's demo, so that he is lit here exactly as he is there.

const picture = (data, width, height, type) => Object.assign(new THREE.DataTexture(data, width, height, THREE.RGBAFormat, type), {
  mapping: THREE.EquirectangularReflectionMapping, colorSpace: THREE.LinearSRGBColorSpace,
  minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, flipY: true, needsUpdate: true });

/** Returns the photo and a softer copy of it to use as a light source. */
export async function loadSky() {
  const inline = document.getElementById('sky');
  const bytes = inline ? Uint8Array.from(atob(inline.textContent.trim()), (c) => c.charCodeAt(0)).buffer
    : await (await fetch(new URL('../vendor/character-3d/park.hdr.jpg', import.meta.url))).arrayBuffer();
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
