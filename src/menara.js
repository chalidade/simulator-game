import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Menara di kejauhan untuk tingkat Ultra: pelat lantai, sirip, balkon, mahkota, dan isi atap yang sungguhan, digambar sekali jalan.
// Tingkat lain tetap memakai kotak bergambar di world.js. Letak dan tinggi keduanya dari daftar yang sama.

const LANTAI = 3.4, BETON = [[.93, .9, .83], [.72, .78, .83], [.84, .7, .6], [.6, .63, .66], [.95, .94, .92]];
/** Bentuk satu menara, terpusat di 0,0. Mengembalikan daftar geometri dengan uv dalam meter. bagian: 0 beton, 1 kaca, 2 lampu merah di pucuk. */
export function bentukMenara(i, w, t) {
  const l = [], beton = BETON[i % BETON.length], pakai = (g, bagian, warna, muka) => { const n = g.attributes.position.count, b = new Float32Array(n * 4); for (let k = 0; k < n; k++) b.set([...warna, bagian === 1 && muka && !muka(k) ? 0 : bagian], k * 4); g.setAttribute('rona_', new THREE.BufferAttribute(b, 4)); l.push(g); };
  const kotak = (x, z, a, d, y0, y1, bagian = 0, warna = beton) => { const h = y1 - y0, g = new THREE.BoxGeometry(a, h, d), uv = g.attributes.uv; for (let k = 0; k < 24; k++) { const s = k >> 2; uv.setXY(k, uv.getX(k) * (s < 2 ? d : a), s === 2 || s === 3 ? uv.getY(k) * d : y0 + uv.getY(k) * h); } pakai(g.translate(x, (y0 + y1) / 2, z), bagian, warna, (k) => (k >> 2) < 2 || (k >> 2) > 3); };
  const segi = (r, y0, y1, bagian, warna = beton) => { const g = new THREE.CylinderGeometry(r, r, y1 - y0, 8, 1).rotateY(Math.PI / 8).translate(0, (y0 + y1) / 2, 0), uv = g.attributes.uv, N = g.attributes.normal; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * r * 6.1, y0 + uv.getY(k) * (y1 - y0)); pakai(g, bagian, warna, (k) => Math.abs(N.getY(k)) < .5); };
  const lantai = (y0, y1, f) => { for (let y = y0; y < y1 - 1; y += LANTAI) f(y); };
  const atap = (y, r) => { kotak(0, 0, r * 1.02, .4, y, y + 1.4); kotak(r * .1, r * .08, r * .34, r * .26, y, y + 4.2); kotak(-r * .26, -r * .2, 2.6, 2.6, y, y + 2.8, 0, [.8, .8, .78]); kotak(-r * .26, r * .22, 3.4, 2, y, y + 1.8, 0, [.62, .64, .66]); kotak(r * .3, -r * .28, 2.2, 3.4, y, y + 2, 0, [.62, .64, .66]); };
  const tiang = (y, h) => { kotak(0, 0, .8, .8, y, y + h * .55); kotak(0, 0, .4, .4, y + h * .55, y + h); kotak(0, 0, 1, 1, y + h, y + h + .9, 2, [1, .1, .05]); };
  const tepi = (x, z, a, d, y0, y1) => { for (const e of [-1, 1]) { kotak(x, z + e * d / 2, a, .5, y0, y1); kotak(x + e * a / 2, z, .5, d, y0, y1); } };      // tembok pendek keliling atap
  const jenis = i % 4;
  if (jenis === 0) { // kantor bertingkat mengecil dengan sirip tegak
    for (const [k, a, b] of [[1, -1, .56], [.78, .56, .84], [.54, .84, 1]]) { const r = w * k, y0 = t * Math.max(a, 0) - (a < 0 ? 1 : 0), y1 = t * b, n = Math.round(r / 2.9); kotak(0, 0, r, r, y0, y1, 1); for (let j = 0; j <= n; j++) { const u = -r / 2 + r * j / n; for (const e of [-1, 1]) { kotak(u, e * r / 2, .55, 1.1, y0, y1 + .9); kotak(e * r / 2, u, 1.1, .55, y0, y1 + .9); } } lantai(y0 + LANTAI * 3, y1, () => {}); tepi(0, 0, r, r, y1, y1 + 1.3); for (const f of [.33, .66]) kotak(0, 0, r + .7, r + .7, y0 + (y1 - y0) * f, y0 + (y1 - y0) * f + .8); }
    atap(t, w * .5); tiang(t + 4, 13);
  } else if (jenis === 1) { // apartemen kembar, balkon di tiap lantai
    for (const [x, z, a, d, y1] of [[-w * .28, 0, w * .5, w * .74, t], [w * .3, w * .1, w * .46, w * .66, t * .86]]) { kotak(x, z, a, d, -1, y1, 1); for (const e of [-1, 1]) for (const f of [-1, 0, 1]) { kotak(x + f * (a / 2 - .7), z + e * d / 2, 1.5, .9, -1, y1 + .8); kotak(x + e * a / 2, z + f * (d / 2 - .8), .9, 1.7, -1, y1 + .8); }
      lantai(LANTAI, y1, (y) => { kotak(x, z, a + .3, d + .3, y - .25, y + .3); for (const e of [-1, 1]) for (const f of [-1, 1]) { kotak(x + f * a * .25, z + e * (d / 2 + .7), a * .27, 1.4, y - .2, y + 1.05, 0, beton.map((c) => Math.min(1, c * 1.08))); } }); tepi(x, z, a, d, y1, y1 + 1.4); kotak(x, z, a * .4, d * .34, y1, y1 + 3.8); kotak(x - a * .3, z + d * .26, 2.4, 2.4, y1, y1 + 2.6, 0, [.8, .45, .25]); }
    kotak(w * .02, 0, w * .16, w * .3, -1, t * .8); tiang(t + 3.8, 6);
  } else if (jenis === 2) { // kaca dengan pita beton di tiap lantai dan inti lift di sampingnya
    const d = w * .68; kotak(0, 0, w, d, -1, t, 1); lantai(LANTAI, t, (y) => kotak(0, 0, w + 1, d + 1, y - .35, y + .55)); kotak(-w * .5 - 1.4, 0, 3.8, d * .42, -1, t + 5); kotak(w * .5, d * .3, 2.4, 3, -1, t + 2.4); tepi(0, 0, w, d, t, t + 1.6);
    for (let j = 0; j < 6; j++) kotak(-w * .3 + j * w * .12, d / 2 - .4, .35, .35, t, t + 6.4); kotak(0, d / 2 - .4, w * .66, .5, t + 2.6, t + 6.4, 0, [.2, .36, .62]); kotak(0, -d * .1, w * .36, d * .34, t, t + 3.4); kotak(w * .32, 0, 3, 3, t, t + 2.4, 0, [.8, .8, .78]); tiang(t + 3.4, 5);
  } else { // segi delapan di atas kaki yang lebar
    const r = w * .5; kotak(0, 0, w * 1.24, w * 1.1, -1, LANTAI * 4, 1); lantai(LANTAI, LANTAI * 4.2, (y) => kotak(0, 0, w * 1.24 + 1, w * 1.1 + 1, y - .3, y + .5)); segi(r, LANTAI * 4, t * .9, 1); segi(r * .74, t * .9, t, 1); lantai(LANTAI * 5, t * .9, (y) => segi(r + .45, y - .2, y + .3, 0));
    for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2 + Math.PI / 8; kotak(Math.cos(a) * r, Math.sin(a) * r, 1.3, 1.3, LANTAI * 4, t * .9 + 3); } segi(r + .7, t * .9 - .4, t * .9 + 1, 0); segi(r * .8, t, t + 1, 0); atap(t + .6, r * 1.1); tiang(t + 5, 9);
  }
  return l;
}

