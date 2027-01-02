// Potongan Jalan Raya dengan three.js, memakai cara hemat yang sama dengan gamenya: benda yang sudah digabung, kendaraan digambar beramai-ramai, dan bayangan benda diam yang disimpan.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { UltraHDRLoader } from 'three/addons/loaders/UltraHDRLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { pasangBayanganDiam } from '../../simulator-game/src/bayangan-diam.js';
import { ARAH, BANYAK, arahPemain, dekat, kameraX, kendaraan, letak, pejalan, petak } from './lakon.js';
import { ukur } from './ukur.js';
import data from '../mentah/data.json';

const U = new URLSearchParams(location.search), ramai = +U.get('ramai') || 0, HP = matchMedia('(pointer: coarse)').matches, q = BANYAK[ramai];
const canvas = document.querySelector('canvas'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true }), scene = new THREE.Scene(), S = data.suasana;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = S.terang; renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.debug.checkShaderErrors = U.has('cek');
const camera = new THREE.PerspectiveCamera(HP ? 52 : 45, 1, .1, 340); camera.quaternion.set(...ARAH); const ukuran = () => { renderer.setPixelRatio(HP ? .85 : 1); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; ukuran(); addEventListener('resize', ukuran);
scene.fog = new THREE.Fog(new THREE.Color().setRGB(...S.kabut[0]), S.kabut[1], S.kabut[2]); let matahari;
for (const l of S.lampu) { if (!l.tampak) continue; const w = new THREE.Color().setRGB(...l.warna); let o; if (l.jenis === 'HemisphereLight') o = new THREE.HemisphereLight(w, new THREE.Color().setRGB(...l.tanah), l.kuat); else if (l.jenis === 'PointLight') { o = new THREE.PointLight(w, l.kuat, l.jarak, l.redup); o.position.fromArray(l.di); } else { matahari = o = new THREE.DirectionalLight(w, l.kuat); const B = l.bayang; o.position.fromArray(l.di); o.target.position.fromArray(l.ke); scene.add(o.target); o.castShadow = true; Object.assign(o.shadow.camera, { left: -B.luas, right: B.luas, top: B.luas, bottom: -B.luas, near: B.dekat, far: B.jauh }); o.shadow.camera.layers.enable(1); o.shadow.mapSize.setScalar(B.peta); o.shadow.radius = B.radius; o.shadow.bias = B.bias; o.shadow.normalBias = B.normalBias; } scene.add(o); }

const berlapis = async (i) => { const [u, d, ulang] = data.lapis[i], b = await createImageBitmap(await (await fetch(`./assets/l${i}.webp`)).blob(), { colorSpaceConversion: 'none' }), c = new OffscreenCanvas(u, u * d), g = c.getContext('2d'); g.drawImage(b, 0, 0); const t = new THREE.DataArrayTexture(new Uint8Array(g.getImageData(0, 0, u, u * d).data.buffer), u, u, d); Object.assign(t, { colorSpace: THREE.SRGBColorSpace, wrapS: ulang, wrapT: ulang, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true }); return t; };
/** Seperti bahanPadat di game: tiap titik membawa nomor lapisan, kekasaran, dan kelogamannya. */
function padat(asal, lapisan) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: asal.side, roughness: 1, metalness: 1 }), G = !!lapisan;
  m.onBeforeCompile = (s) => { if (G) s.uniforms.lapisan = { value: lapisan }; s.vertexShader = `attribute vec4 _rupa;varying vec3 vRupa;varying vec2 vUvPadat;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>\nvRupa = _rupa.xyz; ${G ? 'vUvPadat = uv;' : ''}`);
    s.fragmentShader = `${G ? 'uniform highp sampler2DArray lapisan;\n' : ''}varying vec3 vRupa;varying vec2 vUvPadat;\n${s.fragmentShader}`.replace('#include <map_fragment>', G ? 'float nomor = floor(vRupa.x * 255. + .5); diffuseColor.rgb *= mix(texture(lapisan, vec3(vUvPadat, nomor)).rgb, vec3(1.), step(254., nomor));' : '').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor *= vRupa.y;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= vRupa.z;'); };
  m.customProgramCacheKey = () => `padat-${G}`; return m;
}
const POLOS = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), muat = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), diam = [], V = {}, L = [], orang = []; let langit, pemain;
const BAGIAN = 24, [glb, langitnya, lapisan, ...badan] = await Promise.all([Promise.all(Array.from({ length: BAGIAN }, (_, i) => muat.loadAsync(`./assets/jalan${i}.glb`))), new UltraHDRLoader().loadAsync('./assets/langit.hdr.jpg'), Promise.all(data.lapis.map((_, i) => berlapis(i))), ...Array.from({ length: data.orang }, (_, i) => muat.loadAsync(`./assets/orang${i}.glb`))]);
langitnya.mapping = THREE.EquirectangularReflectionMapping; scene.environment = langitnya; scene.environmentIntensity = S.env;
const daftar = kendaraan(data.jenis, q), muatan = data.jenis.map((_, i) => daftar.filter((k) => k.rupa === i).length), siapkan = (m) => { if (m.transparent) Object.assign(m, { forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }); return m; };
const sama = new Map(), bahanPadat = (m, i) => { const k = `${m.uuid}/${i}`; if (!sama.has(k)) sama.set(k, padat(m, i < 99 ? lapisan[i] : null)); return sama.get(k); };
// berkasnya banyak, tapi bahan yang namanya sama tetap satu bahan
const satu = new Map(), samakan = (m) => { const k = `${m.name}/${m.vertexColors}`; if (!satu.has(k)) satu.set(k, m); return satu.get(k); };
for (const o of glb.flatMap((g) => [...g.scene.children])) { o.material = samakan(o.material);
  const [jenis, ...n] = o.name.split('_').map((v, i) => (i ? +v : v)), kawanan = (maks) => { const m = new THREE.InstancedMesh(o.geometry, o.material, maks); m.frustumCulled = false; m.count = 0; m.visible = false; scene.add(m); return m; };
  if (jenis === 'S') { langit = o; o.material.fog = false; o.material.depthWrite = false; o.renderOrder = -1; scene.add(o); }
  else if (jenis === 'D') { const [lihat, bayang, lapis, rupa, tembus] = n; if (!lihat) { o.layers.set(1); o.material = POLOS; } else if (rupa) o.material = bahanPadat(o.material, lapis); else siapkan(o.material); o.castShadow = !!bayang; o.receiveShadow = !!lihat; o.userData.tampak = lihat | bayang; o.matrixAutoUpdate = false; scene.add(o); diam.push(o); }
  else if (jenis === 'V') { const [i, t, bayangan, bayangi, rupa, tembus] = n; if (!muatan[i]) continue; if (bayangan) o.material = POLOS; else if (rupa) o.material = bahanPadat(o.material, 99); else siapkan(o.material); const m = kawanan(muatan[i]); if (bayangan) { m.layers.set(1); m.castShadow = true; } else { m.castShadow = !!bayangi && !tembus; m.receiveShadow = true; } (V[`${i}/${t}`] ??= []).push(m); }
  else if (jenis === 'L') { const m = kawanan(q.jauh); m.castShadow = m.receiveShadow = true; (L[n[0]] ??= [])[n[1]] = m; }
}
const hidupkan = (g, geser) => { const o = new THREE.Group(), isi = SkeletonUtils.clone(g.scene); o.add(isi); isi.traverse((m) => { if (m.isMesh) { m.castShadow = !/Teeth|Lash|Eye/.test(`${m.name} ${m.material.name}`); m.receiveShadow = true; } }); const mixer = new THREE.AnimationMixer(isi); mixer.clipAction(g.animations[0]).play(); mixer.update(geser); scene.add(o); return { o, mixer }; };
pemain = hidupkan(badan[0], 0); for (let i = 0; i < q.dekat; i++) orang.push(hidupkan(badan[1 + i % (badan.length - 1)], i * .37));
pasangBayanganDiam(renderer, scene, matahari);

