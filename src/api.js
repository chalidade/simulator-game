import * as THREE from 'three';
import { FONT, board, makeCanvas, texture } from './bahan.js';
import { HP } from './perangkat.js';

// Api, asap, dan bekas kebakaran di gang. Tidak menambah lampu: cahayanya memakai satu tempat di daftar lampu kota (world.lampu), jadi jumlah lampu yang menyala tetap sama.
const { PI, sin, cos, max, min } = Math, MAKS = HP ? 34 : 72, acak = (n) => { const v = Math.sin(n * 91.17 + 3.7) * 43758.5; return v - Math.floor(v); };
/** Tempat api keluar: [x, y, z, lebar, tinggi, mulai di tingkat berapa]. Rumahnya di sisi timur, mukanya di x 1.7. */
const RUMAH = [[1.35, 2.75, -10.6, .9, 1.7, 1], [1.35, 2.75, -11.9, .9, 1.9, 1], [2.2, 4.3, -11.3, 1.5, 2.2, 1], [3.6, 5, -10.9, 1.8, 2.5, 1], [1.5, .1, -11.0, .8, 1.9, 2], [1.5, .15, -11.9, .8, 2.1, 2], [1.4, 1.5, -12.4, .8, 1.7, 2], [2.6, 4.6, -12.4, 1.7, 2.6, 2], [4.8, 4.7, -11.8, 2, 2.7, 2], [1.35, .1, -10.2, .8, 1.6, 3], [2.4, 3.6, -9.4, 1.4, 1.9, 3], [2.4, 3.6, -13.4, 1.4, 1.9, 3], [5.6, 4.4, -10.4, 2, 2.6, 3]];
/** Yang ikut terbakar kalau tidak sempat ditolong. */
const LAIN = { sum: [[1.25, .1, -13.9, .8, 1.3], [1.35, .3, -14.5, .7, 1.2]], tini: [[1.5, 2.3, -4.9, 1.2, 1.5], [2.4, 2.8, -4.2, 1.6, 1.9], [1.7, 1, -5.4, .8, 1.3]], usaha: [[12.6, 2.3, .9, 1.2, 1.5], [13.9, 2.4, .7, 1.2, 1.6]] };

