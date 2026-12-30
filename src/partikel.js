import * as THREE from 'three';
import { GEDUNG, kotakGedung } from './gedung-data.js';
import { tinggi } from './peta.js';

// Butiran kecil di udara: uap kuah, asap wajan dan knalpot, cipratan air, laron di bawah lampu, debu di sinar matahari, dan garis hujan.
// Semuanya satu kali gambar (hujan satu lagi), dan hanya hidup di sekitar pemain.

const MAKS = 420, HUJAN = 1300, LEBAR = 26, TINGGI = 12;
/** Sumber tetap: [jenis, x, y, z, jam buka, jam tutup] */
const di = (nama, a, y, v) => { const { x, z, putar, s } = GEDUNG.find((g) => g.nama === nama), c = Math.cos(putar), d = Math.sin(putar); return [x + (a * c + v * d) * s, y, z + (v * c - a * d) * s]; };
const SUMBER = [
  ['uap', ...di('gerobak-bakso', .72, 1.3, .05), 9, 23], ['asap', ...di('gerobak-nasi-goreng', -.55, 1.15, 0), 16, 24], ['uap', ...di('warung-bu-tini', -1.5, 1.35, -2.5), 5.5, 22],
  ['uap', ...di('kios-kopi', 0, 1.35, .1), 6, 23], ['asap', -34, .3, -52, 15, 19],
];
//            umur, besar awal, besar akhir, pekat, naik, warna
const JENIS = {
  uap: [2.1, .12, .55, .7, .42, [1.5, 1.5, 1.5]], asap: [3, .14, .9, .5, .5, [1, 1, 1.02]], knalpot: [1.1, .08, .45, .45, .16, [.55, .55, .58]],
  air: [.42, .035, .05, .75, 0, [.8, .88, .95]], debu: [6, .007, .007, .3, .02, [1, .93, .78]], laron: [5, .014, .014, .9, 0, [1, .9, .6]],
  // kebakaran: warnanya di atas 1 karena malam hari semuanya digelapkan; semprot: air dari ember dan selang
  kepul: [3.4, .5, 2.7, .42, 1.5, [.34, .27, .25]], sisa: [3.6, .2, 1.3, .22, .5, [.8, .8, .82]], bara: [1.9, .035, .02, 1, 1.3, [16, 6, 1.6]], semprot: [.8, .05, .16, .6, 0, [2.2, 2.5, 2.8]],
};

