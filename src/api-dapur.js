import * as THREE from 'three';
import { makeCanvas, texture } from './bahan.js';

// Api dan asap kebakaran kecil di dapur: di jendela rumah (kejadian `kompor`) dan di wajan (adegan `padam`).
// Semuanya kertas tegak yang bentuknya dihitung di kartu grafis dari satu jam, jadi tidak ada yang dihitung ulang tiap gambar. Tidak menambah lampu.
const { PI, sin, floor } = Math, acak = (n) => { const v = sin(n * 91.17 + 3.7) * 43758.5; return v - floor(v); };

const DERAU = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
  float kabut(vec2 p){return n(p)*.52+n(p*2.03+7.1)*.27+n(p*4.1+3.3)*.14+n(p*8.3+9.7)*.07;}`;
/** Satu lidah api. p: x -1..1, y 0..1 dari pangkalnya; b: benih; t: detik. Mengembalikan warna dan pekatnya. */
const LIDAH = `vec4 lidah(vec2 p,float b,float t){
    t=t*(1.05+fract(b*3.7)*.5)+b*31.; float y=clamp(p.y,0.,1.);
    vec2 q=vec2(p.x*1.3+b*9.,y*1.7-t*1.25); float a=kabut(q),c=kabut(q*2.3+vec2(a*1.6,-t*.9));
    float x=p.x+(a-.5)*1.5*y+(c-.5)*.55*y+sin(t*2.1+b*20.)*.1*y;
    float lebar=.6*pow(1.-y,.62)*(.35+.65*smoothstep(0.,.14,y))*(.62+.8*a);
    float d=1.-abs(x)/max(lebar,.001), f=smoothstep(0.,.5,d)*smoothstep(1.,.5,y+(c-.45)*.85)*smoothstep(0.,.05,p.y);
    float panas=clamp(d*1.15,0.,1.)*(1.-y*.8)*(.55+.9*c);
    vec3 w=mix(vec3(.95,.09,.01),vec3(2.2,.62,.06),smoothstep(.08,.4,panas)); w=mix(w,vec3(3.,1.75,.5),smoothstep(.38,.72,panas)); w=mix(w,vec3(3.3,2.8,1.7),smoothstep(.75,1.05,panas));
    w=mix(vec3(.12,.3,1.3),w,smoothstep(.0,.13,y+c*.05)); return vec4(w,clamp(f,0.,1.)); }`;
const AKHIR = '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const JAM = { value: 0 }, jalan = function () { JAM.value = performance.now() / 1000 % 900; this.material.uniformsNeedUpdate = true; };
const kertas = (isi) => {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [nama, u, l] of isi) g.setAttribute(nama, new THREE.InstancedBufferAttribute(new Float32Array(l.flat()), u)); g.instanceCount = isi[0][2].length; return g;
};
const benda = (g, m, urut) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = urut; o.raycast = () => {}; o.onBeforeRender = jalan; o.userData.pinjam = true; return o; };
const LEPAS = { transparent: true, depthWrite: false, side: THREE.DoubleSide };

let bahanApi = null; const apinya = () => (bahanApi ??= new THREE.ShaderMaterial({ ...LEPAS, premultipliedAlpha: true, uniforms: { waktu: JAM },
  vertexShader: `attribute vec4 letak;attribute vec2 ukur;varying vec2 u;varying float b;
    void main(){u=position.xy;b=letak.w;vec4 v=modelViewMatrix*vec4(letak.xyz,1.);vec3 a=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float s=length(modelMatrix[1].xyz);v.xyz+=vec3(1.,0.,0.)*position.x*ukur.x*.5*length(modelMatrix[0].xyz)+a*position.y*ukur.y*s;gl_Position=projectionMatrix*v;}`,
  fragmentShader: `uniform float waktu;varying vec2 u;varying float b;${DERAU}${LIDAH}
    void main(){vec4 c=lidah(u,b,waktu);if(c.a<.01)discard;gl_FragColor=vec4(c.rgb,1.);\n${AKHIR}gl_FragColor=vec4(gl_FragColor.rgb*c.a,c.a*.55);}` }));
/** daftar: [x, y, z, lebar, tinggi][], pangkal tiap lidah api. */
export const buatLidah = (daftar) => benda(kertas([['letak', 4, daftar.map(([x, y, z], i) => [x, y, z, acak(i * 3 + 1)])], ['ukur', 2, daftar.map((d) => [d[3], d[4]])]]), apinya(), 4);

/**
 * Asap yang mengepul terus. asal: [x, y, z]; sebar: [x, y, z] acakan titik keluarnya; keluar: [x, z] sejauh apa didorong ke samping sebelum naik.
 * @returns benda dengan `kuat` (0 sampai 1) `terang` (warna cahayanya), dan `bara` (pantulan api di pangkalnya) yang bisa diubah
 */
export function buatAsap({ asal, sebar = [.2, .05, .05], keluar = [0, 0], naik = 2.4, awal = .12, akhir = .75, banyak = 26, lama = 3.4, warna = '#4a4644', bara = '#ff8a3a', pekat = .5 }) {
  const U = { waktu: JAM, asal: { value: new THREE.Vector3(...asal) }, sebar: { value: new THREE.Vector3(...sebar) }, keluar: { value: new THREE.Vector2(...keluar) }, ukuran: { value: new THREE.Vector4(naik, awal, akhir, lama) }, kuat: { value: pekat }, warna: { value: new THREE.Color(warna) }, bara: { value: new THREE.Color(bara) }, terang: { value: 1 } };
  const m = new THREE.ShaderMaterial({ ...LEPAS, uniforms: U,
    vertexShader: `attribute vec4 benih;uniform float waktu;uniform vec3 asal,sebar;uniform vec2 keluar;uniform vec4 ukuran;varying vec2 u;varying float umur;varying float b;
      void main(){float l=ukuran.w*(.8+.4*benih.y);float k=waktu/l+benih.x;umur=fract(k);b=fract(benih.z+floor(k)*.37);vec3 r=vec3(b,fract(b*7.3),fract(b*13.7))*2.-1.;
      float s=mix(ukuran.y,ukuran.z,pow(umur,.7))*(.75+.5*benih.w);vec3 p=asal+sebar*r;float o=1.-pow(1.-min(1.,umur*2.2),2.);p.xz+=keluar*o;p.y+=ukuran.x*(umur*.55+umur*umur*.45);p.x+=sin(umur*3.+b*6.3)*.16*umur;
      vec4 v=modelViewMatrix*vec4(p,1.);float a=b*6.3+(b-.5)*umur*1.6;vec2 c=vec2(position.x,position.y*2.-1.);u=c;v.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*c*s;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform float waktu,kuat,terang;uniform vec3 warna,bara;varying vec2 u;varying float umur;varying float b;${DERAU}
      void main(){float r=length(u);if(r>1.)discard;float a=kabut(u*1.5+b*17.+vec2(0.,-umur*.7)),c=kabut(u*3.4-b*11.+a);
      float f=smoothstep(1.,.15,r+(a-.5)*1.1)*smoothstep(.16,.62,a*.7+c*.5);f*=smoothstep(0.,.1,umur)*pow(1.-umur,1.)*kuat;if(f<.004)discard;
      vec3 w=warna*(.62+.75*c)*terang+bara*(1.-smoothstep(0.,.22,umur))*.5;gl_FragColor=vec4(w,min(f,.9));\n${AKHIR}}` });
  const o = benda(kertas([['benih', 4, Array.from({ length: banyak }, (_, i) => [i / banyak, acak(i + 5), acak(i * 7 + 2), acak(i * 11 + 9)])]]), m, 5); o.userData.pinjam = false;
  Object.defineProperties(o, { kuat: { get: () => U.kuat.value / pekat, set: (v) => { U.kuat.value = v * pekat; o.visible = v > .01; } }, terang: { set: (v) => { U.terang.value = v; } }, bara: { set: (v) => { U.bara.value.set(bara).multiplyScalar(v); } } }); return o;
}

// ---- jendela rumah yang dapurnya terbakar ----
let bahanRuang = null;
/** Isi rumah di balik kaca: ruang gelap berasap yang diterangi api, dengan kedalaman sungguhan walau cuma selembar. */
const ruangnya = () => (bahanRuang ??= new THREE.ShaderMaterial({ uniforms: { waktu: JAM, nyala: { value: 1 }, setengah: { value: new THREE.Vector2(.45, .65) } }, side: THREE.DoubleSide,
  vertexShader: 'varying vec3 q;varying vec3 mata;void main(){q=position;mata=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform float waktu,nyala;uniform vec2 setengah;varying vec3 q;varying vec3 mata;${DERAU}${LIDAH}
    void main(){vec3 d=normalize(q-mata);vec3 lo=vec3(-1.25,-1.5,-1.7),hi=vec3(1.25,1.05,0.);vec3 k=(mix(lo,hi,step(0.,d))-q)/(d+step(abs(d),vec3(1e-4))*1e-3);float j=min(min(max(k.x,0.),max(k.y,0.)),k.z>0.?k.z:9.);vec3 p=q+d*j;
      float kedip=.8+.13*sin(waktu*11.)*sin(waktu*7.3)+.07*sin(waktu*23.);vec3 api=vec3(.05,-.42,-1.05);float r=distance(p,api);
      float noda=.65+.5*kabut(p.xy*2.+p.zz*1.7);vec3 w=vec3(.5,.38,.27)*noda*(vec3(1.5,.5,.12)*kedip*nyala/(.32+r*r*1.5)+vec3(.05,.055,.065));
      float bw=smoothstep(.02,.0,abs(p.y-hi.y))*.5;w*=1.-bw*.5;                                                            // langit-langitnya lebih hangus
      float a=kabut(vec2(q.x*1.7+d.x*1.4,q.y*1.5+d.y-waktu*.42)),tebal=smoothstep(-.35,.75,q.y/setengah.y+(a-.5)*1.5);w=mix(w,vec3(.075,.066,.062)*(1.+a)+vec3(.55,.17,.03)*nyala*kedip*(1.-tebal*.8)*.4,tebal*.8*(.35+.65*nyala)+.12);
      float t=(-.95-q.z)/min(d.z,-.05);vec2 f=(q+d*t).xy;for(int i=0;i<3;i++){float e=float(i);vec4 c=lidah(vec2((f.x-.04-(e-1.)*.27)/.34,(f.y+.62)/(.85+.2*sin(e*2.3))),.13+e*.31,waktu);w=mix(w,c.rgb*(1.-tebal*.45),c.a*nyala*(1.-tebal*.35));}
      gl_FragColor=vec4(w,1.);\n${AKHIR}}` }));
