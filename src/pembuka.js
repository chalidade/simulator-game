import * as THREE from 'three';
import { ASAL_BIASA, BAWAAN, JUMLAH_BAWAAN, ONGKOS, periksaAsal } from './asal.js';
import { bahanKarung, bentukKarung, fotoSiap, smile } from './bahan.js';
import { ORANG } from './data.js';
import { buatPanggung, gantiKoper, kertasIbu } from './panggung.js';
import { ADEGAN, JEDA, LAMARAN, PESAN_RANI } from './pembuka-data.js';
import { LOOKS_KOTA, LOOKS_PEMBUKA, genggam, makePerson, pegangPipih, pose, rompiJuru, toga } from './people.js';
import { cetak } from './ramai.js';
import { softSpot } from './sky.js';
import { air, alunan, dengungBis, jangkrik, petik, play, tepukTangan } from './sound.js';
import { diamkan, siapkan, ucapkan } from './suara.js';
import { LAPIS_BAYANGAN, bisaDigabung, pembuatBayangan } from './bayangan.js';
import { kepala, lupakan, mainkan, mulaiBatuk, pulihkan, rasakan, sedangBatuk, suarakan, tatap } from './peran.js';
import { gantiTubuh, muatIbu, muatKarakter, pinjamToga } from './karakter-baru.js';
import { ambilGlb } from './loader.js';
import { muatBis } from './props.js';
import { unggahBenda } from './unggah.js';

// Video pembuka dari kampung sampai terminal, dimainkan di dalam game dengan karakter pemain. Naskahnya di pembuka-data.js.
const $ = (q) => document.querySelector(q), V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, INGAT = 'gang-sempit-asal';
const jepit = THREE.MathUtils.clamp, halus = (x, a = 0, b = 1) => THREE.MathUtils.smoothstep(x, a, b), el = (tag, teks, cls) => Object.assign(document.createElement(tag), { textContent: teks ?? '', className: cls ?? '' });
// langit atas, langit bawah, matahari, kuatnya, letaknya, cahaya sekitar, pantulan, lampu, letak lampu
const CAHAYA = {
  aula: ['#cfd8dc', '#e9eeec', '#fff4df', 1.9, [5, 12, -9], 1.7, 1.25, 0], pagi: ['#6faee0', '#dfeef7', '#fff0dc', 2.5, [6, 9, 8], .75, 1.3, 0], siang: ['#5f9fd6', '#dfeaf0', '#fff0dc', 2.7, [7, 11, 9], .75, 1.4, 0],
  sore: ['#7a86b8', '#f5a45f', '#ff9a4d', 2.2, [-12, 5, 9], .7, .9, .4], larut: ['#0e1432', '#2b3157', '#8fa8e0', .5, [6, 10, 8], .5, .35, 1], hujan: ['#6f7d88', '#a9b4ba', '#cfdae2', .7, [2, 12, 6], 1.0, .9, .15],
  malam: ['#0e1432', '#1c2140', '#8fa8e0', .25, [-3, 7, 8], .26, .2, 1], subuh: ['#4a5f94', '#f2b48a', '#ffb98a', 1.5, [12, 6, -7], .8, .8, .5], bis: ['#86a9c4', '#dfe6e6', '#fff0dc', 2.3, [-7, 6, 7], .8, 1.1, 0], mendung: ['#77838d', '#aab3b8', '#dfe6ea', 1.0, [-7, 6, 7], .8, .9, 0],
};
const WAKTU_TERAS = [['siang', 0], ['larut', 4.4], ['hujan', 6.3], ['siang', 8.4]];      // hari berganti, posisinya tidak

/**
 * @param kota { masuk(), sutradara(camera, id, t, dt), kejar() } bagian yang direkam di dunia gamenya, lihat kejar-koper.js
 * @param selesai dipanggil di akhir video ulangan
 */