const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), SATU = new THREE.Vector3(1, 1, 1), taruh = (m, x, y, z, h) => m.setMatrixAt(m.count++, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, h, 0)), SATU)); let lalu = 0, ke = 0;
const semua = [...Object.values(V).flat(), ...L.flat()];
function gambar(t) {
  const dt = Math.min(.1, Math.max(0, t - lalu)), cx = kameraX(t), p = petak(cx); lalu = t; camera.position.set(cx, 1.876, 6.5); langit.position.set(cx, 0, 6.5); for (const o of diam) o.visible = !!(o.userData.tampak >> p & 1);
  for (const m of semua) m.count = 0; for (const k of daftar) { const x = letak(k, t); for (const m of V[`${k.rupa}/${Math.hypot(x - cx, k.z - 6.5) < 13.5 ? 1 : 0}`]) taruh(m, x, 0, k.z, k.v > 0 ? Math.PI / 2 : -Math.PI / 2); }
  for (let i = 0; i < q.jauh; i++) { const o = pejalan(i, q.jauh, t); taruh(L[i % L.length][o.pose], o.x, 0, o.z, o.a * Math.PI / 2); } for (const m of semua) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }
  const a = arahPemain(t); pemain.o.position.set(cx - 3, -.12, 6.5); pemain.o.rotation.y = a * Math.PI / 2; pemain.mixer.update(dt); for (let i = 0; i < orang.length; i++) { const o = dekat(i, orang.length, t); orang[i].o.position.set(o.x, 0, o.z); orang[i].o.rotation.y = o.a * Math.PI / 2; orang[i].mixer.update(dt); }
  renderer.shadowMap.needsUpdate = ke++ % 3 === 0; renderer.render(scene, camera);
}
const gl = renderer.getContext(); await renderer.compileAsync(scene, camera);
ukur({ nama: 'three', jalur: 'WebGL 2', gambar, selesai: () => { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }, gl });