const kabur = (n, isi) => { const [c, g] = makeCanvas(n, n); isi(g, n); return texture(c); };
let gambar = null; const lembar = () => (gambar ??= {
  jelaga: new THREE.MeshStandardMaterial({ ...LEPAS, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, map: kabur(256, (g, n) => { for (let i = 0; i < 70; i++) { const u = .5 + (acak(i) - .5) * .5, v = .62 - acak(i + 40) * .42, s = (.07 + acak(i + 90) * .13) * n, r = g.createRadialGradient(u * n, v * n, 0, u * n, v * n, s); r.addColorStop(0, `rgba(16,13,12,${.1 + .12 * v})`); r.addColorStop(1, 'rgba(16,13,12,0)'); g.fillStyle = r; g.fillRect(0, 0, n, n); } }) }),
  sinar: new THREE.MeshBasicMaterial({ ...LEPAS, blending: THREE.AdditiveBlending, opacity: .3, map: kabur(128, (g, n) => { const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, 'rgba(255,140,50,1)'); r.addColorStop(.45, 'rgba(255,100,30,.35)'); r.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = r; g.fillRect(0, 0, n, n); }) }),
});
/**
 * Api di balik jendela rumah sungguhan, dipasang di grup kejadiannya. J: { x, y, z, lebar, tinggi, tembok } di ruang grup: tengah kacanya, dan sejauh apa tembok di depan kaca.
 * @returns { grup, padam() } sesudah padam tinggal asap tipis dan jelaga
 */
