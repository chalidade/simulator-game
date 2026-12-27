import * as THREE from 'three';
import { ASAL_BIASA, BAWAAN, JUMLAH_BAWAAN, ONGKOS, periksaAsal } from './asal.js';
import { bahanKarung, bentukKarung, smile } from './bahan.js';
import { ORANG } from './data.js';
import { buatPanggung, gantiKoper } from './panggung.js';
import { ADEGAN, JEDA, LAMARAN, PESAN_RANI } from './pembuka-data.js';
import { LOOKS_KOTA, LOOKS_PEMBUKA, genggam, makePerson, pegangPipih, pose, rompiJuru, toga } from './people.js';
import { cetak } from './ramai.js';
import { softSpot } from './sky.js';
import { air, dengungBis, petik, play, tepukTangan } from './sound.js';
import { diamkan, siapkan, ucapkan } from './suara.js';
import { gantiTubuh, muatKarakter, pinjamToga } from './karakter-baru.js';
import { glbLoader } from './loader.js';
import { muatBis } from './props.js';

// Video pembuka dari kampung sampai terminal, dimainkan di dalam game dengan karakter pemain. Naskahnya di pembuka-data.js.
const $ = (q) => document.querySelector(q), V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, INGAT = 'gang-sempit-asal';
const jepit = THREE.MathUtils.clamp, halus = (x, a = 0, b = 1) => THREE.MathUtils.smoothstep(x, a, b), el = (tag, teks, cls) => Object.assign(document.createElement(tag), { textContent: teks ?? '', className: cls ?? '' });
// langit atas, langit bawah, matahari, kuatnya, letaknya, cahaya sekitar, pantulan, lampu, letak lampu
const CAHAYA = {
  aula: ['#cfd8dc', '#e9eeec', '#fff4df', 1.9, [5, 12, -9], 1.7, 1.25, 0], pagi: ['#6faee0', '#dfeef7', '#fff0dc', 2.5, [6, 9, 8], .75, 1.3, 0], siang: ['#5f9fd6', '#dfeaf0', '#fff0dc', 2.7, [7, 11, 9], .75, 1.4, 0],
  sore: ['#7a86b8', '#f5a45f', '#ff9a4d', 2.2, [-12, 5, 9], .7, .9, .4], larut: ['#0e1432', '#2b3157', '#8fa8e0', .5, [6, 10, 8], .5, .35, 1], hujan: ['#6f7d88', '#a9b4ba', '#cfdae2', .7, [2, 12, 6], 1.0, .9, .15],
  malam: ['#0e1432', '#1c2140', '#8fa8e0', .25, [-3, 7, 8], .35, .3, 1], subuh: ['#4a5f94', '#f2b48a', '#ffb98a', 1.5, [12, 6, -7], .8, .8, .5], bis: ['#86a9c4', '#dfe6e6', '#fff0dc', 2.3, [-7, 6, 7], .8, 1.1, 0], mendung: ['#77838d', '#aab3b8', '#dfe6ea', 1.0, [-7, 6, 7], .8, .9, 0],
};
const WAKTU_TERAS = [['siang', 0], ['larut', 4.4], ['hujan', 6.3], ['siang', 8.4]];      // hari berganti, posisinya tidak

/**
 * @param kota { masuk(), sutradara(camera, id, t, dt), kejar() } bagian yang direkam di dunia gamenya, lihat kejar-koper.js
 * @param selesai dipanggil di akhir video ulangan
 */