export function buatPartikel(scene, { terkurung }) {
  const pos = new Float32Array(MAKS * 3), sifat = new Float32Array(MAKS * 2), warna = new Float32Array(MAKS * 3), g = new THREE.BufferGeometry(), A = {};
  for (const [n, a, k] of [['position', pos, 3], ['sifat', sifat, 2], ['color', warna, 3]]) g.setAttribute(n, A[n] = new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage));
  const terang = { value: new THREE.Color(1, 1, 1) }, skala = { value: 600 };
  const titik = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { terang, skala },
    vertexShader: 'attribute vec2 sifat;attribute vec3 color;uniform float skala;varying float a;varying vec3 w;varying float k;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;float s=skala*sifat.x/max(.3,-p.z);gl_PointSize=clamp(s,1.5,260.);k=step(.03,sifat.x);a=sifat.y*min(1.,s/1.5)*smoothstep(.4,1.4,-p.z);w=color;}',
    fragmentShader: 'uniform vec3 terang;varying float a;varying vec3 w;varying float k;void main(){float r=length(gl_PointCoord-.5)*2.;float f=mix(1.-smoothstep(.5,1.,r),pow(max(0.,1.-r),1.6),k);if(f*a<.003)discard;gl_FragColor=vec4(w*terang,f*a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  titik.frustumCulled = false; titik.renderOrder = 4; scene.add(titik);

  // garis hujan dihitung di kartu grafis dari benih tetap, membungkus di sekitar kamera
  const benih = new Float32Array(HUJAN * 6), ujung = new Float32Array(HUJAN * 2); for (let i = 0; i < HUJAN; i++) { const b = [Math.random(), Math.random(), Math.random()]; benih.set([...b, ...b], i * 6); ujung[i * 2 + 1] = 1; }
  const gh = new THREE.BufferGeometry(); gh.setAttribute('position', new THREE.BufferAttribute(benih, 3)); gh.setAttribute('ujung', new THREE.BufferAttribute(ujung, 1));
  const U = { waktu: { value: 0 }, mata: { value: new THREE.Vector3() }, kuat: { value: 0 }, atap: { value: new THREE.Vector4(1, 0, 1, 0) }, terang };
  const garis = new THREE.LineSegments(gh, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
    vertexShader: `attribute float ujung;uniform float waktu;uniform vec3 mata;uniform vec4 atap;varying float a;void main(){vec2 L=vec2(${LEBAR}.);vec2 q=mata.xz+mod(position.xz*L*vec2(1.,1.)-mata.xz,L)-L*.5;float y=mod(position.y*${TINGGI}.-waktu*(11.+position.x*3.),${TINGGI}.);
      vec3 p=vec3(q.x+ujung*.05,y+ujung*.75,q.y);if(q.x>atap.x&&q.x<atap.y&&q.y>atap.z&&q.y<atap.w)p.y=-9.;vec4 v=viewMatrix*vec4(p,1.);a=smoothstep(.5,2.,-v.z)*(1.-smoothstep(9.,13.,-v.z)*.7)*(1.-ujung*.8);gl_Position=projectionMatrix*v;}`,
    fragmentShader: 'uniform float kuat;uniform vec3 terang;varying float a;void main(){gl_FragColor=vec4(vec3(.78,.85,.92)*(terang*.8+.12),a*kuat*.75);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  garis.frustumCulled = false; garis.renderOrder = 5; garis.visible = false; scene.add(garis);

  const ATAP = GEDUNG.filter((q) => /minimarket|kedai|warteg|puskesmas|sekolah|kantor-lurah|masjid|rental/.test(q.nama)).map((q) => { const b = kotakGedung(q); return [Math.min(...b.map((o) => o.x0)), Math.max(...b.map((o) => o.x1)), Math.min(...b.map((o) => o.z0)), Math.max(...b.map((o) => o.z1))]; });
  const l = [], jeda = new Map(); let n = 0;
  function tambah(jenis, x, y, z, vx = 0, vy = 0, vz = 0) { if (l.length >= MAKS) return; const J = JENIS[jenis]; l.push({ J, jenis, x, y, z, vx, vy: vy + J[4], vz, t: 0, u: J[0] * (.7 + Math.random() * .6), f: Math.random() * 6.3 }); }
  /** Boleh keluar sekarang? Paling banyak `per` butir tiap detik untuk tiap sumber. */
  const giliran = (kunci, per, dt) => { const v = (jeda.get(kunci) ?? Math.random()) + per * dt, k = Math.floor(v); jeda.set(kunci, v - k); return Math.min(k, 6); };
  const R = (a) => (Math.random() - .5) * 2 * a;

  return {
    tambah, get banyak() { return l.length; },
    /** di dalam bangunan beratap, supaya hujan tidak terdengar dan terlihat menembus */
    beratap: (x, z) => ATAP.some((a) => x > a[0] + .4 && x < a[1] - .4 && z > a[2] + .4 && z < a[3] - .4),
    /** ket: { jam, malam, hujan, basah, matahari: Color, mata: Camera, kaki: {x,z,laju}|null, kendaraan: [{x,z,h,v,jenis,panjang}], lampu: [[x,y,z]], tinggiLayar } */
    update(dt, { jam, malam, hujan, basah, cahaya, sinar = 0, camera, pusat, kaki, kendaraan, lampu, tinggiLayar }) {
      const p = pusat, dekat = (x, z, r) => (x - p.x) ** 2 + (z - p.z) ** 2 < r * r; terang.value.copy(cahaya); for (const k of ['r', 'g', 'b']) terang.value[k] = Math.max(.24, terang.value[k]); skala.value = tinggiLayar / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / 1; const luar = !terkurung();
      for (const [i, [j, x, y, z, a, b]] of SUMBER.entries()) if (jam > a && jam < b && dekat(x, z, 30)) for (let k = giliran(i, j === 'uap' ? 9 : 8, dt); k > 0; k--) tambah(j, x + R(.12), y, z + R(.12), R(.06), R(.05), R(.06));
      for (const [i, c] of kendaraan.entries()) { if (!dekat(c.x, c.z, 24)) continue; const s = Math.sin(c.h), q = Math.cos(c.h), v = Math.abs(c.v), L = c.panjang * .5;
        if (c.asap && v > .3) for (let k = giliran(`k${i}`, 7, dt); k > 0; k--) tambah('knalpot', c.x - s * L, .3, c.z - q * L, -s * .5 + R(.1), 0, -q * .5 + R(.1));
        if (basah > .35 && v > 2.5) for (let k = giliran(`r${i}`, Math.min(70, v * 7) * basah, dt); k > 0; k--) { const e = R(.25), d = Math.random() < .5 ? L * .6 : -L * .7; tambah('air', c.x + s * d + q * e, tinggi(c.x, c.z) + .05, c.z + q * d - s * e, -s * v * .25 + q * Math.sign(e) * (.6 + Math.random()), 1 + Math.random() * v * .16, -q * v * .25 - s * Math.sign(e) * (.6 + Math.random())); } }
      if (kaki && basah > .4 && kaki.laju > .8) for (let k = giliran('kaki', kaki.laju * 7 * basah, dt); k > 0; k--) tambah('air', kaki.x + R(.14), tinggi(kaki.x, kaki.z) + .03, kaki.z + R(.14), R(.7), .7 + Math.random() * .7, R(.7));
      if (luar && hujan > .05) for (let k = giliran('jatuh', 190 * hujan, dt) + giliran('jatuh2', 130 * hujan, dt); k > 0; k--) { const a = Math.random() * 6.283, r = 1 + Math.sqrt(Math.random()) * 9, x = camera.position.x + Math.cos(a) * r, z = camera.position.z + Math.sin(a) * r; tambah('air', x, tinggi(x, z) + .02, z, R(.5), .5 + Math.random() * .6, R(.5)); }
      if (luar && malam < .3 && hujan < .05 && jam > 6) for (let k = giliran('debu', 5 + 9 * sinar, dt); k > 0; k--) tambah('debu', camera.position.x + R(4), .3 + Math.random() * 2.6, camera.position.z + R(4), R(.06), 0, R(.06));
      if (malam > .5 && hujan < .05) for (const [i, q] of lampu.entries()) if (!q.api && dekat(q[0], q[2], 22)) for (let k = giliran(`l${i}`, 1.6, dt); k > 0; k--) tambah('laron', q[0], q[1], q[2]);
      n = 0;
      for (let i = l.length - 1; i >= 0; i--) {
        const o = l[i]; o.t += dt; if (o.t >= o.u || ((o.jenis === 'air' || o.jenis === 'semprot') && o.y < .01)) { l[i] = l[l.length - 1]; l.pop(); continue; }
        if (o.jenis === 'air' || o.jenis === 'semprot') o.vy -= 9.8 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; const t = o.t / o.u, [, s0, s1, pekat, , w] = o.J; let x = o.x, y = o.y, z = o.z, c = 1;
        if (o.jenis === 'laron') { const a = o.f + o.t * 5.2, r = .16 + .14 * Math.sin(o.t * 2.3 + o.f); x += Math.cos(a) * r; z += Math.sin(a * 1.13) * r; y += Math.sin(a * .8) * .16 - .1; c = 2.2; } else if (o.J[2] > .3) { x += Math.sin(o.t * 1.7 + o.f) * .05 * o.t + o.t * .05; }
        pos.set([x, y, z], n * 3); sifat.set([s0 + (s1 - s0) * Math.sqrt(t), pekat * Math.min(1, t * 6) * (1 - t)], n * 2); warna.set([w[0] * c, w[1] * c, w[2] * c], n * 3); n++;
      }
      g.setDrawRange(0, n); titik.visible = n > 0; for (const k in A) { A[k].clearUpdateRanges(); A[k].addUpdateRange(0, n * A[k].itemSize); A[k].needsUpdate = true; }
      garis.visible = hujan > .02 && luar; U.kuat.value = hujan; U.waktu.value += dt; U.mata.value.copy(camera.position); let at = null; for (const a of ATAP) if (dekat((a[0] + a[1]) / 2, (a[2] + a[3]) / 2, 26)) at = a; at ? U.atap.value.set(...at) : U.atap.value.set(1, 0, 1, 0);
    },
  };
}