export function jendelaTerbakar(induk, J) {
  const g = new THREE.Group(), lembaran = (l, t, m, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(l, t), m); o.position.set(x, y, z); o.raycast = () => {}; g.add(o); return o; }, { lebar: l, tinggi: t, tembok: d } = J; g.position.set(J.x, J.y - induk.position.y, J.z); induk.add(g);
  const m = ruangnya().clone(); m.uniforms.waktu = JAM; m.uniforms.setengah.value.set(l / 2, t / 2); lembaran(l, t, m, 0, 0, .012).onBeforeRender = jalan;
  const { jelaga, sinar } = lembar(); lembaran(l * 2.1, t * 1.7, jelaga, 0, t * .42, d + .012); const cahaya = lembaran(l * 2.2, t * 1.7, sinar, 0, -.05, d + .02);
  const lidah = buatLidah([[-l * .27, -t * .5, .05, .34, .62], [l * .05, -t * .5, .06, .4, .8], [l * .3, -t * .5, .05, .3, .5]]); g.add(lidah);
  const asap = buatAsap({ asal: [0, t * .3, d], sebar: [l * .36, t * .16, .04], keluar: [.12, .95], naik: 4.2, awal: .2, akhir: 1.25, banyak: 52, lama: 4.6, warna: '#3a3635', bara: '#7a3510', pekat: .72 }); g.add(asap);
  return { grup: g, padam() { m.uniforms.nyala.value = 0; lidah.visible = cahaya.visible = false; asap.kuat = .3; asap.bara = 0; } };
}