export function buatPembuka({ gltf, hero, props, cahayaLangit, renderer, kota, selesai }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, .05, 300);
  let T = null, orang = null, foto = null, kini = -1, t = 0, dt0 = 0, asal, ulangan = false, menunggu = null, jatuhTempo = 0, langkahLagu = 0, ucapanKe = 0, selesaiBicara = 0, kilat = 0, pulang = null, sebelum = '', telepon, karung, batukKe = 0, batukSisa = 0, geser = 0;
  const sun = new THREE.DirectionalLight('#fff', 2), hemi = new THREE.HemisphereLight('#dfeaf2', '#8b8068', 1), lampu = new THREE.PointLight('#ffd9a0', 0, 12, 1.6);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .02; sun.shadow.bias = -.0003; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: .5, far: 40 }); scene.add(sun, sun.target, hemi, lampu); scene.environment = cahayaLangit; scene.fog = new THREE.Fog('#dfeaf0', 40, 130);
  const kubah = new THREE.Mesh(new THREE.SphereGeometry(140, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() } }, vertexShader: 'varying float y; void main(){ y = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float y; uniform vec3 a, b; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(.0, .5, y)), 1.);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }' })); scene.add(kubah);
  const hujan = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#c8d6e2', transparent: true, opacity: .55 })), RINTIK = Array.from({ length: 380 }, () => [(Math.random() - .5) * 14, Math.random() * 8, 2 + Math.random() * 8]), garis = new Float32Array(RINTIK.length * 6); hujan.geometry.setAttribute('position', new THREE.BufferAttribute(garis, 3)); hujan.frustumCulled = false; hujan.visible = false; scene.add(hujan);

  function terang(nama) {
    const [a, b, w, k, l, h, e, n] = CAHAYA[nama]; kubah.material.uniforms.a.value.set(a); kubah.material.uniforms.b.value.set(b); scene.fog.color.set(b); sun.color.set(w); sun.intensity = k; sun.position.set(...l); hemi.color.set(a).lerp(sun.color, .4); hemi.intensity = h; scene.environmentIntensity = e; lampu.intensity = n * 9; hujan.visible = nama === 'hujan';
  }
  // ---- orang ------------------------------------------------------------------------------------------
  const letak = (p, x, z, h) => { p.position.set(x, 0, z); p.heading = h; }, maju = (p, n = 24) => { for (let i = 0; i < n; i++) p.update(.05); };
  const tampil = (...l) => { for (const p of Object.values(orang)) p.object.visible = l.includes(p); hero.object.visible = l.includes(hero); };
  function berdiri(p, x, z, h) { p.talk(0); p.express(null); p.move(0, 0); if (p.state !== 'free') p.state = 'free'; p.speed = 0; letak(p, x, z, h); maju(p, 14); letak(p, x, z, h); }
  function duduk(p, x, z, h) { berdiri(p, x, z, h); p.sit({ position: V(x, 0, z), heading: h }); for (let i = 0; i < 160 && p.state !== 'sitting'; i++) p.update(.05); maju(p, 6); }
  /** Karakter dan benda dari character-3d. Diunduh sebelum videonya diputar; yang gagal diganti buatan sendiri. */
  const PEMERAN = { a: 'wisudawan', b: 'wisudawati', rektor: 'wisudawan', ibu: 'mbak-bergo', sari: 'adik', bapak: 'bapak-rompi', kernet: 'pria-topi', jek: 'bang-jek' }, BENDA = ['koper', 'rice-cooker', 'kipas-angin'];
  const muatBenda = async (n) => { const r = await fetch(`./perabot/${n}.glb`); if (!r.ok) throw new Error(`${n}: ${r.status}`); return (await glbLoader().parseAsync(await r.arrayBuffer(), '')).scene; };
  async function muatAset() {
    const out = { orang: {} }; if (!location.protocol.startsWith('http')) return out; const coba = (nama, janji, simpan) => janji.then(simpan).catch((e) => console.warn('rupa lama dipakai:', nama, e));
    await Promise.all([...Object.entries(PEMERAN).map(([id, n]) => coba(n, muatKarakter(n, hero), (p) => { out.orang[id] = p; })), ...BENDA.map((n) => coba(n, muatBenda(n), (o) => { out[n] = o; })), coba('bus-kuning', muatBis('bus-kuning'), (b) => { out.bis = b; })]); return out;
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
    foto = new THREE.WebGLRenderTarget(960, 640, { type: THREE.HalfFloatType, samples: 4 }); T = buatPanggung({ props, orangToga: cetakan, foto: foto.texture, aset }); for (const k in T) scene.add(T[k].grup);
    telepon = new THREE.Group(); const badan = new THREE.Mesh(new THREE.BoxGeometry(.068, .145, .009), new THREE.MeshStandardMaterial({ color: '#16181b', roughness: .3 })), layar = new THREE.Mesh(new THREE.PlaneGeometry(.06, .13), new THREE.MeshBasicMaterial({ color: '#cfe4ff' })); layar.position.z = .0052; telepon.add(badan, layar); telepon.visible = false; hero.object.add(telepon);
    karung = new THREE.Mesh(bentukKarung(.24), bahanKarung()); karung.castShadow = karung.receiveShadow = true; karung.visible = false; hero.object.add(karung);
    siapkan(BATUK.map((b) => ['ibu', b])); potret();
  }

  /** Foto keluarga diambil sekali di awal, supaya bingkainya sudah terisi walau videonya dilewati. */
  function potret() {
    pasang(ADEGAN.find((a) => a.id === 'foto')); hero.express('happy'); orang.ibu.express('happy'); orang.sari.express('happy'); for (const p of [hero, orang.ibu, orang.sari]) maju(p, 20); const c = new THREE.PerspectiveCamera(30, 1.5, .1, 60); c.position.set(-.05, 1.4, 4.4); c.lookAt(-.05, 1.05, 0); c.updateMatrixWorld();
    const n = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(foto); renderer.shadowMap.needsUpdate = true; renderer.render(scene, c); renderer.setRenderTarget(null); renderer.toneMapping = n;
  }
  // ---- adegan: siapa di mana, dan apa yang bergerak ----------------------------------------------------
  const ibu = () => orang.ibu, sari = () => orang.sari, bapak = () => orang.bapak, kernet = () => orang.kernet, rektor = () => orang.rektor;
  const MASUK = {
    aula() { berdiri(rektor(), .5, -7.15, 0); rektor().position.y = .5; berdiri(hero, 0, -.2, PI); berdiri(orang.a, -.82, -.1, PI); berdiri(orang.b, .84, -.05, PI); tampil(rektor(), hero, orang.a, orang.b); },
    bangga() { berdiri(hero, 0, -.2, PI); hero.express('happy'); berdiri(orang.a, -.82, -.1, PI); berdiri(orang.b, .84, -.05, PI); orang.a.express('happy'); tampil(hero, orang.a, orang.b); },
    foto() { duduk(ibu(), -.42, 0, 0); berdiri(sari(), .82, .06, -.12); berdiri(hero, .24, -.02, 0); tampil(hero, ibu(), sari()); },
    teras() { duduk(hero, 1.2, .62, 0); tampil(hero); },
    batuk() { duduk(hero, 1.2, .62, 0); berdiri(ibu(), -1.3, -2.2, PI); tampil(hero, ibu()); },
    kabar() { duduk(hero, 1.2, .62, 0); berdiri(sari(), 1.72, .5, -.5); berdiri(ibu(), -1.3, -2.2, PI); tampil(hero, sari(), ibu()); },
    meja() { duduk(ibu(), 0, -.78, 0); duduk(hero, 0, .8, PI); duduk(sari(), .92, 0, -PI / 2); tampil(hero, ibu(), sari()); T.meja.nama.visible = false; T.meja.uang.visible = true; },
    kaleng() { berdiri(ibu(), .92, -1.0, PI); duduk(hero, 0, .8, PI); tampil(ibu(), hero); T.meja.uang.visible = false; T.meja.nama.visible = false; },
    kalender() { berdiri(bapak(), -.68, -1.12, PI + .5); berdiri(hero, -1.62, -.5, 2.6); tampil(bapak(), hero); T.meja.nama.visible = true; },
    karung() { berdiri(hero, .5, 1.6, 0); hero.express('sad'); berdiri(bapak(), 1.3, 3.3, -.9); tampil(hero, bapak()); T.rumah.karung.visible = true; },
    koper() { pilih.clear(); berdiri(ibu(), -1.62, .5, 2.2); berdiri(hero, 1.45, .62, -2.35); berdiri(sari(), -1.05, .95, 2.7); tampil(hero, ibu(), sari()); T.kamar.koper.position.y = .55; for (const [id, b] of Object.entries(T.kamar.barang)) { b.userData.asal ??= b.position.clone(); b.position.copy(b.userData.asal); b.scale.setScalar(1); b.visible = true; b.userData.masuk = 0; b.userData.id = id; } },
    halte() { berdiri(kernet(), -1.02, 1.5, 2.2); berdiri(hero, -.55, .2, .75); berdiri(ibu(), .3, .75, -2.0); berdiri(sari(), .85, .2, -1.8); tampil(kernet(), hero, ibu(), sari()); T.halte.bis.visible = T.halte.kopernya.visible = true; T.halte.jendela.visible = false; T.halte.roda.visible = true; },
    lambai() { berdiri(ibu(), -1.75, -2.1, 0); berdiri(sari(), -.95, -2.0, 0); tampil(ibu(), sari()); T.halte.bis.visible = T.halte.kopernya.visible = T.halte.roda.visible = false; T.halte.jendela.visible = true; camera.add(T.halte.jendela); scene.add(camera); },
    bis() { duduk(hero, .1, 0, -PI / 2 - .32); hero.express('neutral'); tampil(hero); },
  };
  const PANGGUNG = { aula: 'aula', bangga: 'aula', foto: 'foto', teras: 'rumah', batuk: 'rumah', kabar: 'rumah', karung: 'rumah', meja: 'meja', kaleng: 'meja', kalender: 'meja', koper: 'kamar', halte: 'halte', lambai: 'halte', bis: 'bis' };
  const sekali = (d) => t >= d && t - dt0 < d;      // tepat di gambar pertama sesudah detik itu
  const BATUK = ['(batuk)', '(batuk) (batuk)'], batukkan = () => { ucapkan('ibu', BATUK[batukKe++ % 2]); batukSisa = 1.5; };
  const pegang = () => { pose(hero, 'ponsel'); genggam(hero, 'Right', [.74, .6, .3], [.1, .42, -.9], [.05, .35, .5, .45], .9); telepon.visible = true; };
  const GERAK = {
    aula(dt) { if (sekali(.35) || sekali(.75) || sekali(3.6)) kilat = 1; if (t > 4.3 && Math.random() < dt * 34) tepukTangan(); if (t > 4.4) rektor().express('happy'); },
    bangga() { if (sekali(2.6)) hero.express('neutral'); if (sekali(3.7)) hero.express('sad'); if (sekali(.5)) kilat = .6; },
    foto(dt) { if (sekali(.6)) ibu().express('happy'); if (sekali(6.9)) { for (const p of [hero, ibu(), sari()]) p.express('happy'); } if (sekali(7.6)) { kilat = 1.3; play.jepret(); } },
    teras() { pegang(); let c = 'siang'; for (const [n, d] of WAKTU_TERAS) if (t >= d) c = n; if (c !== sebelum) { sebelum = c; terang(c); if (t > 1) kilat = .25; } air(c === 'hujan' ? .5 : 0); if (sekali(8.7)) hero.express('sad', 2.4); },
    batuk() { pegang(); if (sekali(.8) || sekali(3.6)) batukkan(); T.rumah.air.visible = t > 2.2; if (sekali(2.2)) air(.55); if (sekali(4.2)) hero.express('sad'); if (t > 4.2 && t < 5) hero.heading = -.5 * halus(t, 4.2, 5); },
    kabar() { pegang(); T.rumah.air.visible = t < 6.9; if (sekali(.6)) { play.bunyi(); hero.express('surprised'); } if (sekali(2.6)) hero.express('happy'); if (sekali(3.8)) sari().express('happy'); if (sekali(6.9)) air(0); const p = sari(); if (t > 5.2) { const [x, z] = p.position.z > .45 && p.position.x > .3 ? [0, 1.05] : [0, -2.2], a = x - p.position.x, b = z - p.position.z, l = Math.hypot(a, b) || 1; p.move(a / l, b / l, true); } $('#f-pesan').hidden = t < .7 || t > 4.4; },
    meja() { const k = halus(t, 2.2, 4.2); T.meja.kaleng.position.set(0, .748, -.18 + .3 * k); if (t > 2 && t < 4.6) pose(ibu(), 'ulur'); if (sekali(4.4)) hero.express('sad'); },
    kaleng() { const k = halus(t, 1, 2.2); T.meja.kaleng.position.set(.9, .95 + .43 * k, -1.2 - .16 * k); if (t < 2.8) pose(ibu(), 'ulur'); if (sekali(3.2)) ibu().express('sad'); },
    kalender() { T.meja.kaleng.position.set(0, .748, .12); pose(bapak(), 'batuk'); T.meja.nama.scale.x = Math.max(.02, halus(t, .8, 2.6)); T.meja.nama.position.x = -1.05 - .29 * (1 - T.meja.nama.scale.x); bapak().express('happy'); },
    karung() { hero.move(-.1, .62); pose(hero, 'panggul'); karung.visible = true; genggam(hero, 'Right', [.35, .9, -.25], [.9, -.35, .1], [.25, .3, .2, .1]); karung.position.set(-.285, 1.6 + Math.abs(Math.sin(hero.phase * PI * 2)) * .012, -.04); karung.rotation.set(-.1, .1, .12); karung.scale.setScalar(.78); if (sekali(2.6)) play.bunyi(); $('#f-pesan').hidden = t < 2.6; },
    koper(dt) {
      const K = T.kamar; if (ulangan) asal.bawa.forEach((id, i) => { if (t > 6 + i * .8) pilih.add(id); }); K.tutup.rotation.x = -1.92 * halus(t, 2.4, 4.2); if (t < 2) pose(ibu(), 'ulur');
      for (const b of Object.values(K.barang)) { const u = b.userData, mau = pilih.has(u.id) ? 1 : 0; u.masuk += jepit(mau - u.masuk, -dt * 2.4, dt * 2.4); const i = [...pilih].indexOf(u.id), k = halus(u.masuk), x = K.koper.position.x + ((i < 0 ? u.slot ?? 1 : u.slot = i) - 1) * .24; b.position.lerpVectors(u.asal, sini.set(x, .61, K.koper.position.z), k); b.position.y += Math.sin(k * PI) * .3; b.scale.setScalar(1 - .32 * k); }
    },
    halte() { const r = T.halte.roda, k = halus(t, 1.2, 2.1); r.position.set(-.85 + .5 * k, .05 + Math.sin(k * PI) * .75, 1.3 - .75 * k); if (sekali(4)) sari().express('happy'); if (sekali(5.6)) hero.express('happy'); if (sekali(6.2)) hero.wave(); },
    lambai(dt) { const k = Math.max(0, t - 1.2), jauh = .5 * 1.05 * k * k; dengungBis(Math.min(.7, .3 + k * .1)); camera.position.z += jauh; camera.position.y += Math.sin(t * 21) * .004 * Math.min(1, k); if (sekali(.9) || sekali(3.1)) ibu().wave(); if (sekali(.4) || sekali(2.4) || sekali(4.6)) sari().wave(); if (sekali(5.9)) batukkan(); if (t > 5.2) ibu().express('sad'); const f = 44 - 24 * halus(t, 2.4, 6.6); camera.fov = f * (camera.aspect < .8 ? 1.35 : 1); T.halte.jendela.scale.set(camera.aspect / 1.78, 1, 1).multiplyScalar(Math.tan(camera.fov * PI / 360) / .404); T.halte.jendela.scale.z = 1; camera.lookAt(-1.4, 1.2 + .1 * halus(t, 2, 6), -2.05); camera.updateProjectionMatrix(); },
    bis(dt) {
      const B = T.bis, fase = t < 3.4 ? 'sawah' : t < 6.2 ? 'tol' : 'gedung'; dengungBis(.55); const kabut = halus(t, 5.4, 7); if (sebelum !== fase) { sebelum = fase; terang(fase === 'gedung' ? 'mendung' : 'bis'); scene.fog.far = 130; kilat = Math.max(kilat, .12); }
      for (const l of B.gulir) { l.l.visible = l.nama === fase; l.l.position.x = (t * l.laju) % l.jarak; }
      hero.position.y = Math.sin(t * 17) * .003; const O = benda; for (let i = 0; i < 90; i++) { const umur = (t * .22 + i * .618) % 1, ada = kabut * ((i * 13) % 10 < 3 + 7 * kabut); O.position.set(((i * 37) % 97) / 97 * 2.2 - 1.25, 1.8 - ((i * 53) % 89) / 89 * .8 - umur * umur * .12, -.592); O.scale.set(.011, .013 + umur * .02, .004).multiplyScalar(ada ? 1 : .001); O.updateMatrix(); B.tetes.setMatrixAt(i, O.matrix); } B.tetes.instanceMatrix.needsUpdate = true;
    },
  };
  const benda = new THREE.Object3D(), sini = V(0, 0, 0), pilih = new Set(), dari = V(0, 0, 0), ke = V(0, 0, 0), q = V(0, 0, 0);

  function pasang(a) {
    for (const k in T) T[k].grup.visible = k === PANGGUNG[a.id]; T.rumah.karung.visible = false; T.rumah.air.visible = false; if (telepon) telepon.visible = karung.visible = false; camera.remove(T.halte.jendela); camera.fov = 40; hero.position.y = 0;
    toge(PANGGUNG[a.id] === 'aula' || a.id === 'foto'); sebelum = a.cahaya; terang(a.cahaya); lampu.position.set(...{ rumah: [0, 2.5, -1.4], meja: [0, 1.95, 0], kamar: [.2, 2.4, .6], halte: [3, 2.3, -.2] }[PANGGUNG[a.id]] ?? [0, 3, 0]); lampu.castShadow = false; scene.fog.near = 40; scene.fog.far = 130;
    MASUK[a.id]();
  }
  /** Mulai adegan nomor i. Cabang yang tidak dipilih dilompati. */
  function adegan(i) {
    while (ADEGAN[i]?.cabang && ADEGAN[i].cabang !== asal.ongkos) i++; if (kini >= 0 && ADEGAN[kini].cahaya) air(0);
    const a = ADEGAN[i]; if (ulangan && (!a || a.di === 'kota')) return tamat(); if (!a) return kejar();
    kini = i; t = 0; ucapanKe = selesaiBicara = 0; batukSisa = 0; diamkan(); teks(null); $('#f-pesan').hidden = $('#f-angka').hidden = true; $('#f-pesan').className = a.id; siapkan([a, ADEGAN[i + 1], ADEGAN[i + 2]].flatMap((x) => x?.teks?.map(([, s, k]) => [s, k]) ?? []));
    if (a.di === 'kota') { if (ADEGAN[i - 1]?.di !== 'kota') { keluarPanggung(); kota.masuk(); } } else { pasang(a); GERAK[a.id]?.(0); }
  }
  /** Lepaskan dari kartu grafis. Properti jalan dipakai bersama dengan gangnya, jadi tidak ikut. */
  const buang = (grup, milik) => { grup.traverse((o) => { if (!o.geometry) return; if (o.isInstancedMesh) o.dispose(); o.skeleton?.dispose(); if (milik.has(o.geometry)) return; o.geometry.dispose(); if (o.isSkinnedMesh || o.material.map?.isCanvasTexture) for (const m of [o.material].flat()) { if (m.map?.isCanvasTexture) m.map.dispose(); m.dispose(); } }); grup.removeFromParent(); };
  const keluarPanggung = () => { toge(false); telepon.visible = karung.visible = false; hero.express(null); hero.talk(0); hero.state = 'free'; hero.speed = 0; hero.position.y = 0; pulang.add(hero.object); dengungBis(0); air(0); };
  function kejar() { const a = ADEGAN[kini]; if (a?.di !== 'kota') { keluarPanggung(); kota.masuk(); } bersih(); kota.kejar(); }
  function tamat() { keluarPanggung(); bersih(); selesai(); }
  function bersih() { kini = -1; menunggu = null; aset = { orang: {} }; diamkan(); teks(null); $('#film').hidden = true; if (T) { const milik = new Set(Object.values(props).flat().map((b) => b.geometry)); camera.remove(T.halte.jendela); for (const k in T) buang(T[k].grup, milik); buang(T.halte.jendela, milik); for (const p of Object.values(orang)) buang(p.object, milik); foto.dispose(); telepon.removeFromParent(); karung.removeFromParent(); T = orang = null; } }

  // ---- tulisan, layar hitam, dan pilihan ---------------------------------------------------------------
  function teks(b) { const e = $('#f-teks'); e.hidden = !b; if (!b) return; const [siapa, kata] = b, o = ORANG[siapa]; e.className = siapa === 'layar' ? 'layar-teks' : ''; e.replaceChildren(...(siapa === 'layar' ? [] : [el('b', o.nama)]), ...kata.split(/(\([^)]*\))/).filter(Boolean).map((k) => (k[0] === '(' ? el('i', k) : document.createTextNode(k)))); }
  function bicara(siapa, kata) { teks([siapa, kata]); const lama = ucapkan(siapa, kata), n = lama || Math.min(3.4, .5 + kata.replace(/\([^)]*\)/g, '').length * .05), p = { kamu: hero, tetangga: orang?.bapak, teman: orang?.bapak, jek: kota.jek }[siapa] ?? orang?.[siapa]; p?.talk(n); selesaiBicara = t + lama; if (!lama && siapa !== 'layar') play.kata(); }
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

  function kameranya(a) {
    const k = halus(t / a.lama), [d, l, f] = a.kamera, [d2, l2, f2] = a.sampai ?? a.kamera, tegak = camera.aspect < .8; dari.set(...d).lerp(q.set(...d2), a.id === 'teras' ? halus(t, .9, 4.2) : k); ke.set(...l).lerp(q.set(...l2), a.id === 'teras' ? halus(t, .9, 3.4) : k); geser += ((menunggu ? { ongkos: .3, bawa: .36 }[menunggu] : 0) - geser) * Math.min(1, dt0 ? dt0 * 5 : .12); ke.y -= geser * dari.distanceTo(ke) * .5; camera.position.copy(dari); camera.fov = (f + (f2 - f) * k) * (tegak ? 1.42 : 1); camera.updateProjectionMatrix(); camera.lookAt(ke);
  }
  return {
    get di() { return kini < 0 ? null : ADEGAN[kini].di ?? 'panggung'; }, get adegan() { return ADEGAN[kini]?.id; }, get menunggu() { return menunggu; }, get t() { return t; }, scene, camera, lewati, ingat, get asal() { return asal; },
    /** Tunggu pemeran dan bendanya datang, paling lama `batas` milidetik. */
    async siapkan(batas = 15000) { janjiAset ??= muatAset(); aset = await Promise.race([janjiAset, new Promise((r) => setTimeout(r, batas, { orang: {} }))]); janjiAset = null; },
    putar(lagi = null) { ulangan = !!lagi; asal = lagi ? periksaAsal(lagi) : { ...ASAL_BIASA, bawa: [...ASAL_BIASA.bawa] }; pulang = hero.object.parent; jatuhTempo = 0; scene.add(hero.object); siap(); $('#film').hidden = false; $('#f-pilih').hidden = true; $('#f-pesan b').textContent = PESAN_RANI[0]; $('#f-pesan p').textContent = PESAN_RANI[1]; $('#f-lewati').firstChild.textContent = ulangan ? 'Kembali ' : 'Lewati '; adegan(0); $('#f-hitam').style.opacity = 1; },
    tombol(e) {
      if (kini < 0) return false; if (e.code === 'Escape' || e.code === 'KeyX') lewati(); else if (menunggu && /^Digit[1-6]$/.test(e.code)) $('#f-opsi').children[e.code[5] - 1]?.click(); else if (e.code === 'Enter' && menunggu && pilih.size === JUMLAH_BAWAAN) lanjut(); else return ['Tab', 'Enter', 'Space'].includes(e.code) ? 'biarkan' : true; return true;
    },
    /** Satu langkah video. Mengembalikan true kalau panggungnya sendiri yang harus digambar. */
    update(dt) {
      const a = ADEGAN[kini]; dt0 = dt; if (!menunggu || t < a.lama) t += dt; if (menunggu && t >= a.lama) { t = a.lama; dt0 = 0; }
      while (a.teks?.[ucapanKe] && t >= a.teks[ucapanKe][0]) { const [, s, k] = a.teks[ucapanKe++]; if (k === '(batuk)') teks([s, k]); else bicara(s, k); }
      const b = a.teks?.[ucapanKe - 1]; if (b && !menunggu && !jatuhTempo && t > Math.max(selesaiBicara, b[0] + Math.max(2.2, .9 + b[2].length * .055))) teks(null);
      kilat = Math.max(0, kilat - dt * 2.6); $('#f-kilat').style.opacity = Math.min(1, kilat); const tutup = jatuhTempo ? jatuhTempo - t : a.lama - t, berikut = ADEGAN.slice(kini + 1).find((x) => !x.cabang || x.cabang === asal.ongkos);
      $('#f-hitam').style.opacity = Math.max(a.hitam ? 1 - t / a.hitam : 0, berikut?.hitam && (!a.jeda || jatuhTempo || ulangan) ? 1 - tutup / .5 : 0, 0);
      $('#f-judul').className = a.judul && t > a.judul[0] ? (t > a.judul[1] - 1.6 ? 'hapus' : 'muncul') : '';
      if (a.id === 'teras') { const n = LAMARAN.findLast(([d]) => t >= d); $('#f-angka').hidden = !n; if (n) $('#f-angka').textContent = n[1]; }
      // musik kampung berhenti waktu pintu bis terbuka
      if (kini > 1 && !a.di && !(a.id === 'bis' && t > 9.2)) { langkahLagu += dt; const n = Math.floor(langkahLagu / .46); if (Math.floor((langkahLagu - dt) / .46) !== n) petik(n, a.id === 'lambai' || a.id === 'bis' ? 1.25 : .8); }
      const selesaiAdegan = t >= (jatuhTempo || a.lama);
      if (a.di) { if (selesaiAdegan) adegan(kini + 1); return false; }
      kameranya(a); for (const p of [hero, ...Object.values(orang)]) if (p.object.visible) { p.update(dt); } batukSisa = Math.max(0, batukSisa - dt); if (batukSisa) { pose(orang.ibu, 'batuk'); orang.ibu.object.rotation.x = Math.sin(batukSisa * 14) * .03 + .05; } else orang.ibu.object.rotation.x = 0;
      GERAK[a.id]?.(dt); if (telepon.visible) pegangPonsel(); if (hujan.visible) rintik(dt); if (PANGGUNG[a.id] === 'meja') { T.meja.lampu.rotation.z = Math.sin(performance.now() / 900) * .05; lampu.position.x = Math.sin(performance.now() / 900) * -.05; } kubah.position.copy(camera.position);
      if (selesaiAdegan && !menunggu) { if (jatuhTempo) { jatuhTempo = 0; adegan(kini + 1); } else if (a.jeda && !ulangan) tanya(a.jeda); else adegan(kini + 1); }
      return kini >= 0 && !ADEGAN[kini].di;
    },
  };
  function pegangPonsel() { pegangPipih(hero, 'Right', telepon, .03, .075, -.8); telepon.translateY(.025); }
  function rintik(dt) { RINTIK.forEach((r, i) => { r[1] -= dt * 12; if (r[1] < 0) r[1] += 8; garis.set([r[0], r[1], r[2], r[0] + .03, r[1] + .36, r[2]], i * 6); }); hujan.geometry.attributes.position.needsUpdate = true; }
}

/** Bang Jek, untuk dunia gamenya. */
export function buatJek(gltf) { const p = makePerson(gltf, LOOKS_PEMBUKA.jek); rompiJuru(p, '#d7263d', (g, x, y) => { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y + 20, 150, 105, 0, 0, 7); g.fill(); smile(g, x, y, 110); }); p.object.add(softSpot(.62, .5, .75)); return p; }