/** @param letak [x, z, lebar, tinggi][] */
export function buatMenara(letak, { kabut, terang, malam }) {
  const semua = letak.flatMap(([x, z, w, t], i) => bentukMenara(i, w, t).map((g) => g.translate(x, 0, z)));
  const bahan = new THREE.ShaderMaterial({ fog: false, uniforms: { kabut, terang, malam }, vertexShader: 'varying vec2 u;varying float t;attribute vec4 rona_;varying vec4 rona;varying vec3 n;varying vec2 tempat;void main(){u=uv;t=position.y;n=normal;rona=rona_;tempat=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 kabut;uniform vec3 terang;uniform float malam;varying vec2 u;varying float t;varying vec3 n;varying vec4 rona;varying vec2 tempat;
      float acak(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){
        float sinar=.5+.36*n.x+.16*abs(n.z)+.3*max(n.y,0.)-.12*max(-n.y,0.);vec3 c=rona.rgb*terang*sinar,lampu=vec3(0.);
        if(rona.a>1.5){lampu=vec3(1.,.12,.06)*malam;}
        else if(rona.a>.5){
          vec2 q=vec2(u.x/1.7+floor(n.x*3.+n.z*7.)*31.,u.y/${LANTAI.toFixed(1)}),id=floor(q),f=q-id,s=max(fwidth(q),vec2(1e-4));float halus=smoothstep(.75,.3,max(s.x,s.y));
          vec2 a=smoothstep(vec2(.07,.16)-s*.5,vec2(.07,.16)+s*.5,f)*smoothstep(vec2(.93,.9)+s*.5,vec2(.93,.9)-s*.5,f);float buka=mix(.64,a.x*a.y,halus),h=acak(id),h2=acak(id+17.3),lorong=acak(vec2(id.y,floor(id.x/7.)+3.));
          vec3 langit=mix(vec3(.2,.27,.33),vec3(.5,.64,.76),clamp(t/80.+.25*f.y*halus+(h-.5)*.22,0.,1.)),kaca=mix(langit,vec3(.78,.74,.66),step(.8,h2)*.7*halus)*mix(1.,mix(.55,1.,smoothstep(1.,.72,f.y)),halus);
          c=mix(c*.78,kaca*terang*(.72+.4*sinar),buka);
          float hidup=mix(.3,step(.66,mix(h,lorong,.35)*1.12),halus);lampu=mix(vec3(1.,.8,.5),mix(vec3(1.,.93,.78),vec3(.72,.85,1.),step(.6,h2)),step(.35,h2))*hidup*buka*(.55+.45*h2)*malam*.85;
        }
        gl_FragColor=vec4(mix(c,kabut,1.-.74*smoothstep(-6.,52.,t))+lampu,1.);
        #include <colorspace_fragment>
      }` });
  const m = new THREE.Mesh(mergeGeometries(semua), bahan); for (const g of semua) g.dispose(); m.name = 'menara-rinci'; m.frustumCulled = false; return m;
}
