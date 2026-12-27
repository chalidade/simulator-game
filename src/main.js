import * as THREE from 'three';
import { glbLoader } from './loader.js';
import { refineMaterials } from '../vendor/character-3d/materials.js';
import { loadSky, softSpot } from './sky.js';
import { Character } from '../vendor/character-3d/character.js';
import { ATUR, DIALOG, ORANG } from './data.js';
import { Hari } from './state.js';
import { loadProps } from './props.js';
import { buildWorld } from './world.js';
import { LOOKS, makePerson, pose } from './people.js';
import { $, akhir, bicara, dialog, gelap, hud, kabar, koper, tombolDialog, uangBerubah } from './ui.js';
import { ambience, play, setSound, startSound } from './sound.js';

const SIMPAN = 'gang-sempit-hari-1';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
const nextFrame = () => new Promise((r) => setTimeout(r));
$('#modal').textContent = ATUR.uang;

const canvas = $('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, .08, 260);
let detail = Math.min(devicePixelRatio, 2);
function resize() { renderer.setPixelRatio(detail); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < .8 ? 60 : 45; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

function bukaSimpanan() { try { return JSON.parse(localStorage.getItem(SIMPAN)); } catch { return null; } }

async function start(panas) {
  // a single-file build embeds the model in the page; otherwise it is fetched
  const inline = document.getElementById('glb'), loader = glbLoader();
  const gltf = inline
    ? await loader.parseAsync(Uint8Array.from(atob(inline.textContent.trim()), (c) => c.charCodeAt(0)).buffer, '')
    : await loader.loadAsync(new URL('../vendor/character-3d/character.glb', import.meta.url).href);
  gltf.scene.traverse((o) => { if (o.name === 'Body') gltf.skinImage = o.material.map.image; });
  await Promise.race([Promise.all(['40px "Lilita One"', '16px Figtree'].map((f) => document.fonts?.load(f))), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
  refineMaterials(gltf.scene);       // once, before the neighbours copy these materials
  const [props, sky] = await Promise.all([loadProps(), loadSky()]);
  scene.environment = sky.light;
  const world = buildWorld(scene, props, sky.photo);
  await nextFrame();
  const warga = {};
  for (const id of Object.keys(LOOKS)) { const p = warga[id] = makePerson(gltf, LOOKS[id]); p.object.visible = false; p.object.add(softSpot(.62, .5, .75)); scene.add(p.object); await nextFrame(); }
  const hero = new Character(gltf); hero.object.add(softSpot(.62, .5, .75)); scene.add(hero.object); hero.object.visible = false;

  // ---- day state ---------------------------------------------------------------------------
  let g, main = false, jeda = false, sibuk = false;
  const dengar = (h) => {
    h.addEventListener('kabar', (e) => kabar(e.teks, e.nada));
    h.addEventListener('uang', (e) => uangBerubah(e.jumlah));
    h.addEventListener('tagihan', () => kabar(`Tagihan: sewa Rp${ATUR.sewa} ribu, jam ${ATUR.jamTagih}.00`, 'buruk'));
    h.addEventListener('antar', () => h.s.antar && play.bunyi());
    h.addEventListener('tagih', () => { kabar('Bu Ida sudah berdiri di depan kamarmu', 'buruk'); play.ketuk(); });
    h.addEventListener('larut', () => { larut = true; });
    h.addEventListener('tamat', () => { simpan(); gelap('', 500, () => { main = false; $('#hud').hidden = true; akhir(h); }); });
  };
  let larut = false;
  const data = () => ({ s: g.s, x: hero.position.x, z: hero.position.z, h: hero.heading });
  const simpan = () => { if (g) try { localStorage.setItem(SIMPAN, JSON.stringify(data())); } catch { /* private window */ } };
  const bangun = V(-3.0, 0, -25.35);
  function mulai(d) {
    g = new Hari(d?.s); dengar(g); larut = false;
    const p = d ? V(d.x, 0, d.z) : bangun; hero.position.copy(p); hero.heading = d ? d.h : Math.PI / 2; hero.state = 'free'; hero.speed = 0;
    cam.yaw = hero.heading + Math.PI; $('#judul').hidden = true; $('#akhir').hidden = true; $('#hud').hidden = false; $('#hantu').checked = g.s.hantu; main = true; jeda = false;
    for (const id in jalur) jalur[id].i = 0;
    aturWarga(true); if (g.s.tamat) { main = false; $('#hud').hidden = true; akhir(g); }
    else if (!d) ajak(DIALOG.pembuka(g));
  }

  // ---- where everybody is ------------------------------------------------------------------------
  const jalur = {
    kantoran: { i: 0, v: 1.5, titik: [[.55, -34], [.6, -20], [.7, -8], [.2, 1.6], [16, 2.2]] },
    pelamar: { i: 0, v: 1.2, titik: [[-9, 1.0], [-1.0, 1.4], [.3, -1.5], [.5, -7.4]], pergi: [[.3, -1.2], [1.2, 1.6], [18, 2.0]] },
    rompal: { i: 0, v: .8, titik: [[-.4, 1.2], [-.7, -1.6, 4], [-.7, -9.7, 4], [.7, -10.1, 3], [-.7, -12.6, 4], [.75, -14.0, 3], [-.7, -21.9, 4], [.7, -20.2, 3], [.7, -24.8, 7], [-.6, -29.6, 5], [.6, -31.4, 3], [-.5, -34.6, 5], [.6, -24, 4], [.6, -13, 3], [0, 1.4]] },
  };
  const taruh = (id, x, z, h) => { const p = warga[id]; p.position.set(x, 0, z); p.heading = h; };
  const duduk = (id, x, z, h) => { const p = warga[id]; taruh(id, x, z, h); p.sit({ position: V(x, 0, z), heading: h }); for (let i = 0; i < 90 && p.state !== 'sitting'; i++) p.update(.1); };
  taruh('tini', 3.62, -3.3, -Math.PI / 2); duduk('yanto', -4.75, .75, 0); duduk('kakek', 12.4, -16.6, Math.PI);
  let idaDi = '';
  function aturWarga(paksa) {
    const j = g.jam(), s = g.s, T = s.tanda, tampak = (id, v) => { if (warga[id].object.visible !== v) { warga[id].object.visible = v; return v; } };
    tampak('tini', true); tampak('yanto', j >= 6.9 && (j < 18 || !!s.antar)); tampak('kakek', j < 18 || T.galon === 'bawa');
    const di = !T.kenalIda ? 'pintu' : s.sewa.status === 'jalan' && j >= 19.8 ? 'pintu' : j < 21 ? 'sapu' : 'pulang';
    if (di !== idaDi || paksa) { if (di === 'pintu') taruh('ida', -.7, -25.0, -Math.PI / 2); else if (paksa) taruh('ida', -1.0, -23.75, Math.PI / 2); idaDi = di; }
    tampak('ida', di !== 'pulang');
    if (tampak('kantoran', (j > 7.2 && j < 8.1) || (j > 17.6 && j < 18.4))) { jalur.kantoran.i = 0; taruh('kantoran', .55, -35, 0); }
    const pg = T.pelamar && !bicara.aktif; if (tampak('pelamar', j > 8.3 && j < 10.6 && !(pg && jalur.pelamar.usai))) { jalur.pelamar.i = 0; jalur.pelamar.usai = false; taruh('pelamar', -9, 1, Math.PI / 2); }
    if (tampak('rompal', j > 18.5 && j < 21.8)) { jalur.rompal.i = 0; jalur.rompal.tunggu = 0; taruh('rompal', -.4, 2.4, Math.PI); }
    world.ghost.visible = j >= 22.5 && s.hantu;
  }
  function gerakWarga(dt) {
    const T = g.s.tanda;
    for (const [id, p] of Object.entries(warga)) {
      if (!p.object.visible) continue;
      const jauh = p.position.distanceToSquared(camera.position) > 900, bicaraDengan = bicara.siapa === id && bicara.aktif;
      for (const c of p.object.children) c.visible = !jauh;       // too far to make out: skip drawing
      let r = jalur[id], tuju = null;
      if (id === 'ida' && idaDi === 'sapu' && !bicaraDengan) { const dx = -1.0 - p.position.x, dz = -23.75 - p.position.z; if (Math.hypot(dx, dz) > .12) tuju = [dx, dz, 1]; else if (Math.abs(p.heading - Math.PI / 2) > .1) p.heading = damp(p.heading, Math.PI / 2, 4, dt); }
      if (r && !bicaraDengan) {
        const titik = id === 'pelamar' && T.pelamar ? r.pergi : r.titik;
        if (id === 'pelamar' && T.pelamar && !r.balik) { r.balik = true; r.i = 0; } if (!T.pelamar) r.balik = false;
        const t = titik[r.i];
        if (r.tunggu > 0) { r.tunggu -= dt; }
        else if (t) { const dx = t[0] - p.position.x, dz = t[1] - p.position.z; if (Math.hypot(dx, dz) < .25) { r.i++; r.tunggu = t[2] ?? 0; } else tuju = [dx, dz, r.v]; }
        else if (id === 'pelamar' && r.balik) r.usai = true;
      }
      if (tuju && hero.position.distanceTo(p.position) > .62) { const l = Math.hypot(tuju[0], tuju[1]), k = Math.min(1, tuju[2] / 1.45); p.move(tuju[0] / l * k, tuju[1] / l * k); } else p.move(0, 0);
      if (bicaraDengan && p.state === 'free') { const a = Math.atan2(hero.position.x - p.position.x, hero.position.z - p.position.z); const d = Math.atan2(Math.sin(a - p.heading), Math.cos(a - p.heading)); p.heading += d * Math.min(1, dt * 6); }
      if (!jauh) { p.update(dt); pose(p, id === 'kantoran' ? 'ponsel' : id === 'rompal' || id === 'pelamar' ? 'buku' : null); }
      else if (tuju) p.update(dt);
    }
  }

  // ---- things to do nearby ------------------------------------------------------------------------------
  const dekatOrang = (id) => (warga[id].object.visible ? warga[id].position : null);
  const benda = [
    { r: 1.5, di: () => (warga.tini.object.visible ? V(2.3, 0, -3.3) : null), kata: 'Bu Tini', siapa: 'tini', node: () => DIALOG.tini(g) },
    { r: 1.6, di: () => dekatOrang('yanto'), kata: 'Mas Yanto', siapa: 'yanto', node: () => DIALOG.yanto(g) },
    { r: 1.5, di: () => dekatOrang('ida'), kata: 'Bu Ida', siapa: 'ida', node: () => DIALOG.ida(g) },
    { r: 1.6, di: () => dekatOrang('kakek'), kata: 'Kakek Darmo', siapa: 'kakek', node: () => DIALOG.kakek(g) },
    { r: 1.6, di: () => dekatOrang('rompal'), kata: 'Bang Rompal', siapa: 'rompal', node: () => DIALOG.rompal(g) },
    { r: 1.5, di: () => (g.s.tanda.pelamar ? null : dekatOrang('pelamar')), kata: 'Pelamar kerja', siapa: 'pelamar', node: () => DIALOG.pelamar(g) },
    { r: 1.3, di: () => dekatOrang('kantoran'), kata: 'Orang lewat', siapa: 'kantoran', node: () => DIALOG.kantoran(g) },
    { r: 1.0, di: () => V(world.spots.kucing.x, 0, world.spots.kucing.z), aksi: 'Elus kucing', node: () => DIALOG.kucing(g) },
    { r: .75, di: () => V(world.spots.radio.x, 0, world.spots.radio.z), aksi: 'Dengarkan radio', node: () => DIALOG.radio(g), berat: .4 },
    { r: 1.1, di: () => V(world.spots.spanduk.x, 0, world.spots.spanduk.z), aksi: 'Baca spanduk', node: () => DIALOG.spanduk(g), berat: .6 },
    { r: 1.3, di: () => V(world.spots.bakso.x, 0, world.spots.bakso.z), aksi: 'Pesan bakso', node: () => DIALOG.bakso(g) },
    { r: 1.4, di: () => V(world.spots.jemuran.x, 0, world.spots.jemuran.z), aksi: 'Lihat jemuran', node: () => DIALOG.jemuran(g) },
    { r: 1.25, di: () => V(-3.6, 0, -25.6), aksi: 'Kasur', node: () => DIALOG.kasur(g) },
    ...world.doors.map((d) => ({ r: .95, berat: .2, di: () => V(d.x, 0, d.z), aksi: () => `Ketuk pintu No. ${d.no}`, ketuk: true, siapa: d.no === '9' ? 'dodi' : 'pintu', node: () => (d.no === '9' && !g.s.antar ? DIALOG.dodi(g) : DIALOG.pintu(g, d.no)) })),
    ...world.seats.map((s) => ({ r: 1.0, berat: .5, kursi: s, di: () => (warga.yanto.object.visible && s.position.x === -4.75 ? null : s.position.x > 12 ? null : s.position), aksi: 'Duduk', node: () => DIALOG.bangku(g) })),
  ];
  function terdekat() {
    let best = null, skor = 1e9;
    for (const b of benda) { const p = b.di(); if (!p) continue; const d = Math.hypot(p.x - hero.position.x, p.z - hero.position.z); if (d > b.r) continue;
      const a = Math.atan2(p.x - hero.position.x, p.z - hero.position.z) - hero.heading, n = d + (1 - Math.cos(a)) * .35 + (b.berat ?? 0); if (n < skor) { skor = n; best = b; } }
    return best;
  }
  let pilihan = null;
  async function pakai() {
    const b = pilihan; if (!b || sibuk || jeda || !main) return;
    sibuk = true; startSound(); hero.move(0, 0);
    if (b.ketuk) { play.ketuk(); await new Promise((r) => setTimeout(r, 420)); }
    if (b.kursi) { hero.sit(b.kursi); const t = performance.now(); while (hero.state !== 'sitting' && hero.state !== 'free' && performance.now() - t < 5000) await new Promise((r) => setTimeout(r, 60)); }
    sibuk = false; await ajak(b.node(), b.siapa);
    if (hero.state === 'sitting') hero.stand();
  }
  async function ajak(node, siapa = null) {
    if (!node || bicara.aktif) return;
    bicara.siapa = siapa; $('#ajak').hidden = true;
    await dialog(g, node, { ucap: (id, lama) => { hero.talk(0); for (const p of Object.values(warga)) p.talk(0); if (id === 'kamu') hero.talk(lama); else if (warga[id]?.object.visible) { warga[id].talk(lama); warga[id].express(id === 'ida' ? 'neutral' : id === 'rompal' || id === 'yanto' || id === 'tini' || id === 'kakek' ? 'happy' : 'neutral', lama + 1); } } });
    bicara.siapa = null; simpan();
    if (larut && !g.s.tamat) { larut = false; await gelap('24.00', 700, () => { hero.position.copy(bangun); }); await ajak(DIALOG.telepon(g)); }
  }

  // ---- carried load ------------------------------------------------------------------------------------
  const galon = world.gallon(), paket = world.bag(); paket.scale.setScalar(.72);
  for (const m of [galon, paket]) { m.visible = false; m.position.set(0, .98, .37); hero.object.add(m); } galon.position.set(0, .93, .36);

  // ---- input -------------------------------------------------------------------------------------------
  const keys = new Set(), stick = { x: 0, y: 0 }, cam = { yaw: Math.PI, pitch: .2, dist: 3.1, now: 3.1, look: V(0, 1.4, 0), pos: V(0, 2, 0), bebas: 0, kamar: 0 };
  const buka = (id) => { if (!main || bicara.aktif) return; jeda = true; keys.clear(); if (id === 'koper') koper(g); $('#' + id).hidden = false; $(`#${id} [data-tutup]`).focus(); };
  const tutup = () => { $('#koper').hidden = $('#menu').hidden = true; jeda = false; document.activeElement?.blur?.(); };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (main && tombolDialog(e)) return;
    if (jeda) { if (['Escape', 'KeyI', 'Tab'].includes(e.code) && e.code !== 'Tab') { e.preventDefault(); tutup(); } return; }
    if (!main) return;
    if (/^Arrow|^Space$/.test(e.code)) e.preventDefault();
    if (!e.repeat) { if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); pakai(); } if (e.code === 'KeyI') buka('koper'); if (e.code === 'Escape') buka('menu'); if (e.code === 'Space') hero.jump(); }
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  $('#ajak').onclick = pakai; $('#buka-koper').onclick = () => buka('koper'); $('#buka-menu').onclick = () => buka('menu');
  for (const b of document.querySelectorAll('[data-tutup]')) b.onclick = tutup;
  let lariKunci = false; $('#lari').onclick = (e) => { lariKunci = !lariKunci; e.currentTarget.setAttribute('aria-pressed', lariKunci); };
  $('#suara').onchange = (e) => setSound(e.target.checked); $('#hantu').onchange = (e) => { g.s.hantu = e.target.checked; };
  $('#ulang').onclick = () => { tutup(); mulai(); }; $('#lagi').onclick = () => { startSound(); mulai(); };
  document.body.classList.toggle('touch', matchMedia('(pointer: coarse)').matches);
  const pad = $('#stick'), setStick = (e) => { const r = pad.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.max(Math.hypot(x, y), 1); stick.x = x / l; stick.y = y / l; $('#knob').style.transform = `translate(${stick.x * 38}px, ${stick.y * 38}px)`; };
  const lepas = () => { stick.x = stick.y = 0; $('#knob').style.transform = ''; };
  pad.onpointerdown = (e) => { pad.setPointerCapture(e.pointerId); setStick(e); }; pad.onpointermove = (e) => pad.hasPointerCapture(e.pointerId) && setStick(e); pad.onpointerup = pad.onpointercancel = lepas;
  let jari = null;
  canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); jari = e; };
  canvas.onpointermove = (e) => { if (!jari || jari.pointerId !== e.pointerId) return; cam.yaw -= (e.clientX - jari.clientX) * .006; cam.pitch = THREE.MathUtils.clamp(cam.pitch + (e.clientY - jari.clientY) * .004, -.15, .9); cam.bebas = 2.2; jari = e; };
  canvas.onpointerup = canvas.onpointercancel = () => { jari = null; };
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); cam.dist = THREE.MathUtils.clamp(cam.dist * Math.exp(e.deltaY * .001), 1.6, 5); }, { passive: false });

  // ---- collisions --------------------------------------------------------------------------------------
  const R = .24;
  function tabrak(p) {
    for (let n = 0; n < 2; n++) for (const b of world.solid) {
      const x = THREE.MathUtils.clamp(p.x, b.x0, b.x1), z = THREE.MathUtils.clamp(p.z, b.z0, b.z1), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz);
      if (d >= R) continue;
      if (d > 1e-5) { p.x = x + dx / d * R; p.z = z + dz / d * R; }
      else { const o = [[p.x - b.x0, -1, 0], [b.x1 - p.x, 1, 0], [p.z - b.z0, 0, -1], [b.z1 - p.z, 0, 1]].sort((a, c) => a[0] - c[0])[0]; p.x += o[1] * (o[0] + R); p.z += o[2] * (o[0] + R); }
    }
    const dorong = (o, jarak) => { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz); if (d < jarak && d > 1e-4) { p.x += dx / d * (jarak - d); p.z += dz / d * (jarak - d); } };
    for (const w of Object.values(warga)) if (w.object.visible) dorong(w.position, .5);
    dorong(world.spots.kucing, .42);      // round, so walking into the cat slides past it
    p.x = THREE.MathUtils.clamp(p.x, -13, 17); p.z = THREE.MathUtils.clamp(p.z, -40, 2.9);
  }
  /** How far a line from a towards unit vector d can go before a wall, up to max. */
  function pandang(a, d, max) {
    let hit = max;
    for (const b of world.solid) {
      if (b.h < 1.2) continue;
      let t0 = 0, t1 = hit;
      for (const [o, v, lo, hi] of [[a.x, d.x, b.x0 - .12, b.x1 + .12], [a.y, d.y, -1, b.h + .1], [a.z, d.z, b.z0 - .12, b.z1 + .12]]) {
        if (Math.abs(v) < 1e-6) { if (o < lo || o > hi) { t0 = 1; t1 = 0; } continue; }
        const p = (lo - o) / v, q = (hi - o) / v; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q));
      }
      if (t0 <= t1 && t0 > .02) hit = Math.min(hit, t0);
    }
    return hit;
  }

  // ---- markers -------------------------------------------------------------------------------------------
  const tandaEl = [0, 1].map(() => { const b = document.createElement('b'); b.hidden = true; $('#marks').append(b); return b; });
  function sasaran() {
    const s = g.s, T = s.tanda, k = g.sisaSewa(), ida = ['Bu Ida', warga.ida.position, 1.95];
    if (s.sewa.status === 'belum') return [ida];
    if (s.antar) return [];
    if (T.galon === 'bawa') return [['Kakek Darmo', warga.kakek.position, 1.75]];
    if (s.sewa.status === 'jalan') { if (g.jam() >= ATUR.jamTagih || s.uang >= k) return [ida]; return [!T.kenalTini && ['Warung Bu Tini', V(2.6, 0, -3.3), 2.2], !T.kenalYanto && warga.yanto.object.visible && ['Pangkalan ojol', V(-4.7, 0, 1.2), 2.2]].filter(Boolean); }
    return g.jam() >= 19 ? [['Kamarmu', V(-2.2, 0, -25), 1.9]] : [];
  }
  const P = V(0, 0, 0);
  function gambarTanda(tampil) {
    const d = tampil ? sasaran() : [];
    tandaEl.forEach((e, i) => {
      const t = d[i]; if (!t) { e.hidden = true; return; }
      P.copy(t[1]); P.y = t[2]; const m = hero.position.distanceTo(t[1]); P.project(camera);
      const w = innerWidth, h = innerHeight, belakang = P.z > 1; let x = (P.x * .5 + .5) * w, y = (-P.y * .5 + .5) * h; if (belakang) { x = w - x; y = h * .8; }
      e.hidden = m < 2; e.textContent = `${t[0]} ${Math.round(m)} m`; x = Math.min(w - 90, Math.max(90, x)); y = Math.min(h - 150, Math.max(130, y));
      e.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
  }

  // ---- loop ------------------------------------------------------------------------------------------------
  const down = (...c) => (c.some((k) => keys.has(k)) ? 1 : 0), look = V(0, 0, 0), want = V(0, 0, 0), dir = V(0, 0, 0);
  let kaki = 0, simpanLagi = 4, tur = 0;
  function step(dt) {
    const waktu = main && !jeda && !bicara.aktif && !sibuk;
    if (main) {
      let x = 0, y = 0;
      if (waktu) { x = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + stick.x; y = down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp') + stick.y; }
      const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), berat = g.punya('galon');
      const lari = (lariKunci || down('ShiftLeft', 'ShiftRight') === 1) && g.s.tenaga > 0 && !berat, k = berat ? .82 : g.s.tenaga <= 0 ? .75 : 1;
      if (waktu || hero.state === 'free') hero.move((x * c + y * s) * k, (y * c - x * s) * k, lari);
      if (!jeda) {
        hero.update(dt); if (hero.state === 'free' || hero.state === 'action') tabrak(hero.position);
        galon.visible = berat; paket.visible = g.punya('paket'); if (berat || paket.visible) pose(hero, 'bawa');
        gerakWarga(dt);
      }
      if (waktu) { g.jalan(dt, lari && hero.speed > 2); aturWarga(); simpanLagi -= dt; if (simpanLagi < 0) { simpanLagi = 4; simpan(); } }
      if (larut && waktu) { larut = false; sibuk = true; gelap('24.00', 700, () => { hero.position.copy(bangun); }).then(() => { sibuk = false; ajak(DIALOG.telepon(g)); }); }
      const fase = Math.floor(hero.phase * 2); if (hero.speed > .5 && fase !== kaki) play.langkah(hero.speed > 2.4); kaki = fase;
      pilihan = waktu ? terdekat() : null; const b = $('#ajak'); b.hidden = !pilihan; if (pilihan) { const t = typeof pilihan.aksi === 'function' ? pilihan.aksi() : pilihan.aksi ?? `Bicara dengan ${pilihan.kata}`; if (b.lastElementChild.textContent !== t) b.lastElementChild.textContent = t; }
      hud(g);
    }
    kamera(dt);
    const hour = g ? g.jam() : 6.6, night = world.light(hour, look.set(main ? hero.position.x : 0, 0, main ? hero.position.z : -8));
    world.update(jeda ? 0 : dt, hour); ambience(dt, Math.exp(-Math.max(0, 3 - hero.position.z) / 9), night);
    camera.updateMatrixWorld(); gambarTanda(waktu);
  }

  function kamera(dt) {
    const p = hero.position, r = world.room;
    if (!main) { tur += dt; world.front.visible = true; const t = Math.sin(tur * .07) * .5 + .5; camera.position.set(.15 + Math.sin(tur * .11) * .35, 1.75, 4.2 - t * 5); camera.lookAt(-.1, 1.75, -16); cam.pos.copy(camera.position); cam.look.set(-.1, 1.7, -8); return; }
    const dalam = p.x < r.x1 + .12 && p.x > r.x0 && p.z > r.z0 && p.z < r.z1; world.front.visible = !dalam;
    const lawan = bicara.aktif && bicara.siapa && warga[bicara.siapa]?.object.visible ? warga[bicara.siapa] : null;
    let cepat = 9;
    if (dalam && !lawan) { want.set(1.15, 2.5, -25.55); look.set(-3.1, .85, -25.6); cam.yaw = Math.PI / 2; cepat = 5; }
    else if (lawan) { // over the player's shoulder
      const q = lawan.position; dir.set(q.x - p.x, 0, q.z - p.z); const d = Math.max(.4, dir.length()); dir.normalize(); const duduk = lawan.state === 'sitting';
      const muka = (duduk ? 1.16 : 1.5) * (lawan.look.height ?? 1); look.set(q.x, muka - .1, q.z);
      let sisi = .62; for (const c of [.62, -.62]) { want.set(p.x - dir.x * .75 - dir.z * c, 1.62, p.z - dir.z * .75 + dir.x * c); P.copy(want).sub(look); const l = P.length(); if (pandang(look, P.normalize(), l) >= l - .05) { sisi = c; break; } }
      want.set(p.x - dir.x * .75 - dir.z * sisi, 1.62, p.z - dir.z * .75 + dir.x * sisi); P.copy(want).sub(look); const l = P.length(); P.normalize(); want.copy(look).addScaledVector(P, Math.max(.9, Math.min(l, pandang(look, P, l) - .08))); cepat = 5;
    } else {
      cam.bebas -= dt;
      if (cam.bebas < 0 && hero.speed > .4 && !jari) { const a = hero.heading + Math.PI - cam.yaw, d = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(d) < 2.5) cam.yaw += d * Math.min(1, dt * 1.5); }
      look.set(p.x, hero.state === 'sitting' ? 1.0 : 1.42, p.z); dir.set(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch));
      const bebas = pandang(look, dir, cam.dist) - .05; cam.now = bebas < cam.now ? bebas : damp(cam.now, bebas, 3, dt); want.copy(look).addScaledVector(dir, Math.max(.5, cam.now)); cepat = 14;
    }
    cam.pos.lerp(want, 1 - Math.exp(-cepat * dt)); cam.look.lerp(look, 1 - Math.exp(-cepat * dt));
    camera.position.copy(cam.pos); camera.lookAt(cam.look);
    hero.object.visible = cam.pos.distanceTo(P.set(p.x, 1.4, p.z)) > .45;
  }

  // drop the resolution if the machine cannot keep up
  let lambat = 0, hitung = 0;
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, .1); last = now; step(dt); renderer.render(scene, camera);
    if (main && document.visibilityState === 'visible') { hitung++; if (dt > .034) lambat++; if (hitung === 120) { if (lambat > 70 && detail > .75) { detail = Math.max(.75, detail * .75); resize(); if (detail <= 1) renderer.shadowMap.type = THREE.BasicShadowMap; } hitung = lambat = 0; } }
  };
  let last = performance.now();
  renderer.setAnimationLoop(frame);

  const d = bukaSimpanan(); $('#muat').hidden = true; $('#mulai').hidden = false;
  if (d?.s && d.s.versi === 1 && !d.s.tamat) { $('#lanjutkan').hidden = false; $('#lanjutkan').textContent = `Lanjutkan dari jam ${new Hari(d.s).jamTeks()}`; $('#lanjutkan').onclick = () => { startSound(); mulai(d); }; $('#baru').textContent = 'Mulai dari pagi'; }
  $('#baru').onclick = () => { startSound(); mulai(); };
  // a new published version reloads the page: go straight back to where the player was
  window.claude?.hot?.snapshot(() => (main && g ? data() : null)); if (panas?.s) mulai(panas);
  window.game = { get g() { return g; }, hero, warga, cam, world, step, renderer, scene, camera, keys, bicara, mulai, frame, get pilihan() { return pilihan; }, pakai, benda };
}

const gagal = (e) => { console.error(e); $('#muat').hidden = false; $('#muat').textContent = 'Gang gagal dimuat. Coba muat ulang halaman, atau pakai browser yang mendukung WebGL.'; };
const hot = window.claude?.hot;
if (hot?.ready) hot.ready((d) => start(d).catch(gagal)); else start(hot?.data).catch(gagal);
