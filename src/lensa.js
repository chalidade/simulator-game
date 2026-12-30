import * as THREE from 'three';
import { HP } from './perangkat.js';

// Lensa: gambar mentah dari three.js diolah dulu sebelum tampil di layar.
// Celah jadi teduh, genangan memantulkan sekitarnya, lampu berpendar, tepi jalan kabur saat ngebut, lalu warnanya diatur ala film.
// Tingkat 2 = semuanya, 1 = pendar dan warna saja, 0 = langsung ke layar tanpa lewat sini.

/** Dipakai bahan tanah: 1 selama lensa menggambar, supaya kadar basahnya dititipkan di kanal alfa. */
export const titipBasah = { value: 0 };

// satu titik yang silaunya tak terhingga akan menyebar jadi noda besar lewat pendar, jadi dibatasi sejak awal
THREE.ShaderChunk.opaque_fragment = `if (any(isnan(outgoingLight)) || any(isinf(outgoingLight))) outgoingLight = vec3(0.);\noutgoingLight = clamp(outgoingLight, 0., 14.);\n${THREE.ShaderChunk.opaque_fragment}`;

const SEGITIGA = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const VERT = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const DALAM = `uniform sampler2D dalam;uniform vec4 lensa;      // tan(x), tan(y), dekat, jauh
float jarak(vec2 p){float d=texture2D(dalam,p).r;return lensa.z*lensa.w/(lensa.w-d*(lensa.w-lensa.z));}
vec3 letak(vec2 p,float j){return vec3((p*2.-1.)*lensa.xy*j,-j);}
float derau(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;

const TEDUH = `varying vec2 u;uniform vec2 titik;${DALAM}
void main(){
  float j=jarak(u);if(j>55.){gl_FragColor=vec4(1.,j,0.,1.);return;}
  vec3 P=letak(u,j);vec2 dx=vec2(titik.x,0.),dy=vec2(0.,titik.y);
  float l=jarak(u-dx),r=jarak(u+dx),b=jarak(u-dy),t=jarak(u+dy);
  vec3 X=abs(l-j)<abs(r-j)?P-letak(u-dx,l):letak(u+dx,r)-P,Y=abs(b-j)<abs(t-j)?P-letak(u-dy,b):letak(u+dy,t)-P;
  vec3 N=normalize(cross(X,Y));float R=.6,s=0.,putar=derau(gl_FragCoord.xy)*6.2831853;
  vec2 jari=min(vec2(R/j)/lensa.xy*.5,vec2(.16));
  for(int i=0;i<10;i++){
    float a=float(i)*2.3999632+putar,q=sqrt((float(i)+.5)/10.);vec2 p=u+vec2(cos(a),sin(a))*q*jari;
    vec3 v=letak(p,jarak(p))-P;float d2=dot(v,v);
    s+=max(0.,dot(v,N)-.012-.002*j)/(d2+.02)*pow(max(0.,1.-d2/(R*R)),1.5);
  }
  gl_FragColor=vec4(mix(max(0.,1.-s*.105),1.,smoothstep(35.,55.,j)),j,0.,1.);
}`;
const HALUS = `varying vec2 u;uniform sampler2D isi;uniform vec2 arah;
void main(){vec2 c=texture2D(isi,u).rg;float s=c.r,b=1.;
  for(int i=1;i<=3;i++)for(int k=-1;k<=1;k+=2){vec2 q=texture2D(isi,u+arah*float(i*k)).rg;float w=(1.-float(i)*.2)*max(0.,1.-abs(q.g-c.g)*6./(1.+c.g*.15));s+=q.r*w;b+=w;}
  gl_FragColor=vec4(s/b,c.g,0.,1.);}`;

const PANTUL = `varying vec2 u;uniform sampler2D gambar;uniform vec3 atas;uniform float riak;uniform float waktu;${DALAM}
vec2 proyeksi(vec3 p){return p.xy/(-p.z*lensa.xy)*.5+.5;}
void main(){
  gl_FragColor=vec4(0.);float a=texture2D(gambar,u).a;if(a>.985)return;
  float j=jarak(u);if(j>70.)return;vec3 P=letak(u,j),V=normalize(P);
  float w1=sin(waktu*9.+u.x*260.+u.y*170.),w2=sin(waktu*7.-u.x*210.+u.y*330.);
  vec3 N=normalize(atas+vec3(w1,0.,w2)*.02*riak),D=reflect(V,N);
  float t=.12+derau(gl_FragCoord.xy)*.15,lalu=0.;bool kena=false;
  for(int i=0;i<26;i++){vec3 q=P+D*t;if(q.z>-.12)break;vec2 p=proyeksi(q);if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)break;
    float beda=-q.z-jarak(p);if(beda>.01&&beda<.35+t*.22){kena=true;break;}lalu=t;t=t*1.19+.07;}
  if(!kena){                                       // tidak kena apa-apa: ambil langitnya kalau masih ada di layar
    vec3 q=P+D*300.;if(q.z>-1.)return;vec2 p=proyeksi(q);if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||texture2D(dalam,p).r<.99999)return;
    vec2 e=smoothstep(vec2(0.),vec2(.1),p)*smoothstep(vec2(0.),vec2(.1),1.-p);vec3 c=texture2D(gambar,p).rgb;gl_FragColor=vec4(c/(1.+max(c.r,max(c.g,c.b))),1.)*e.x*e.y;return;}
  for(int i=0;i<5;i++){float m=(lalu+t)*.5;vec3 q=P+D*m;if(-q.z-jarak(proyeksi(q))>.01)t=m;else lalu=m;}
  vec2 p=proyeksi(P+D*t),e=smoothstep(vec2(0.),vec2(.08),p)*smoothstep(vec2(0.),vec2(.08),1.-p);
  vec3 c=min(texture2D(gambar,p).rgb,vec3(6.));gl_FragColor=vec4(c/(1.+max(c.r,max(c.g,c.b))),1.)*e.x*e.y*(1.-smoothstep(50.,70.,j));
}`;

// Sinar yang kelihatan di udara: sepanjang garis pandang ditanya ke peta bayangan matahari, mana yang kena cahaya dan mana yang teduh
const SINAR = `varying vec2 u;uniform highp sampler2DShadow peta;uniform mat4 keDunia,kePeta;uniform vec3 arah;${DALAM}
void main(){
  float j=jarak(u);vec3 P=letak(u,1.),V=normalize(P);float jauh=min(j,34.)*length(P),s=0.,o=derau(gl_FragCoord.xy);
  vec3 A=(keDunia*vec4(0.,0.,0.,1.)).xyz,W=mat3(keDunia)*V;
  for(int i=0;i<18;i++){
    float a=(float(i)+o)/18.,t=jauh*a*a;vec3 q=A+W*t;vec4 h=kePeta*vec4(q,1.);h.xyz/=h.w;
    vec2 e=smoothstep(vec2(0.),vec2(.06),h.xy)*smoothstep(vec2(0.),vec2(.06),1.-h.xy);float kena=mix(.3,texture(peta,vec3(clamp(h.xy,0.,1.),h.z-.0004)),e.x*e.y);
    s+=kena*a*exp(-max(0.,q.y)*.16)*exp(-t*.03);
  }
  float c=dot(V,arah),g=.62,f=(1.-g*g)/pow(1.+g*g-2.*g*c,1.5);
  gl_FragColor=vec4(s*jauh/9.*(.06+.34*f)*.034,j,0.,1.);
}`;

const TERANG = `varying vec2 u;uniform sampler2D isi;uniform vec2 titik;uniform float ambang;
vec3 ambil(vec2 p){vec3 c=min(texture2D(isi,p).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));return c*smoothstep(ambang,ambang*2.2,l)/(1.+l*.12);}
void main(){vec2 t=titik;gl_FragColor=vec4((ambil(u+t*vec2(-1.,-1.))+ambil(u+t*vec2(1.,-1.))+ambil(u+t*vec2(-1.,1.))+ambil(u+t))*.25,1.);}`;
const TURUN = `varying vec2 u;uniform sampler2D isi;uniform vec2 titik;
void main(){vec2 t=titik;gl_FragColor=vec4((texture2D(isi,u).rgb*4.+texture2D(isi,u-t).rgb+texture2D(isi,u+t).rgb+texture2D(isi,u+vec2(t.x,-t.y)).rgb+texture2D(isi,u-vec2(t.x,-t.y)).rgb)/8.,1.);}`;
const NAIK = `varying vec2 u;uniform sampler2D isi;uniform vec2 titik;uniform float kuat;
void main(){vec2 t=titik;vec3 c=texture2D(isi,u+vec2(-2.*t.x,0.)).rgb+texture2D(isi,u+vec2(2.*t.x,0.)).rgb+texture2D(isi,u+vec2(0.,2.*t.y)).rgb+texture2D(isi,u-vec2(0.,2.*t.y)).rgb;
  c+=2.*(texture2D(isi,u-t).rgb+texture2D(isi,u+t).rgb+texture2D(isi,u+vec2(t.x,-t.y)).rgb+texture2D(isi,u-vec2(t.x,-t.y)).rgb);gl_FragColor=vec4(c/12.*kuat,1.);}`;

const AKHIR = `varying vec2 u;uniform sampler2D gambar;uniform sampler2D teduh;uniform sampler2D pantul;uniform sampler2D pendar;
uniform sampler2D sinar;uniform vec3 warnaKabut,warnaSinar,arah;uniform float kalem,adaTeduh,adaPantul,kabut,adaSinar,kuatPendar,cahaya,malam,laju,detik,buka,fokus;uniform mat4 kembali,lalu;uniform vec4 pusat;uniform vec3 atas;${DALAM}
vec3 netral(vec3 c){const float S=.8-.04,D=.15;float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<S)return c;
  float d=1.-S,n=1.-d*d/(p+d-S);c*=n/p;float g=1.-1./(D*(p-n)+1.);return mix(c,vec3(n),g);}
