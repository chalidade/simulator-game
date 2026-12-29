import * as THREE from 'three';
import { UltraHDRLoader } from 'three/addons/loaders/UltraHDRLoader.js';
import { ambil } from './loader.js';

// The photographed sky from the character's demo, so that he is lit here exactly as he is there.

const picture = (data, width, height, type) => Object.assign(new THREE.DataTexture(data, width, height, THREE.RGBAFormat, type), {
  mapping: THREE.EquirectangularReflectionMapping, colorSpace: THREE.LinearSRGBColorSpace,
  minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, flipY: true, needsUpdate: true });

/** Returns the photo and a softer copy of it to use as a light source. */
export async function loadSky() {
  const bytes = await ambil('vendor/character-3d/park.hdr.jpg');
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

// Arah tiap titik di keenam sisi kubus, aturan baku OpenGL.
const SISI = 'vec3 arah(vec2 q){return sisi==0?vec3(1.,-q.y,-q.x):sisi==1?vec3(-1.,-q.y,q.x):sisi==2?vec3(q.x,1.,q.y):sisi==3?vec3(q.x,-1.,-q.y):sisi==4?vec3(q.x,-q.y,1.):vec3(-q.x,-q.y,-1.);}';
const datar = (c) => { const l = c.r * .3 + c.g * .6 + c.b * .1; return c.setRGB(l + (c.r - l) * .5, l + (c.g - l) * .5, l + (c.b - l) * .5); };

/**
 * Cahaya sekitar mengikuti langit yang sedang tampak: fotonya di siang hari, warna senja dan malam sesudahnya.
 * Menghaluskan gambar langit itu berat, jadi hanya dilakukan sekali sebelum bermain: untuk fotonya, dan untuk bagian atas dan bawah
 * langit. Sesudah itu keduanya tinggal dicampur menurut jamnya, satu sisi kubus tiap gambar, ke tekstur yang sama terus. Jangan pernah
 * mengganti `scene.environment` sambil bermain: semua bahan ikut diperiksa ulang dan gambarnya tersendat.
 */
export function buatCahayaLangit(scene, foto, renderer) {
  const w = 128, h = 64, bobot = new Float32Array(w * h * 4), D = foto.image.data; let rata = 0; for (let i = 0; i < D.length; i += 4) rata += D[i] + D[i + 1] + D[i + 2]; rata /= D.length / 4 * 3;
  for (let y = 0; y < h; y++) { const t = Math.sin(((h / 2 - y - .5) / h) * Math.PI), naik = THREE.MathUtils.smoothstep(t, 0, .55), k = t < 0 ? .45 : 1; for (let x = 0; x < w; x++) bobot.set([naik * k, (1 - naik) * k, 0, 1], (y * w + x) * 4); }
  const alat = new THREE.PMREMGenerator(renderer), peta = picture(bobot, w, h, THREE.FloatType), halusFoto = alat.fromEquirectangular(foto), halusBobot = alat.fromEquirectangular(peta), hasil = alat.fromEquirectangular(foto); alat.dispose(); peta.dispose();
  const U = { siangnya: { value: halusFoto.texture }, bobot: { value: halusBobot.texture }, atas: { value: new THREE.Color() }, bawah: { value: new THREE.Color() }, siang: { value: 1 }, sisi: { value: 0 }, tingkat: { value: 0 } };
  const layar = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 q;uniform samplerCube siangnya,bobot;uniform vec3 atas,bawah;uniform float siang,tingkat;uniform int sisi;${SISI}void main(){vec3 d=arah(q);vec2 b=textureLod(bobot,d,tingkat).rg;gl_FragColor=vec4(mix(atas*b.r+bawah*b.g,textureLod(siangnya,d,tingkat).rgb,siang),1.);}` }));
  layar.frustumCulled = false; const panggung = new THREE.Scene(), mata = new THREE.Camera(); panggung.add(layar); scene.environment = hasil.texture;
  const susun = (sisi) => { const lama = renderer.getRenderTarget(); U.sisi.value = sisi; hasil.texture.mipmaps.forEach((_, i) => { U.tingkat.value = i; hasil.viewport.set(0, 0, hasil.width >> i, hasil.width >> i); renderer.setRenderTarget(hasil, sisi, i); renderer.render(panggung, mata); }); hasil.viewport.set(0, 0, hasil.width, hasil.width); renderer.setRenderTarget(lama); };
  const lama = new THREE.Vector4(0, 0, 0, 1), kini = new THREE.Vector4(), terangnya = (q) => q.r * .3 + q.g * .6 + q.b * .1; let sisi = 6;
  return (dt, atas, bawah, siang) => {
    if (siang > .985) siang = 1; if (siang === 1) kini.set(0, 0, 0, 1); else kini.set(atas.r + bawah.r, atas.g + bawah.g, atas.b + bawah.b, siang);
    const beda = Math.hypot(lama.x - kini.x, lama.y - kini.y, lama.z - kini.z, lama.w - kini.w);
    if (beda > .6 || (sisi > 5 && beda > .01)) { lama.copy(kini); const bagi = Math.max(.02, terangnya(atas) * .4 + terangnya(bawah) * .6) / rata; datar(U.atas.value.copy(atas).multiplyScalar(1 / bagi)); datar(U.bawah.value.copy(bawah).multiplyScalar(1 / bagi)); U.siang.value = siang; sisi = 0; if (beda > .6) while (sisi < 6) susun(sisi++); }
    if (sisi < 6) susun(sisi++);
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