export function buatApi({ scene, hangatkan, partikel, lampu }) {
  const butir = [], tambahan = new Set(); let tingkat = 0, waktu = 0, kuat = 0, jeda = 0, sisa = 0;
  // ---- lidah api: kertas tegak yang selalu menghadap kamera, bentuknya dihitung di kartu grafis ----
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const letak = new THREE.InstancedBufferAttribute(new Float32Array(MAKS * 4), 4).setUsage(THREE.DynamicDrawUsage), ukur = new THREE.InstancedBufferAttribute(new Float32Array(MAKS * 3), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('letak', letak); g.setAttribute('ukur', ukur); g.instanceCount = 0;
  const U = { waktu: { value: 0 } }, api = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: U,
    vertexShader: 'attribute vec4 letak;attribute vec3 ukur;varying vec2 u;varying float b;varying float k;void main(){u=position.xy;b=letak.w;k=ukur.z;vec4 v=viewMatrix*vec4(letak.xyz,1.);vec3 a=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);v.xyz+=vec3(1.,0.,0.)*position.x*ukur.x*.5+a*position.y*ukur.y;gl_Position=projectionMatrix*v;}',
    fragmentShader: `uniform float waktu;varying vec2 u;varying float b;varying float k;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
      void main(){float t=waktu*(1.5+fract(b*3.7))+b*17.;float a=n(vec2(u.x*1.7+b*9.,u.y*2.4-t*1.5)),c=n(vec2(u.x*4.2-b*5.,u.y*5.5-t*2.6));float x=u.x+(a-.5)*u.y*1.3+(c-.5)*.34*u.y;
      float w=.62*pow(1.-u.y,.7)*(.55+.9*a);float f=smoothstep(w,w*.25,abs(x))*smoothstep(0.,.1,u.y)*smoothstep(1.,.55,u.y+(c-.5)*.5);if(f*k<.01)discard;float i=f*(1.-u.y*.75)*(.6+.7*c);
      vec3 q=mix(vec3(1.5,.16,.02),vec3(2.6,1.05,.18),smoothstep(.15,.6,i));q=mix(q,vec3(3.2,2.4,1.1),smoothstep(.62,1.05,i));gl_FragColor=vec4(q*f*k,f);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  api.frustumCulled = false; api.renderOrder = 3; api.visible = false; scene.add(api);
  // ---- pantulan cahaya di tanah dan tembok seberangnya ----
  const [kanvas, p] = makeCanvas(128, 128), r = p.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,150,60,1)'); r.addColorStop(.5, 'rgba(255,110,30,.35)'); r.addColorStop(1, 'rgba(255,90,20,0)'); p.fillStyle = r; p.fillRect(0, 0, 128, 128);
  const pantul = new THREE.Group(), cahaya = new THREE.MeshBasicMaterial({ map: texture(kanvas), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }); for (const [w, h, x, y, z, a, b] of [[3.3, 8, 0, .035, -11.3, -PI / 2, 0], [7.5, 4.4, -1.62, 1.7, -11.3, 0, PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cahaya); m.position.set(x, y, z); m.rotation.set(a, b, 0); m.renderOrder = 2; pantul.add(m); } pantul.visible = false; scene.add(pantul);
  const nyala = Object.assign([.35, 2.5, -11.2, 15, '#ff8436', 0, true], { api: true });
  let hangat = null; const siapkan = () => (hangat ??= hangatkan([api, pantul]).catch(() => {}));

  function susun() {
    butir.length = 0; const isi = [...RUMAH.filter((s) => s[5] <= tingkat), ...[...tambahan].flatMap((id) => LAIN[id] ?? [])], per = Math.max(1, Math.floor(MAKS / Math.max(1, isi.length))), n = Math.min(HP ? 3 : 5, per);
    isi.forEach(([x, y, z, w, h], i) => { for (let k = 0; k < n; k++) { const a = acak(i * 7 + k), b = acak(i * 13 + k * 5 + 1); butir.push([x + (a - .5) * .25, y + (k % 2) * .06, z + (b - .5) * w * 1.1, w * (.8 + a * .6), h * (.65 + b * .55), acak(i + k * 3.3)]); } });
    butir.length = min(butir.length, MAKS); butir.forEach(([x, y, z, , , b], i) => letak.set([x, y, z, b], i * 4)); letak.needsUpdate = true; g.instanceCount = butir.length;
  }
  return {
    get tingkat() { return tingkat; }, siapkan,
    /** tingkat 0: padam. Makin tinggi makin besar, sampai 3. lain: yang ikut terbakar. */
    atur(n, lain = []) {
      const sama = n === tingkat && lain.length === tambahan.size && lain.every((id) => tambahan.has(id)); if (sama) return; tingkat = n; tambahan.clear(); for (const id of lain) tambahan.add(id); if (n) siapkan();
      const ada = lampu.includes(nyala); if (n && !ada) lampu.push(nyala); else if (!n && ada) lampu.splice(lampu.indexOf(nyala), 1); api.visible = pantul.visible = n > 0; if (n) susun(); else kuat = 0;
    },
    /** Asap tipis dari puing sesudah apinya padam. */
    puing(ya) { sisa = ya ? 1 : 0; },
    /** redup: 0 sampai 1, dipakai waktu apinya disiram. di: { x, z } pemain atau kamera adegan */
    update(dt, di, redup = 1) {
      waktu += dt; const jauh = Math.hypot(di.x - 1.7, di.z + 11.3), P = partikel(); jeda += dt * (HP ? .55 : 1);
      if (!tingkat) { if (sisa && jauh < 40) while (jeda > .3) { jeda -= .3; P.tambah('sisa', 2 + Math.random() * 3, 2 + Math.random() * 2, -12.6 + Math.random() * 2.6, 0, 0, 0); } else jeda = 0; return; }
      kuat += (redup - kuat) * min(1, dt * 1.4); U.waktu.value = waktu % 900; const kedip = .84 + .1 * sin(waktu * 11) * sin(waktu * 7.3) + .06 * sin(waktu * 23);
      butir.forEach(([, , , w, h, b], i) => { const k = kuat * (.8 + .2 * sin(waktu * (3 + b * 4) + b * 20)); ukur.set([w * (.6 + .4 * kuat), h * (.35 + .65 * k), min(1, k * 1.1)], i * 3); }); ukur.needsUpdate = true;
      nyala[5] = (.9 + tingkat * .75) * kedip * kuat; cahaya.opacity = (.16 + tingkat * .07) * kedip * kuat;
      if (jauh > 75) { jeda = 0; return; } const l = tingkat * 4 + 6; while (jeda > 1 / l) { jeda -= 1 / l; const [x, y, z, , h] = butir[Math.floor(Math.random() * butir.length)] ?? [2, 3, -11, 1, 1]; if (Math.random() < .62) P.tambah('kepul', x + .3, max(2.2, y + h * .8), z, -.12 + Math.random() * .3, .2, (Math.random() - .5) * .4); else P.tambah('bara', x, y + h * .5, z, (Math.random() - .6) * 1.2, Math.random() * 1.2, (Math.random() - .5) * 1.4); }
    },
  };
}

// ---- barang yang diselamatkan ----
const cat = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: .85, ...o }), kotak = (g, a, b, c, m, x, y, z, ry = 0, rz = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); o.position.set(x, y, z); o.rotation.set(0, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const putar = (l, m) => { const o = new THREE.Mesh(new THREE.LatheGeometry(l.map(([x, y]) => new THREE.Vector2(x, y)), 26), m); o.castShadow = o.receiveShadow = true; return o; };
/** gas: tabung melon 3 kg; cucian: karung baju; dus: kardus dagangan; koper; ember. Titik nolnya di dasar benda. */
export const BARANG = {
  gas() { const g = new THREE.Group(), h = cat('#4fae3f', { roughness: .45 }); g.add(putar([[0, 0], [.1, 0], [.11, .02], [.09, .03], [.13, .05], [.158, .1], [.162, .17], [.15, .23], [.1, .275], [.04, .29], [0, .29]], h)); const k = new THREE.Mesh(new THREE.CylinderGeometry(.095, .095, .09, 24, 1, true), cat('#4fae3f', { roughness: .45, side: THREE.DoubleSide })); k.position.y = .325; g.add(k); const v = new THREE.Mesh(new THREE.CylinderGeometry(.02, .024, .08, 12), cat('#c9a23a', { metalness: .7, roughness: .3 })); v.position.y = .32; g.add(v); return g; },
  cucian() { const g = new THREE.Group(); g.add(putar([[0, 0], [.15, .005], [.2, .06], [.215, .16], [.2, .27], [.13, .35], [.06, .385], [.055, .4], [.09, .43], [.075, .44], [0, .41]], cat('#e8e3d4', { roughness: .95 }))); const pita = new THREE.Mesh(new THREE.TorusGeometry(.058, .012, 8, 24).rotateX(PI / 2), cat('#c43b4d')); pita.position.y = .393; g.add(pita); [['#3f77b5', .1, .3, .13], ['#d98a3a', -.13, .27, .1]].forEach(([w, x, y, z]) => { const o = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), cat(w)); o.scale.set(1, .55, .8); o.position.set(x, y, z); g.add(o); }); return g; },
  dus() { const g = new THREE.Group(), b = cat('#b98a55'); kotak(g, .42, .3, .32, b, 0, .15, 0); kotak(g, .06, .004, .324, cat('#dcc490'), 0, .302, 0); kotak(g, .2, .1, .004, cat('#f1e9d6'), 0, .16, .162); return g; },
  koper() { const g = new THREE.Group(), b = cat('#7a4a2b', { roughness: .6 }); kotak(g, .5, .34, .17, b, 0, .17, 0); for (const x of [-.15, .15]) kotak(g, .035, .345, .176, cat('#4d2d19'), x, .172, 0); kotak(g, .14, .03, .03, cat('#3a2213'), 0, .37, 0); return g; },
  ember() { const g = new THREE.Group(), m = cat('#2f6fc4', { roughness: .4, side: THREE.DoubleSide }); g.add(putar([[0, .005], [.1, .005], [.14, .25], [.15, .255]], m)); const a = new THREE.Mesh(new THREE.CircleGeometry(.132, 24).rotateX(-PI / 2), cat('#8fb6c9', { roughness: .1 })); a.position.y = .215; g.add(a); return g; },
};

// ---- bekasnya di hari-hari berikutnya ----
const gelombang = (w, h, a, f) => { const g = new THREE.PlaneGeometry(w, h, 26, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, a * (sin(x * f + y * 2.1) + .5 * sin(y * f * 1.3 - x * 1.7)) * (.45 + .55 * (.5 - y / h))); } g.computeVertexNormals(); return g; };
function jelaga() { const [c, x] = makeCanvas(256, 256); for (let i = 0; i < 90; i++) { const a = acak(i), b = acak(i + 40), u = 20 + a * 216, s = 26 + b * 46, v = 40 + acak(i + 90) * 130, r = x.createRadialGradient(u, v, 0, u, v, s); r.addColorStop(0, 'rgba(14,11,10,.2)'); r.addColorStop(1, 'rgba(14,11,10,0)'); x.fillStyle = r; x.fillRect(0, 0, 256, 256); } return new THREE.MeshStandardMaterial({ map: texture(c), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, side: THREE.DoubleSide }); }
/** @param rumah() fungsi hangus dari rumah-gang.js, atau null sebelum rumahnya datang */
export function buatBekas({ scene, hangatkan, rumah, tanaman }) {
  const bagian = {}; let kunci = '', gosongnya = '', layunya = null;
  /** Pot di depan rumahnya dan tanaman di balkonnya habis terbakar, dan tumbuh lagi sesudah rumahnya diperbaiki. */
  function layu(ya) {
    if (ya === !!layunya) return; if (!ya) { for (const [a, l] of layunya) { for (const [i, y] of l) a.setY(i, y); a.needsUpdate = true; } layunya = null; return; }
    const pot = tanaman()?.pot, hias = scene.getObjectByName('hiasan-gang'); if (!pot) return; layunya = new Map(); const cari = (o, x0, y0) => { const a = o.geometry?.attributes.position; if (!a || layunya.has(a)) return; const l = []; for (let i = 0; i < a.count; i++) if (a.getX(i) > x0 && a.getX(i) < 5 && a.getY(i) > y0 && a.getZ(i) > -13 && a.getZ(i) < -9.7) { l.push([i, a.getY(i)]); a.setY(i, -9); } if (l.length) { layunya.set(a, l); a.needsUpdate = true; } };
    for (const o of pot) cari(o, .7, -1); hias?.traverse((o) => cari(o, .55, 1.8));
  }
  const papan = (w, h, baris, latar, tinta) => board(w, h, (g, W, H) => { g.fillStyle = latar; g.fillRect(0, 0, W, H); g.strokeStyle = tinta; g.lineWidth = H * .03; g.strokeRect(H * .05, H * .05, W - H * .1, H * .9); g.fillStyle = tinta; baris.forEach(([t, y, s]) => { g.font = `${H * s}px ${FONT}`; g.fillText(t, W / 2, H * y, W * .88); }); });
  const buat = {
    terpal(g) { const m = cat('#2867b8', { roughness: .55, side: THREE.DoubleSide }), a = new THREE.Mesh(gelombang(3.1, 1.75, .05, 5), m); a.position.set(1.02, 3.55, -11.3); a.rotation.y = -PI / 2; const b = new THREE.Mesh(gelombang(3.1, 2.3, .06, 4), m); b.position.set(2.05, 4.72, -11.3); b.rotation.set(0, -PI / 2, 0); b.rotateX(-1.18); for (const o of [a, b]) { o.castShadow = o.receiveShadow = true; g.add(o); } },
    puing(g) { const h = cat('#1b1614', { roughness: 1 }), abu = cat('#4a4542', { roughness: 1 }); [[1.45, .75, -10.35, 1.7, .3, .1], [1.4, .8, -12.2, 1.8, -.22, .16], [1.5, .6, -11.7, 1.4, .5, -.1]].forEach(([x, y, z, t, a, b]) => { const o = kotak(g, .09, t, .09, h, x, y, z); o.rotation.set(a, 0, b); }); [[1.42, .045, -10.9, 1.1, .3], [1.36, .06, -12.3, .9, .7], [1.3, .05, -11.6, .8, 1.2]].forEach(([x, y, z, t, a]) => { kotak(g, .08, .07, t, h, x, y, z, a); }); for (let i = 0; i < 9; i++) { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(.2 + acak(i * 3) * .16, 2), i % 3 === 1 ? abu : h), p = o.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const n = .8 + .4 * acak(Math.round(p.getX(k) * 90) + Math.round(p.getY(k) * 70) * 3 + Math.round(p.getZ(k) * 50) * 7 + i); p.setXYZ(k, p.getX(k) * n, p.getY(k) * n, p.getZ(k) * n); } o.geometry.computeVertexNormals(); o.scale.set(.9, .22 + acak(i) * .2, 1.2 + acak(i + 9) * .5); o.rotation.y = acak(i + 5) * 1.4 - .7; o.position.set(1.4 + acak(i + 2) * .16, .015, -10.05 - acak(i * 1.7 + 4) * 2.5); o.receiveShadow = true; g.add(o); } },
    kayu(g) { for (let i = 0; i < 9; i++) kotak(g, .03, 2.3, .29, cat(['#d9b27c', '#cfa56c', '#e0bd8a'][i % 3]), 1.6, 1.17, -9.98 - i * .33); for (const y of [.5, 1.85]) kotak(g, .04, .09, 2.95, cat('#a9793f'), 1.57, y, -11.3); const s = new THREE.Mesh(gelombang(3.05, 1.2, .025, 17), cat('#c4ccd2', { roughness: .4, metalness: .5, side: THREE.DoubleSide })); s.position.set(1.3, 2.62, -11.3); s.rotation.set(0, -PI / 2, 0); s.rotateX(-1.05); s.castShadow = true; g.add(s); },
    posko(g) { const k = cat('#9a6b3c'); kotak(g, .55, .04, 1.05, k, -1.35, .74, -10.2); for (const x of [-1.57, -1.13]) for (const z of [-10.66, -9.74]) kotak(g, .05, .72, .05, k, x, .36, z); kotak(g, .28, .26, .34, cat('#c99a63'), -1.36, .89, -10.35); kotak(g, .16, .006, .03, cat('#22190f'), -1.36, 1.022, -10.35); const t = papan(.3, .2, [['BANTU', .36, .36], ['BU WATI', .7, .28]], '#fff', '#b3262c'); t.position.set(-1.215, .9, -10.35); t.rotation.y = PI / 2; g.add(t); kotak(g, .2, .02, .28, cat('#f3efe2'), -1.34, .772, -9.92, .2); const s = papan(1.05, .46, [['POSKO KEBAKARAN', .34, .27], ['Bantu perbaiki rumah Bu Wati', .7, .17]], '#fff7df', '#b3262c'); s.position.set(-1.06, .49, -10.2); s.rotation.y = PI / 2; g.add(s); },
    warung(g) { const m = jelaga(); for (const [w, h, x, y, z, ry] of [[2.6, 1.6, 1.52, 2.05, -5, -PI / 2], [2.6, 2.4, 1.62, 1.3, -5.6, -PI / 2]]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); } const t = new THREE.Mesh(gelombang(2.6, 1.7, .05, 5), cat('#d9742b', { roughness: .55, side: THREE.DoubleSide })); t.position.set(1.75, 2.78, -4.7); t.rotation.set(0, -PI / 2, 0); t.rotateX(-1.12); t.castShadow = true; g.add(t); g.terpal = t; },
    usaha(g) { const m = jelaga(); const o = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.7), m); o.position.set(13.3, 2.2, 2.24); g.add(o); const t = new THREE.Mesh(gelombang(1.9, 1.3, .05, 5), cat('#2867b8', { roughness: .55, side: THREE.DoubleSide })); t.position.set(12.5, 2.75, 1.7); t.rotation.x = -1.05; t.castShadow = true; g.add(t); },
    'cucian-buka'(g) { const s = papan(.95, .42, [['CUCIAN MBAK SUM', .35, .28], ['Tetap buka', .7, .24]], '#e9f5ff', '#1762a8'); s.position.set(1.62, 1.35, -15.2); s.rotation.y = -PI / 2; g.add(s); },
    'cucian-tutup'(g) { const s = papan(.95, .42, [['CUCIAN MBAK SUM', .35, .28], ['Tutup dulu, habis terbakar', .7, .19]], '#fff', '#a81d30'); s.position.set(1.62, 1.35, -15.2); s.rotation.y = -PI / 2; g.add(s); },
  };
  let nama = null; function pasang(k, ya) { if (!ya && !bagian[k]) return; if (!bagian[k]) { const g = bagian[k] = new THREE.Group(); buat[k](g); g.visible = false; scene.add(g); hangatkan([g]).catch(() => {}).then(() => { g.visible = !!g.mau; }); } const g = bagian[k]; if (g.mau !== ya && g.siap) g.visible = ya; g.mau = ya; g.siap = true; if (!ya) g.visible = false; else if (g.parent && g.sudah) g.visible = true; g.sudah = true; }
  return {
    bagian,
    /** b: hasil bekasKebakaran, atau null. api: seberapa gosong selagi masih terbakar. */
    atur(b, api = 0) {
      const k = JSON.stringify([b, api]); const H = rumah(), z = [b?.rumah ?? api, b?.tetangga ?? api * .5], j = z.join();
      if (H && gosongnya !== j) { gosongnya = j; H((r) => r.x > 1.6 && r.x < 1.8 && Math.abs(r.z + 11.3) < .4, z[0]); H((r) => r.x > 1.6 && r.x < 1.8 && (Math.abs(r.z + 8.2) < .4 || Math.abs(r.z + 14.4) < .4), z[1]); }
      layu((b?.rumah ?? api) > .6); if (k === kunci) return; kunci = k; for (const n of ['terpal', 'puing', 'kayu', 'posko', 'usaha']) pasang(n, !!b?.[n]); pasang('warung', !!b?.warung); if (bagian.warung) bagian.warung.terpal.visible = b?.warung === 2; for (const n of ['buka', 'tutup']) pasang(`cucian-${n}`, b?.cucian === n);
      const t = b?.papan?.join('|') ?? null; if (t !== nama) { if (bagian.papan) { bagian.papan.removeFromParent(); bagian.papan.material.map.dispose(); bagian.papan.material.dispose(); bagian.papan.geometry.dispose(); delete bagian.papan; } nama = t; if (t) { const l = b.papan, s = bagian.papan = papan(1.9, .62, l.map((q, i) => [q, l.length === 3 ? [.24, .52, .8][i] : [.36, .7][i], l.length === 3 ? [.17, .27, .15][i] : [.3, .18][i]]), l.length === 3 ? '#fff' : '#fff7df', l.length === 3 ? '#a81d30' : '#1d7d4c'); s.position.set(1.54, 1.75, -11.3); s.rotation.y = -PI / 2; scene.add(s); hangatkan([s]).catch(() => {}); } }
    },
  };
}