export function buatPembuka({ gltf, hero, props, cahayaLangit, renderer, kota, selesai }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, .05, 300);
  let T = null, orang = null, foto = null, kini = -1, t = 0, dt0 = 0, asal, ulangan = false, menunggu = null, jatuhTempo = 0, langkahLagu = 0, ucapanKe = 0, selesaiBicara = 0, kilat = 0, pulang = null, sebelum = '', telepon, karung, surat, lenganBatuk = 0, geser = 0;
  const sorot = new THREE.SpotLight('#ffd49a', 0, 9, 1.12, .55, 1.5), pantul = new THREE.PointLight('#ffb98a', 0, 3.2, 1.6), tepi = new THREE.DirectionalLight('#9fb8ff', 0);      // lampu gantung, pantulannya dari taplak, dan cahaya tepi dari jendela
  sorot.castShadow = true; sorot.shadow.mapSize.set(1024, 1024); sorot.shadow.bias = -.0004; sorot.shadow.normalBias = .02; sorot.shadow.radius = 5; sorot.shadow.camera.near = .15;
  const sun = new THREE.DirectionalLight('#fff', 2), hemi = new THREE.HemisphereLight('#dfeaf2', '#8b8068', 1), lampu = new THREE.PointLight('#ffd9a0', 0, 12, 1.6);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .02; sun.shadow.bias = -.0003; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: .5, far: 40 }); for (const l of [sun, sorot]) l.shadow.camera.layers.enable(LAPIS_BAYANGAN); scene.add(sun, sun.target, hemi, lampu, sorot, sorot.target, pantul, tepi); scene.environment = cahayaLangit; scene.fog = new THREE.Fog('#dfeaf0', 40, 130);
  const kubah = new THREE.Mesh(new THREE.SphereGeometry(140, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() } }, vertexShader: 'varying float y; void main(){ y = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float y; uniform vec3 a, b; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(.0, .5, y)), 1.);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }' })); scene.add(kubah);
  const hujan = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#c8d6e2', transparent: true, opacity: .55 })), RINTIK = Array.from({ length: 380 }, () => [(Math.random() - .5) * 14, Math.random() * 8, 2 + Math.random() * 8]), garis = new Float32Array(RINTIK.length * 6); hujan.geometry.setAttribute('position', new THREE.BufferAttribute(garis, 3)); hujan.frustumCulled = false; hujan.visible = false; scene.add(hujan);

  function terang(nama) {
    const [a, b, w, k, l, h, e, n] = CAHAYA[nama]; kubah.material.uniforms.a.value.set(a); kubah.material.uniforms.b.value.set(b); scene.fog.color.set(b); sun.color.set(w); sun.intensity = k; sun.position.set(...l); hemi.color.set(a).lerp(sun.color, .4); hemi.intensity = h; scene.environmentIntensity = e; lampu.intensity = n * 9; hujan.visible = nama === 'hujan';
  }
  // ---- orang ------------------------------------------------------------------------------------------
  const letak = (p, x, z, h) => { p.position.set(x, 0, z); p.heading = h; }, maju = (p, n = 24) => { for (let i = 0; i < n; i++) p.update(.05); };
  const tampil = (...l) => { for (const p of Object.values(orang)) p.object.visible = l.includes(p); hero.object.visible = l.includes(hero); };
  function berdiri(p, x, z, h) { lupakan(p); p.talk(0); p.express(null); p.move(0, 0); if (p.state !== 'free') p.state = 'free'; p.speed = 0; letak(p, x, z, h); maju(p, 14); letak(p, x, z, h); }
  function duduk(p, x, z, h) { berdiri(p, x, z, h); p.sit({ position: V(x, 0, z), heading: h }); for (let i = 0; i < 160 && p.state !== 'sitting'; i++) p.update(.05); maju(p, 6); }
  /** Karakter dan benda dari character-3d. Diunduh sebelum videonya diputar; yang gagal diganti buatan sendiri. */
  const PEMERAN = { a: 'wisudawan', b: 'wisudawati', rektor: 'wisudawan', ibu: 'ibu', sari: 'adik', bapak: 'bapak-rompi', kernet: 'pria-topi', jek: 'bang-jek' }, BENDA = ['koper', 'rice-cooker', 'kipas-angin'];
  const muatBenda = async (n) => (await ambilGlb(`perabot/${n}.glb`)).scene;
  async function muatAset() {
    const out = { orang: {} }; if (!location.protocol.startsWith('http')) return out; const coba = (nama, janji, simpan) => janji.then(simpan).catch((e) => console.warn('rupa lama dipakai:', nama, e));
    await Promise.all([...Object.entries(PEMERAN).map(([id, n]) => coba(n, id === 'ibu' ? muatIbu(hero) : muatKarakter(n, hero), (p) => { out.orang[id] = p; })), ...BENDA.map((n) => coba(n, muatBenda(n), (o) => { out[n] = o; })), coba('bus-kuning', muatBis('bus-kuning'), (b) => { out.bis = b; })]); await coba('rumah-ibu', ambilGlb('gedung/rumah-ibu.glb'), (o) => { out.rumah = o.scene; }); return out;
  }
  let janjiAset = muatAset(), aset = { orang: {} };
  let toge = null;      // toga yang disewa: dipasang sekali, lalu disembunyikan

  function siap() {
    const buat = (id, l) => { const p = aset.orang[id] ?? makePerson(gltf, l); p.object.add(softSpot(.62, .5, .7)); p.object.visible = false; scene.add(p.object); return p; };
    orang = Object.fromEntries(['ibu', 'sari', 'bapak'].map((id) => [id, buat(id, LOOKS_PEMBUKA[id])]));
    orang.kernet = buat('kernet', { ...LOOKS_KOTA.raka, shirt: '#1762a8', cuff: '#1762a8' }); const jas = [buat('a', { ...LOOKS_KOTA.sinta, pants: '#1d1d24', shirt: '#1d1d24', sleeve: '#1d1d24', cuff: '#1d1d24' }), buat('b', { ...LOOKS_KOTA.raka, pants: '#1d1d24', shirt: '#1d1d24', cuff: '#1d1d24' })]; for (const [i, p] of jas.entries()) if (p !== aset.orang[i ? 'b' : 'a']) toga(p);
    const cetakan = jas.map((p) => { const [b, d] = cetak(p, [() => berdiri(p, 0, 0, 0), () => { duduk(p, 0, 0, 0); letak(p, p.position.x, p.position.z, 0); }], .009); return [d, b]; }); [orang.a, orang.b] = jas;
    orang.rektor = buat('rektor', { ...LOOKS_PEMBUKA.bapak, shirtMap: null, shirt: '#1d1d24', cuff: '#1d1d24' }); if (!aset.orang.rektor) toga(orang.rektor, '#b3262c'); toge ??= aset.orang.a ? pinjamToga(aset.orang.a, hero) : toga(hero); toge(false);
    orang.sari.object.traverse((m) => { if (m.isSkinnedMesh) m.receiveShadow = false; });      // bayangan hidungnya sendiri membuat wajahnya kotor
    if (aset.orang.jek) { gantiTubuh(kota.jek, aset.orang.jek); delete aset.orang.jek; } gantiKoper(kota.koper, aset.koper);
    foto = new THREE.WebGLRenderTarget(960, 640, { type: THREE.HalfFloatType, samples: 4 }); T = buatPanggung({ props, orangToga: cetakan, foto: foto.texture, aset }); for (const k in T) { satukanBayangan(T[k]); scene.add(T[k].grup); }
    telepon = new THREE.Group(); const badan = new THREE.Mesh(new THREE.BoxGeometry(.068, .145, .009), new THREE.MeshStandardMaterial({ color: '#16181b', roughness: .3 })), layar = new THREE.Mesh(new THREE.PlaneGeometry(.06, .13), new THREE.MeshBasicMaterial({ color: '#cfe4ff' })); layar.position.z = .0052; telepon.add(badan, layar); telepon.visible = false; hero.object.add(telepon);
    karung = new THREE.Mesh(bentukKarung(.24), bahanKarung()); karung.castShadow = karung.receiveShadow = true; karung.visible = false; hero.object.add(karung);
    surat = kertasIbu(); surat.visible = false; hero.object.add(surat);
    siapkan(BATUK.map((b) => ['ibu', b])); tinggi = {}; potret();
  }

  /** Bayangan perabot yang diam dijadikan satu bentuk: dapur saja punya ratusan benda kecil. Yang disebut di `t` bisa bergerak atau hilang di tengah adegan, jadi tetap sendiri-sendiri. */
  function satukanBayangan(t) {
    const gerak = new Set(), lihat = (v) => { if (v?.isObject3D) gerak.add(v); else if (v && typeof v === 'object') for (const x of Object.values(v)) lihat(x); }; for (const [k, v] of Object.entries(t)) if (k !== 'grup') lihat(v);
    const bagian = [], jalan = (o) => { if (gerak.has(o) || !o.visible && o !== t.grup) return; if (o.isMesh && o.castShadow && !o.isInstancedMesh && !o.isSkinnedMesh && !o.isBatchedMesh && bisaDigabung(o.material)) bagian.push(o); for (const c of o.children) jalan(c); };
    t.grup.updateMatrixWorld(true); jalan(t.grup); if (bagian.length < 3) return; const balik = t.grup.matrixWorld.clone().invert();
    t.grup.add(...pembuatBayangan(bagian.map((o) => ({ geometry: o.geometry, material: o.material, matrix: balik.clone().multiply(o.matrixWorld) })))); for (const o of bagian) o.castShadow = false; t.diam = bagian;
  }
  /** Foto keluarga diambil sekali di awal, supaya bingkainya sudah terisi walau videonya dilewati. */
  function potret() {
    pasang(ADEGAN.find((a) => a.id === 'foto')); for (const p of [hero, orang.ibu, orang.sari]) { maju(p, 20); rasakan(p, 'senang', .8); mainkan(p, 3); } const c = new THREE.PerspectiveCamera(30, 1.5, .1, 60); c.position.set(-.05, 1.4, 4.4); c.lookAt(-.05, 1.05, 0); c.updateMatrixWorld();
    const n = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(foto); renderer.shadowMap.needsUpdate = true; renderer.render(scene, c); renderer.setRenderTarget(null); renderer.toneMapping = n;
  }
  // ---- adegan: siapa di mana, dan apa yang bergerak ----------------------------------------------------
  const ibu = () => orang.ibu, sari = () => orang.sari, bapak = () => orang.bapak, kernet = () => orang.kernet, rektor = () => orang.rektor;
  const MASUK = {
    aula() { berdiri(rektor(), .5, -7.15, 0); rektor().position.y = .5; rasakan(rektor(), 'senyum'); berdiri(hero, 0, -.2, PI); berdiri(orang.a, -.82, -.1, PI); berdiri(orang.b, .84, -.05, PI); tampil(rektor(), hero, orang.a, orang.b); },
    bangga() { berdiri(hero, 0, -.2, PI); rasakan(hero, 'senang'); berdiri(orang.a, -.82, -.1, PI); berdiri(orang.b, .84, -.05, PI); rasakan(orang.a, 'senang'); rasakan(orang.b, 'senyum'); tampil(hero, orang.a, orang.b); },
    foto() { duduk(ibu(), -.42, 0, 0); berdiri(sari(), .82, .06, -.12); berdiri(hero, .24, -.02, 0); rasakan(ibu(), 'haru'); tatap(ibu(), V(-1.12, .55, .05)); rasakan(sari(), 'senyum'); rasakan(hero, 'senyum'); tatap(sari(), hero); tampil(hero, ibu(), sari()); },
    teras() { duduk(hero, 1.2, .62, 0); rasakan(hero, 'biasa'); tampil(hero); },
    batuk() { duduk(hero, 1.2, .62, 0); rasakan(hero, 'tahan', .5); berdiri(ibu(), -1.3, -2.2, PI); rasakan(ibu(), 'sedih', .6); tampil(hero, ibu()); },
    kabar() { duduk(hero, 1.2, .62, 0); berdiri(sari(), 1.72, .5, -.5); berdiri(ibu(), -1.3, -2.2, PI); rasakan(ibu(), 'biasa'); tampil(hero, sari(), ibu()); },
    meja() { duduk(ibu(), 0, -.78, 0); duduk(hero, 0, .8, PI); duduk(sari(), .92, 0, -PI / 2); rasakan(ibu(), 'haru', .7); rasakan(hero, 'biasa'); rasakan(sari(), 'biasa'); for (const p of [hero, sari()]) tatap(p, ibu()); tatap(ibu(), hero); tampil(hero, ibu(), sari()); T.meja.nama.visible = false; T.meja.tutup(false); T.meja.tercecer.visible = true; },
    kaleng() { berdiri(ibu(), .92, -1.0, PI); duduk(hero, 0, .8, PI); rasakan(ibu(), 'haru', .8); rasakan(hero, 'sedih', .7); tatap(hero, ibu()); tampil(ibu(), hero); T.meja.tutup(true); T.meja.tercecer.visible = false; T.meja.nama.visible = false; },
    kalender() { berdiri(bapak(), -.38, -1.0, PI + .75); berdiri(hero, -1.62, -.5, 2.6); rasakan(bapak(), 'jail'); rasakan(hero, 'kecut'); tatap(hero, V(-1.05, 1.46, -1.47)); tampil(bapak(), hero); T.meja.tercecer.visible = false; T.meja.tutup(false); T.meja.nama.visible = true; },
    karung() { berdiri(hero, .5, 1.6, 0); rasakan(hero, 'sedih'); berdiri(bapak(), 1.3, 3.3, -.9); rasakan(bapak(), 'jail'); tatap(bapak(), hero); tampil(hero, bapak()); T.rumah.karung.visible = true; if (aset.rumah) { bapak().position.y = -.25; T.rumah.karung.position.set(.1, -.25, .5); } },
    koper() { pilih.clear(); berdiri(ibu(), -1.62, .5, 2.2); berdiri(hero, 1.45, .62, -2.35); berdiri(sari(), -1.05, .95, 2.7); rasakan(ibu(), 'haru'); rasakan(hero, 'senyum', .6); rasakan(sari(), 'tahan', .7); tatap(ibu(), V(-.7, .7, -.3)); tatap(hero, ibu()); tatap(sari(), V(-.6, .6, -.3)); tampil(hero, ibu(), sari()); T.kamar.koper.position.y = .55; for (const [id, b] of Object.entries(T.kamar.barang)) { b.userData.asal ??= b.position.clone(); b.position.copy(b.userData.asal); b.scale.setScalar(1); b.visible = true; b.userData.masuk = 0; b.userData.id = id; } },
    halte() { berdiri(kernet(), -1.02, 1.5, 2.2); berdiri(hero, -.55, .2, .75); berdiri(ibu(), .3, .75, -2.0); berdiri(sari(), .85, .2, -1.8); rasakan(kernet(), 'jail'); rasakan(ibu(), 'cemas', .8); rasakan(sari(), 'tahan'); rasakan(hero, 'kecut'); tatap(sari(), hero); tatap(ibu(), hero); tatap(kernet(), hero); tatap(hero, kernet()); tampil(kernet(), hero, ibu(), sari()); T.halte.bis.visible = T.halte.kopernya.visible = true; T.halte.jendela.visible = false; T.halte.roda.visible = true; },
    lambai() { berdiri(ibu(), -1.75, -2.1, 0); berdiri(sari(), -.95, -2.0, 0); rasakan(ibu(), 'haru'); rasakan(sari(), 'haru'); tampil(ibu(), sari()); T.halte.bis.visible = T.halte.kopernya.visible = T.halte.roda.visible = false; T.halte.jendela.visible = true; camera.add(T.halte.jendela); scene.add(camera); },
    surat() { duduk(hero, .1, 0, -PI / 2 - .32); rasakan(hero, 'sedih', .7); tampil(hero); },
    bis() { duduk(hero, .1, 0, -PI / 2 - .32); rasakan(hero, 'sedih'); tatap(hero, V(-1.6, 1.32, -1.9)); tampil(hero); },
  };
  const PANGGUNG = { aula: 'aula', bangga: 'aula', foto: 'foto', teras: 'rumah', batuk: 'rumah', kabar: 'rumah', karung: 'rumah', meja: 'meja', kaleng: 'meja', kalender: 'meja', koper: 'kamar', halte: 'halte', lambai: 'halte', surat: 'bis', bis: 'bis' };
  const sekali = (d) => t >= d && t - dt0 < d;      // tepat di gambar pertama sesudah detik itu
  const BATUK = ['(batuk)', '(batuk) (batuk)'], batukkan = (i = 1, keras = 1) => { suarakan(orang.ibu, semua()); mulaiBatuk(orang.ibu, ucapkan('ibu', BATUK[i], keras) || [.8, 1.6][i]); };
  const semua = () => [hero, ...Object.values(orang)], naikTurun = (a, b, c, d) => halus(t, a, b) * (1 - halus(t, c, d));
  const pegang = () => { pose(hero, 'ponsel'); genggam(hero, 'Right', [.74, .6, .3], [.1, .42, -.9], [.05, .35, .5, .45], .9); telepon.visible = true; tatap(hero, telepon.getWorldPosition(layarnya)); };
  const layarnya = V(0, 0, 0);
  const GERAK = {
    aula(dt) { if (sekali(.35) || sekali(.75) || sekali(3.6)) kilat = 1; if (t > 4.3 && Math.random() < dt * 34) tepukTangan(); pose(rektor(), 'tumpu', 1); },
    bangga() { if (sekali(2.4)) { rasakan(hero, 'biasa'); rasakan(orang.a, 'kecut'); tatap(orang.a, hero); } if (sekali(3.3)) { rasakan(hero, 'kecut'); tatap(hero, orang.a); } if (sekali(.5)) kilat = .6; },
    foto() { if (sekali(2.4)) tatap(ibu(), hero); if (sekali(3.7)) { rasakan(sari(), 'senang'); tatap(hero, sari()); } if (sekali(6.5)) rasakan(hero, 'kecut'); if (sekali(7.4)) for (const p of [hero, ibu(), sari()]) { rasakan(p, 'senang'); tatap(p, V(0, 1.42, 4.2)); } if (sekali(8.3)) { kilat = 1.3; play.jepret(); } },
    teras() { pegang(); let c = 'siang'; for (const [n, d] of WAKTU_TERAS) if (t >= d) c = n; if (c !== sebelum) { sebelum = c; terang(c); if (t > 1) kilat = .25; } air(c === 'hujan' ? .5 : 0); if (sekali(5)) rasakan(hero, 'tahan', .7); if (sekali(8.8)) rasakan(hero, 'kaget', .5); if (sekali(9.7)) rasakan(hero, 'sedih'); },
    batuk() {
      pegang(); T.rumah.air.visible = t > 2.6; pose(ibu(), 'tumpu', 1); if (sekali(1.9)) rasakan(ibu(), 'cemas'); if (t > 1.9 && t < 2.6) tatap(ibu(), hero); if (sekali(2.6)) { air(.55); tatap(ibu(), null); rasakan(ibu(), 'tahan'); } if (sekali(4.1)) batukkan(1, .5);
      if (t > 4.4) { tatap(hero, ibu()); hero.heading = -.55 * halus(t, 4.4, 5.4); } if (sekali(4.4)) rasakan(hero, 'cemas'); if (sekali(7.5)) { tatap(ibu(), hero); rasakan(ibu(), 'senyum'); } if (sekali(9.6)) { rasakan(ibu(), 'tahan'); tatap(ibu(), null); }
    },
    kabar() {
      pegang(); T.rumah.air.visible = t < 6.9; if (sekali(.6)) { play.bunyi(); rasakan(hero, 'kaget'); } if (sekali(2.3)) rasakan(hero, 'haru'); if (sekali(3.3)) rasakan(hero, 'senang'); if (sekali(3.6)) { rasakan(sari(), 'senang'); tatap(sari(), hero); } if (sekali(6.9)) air(0);
      const p = sari(); if (t > 5.4 && t < 6.5) { tatap(p, null); const [x, z] = p.position.z > .45 && p.position.x > .3 ? [0, 1.05] : [0, -2.2], a = x - p.position.x, b = z - p.position.z, l = Math.hypot(a, b) || 1; p.move(a / l, b / l, true); }
      if (sekali(6.5)) { berdiri(p, -2.05, -1.85, 1.9); rasakan(p, 'senang'); tatap(p, ibu()); mainkan(p, 3); }
      if (sekali(7.3)) { rasakan(ibu(), 'kaget', .5); tatap(ibu(), hero); } if (sekali(8.1)) rasakan(ibu(), 'haru'); pose(ibu(), 'dada', halus(t, 7.8, 8.6)); if (sekali(10.2)) { rasakan(ibu(), 'tahan'); tatap(ibu(), V(-1.3, 1.0, -2.75)); } $('#f-pesan').hidden = t < .7 || t > 3.9;
    },
    meja() {
      const k = halus(t, 1.2, 3.9); T.meja.kaleng.position.set(-.02, .752, -.3 + .27 * k); pose(ibu(), 'dorong', naikTurun(.4, 1.2, 4.4, 5.1)); if (sekali(1.6)) for (const p of [hero, sari()]) tatap(p, V(0, .95, -.1)); if (sekali(4.4)) rasakan(hero, 'memohon');
      if (sekali(5.7)) tatap(hero, ibu()); if (sekali(8.2)) rasakan(ibu(), 'haru'); if (sekali(8.7)) rasakan(hero, 'sedih'); if (sekali(9.6)) { rasakan(sari(), 'sedih'); tatap(sari(), ibu()); } if (sekali(11.7)) { tatap(ibu(), V(0, .9, .1)); rasakan(ibu(), 'tahan'); } if (sekali(13.2)) { tatap(sari(), hero); tatap(ibu(), hero); rasakan(ibu(), 'haru', .8); }
    },
    kaleng() { const k = halus(t, 1.2, 2.6); T.meja.kaleng.position.set(.9 + .12 * k, .98 + .4 * k, -1.18 - .19 * k); if (t < 3.3) pose(ibu(), 'ulur', 1 - halus(t, 2.7, 3.3)); if (sekali(2.8)) tatap(ibu(), hero); if (sekali(4)) { rasakan(ibu(), 'tahan'); tatap(ibu(), V(1.02, 1.45, -1.37)); } },
    kalender() { T.meja.kaleng.position.set(0, .752, .02); pose(bapak(), 'batuk'); T.meja.nama.scale.x = Math.max(.02, halus(t, .8, 2.6)); T.meja.nama.position.x = -1.05 - .29 * (1 - T.meja.nama.scale.x); if (sekali(3)) tatap(bapak(), hero); },
    karung() { hero.move(-.1, .62); pose(hero, 'panggul'); karung.visible = true; genggam(hero, 'Right', [.35, .9, -.25], [.9, -.35, .1], [.25, .3, .2, .1]); karung.position.set(-.285, 1.6 + Math.abs(Math.sin(hero.phase * PI * 2)) * .012, -.04); karung.rotation.set(-.1, .1, .12); karung.scale.setScalar(.78); if (sekali(2.6)) play.bunyi(); $('#f-pesan').hidden = t < 2.6; },
    koper(dt) {
      const K = T.kamar; if (ulangan) asal.bawa.forEach((id, i) => { if (t > 6 + i * .8) pilih.add(id); }); K.tutup.rotation.x = -1.92 * halus(t, 3.8, 5.4); pose(ibu(), 'ulur', 1 - halus(t, 1.6, 2.4)); if (sekali(2.6)) { rasakan(ibu(), 'tahan'); tatap(ibu(), V(-.2, 1.2, .9)); }
      for (const b of Object.values(K.barang)) { const u = b.userData, mau = pilih.has(u.id) ? 1 : 0; u.masuk += jepit(mau - u.masuk, -dt * 2.4, dt * 2.4); const i = [...pilih].indexOf(u.id), k = halus(u.masuk), x = K.koper.position.x + ((i < 0 ? u.slot ?? 1 : u.slot = i) - 1) * .24; b.position.lerpVectors(u.asal, sini.set(x, .61, K.koper.position.z), k); b.position.y += Math.sin(k * PI) * .3; b.scale.setScalar(1 - .32 * k); }
    },
    halte() {
      const r = T.halte.roda, k = halus(t, 1.2, 2.1); r.position.set(-.85 + .5 * k, .05 + Math.sin(k * PI) * .75, 1.3 - .75 * k); if (sekali(2.2)) tatap(hero, V(-.35, 1.0, .5)); if (sekali(3.7)) { rasakan(sari(), 'haru'); tatap(hero, sari()); } if (sekali(5.9)) rasakan(sari(), 'sedih');
      if (sekali(6.8)) { letak(ibu(), -.13, .62, -2.36); tatap(hero, ibu()); rasakan(ibu(), 'haru'); rasakan(hero, 'haru', .8); } pose(ibu(), 'kerah', halus(t, 6.8, 7.1)); if (t > 7.1) ibu().object.position.y = Math.abs(Math.sin(t * 5)) * .002;
    },
    lambai(dt) { const k = Math.max(0, t - 1.2), jauh = .5 * .4 * k * k; dengungBis(Math.min(.7, .3 + k * .1)); camera.position.z += jauh; for (const p of [ibu(), sari()]) tatap(p, sini.copy(camera.position)); camera.position.y += Math.sin(t * 21) * .004 * Math.min(1, k); if (sekali(.9) || sekali(3.1)) ibu().wave(); if (sekali(.4) || sekali(2.4) || sekali(4.6)) sari().wave(); if (sekali(5.8) || sekali(7.4)) sari().wave(); if (sekali(8.4)) { batukkan(1, .45); tatap(sari(), ibu()); rasakan(sari(), 'cemas'); } if (sekali(5.4)) rasakan(ibu(), 'tahan'); const f = 44 - 24 * halus(t, 2.4, 8.4); camera.fov = f * (camera.aspect < .8 ? 1.35 : 1); T.halte.jendela.scale.set(camera.aspect / 1.78, 1, 1).multiplyScalar(Math.tan(camera.fov * PI / 360) / .404); T.halte.jendela.scale.z = 1; camera.lookAt(-1.4, 1.2 + .1 * halus(t, 2, 6), -2.05); camera.updateProjectionMatrix(); },
    surat() {
      gulirkan('sawah'); hero.position.y = Math.sin(t * 17) * .003; const k = halus(t, .8, 1.8); if (t > .8) { pose(hero, 'ponsel', k); genggam(hero, 'Right', [.74, .6, .3], [.1, .42, -.9], [.05, .35, .5, .45], .9); surat.visible = true; pegangPipih(hero, 'Right', surat, .03, .075, -.8); surat.translateY(.05); tatap(hero, surat.getWorldPosition(suratnya)); }
      if (sekali(2.4)) rasakan(hero, 'kaget', .3); if (sekali(3.4)) rasakan(hero, 'haru', .8); if (sekali(9.6)) rasakan(hero, 'tahan'); if (sekali(11)) rasakan(hero, 'haru');
    },
    bis(dt) {
      const B = T.bis, fase = t < 3.4 ? 'sawah' : t < 6.2 ? 'tol' : 'gedung'; dengungBis(.55); const kabut = halus(t, 5.4, 7); if (sebelum !== fase) { sebelum = fase; terang(fase === 'gedung' ? 'mendung' : 'bis'); scene.fog.far = 130; kilat = Math.max(kilat, .12); }
      gulirkan(fase);
      hero.position.y = Math.sin(t * 17) * .003; pose(hero, 'usap', naikTurun(1, 1.7, 2.3, 3)); if (sekali(3)) rasakan(hero, 'tahan'); if (sekali(6.4)) { rasakan(hero, 'kaget', .35); } if (sekali(8)) rasakan(hero, 'senyum', .8); const O = benda; for (let i = 0; i < 90; i++) { const umur = (t * .22 + i * .618) % 1, ada = kabut * ((i * 13) % 10 < 3 + 7 * kabut); O.position.set(((i * 37) % 97) / 97 * 2.2 - 1.25, 1.8 - ((i * 53) % 89) / 89 * .8 - umur * umur * .12, -.592); O.scale.set(.011, .013 + umur * .02, .004).multiplyScalar(ada ? 1 : .001); O.updateMatrix(); B.tetes.setMatrixAt(i, O.matrix); } B.tetes.instanceMatrix.needsUpdate = true;
    },
  };
  const gulirkan = (fase) => { dengungBis(.55); for (const l of T.bis.gulir) { l.l.visible = l.nama === fase; l.l.position.x = (t * l.laju) % l.jarak; } }, suratnya = V(0, 0, 0);
  const benda = new THREE.Object3D(), sini = V(0, 0, 0), pilih = new Set(), dari = V(0, 0, 0), ke = V(0, 0, 0), q = V(0, 0, 0);

  // di bawah lampu meja rambutnya jadi pirang, jadi selama adegan malam warnanya digelapkan
  const rambut = []; hero.object.traverse((o) => { if (o.isMesh && /^Hair/.test(o.name) && !rambut.some(([m]) => m === o.material)) rambut.push([o.material, o.material.color.clone()]); });
  const gelapkan = (k) => { for (const [m, asli] of rambut) m.color.copy(asli).multiplyScalar(k); };

  function pasang(a) {
    gelapkan(PANGGUNG[a.id] === 'meja' ? .3 : 1);
    for (const k in T) T[k].grup.visible = k === PANGGUNG[a.id]; T.rumah.karung.visible = false; T.rumah.air.visible = false; if (telepon) telepon.visible = karung.visible = surat.visible = false; camera.remove(T.halte.jendela); camera.fov = 40; hero.position.y = 0;
    toge(PANGGUNG[a.id] === 'aula' || a.id === 'foto'); sebelum = a.cahaya; terang(a.cahaya); lampu.position.set(...{ rumah: [0, 2.5, -1.4], meja: [0, 1.95, 0], kamar: [.2, 2.4, .6], halte: [3, 2.3, -.2] }[PANGGUNG[a.id]] ?? [0, 3, 0]); potonganKe = -1; scene.fog.near = 40; scene.fog.far = 130;
    const rumahan = a.cahaya === 'malam', meja = PANGGUNG[a.id] === 'meja'; lampu.intensity = rumahan ? (meja ? .9 : 2.2) : lampu.intensity; sorot.visible = pantul.visible = tepi.visible = rumahan; sun.castShadow = !rumahan; sorot.intensity = rumahan ? 10 : 0; pantul.intensity = meja ? .16 : .2; tepi.intensity = rumahan ? .5 : 0; tepi.position.set(1.5, 2.2, -3);
    if (meja) { sorot.position.set(0, 2.2, 0); sorot.target.position.set(0, 0, 0); pantul.position.set(0, .95, 0); } else { sorot.position.set(.2, 2.75, .7); sorot.target.position.set(-.1, 0, -.1); pantul.position.set(-.2, .9, .3); }
    if (a.id === 'kaleng') { lampu.position.set(1.7, 1.75, -.95); lampu.intensity = 11; tepi.intensity = 0; } if (a.id === 'kalender') { lampu.position.set(-.3, 2.3, 0); lampu.intensity = 3; } if (a.id === 'koper') { lampu.position.set(-.5, 1.9, -.9); lampu.intensity = 3.4; }
    MASUK[a.id](); for (const p of semua()) if (p.object.visible) { pulihkan(p); mainkan(p, 3); }
  }
  /** Mulai adegan nomor i. Cabang yang tidak dipilih dilompati. */
  function adegan(i) {
    while (ADEGAN[i]?.cabang && ADEGAN[i].cabang !== asal.ongkos) i++; if (kini >= 0 && ADEGAN[kini].cahaya) air(0);
    const a = ADEGAN[i]; if (ulangan && (!a || a.di === 'kota')) return tamat(); if (!a) return kejar();
    kini = i; t = 0; ucapanKe = selesaiBicara = 0; lenganBatuk = 0; diamkan(); teks(null); $('#f-pesan').hidden = $('#f-angka').hidden = true; $('#f-pesan').className = a.id; siapkan([a, ADEGAN[i + 1], ADEGAN[i + 2]].flatMap((x) => x?.teks?.map(([, s, k]) => [s, k]) ?? []));
    if (a.di === 'kota') { if (ADEGAN[i - 1]?.di !== 'kota') { keluarPanggung(); kota.masuk(); } } else { pasang(a); GERAK[a.id]?.(0); }
  }
  /** Lepaskan dari kartu grafis. Properti jalan dipakai bersama dengan gangnya, jadi tidak ikut. */
  const buang = (grup, milik) => { grup.traverse((o) => { if (!o.geometry) return; if (o.isInstancedMesh) o.dispose(); o.skeleton?.dispose(); if (milik.has(o.geometry)) return; o.geometry.dispose(); if (o.isSkinnedMesh || o.material.map?.isCanvasTexture) for (const m of [o.material].flat()) { if (m.map?.isCanvasTexture) m.map.dispose(); m.dispose(); } }); grup.removeFromParent(); };
  const keluarPanggung = () => { toge(false); telepon.visible = karung.visible = surat.visible = false; lupakan(hero); hero.express(null); hero.talk(0); hero.state = 'free'; hero.speed = 0; hero.position.y = 0; pulang.add(hero.object); dengungBis(0); air(0); };
  function kejar() { const a = ADEGAN[kini]; if (a?.di !== 'kota') { keluarPanggung(); kota.masuk(); } bersih(); kota.kejar(); }
  function tamat() { gelapkan(1); keluarPanggung(); bersih(); selesai(); }
  function bersih() { kini = -1; menunggu = null; aset = { orang: {} }; diamkan(); teks(null); $('#film').hidden = true; if (T) { const milik = new Set(Object.values(props).flat().map((b) => b.geometry)); camera.remove(T.halte.jendela); for (const k in T) buang(T[k].grup, milik); buang(T.halte.jendela, milik); for (const p of Object.values(orang)) buang(p.object, milik); foto.dispose(); telepon.removeFromParent(); karung.removeFromParent(); surat.removeFromParent(); T = orang = null; } }

  // ---- tulisan, layar hitam, dan pilihan ---------------------------------------------------------------
  function teks(b) { const e = $('#f-teks'); e.hidden = !b; if (!b) return; const [siapa, kata] = b, o = ORANG[siapa]; e.className = siapa === 'layar' ? 'layar-teks' : ''; e.replaceChildren(...(siapa === 'layar' ? [] : [el('b', o.nama)]), ...kata.split(/(\([^)]*\))/).filter(Boolean).map((k) => (k[0] === '(' ? el('i', k) : document.createTextNode(k)))); }
  function bicara(siapa, kata) { teks([siapa, kata]); const lama = ucapkan(siapa, kata), n = lama || Math.min(3.4, .5 + kata.replace(/\([^)]*\)/g, '').length * .05), p = { kamu: hero, tetangga: orang?.bapak, teman: orang?.bapak, jek: kota.jek }[siapa] ?? orang?.[siapa]; p?.talk(n); if (orang) suarakan(p, semua()); selesaiBicara = t + lama; if (!lama && siapa !== 'layar') play.kata(); }
  function tanya(jenis) {
    menunggu = jenis; const box = $('#f-pilih'), isi = $('#f-opsi'); box.hidden = false; $('#f-tanya').textContent = JEDA[jenis]; teks(null); if (jenis === 'bawa') siapkan(Object.values(BAWAAN).map((o) => [o.siapa, o.kata])); const lama = ingat(); $('#f-ulang').hidden = !lama || jenis !== 'ongkos'; $('#f-jadi').hidden = jenis !== 'bawa';
    if (jenis === 'ongkos') isi.replaceChildren(...Object.entries(ONGKOS).map(([id, o], i) => tombol(i, o.t, o.ket, () => { asal.ongkos = id; lanjut(); })));
    else { const gambar = () => { for (const b of isi.children) b.setAttribute('aria-pressed', pilih.has(b.dataset.id)); $('#f-jadi').disabled = pilih.size !== JUMLAH_BAWAAN; $('#f-jadi').textContent = pilih.size === JUMLAH_BAWAAN ? 'Tutup kopernya' : `Pilih ${JUMLAH_BAWAAN - pilih.size} lagi`; };
      isi.replaceChildren(...Object.entries(BAWAAN).map(([id, o], i) => tombol(i, o.nama, o.guna, () => { if (pilih.has(id)) pilih.delete(id); else if (pilih.size < JUMLAH_BAWAAN) { pilih.add(id); bicara(o.siapa, o.kata); } play.kata(); gambar(); }))); [...isi.children].forEach((b, i) => { b.dataset.id = Object.keys(BAWAAN)[i]; }); gambar(); }
    isi.className = jenis; isi.firstElementChild.focus({ preventScroll: true });
  }
  const tombol = (i, judul, ket, f) => { const b = el('button'); b.append(el('kbd', String(i + 1)), el('b', judul), el('span', ket)); b.onclick = f; return b; };
  function lanjut() { if (menunggu === 'bawa') { asal.bawa = [...pilih]; try { localStorage.setItem(INGAT, JSON.stringify({ ...asal, jek: null })); } catch { /* private window */ } } const akhir = menunggu === 'bawa'; menunggu = null; $('#f-pilih').hidden = true; teks(null); if (akhir) jatuhTempo = t + 2.6; else adegan(kini + 1); }
  const ingat = () => { try { const a = JSON.parse(localStorage.getItem(INGAT)); return a && periksaAsal(a); } catch { return null; } };
  /** Lompat ke pilihan berikutnya; kalau sudah tidak ada, ke pengejaran koper. */
  function lewati() {
    if (kini < 0) return; if (menunggu) return; if (ulangan) return tamat(); if (jatuhTempo) { jatuhTempo = 0; return kejar(); }
    const j = ADEGAN.findIndex((a, i) => i >= kini && a.jeda); if (j < 0) return kejar(); if (j !== kini) adegan(j); t = ADEGAN[j].lama - .01; ucapanKe = 99;
  }
  $('#f-lewati').onclick = () => { $('#f-lewati').blur(); lewati(); }; $('#f-jadi').onclick = lanjut;
  $('#f-ulang').onclick = () => { asal = { ...ingat() }; menunggu = null; $('#f-pilih').hidden = true; kejar(); };

  // ---- menyiapkan semua panggung sebelum videonya diputar ------------------------------------------------
  const gambarBerikut = () => new Promise((r) => { setTimeout(r, 0); }); let menyiapkan = false;
  /**
   * Tiap panggung digambar satu kali ke kanvas kecil, dengan cahayanya sendiri dan semua isinya tampak. Bentuk, gambar, dan program
   * bayangannya jadi sudah ada di kartu grafis, dan pergantian adegan tidak tersendat. Pemain dipinjam sebentar tiap langkah lalu dikembalikan.
   */
  async function panaskan() {
    const batal = () => $('#judul').hidden, langkah = async (kerja) => { const { x, y, z } = hero.position, arah = hero.heading; pulang = hero.object.parent; scene.add(hero.object); try { return kerja(); } finally { toge(false); telepon.visible = karung.visible = surat.visible = false; pulang.add(hero.object); pulang = null; lupakan(hero); hero.express(null); hero.talk(0); hero.state = 'free'; hero.speed = 0; hero.position.set(x, y, z); hero.heading = arah; await gambarBerikut(); } };
    const beres = new Set(), [kanvas, buang] = kota.kanvas();
    try {
      for (const a of ADEGAN) {
        const nama = PANGGUNG[a.id]; if (batal()) return; if (!nama || beres.has(nama)) continue; beres.add(nama); const jendela = T.halte.jendela;
        const isi = await langkah(() => { pasang(a); return [T[nama].grup, hero.object, ...Object.values(orang).map((p) => p.object)]; }); await unggahBenda(renderer, nama === 'halte' ? [...isi, jendela] : isi); if (batal()) return;      // pemain memilih langsung bermain
        const dengan = (kerja) => { pasang(a); telepon.visible = karung.visible = surat.visible = true; hujan.visible = nama === 'rumah'; for (const p of Object.values(orang)) p.object.visible = true; if (nama === 'halte') scene.add(jendela); const l = []; T[nama].grup.traverse((o) => { if (!o.visible) { l.push(() => { o.visible = false; }); o.visible = true; } }); scene.traverse((o) => { if (o.frustumCulled) { l.push(() => { o.frustumCulled = true; }); o.frustumCulled = false; } });
          const sasaran = renderer.getRenderTarget(), v = renderer.shadowMap.needsUpdate; try { renderer.setRenderTarget(kanvas); kerja(); } finally { renderer.setRenderTarget(sasaran); renderer.shadowMap.needsUpdate = v; for (const f of l) f(); if (nama === 'halte') scene.remove(jendela); } };
        await langkah(() => dengan(() => renderer.compile(scene, camera))); for (let i = 0; i < 200 && !renderer.info.programs.every((q) => q.isReady()); i++) await new Promise((r) => { setTimeout(r, 15); }); if (batal()) return;
        await langkah(() => dengan(() => { renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); }));
      }
    } finally { buang(); air(0); gelapkan(1); }
  }

  let potonganKe = -1, tinggi = {}, fokusKini = 2; const titik = { kamu: () => hero, ibu: () => orang.ibu, sari: () => orang.sari }, arahOrang = V(0, 0, 0);
  /** Letak kamera dari satu ujung potongan. Yang dihitung dari wajah memakai letak wajahnya di awal potongan, supaya tidak ikut bergoyang. */
  function letakKamera(d, l, ke, lihat) { if (Array.isArray(d)) { ke.set(...d); lihat.set(...l); return; } if (d.surat) { surat.getWorldPosition(lihat); surat.localToWorld(ke.set(...d.surat)); return; } const p = titik[d.wajah](), w = tinggi[d.wajah], [x, y, z] = d.jarak, h = p.heading; arahOrang.set(Math.sin(h), 0, Math.cos(h)); ke.copy(w).addScaledVector(arahOrang, z); ke.x += Math.cos(h) * x; ke.z -= Math.sin(h) * x; ke.y += y; lihat.copy(w); lihat.x -= Math.cos(h) * x * .12; lihat.z += Math.sin(h) * x * .12; lihat.y -= .035; }
  function kameranya(a) {
    let i = a.bidik.findLastIndex(([d]) => t >= d); if (i < 0) i = 0; const [d0, dariS, lihatS, f, dariE = dariS, lihatE = lihatS, f2 = f, x7, x8] = a.bidik[i], habis = a.bidik[i + 1]?.[0] ?? a.lama, tegak = camera.aspect < .8;
    if (i !== potonganKe) { potonganKe = i; tinggi = Object.fromEntries(Object.entries(titik).map(([n, p]) => [n, kepala(p())])); }
    const k = typeof x7 === 'number' ? halus(t, x7, x8) : jepit((t - d0) / (habis - d0), 0, 1); letakKamera(dariS, lihatS, dari, ke); letakKamera(dariE, lihatE, q, qLihat); dari.lerp(q, k); ke.lerp(qLihat, typeof x7 === 'number' ? halus(t, x7, x8 - .8) : k);
    geser += ((menunggu ? { ongkos: .3, bawa: .36 }[menunggu] : 0) - geser) * Math.min(1, dt0 ? dt0 * 5 : .12); ke.y -= geser * dari.distanceTo(ke) * .5; const dekat = !Array.isArray(dariS), g = performance.now() / 1000, goyang = dekat ? .0022 : .0035;      // dipegang tangan, bukan tiang
    camera.position.copy(dari); camera.position.x += Math.sin(g * .9) * goyang; camera.position.y += Math.sin(g * 1.3 + 1) * goyang; camera.fov = (f + (f2 - f) * k) * (tegak ? (dekat ? 1.2 : 1.42) : 1); camera.updateProjectionMatrix(); camera.lookAt(ke);
    const siapa = x7?.orang && (x7.lalu && t > x7.lalu[0] ? x7.lalu[1] : x7.orang), mau = dari.distanceTo(siapa ? kepala(titik[siapa]()) : ke); fokusKini = potonganBaru !== i ? mau : fokusKini + (mau - fokusKini) * Math.min(1, dt0 * 4); potonganBaru = i;
  }
  let potonganBaru = -1; const qLihat = V(0, 0, 0);
  return {
    get di() { return kini < 0 ? null : ADEGAN[kini].di ?? 'panggung'; }, get adegan() { return ADEGAN[kini]?.id; }, get menunggu() { return menunggu; }, get t() { return t; }, scene, camera, get panggung() { return T; },
    /** Setelan lensa untuk gambar ini: jarak yang tajam, kuatnya kabur, dan malam atau tidak. */
    get lensa() { const a = ADEGAN[kini], jauh = ['aula', 'teras', 'lambai'].includes(a?.id) && potonganKe === 0; return { fokus: fokusKini, buka: jauh ? 0 : PANGGUNG[a?.id] === 'kamar' && potonganKe ? .004 : .013, malam: a?.cahaya === 'malam' ? .45 : 0 }; }, lewati, ingat, get asal() { return asal; },
    /** Tunggu pemeran dan bendanya datang, paling lama `batas` milidetik. */
    async siapkan(batas = 15000, lainnya = null) { for (let i = 0; i < 25 && !(fotoSiap.plaster && fotoSiap.wood && fotoSiap.tile) && location.protocol.startsWith('http'); i++) await new Promise((r) => setTimeout(r, 100)); janjiAset ??= muatAset(); aset = await Promise.race([janjiAset, new Promise((r) => setTimeout(r, batas, { orang: {} }))]); janjiAset = null; await lainnya;
      if (T) return; menyiapkan = true; try { kota.mulaiSiap?.(); await gambarBerikut(); if ($('#judul').hidden) return; asal = { ...ASAL_BIASA, bawa: [...ASAL_BIASA.bawa] }; const rumahnya = hero.object.parent; scene.add(hero.object); try { siap(); } finally { rumahnya.add(hero.object); } await panaskan(); } catch (e) { console.warn('panggung tidak sempat disiapkan:', e); } finally { menyiapkan = false; } },
    /** Videonya tidak jadi diputar. */
    batal() { if (kini < 0) bersih(); },
    get menyiapkan() { return menyiapkan; },
    putar(lagi = null) { ulangan = !!lagi; asal = lagi ? periksaAsal(lagi) : { ...ASAL_BIASA, bawa: [...ASAL_BIASA.bawa] }; pulang = hero.object.parent; jatuhTempo = 0; scene.add(hero.object); if (!T) siap(); $('#film').hidden = false; $('#f-pilih').hidden = true; $('#f-pesan b').textContent = PESAN_RANI[0]; $('#f-pesan p').textContent = PESAN_RANI[1]; $('#f-lewati').firstChild.textContent = ulangan ? 'Kembali ' : 'Lewati '; adegan(0); $('#f-hitam').style.opacity = 1; },
    tombol(e) {
      if (kini < 0) return false; if (e.code === 'Escape' || e.code === 'KeyX') lewati(); else if (menunggu && /^Digit[1-6]$/.test(e.code)) $('#f-opsi').children[e.code[5] - 1]?.click(); else if (e.code === 'Enter' && menunggu && pilih.size === JUMLAH_BAWAAN) lanjut(); else return ['Tab', 'Enter', 'Space'].includes(e.code) ? 'biarkan' : true; return true;
    },
    /** Satu langkah video. Mengembalikan true kalau panggungnya sendiri yang harus digambar. */
    update(dt) {
      const a = ADEGAN[kini]; dt0 = dt; if (!menunggu || t < a.lama) t += dt; if (menunggu && t >= a.lama) { t = a.lama; dt0 = 0; }
      while (a.teks?.[ucapanKe] && t >= a.teks[ucapanKe][0]) { const [, s, k] = a.teks[ucapanKe++]; if (BATUK.includes(k)) { teks([s, k]); batukkan(BATUK.indexOf(k)); } else bicara(s, k); }
      const b = a.teks?.[ucapanKe - 1]; if (b && !menunggu && !jatuhTempo && t > Math.max(selesaiBicara, b[0] + Math.max(2.2, .9 + b[2].length * .055))) teks(null);
      kilat = Math.max(0, kilat - dt * 2.6); $('#f-kilat').style.opacity = Math.min(1, kilat); const tutup = jatuhTempo ? jatuhTempo - t : a.lama - t, berikut = ADEGAN.slice(kini + 1).find((x) => !x.cabang || x.cabang === asal.ongkos);
      $('#f-hitam').style.opacity = Math.max(a.hitam ? 1 - t / a.hitam : 0, berikut?.hitam && (!a.jeda || jatuhTempo || ulangan) ? 1 - tutup / .5 : 0, 0);
      $('#f-judul').className = a.judul && t > a.judul[0] ? (t > a.judul[1] - 1.6 ? 'hapus' : 'muncul') : '';
      if (a.id === 'teras') { const n = LAMARAN.findLast(([d]) => t >= d); $('#f-angka').hidden = !n; if (n) $('#f-angka').textContent = n[1]; }
      // musik kampung berhenti waktu pintu bis terbuka
      if (kini > 1 && !a.di && !(a.id === 'bis' && t > 9.2)) { langkahLagu += dt; const n = Math.floor(langkahLagu / .46); if (Math.floor((langkahLagu - dt) / .46) !== n) { petik(n, a.id === 'lambai' || PANGGUNG[a.id] === 'bis' ? 1.25 : .8); if (n % 8 === 0) alunan(n / 8, { meja: 1, koper: .9, halte: .9, lambai: 1.3, kabar: .8, surat: 1.1, bis: 1 }[a.id] ?? .5); } }
      const selesaiAdegan = t >= (jatuhTempo || a.lama);
      if (a.di) { if (selesaiAdegan) adegan(kini + 1); return false; }
      kameranya(a); for (const p of [hero, ...Object.values(orang)]) if (p.object.visible) { pulihkan(p); p.update(dt); mainkan(p, dt); } 
      if (a.cahaya === 'malam' && Math.random() < dt * .6) jangkrik(); GERAK[a.id]?.(dt); lenganBatuk += ((sedangBatuk(orang.ibu) ? 1 : 0) - lenganBatuk) * Math.min(1, dt * 9); pose(orang.ibu, 'batuk', lenganBatuk); if (lenganBatuk > .25) genggam(orang.ibu, 'Right', [.55, .8, .1], [.25, .1, -1], [1.25, 1.35, .9, .7], .8); if (telepon.visible) pegangPonsel(); if (hujan.visible) rintik(dt); if (PANGGUNG[a.id] === 'meja') { T.meja.lampu.rotation.z = Math.sin(performance.now() / 900) * .05; sorot.position.x = lampu.position.x = Math.sin(performance.now() / 900) * -.05; T.meja.laron(performance.now() / 1000, 0, 2.05, 0); } kubah.position.copy(camera.position);
      if (selesaiAdegan && !menunggu) { if (jatuhTempo) { jatuhTempo = 0; adegan(kini + 1); } else if (a.jeda && !ulangan) tanya(a.jeda); else adegan(kini + 1); }
      return kini >= 0 && !ADEGAN[kini].di;
    },
  };
  function pegangPonsel() { pegangPipih(hero, 'Right', telepon, .03, .075, -.8); telepon.translateY(.025); }
  function rintik(dt) { RINTIK.forEach((r, i) => { r[1] -= dt * 12; if (r[1] < 0) r[1] += 8; garis.set([r[0], r[1], r[2], r[0] + .03, r[1] + .36, r[2]], i * 6); }); hujan.geometry.attributes.position.needsUpdate = true; }
}

/** Bang Jek, untuk dunia gamenya. */
export function buatJek(gltf) { const p = makePerson(gltf, LOOKS_PEMBUKA.jek); rompiJuru(p, '#d7263d', (g, x, y) => { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y + 20, 150, 105, 0, 0, 7); g.fill(); smile(g, x, y, 110); }); p.object.add(softSpot(.62, .5, .75)); return p; }