void main(){
  vec4 s=texture2D(gambar,u);vec3 c=s.rgb;float d=texture2D(dalam,u).r;
  if(laju>.001){                                  // tepi jalan kabur, kendaraan pemain tetap tajam
    vec4 w=kembali*vec4(vec3(u,d)*2.-1.,1.);w/=w.w;vec4 q=lalu*w;vec2 g=(u-(q.xy/q.w*.5+.5))*laju;g*=min(1.,.045/max(length(g),1e-5));
    g*=smoothstep(pusat.w,pusat.w*1.5,distance(w.xyz,pusat.xyz));
    if(dot(g,g)>1e-7){float o=derau(gl_FragCoord.xy)-.5;c=vec3(0.);for(int i=0;i<8;i++)c+=min(texture2D(gambar,u+g*((float(i)+.5+o)/8.-.5)).rgb,vec3(8.));c/=8.;}
  }
  if(buka>0.){                                    // fokus lensa: yang di luar jarak fokusnya melebur
    float j=jarak(u),k=min(.018,abs(1./j-1./fokus)*buka),jumlah=1.;float o=derau(gl_FragCoord.xy)*6.2831853;
    for(int i=0;i<28;i++){float a=float(i)*2.3999632+o,q=sqrt((float(i)+.5)/28.)*.018;vec2 p=u+vec2(cos(a)*lensa.y/lensa.x,sin(a))*q;float z=jarak(p),b=min(.018,abs(1./z-1./fokus)*buka);
      float w=smoothstep(q-.0015,q+.0015,z<j-.05?b:min(b,k));c+=min(texture2D(gambar,p).rgb,vec3(6.))*w;jumlah+=w;}
    c/=jumlah;
  }
  if(adaTeduh>.5){float a=texture2D(teduh,u).r,l=dot(c,vec3(.3,.6,.1));a=mix(a,1.,smoothstep(1.2,4.,l));c*=mix(vec3(a),vec3(1.),(1.-a)*vec3(.1,.04,0.));}
  if(adaPantul>.5&&s.a<.985){
    float basah=1.-s.a;vec2 t=vec2(1.,1.4)/vec2(textureSize(pantul,0));vec4 r=vec4(0.);for(int y=-2;y<=2;y++)for(int x=-1;x<=1;x++)r+=texture2D(pantul,u+t*vec2(x,y))*(x==0?2.:1.)*(y==0?3.:y*y==1?2.:1.);r/=36.;
    float k=1.-max(0.,dot(-normalize(letak(u,1.)),atas)),F=.05+.95*pow(k,4.);if(r.a>.001){vec3 q=r.rgb/r.a;q/=max(.12,1.-max(q.r,max(q.g,q.b)));c=mix(c,q,min(1.,r.a*F*basah));}
  }
  if(kabut>0.){                                   // kabut tipis, makin hangat ke arah matahari
    float j=jarak(u),f=(1.-exp(-kabut*max(0.,j-4.)))*(d>.99999?.22:1.),h=pow(max(0.,dot(normalize(letak(u,1.)),arah)*.5+.5),5.);
    c=mix(c,mix(warnaKabut,warnaSinar,h*.75),min(.7,f));if(adaSinar>.5)c+=warnaSinar*texture2D(sinar,u).r;
  }
  c+=texture2D(pendar,u).rgb*kuatPendar;
  c=netral(c*cahaya);
  // warna film: bayangan sedikit kebiruan, sorotan hangat, hitamnya tidak mati, tepi sedikit teduh
  float l=dot(c,vec3(.2126,.7152,.0722));vec3 dingin=mix(vec3(.965,1.,1.045),vec3(.93,.985,1.1),malam),hangat=mix(vec3(1.045,1.005,.94),vec3(1.05,1.,.93),malam);hangat=mix(hangat,vec3(1.012,1.002,.985),kalem);
  c*=mix(dingin,hangat,smoothstep(.04,.6,l));c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,mix(1.1,1.02,kalem));
  c=mix(c,c*c*(3.-2.*c),mix(.16,.42,kalem));c=c*.988+.004;
  vec2 e=u-.5;c*=1.-dot(e,e)*.38;
  c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));
  gl_FragColor=vec4(c+(derau(gl_FragCoord.xy+fract(detik)*61.)-.5)*.014,1.);
}`;

/** @returns {{tingkat:number, gambar(scene, camera, ket?):void, target:THREE.WebGLRenderTarget, lompat():void}} */
export function buatLensa(renderer) {
  const kamera = new THREE.Camera(), layar = new THREE.Mesh(SEGITIGA), panggung = new THREE.Scene(); layar.frustumCulled = false; panggung.add(layar); panggung.matrixWorldAutoUpdate = false;
  const olah = (fragmentShader, uniforms, lain) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false, ...lain });
  const V2 = () => new THREE.Vector2(), sasaran = (type = THREE.HalfFloatType, format = THREE.RGBAFormat) => new THREE.WebGLRenderTarget(1, 1, { type, format, depthBuffer: false });
  const utama = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }); utama.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
  const [ao1, ao2] = [0, 1].map(() => sasaran(THREE.HalfFloatType, THREE.RGFormat)), sinar1 = sasaran(THREE.HalfFloatType, THREE.RGFormat), sinar2 = sinar1.clone(), cermin = sasaran(), pendar = Array.from({ length: 5 }, () => sasaran()), lensa = new THREE.Vector4(), atas = new THREE.Vector3();
  const D = { dalam: utama.depthTexture, lensa };
  const teduh = olah(TEDUH, { ...D, titik: V2() }), halus = olah(HALUS, { isi: null, arah: V2() }), pantul = olah(PANTUL, { ...D, gambar: utama.texture, atas, riak: 0, waktu: 0 });
  const terang = olah(TERANG, { isi: utama.texture, titik: V2(), ambang: 1 }), turun = olah(TURUN, { isi: null, titik: V2() }), naik = olah(NAIK, { isi: null, titik: V2(), kuat: 1 }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
  const akhir = olah(AKHIR, { ...D, gambar: utama.texture, teduh: ao1.texture, pantul: cermin.texture, pendar: pendar[0].texture, sinar: sinar1.texture, warnaKabut: new THREE.Color(), warnaSinar: new THREE.Color(), arah: new THREE.Vector3(0, 1, 0), kabut: 0, adaSinar: 0, kalem: 0, adaTeduh: 0, adaPantul: 0, kuatPendar: 0, cahaya: 1, malam: 0, laju: 0, detik: 0, buka: 0, fokus: 1, kembali: new THREE.Matrix4(), lalu: new THREE.Matrix4(), pusat: new THREE.Vector4(), atas });
  const tembus = olah(SINAR, { ...D, peta: null, keDunia: new THREE.Matrix4(), kePeta: new THREE.Matrix4(), arah: new THREE.Vector3() });
  const ukuran = V2(), kini = V2(), lalu = new THREE.Matrix4(); let adaLalu = false, detik = 0, penuhnya;

  function atur(w, h) {
    if (kini.x === w && kini.y === h && penuhnya === alat.penuh) return; kini.set(w, h); penuhnya = alat.penuh; utama.samples = HP || w * h > 2.6e6 ? 2 : 4; utama.setSize(w, h); utama.depthTexture.image.width = w; utama.depthTexture.image.height = h;
    const s = (n) => [Math.max(1, Math.ceil(w / n)), Math.max(1, Math.ceil(h / n))]; for (const t of [ao1, ao2, cermin, sinar1, sinar2]) t.setSize(...s(alat.penuh && (t === ao1 || t === ao2) ? 1 : 2)); pendar.forEach((t, i) => t.setSize(...s(4 << i))); adaLalu = false;
  }
  function ke(target, material, bersih = true) { layar.material = material; renderer.setRenderTarget(target); renderer.autoClear = bersih; renderer.render(panggung, kamera); renderer.autoClear = true; }

  const alat = {
    tingkat: 2, penuh: false, target: utama,      // penuh: teduh celah setajam gambarnya, tidak setengahnya. Pantulan selalu setengahnya: hasilnya toh dihaluskan, dan sehabis hujan seluruh jalan memantul
    lompat() { adaLalu = false; },
    siap() { renderer.getDrawingBufferSize(ukuran); atur(ukuran.x, ukuran.y); },
    /** Benda untuk menyiapkan program efek tingkat ini sebelum dipakai: [yang digambar ke sasaran, yang digambar ke layar]. */
    olahan: (tingkat) => [!tingkat ? [] : [terang, turun, naik, ...(tingkat > 1 ? [teduh, halus, pantul, tembus] : [])], tingkat ? [akhir] : []].map((l) => l.map((m) => { const o = new THREE.Mesh(SEGITIGA, m); o.frustumCulled = false; return o; })), panggung, kamera,
    /** ket: { malam 0..1, basah 0..1, hujan 0..1, laju 0..1, pusat: Vector3, jari, dt, fokus: jarak yang tajam dalam meter, buka: kuatnya kabur, udara: { kabut, sinar, warna, hangat, matahari } } */
    gambar(scene, camera, { malam = 0, basah = 0, hujan = 0, laju = 0, pusat = null, jari = 2, dt = .016, fokus = 0, buka = 0, udara = null } = {}) {
      if (!alat.tingkat) { renderer.render(scene, camera); return; }
      alat.siap(); const penuh = alat.tingkat > 1; titipBasah.value = penuh ? 1 : 0;
      renderer.setRenderTarget(utama); renderer.render(scene, camera); titipBasah.value = 0; const info = renderer.info.autoReset; renderer.info.autoReset = false;
      const y = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / camera.zoom; lensa.set(y * camera.aspect, y, camera.near, camera.far); atas.set(0, 1, 0).transformDirection(camera.matrixWorldInverse); detik += dt;
      const A = akhir.uniforms, bayang = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false;
      if (penuh) {
        teduh.uniforms.titik.value.set(1 / kini.x, 1 / kini.y); ke(ao1, teduh); const H = halus.uniforms;
        H.isi.value = ao1.texture; H.arah.value.set(1 / ao1.width, 0); ke(ao2, halus); H.isi.value = ao2.texture; H.arah.value.set(0, 1 / ao1.height); ke(ao1, halus);
        if (basah > .02) { pantul.uniforms.riak.value = hujan; pantul.uniforms.waktu.value = detik; ke(cermin, pantul); }
      }
      A.kabut.value = udara?.kabut > .0005 ? udara.kabut : 0; A.adaSinar.value = 0; A.kalem.value = udara?.kalem ?? 0;
      if (A.kabut.value) {
        const m = udara.matahari; A.warnaKabut.value.copy(udara.warna); A.warnaSinar.value.copy(udara.hangat); A.arah.value.copy(m.position).sub(m.target.position).transformDirection(camera.matrixWorldInverse);
        const peta = m.shadow.map?.depthTexture; if (penuh && peta?.compareFunction && udara.sinar > .02) {
          const U = tembus.uniforms, H = halus.uniforms; U.peta.value = peta; U.keDunia.value.copy(camera.matrixWorld); U.kePeta.value.copy(m.shadow.matrix); U.arah.value.copy(A.arah.value); ke(sinar1, tembus);
          H.isi.value = sinar1.texture; H.arah.value.set(1 / sinar1.width, 0); ke(sinar2, halus); H.isi.value = sinar2.texture; H.arah.value.set(0, 1 / sinar1.height); ke(sinar1, halus); A.adaSinar.value = 1; A.warnaSinar.value.multiplyScalar(.4 + .6 * Math.min(1, udara.sinar));
        }
      }
      terang.uniforms.ambang.value = 1.25 - .45 * malam; terang.uniforms.titik.value.set(1 / kini.x, 1 / kini.y); ke(pendar[0], terang);
      for (let i = 1; i < pendar.length; i++) { const q = pendar[i - 1]; turun.uniforms.isi.value = q.texture; turun.uniforms.titik.value.set(1 / q.width, 1 / q.height); ke(pendar[i], turun); }
      for (let i = pendar.length - 1; i > 0; i--) { const q = pendar[i]; naik.uniforms.isi.value = q.texture; naik.uniforms.titik.value.set(.5 / q.width, .5 / q.height); naik.uniforms.kuat.value = .85; ke(pendar[i - 1], naik, false); }
      A.adaTeduh.value = penuh ? 1 : 0; A.adaPantul.value = penuh && basah > .02 ? 1 : 0; A.kuatPendar.value = .16 + .13 * malam; A.cahaya.value = renderer.toneMappingExposure * (1 + .2 * malam); A.malam.value = malam; A.buka.value = penuh && fokus ? buka : 0; A.fokus.value = fokus || 1; A.detik.value = detik;
      const vp = A.kembali.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).clone(); A.kembali.value.invert(); A.lalu.value.copy(lalu); lalu.copy(vp);
      A.laju.value = penuh && adaLalu && pusat ? laju * Math.min(2, .02 / Math.max(dt, .004)) : 0; if (pusat) A.pusat.value.set(pusat.x, pusat.y + .8, pusat.z, jari); adaLalu = true;
      ke(null, akhir); renderer.shadowMap.enabled = bayang; renderer.info.autoReset = info;
    },
  };
  return alat;
}