// ---- jendela mana yang menghadap jalan ----
/** Kaca di dinding samping tiap bentuk rumah kampung: [sisi, bawah, atas, belakang, depan] di berkas asetnya. Kacanya di 3.01 dan temboknya di 3.1 dari tengah rumah. */
const KACA = {
  'rumah-kampung-tradisional': [[1, 1.45, 2.75, -1.9, -1], [-1, 1.45, 2.75, -1.8, -.9], [-1, 1.45, 2.75, -3.8, -2.9]], 'rumah-kampung-semi-permanen': [[1, 1.45, 2.6, -3.3, -2.4], [-1, 1.45, 2.6, -3.7, -2.8]], 'rumah-kampung-modern': [[1, 1.15, 2.65, -2.4, -1.4], [-1, 1.15, 2.65, -2.2, -1.2]],
};
/**
 * Titik di trotoar tepat di depan jendela samping rumah kampung yang menghadap sebuah jalan tegak: { x, z, h, jendela }[].
 * @param letak { nama, x, z, putar, skala }[] rumah-rumahnya @param jalan { p, l } garis tengah dan lebar jalannya
 */
export function jendelaKeJalan(letak, jalan) {
  const out = []; for (const r of letak) for (const [sisi, y0, y1, z0, z1] of KACA[r.nama] ?? []) {
    const c = Math.cos(r.putar), [sx, sy, sz] = r.skala; if (Math.abs(c) < .9) continue; const e = Math.sign(jalan.p - r.x), kaca = r.x + c * sisi * 3.01 * sx, x = jalan.p - e * (jalan.l / 2 + .72), jauh = (x - kaca) * e; if (sisi * c * e < 0 || jauh < .8 || jauh > 3.2) continue;
    out.push({ x, z: r.z + c * (z0 + z1) / 2 * sz, h: e * PI / 2, jendela: { x: 0, y: (y0 + y1) / 2 * sy, z: -jauh, lebar: (z1 - z0) * sz, tinggi: (y1 - y0) * sy, tembok: .09 * sx } });
  } return out;
}
