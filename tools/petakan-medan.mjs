// Petakan tinggi semua permukaan kota ke medan/kota.bin, untuk memanjat dan berjalan di atap (src/medan.js).
// Jalankan lagi sesudah bangunan atau benda besar di kota berubah:  npm run build && node tools/petakan-medan.mjs
// Kotanya digambar dari atas per petak, sepuluh kali lebih cepat daripada menembakkan sinar. Yang bergerak tidak ikut.
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { DALAM, LEBAR, PETAK, X0, Z0 } from '../src/medan.js';

const { chromium } = createRequire(import.meta.url)('playwright'), dist = fileURLToPath(new URL('../dist', import.meta.url)), UKURAN = 220, PUNCAK = 13;      // satu petak gambar 44 meter
const server = createServer(async (q, r) => { const f = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'); try { const b = await readFile(dist + f); r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
const alat = (await build({ stdin: { contents: `
import * as THREE from 'three';
const bahan = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: '#include <common>\\n#include <batching_pars_vertex>\\nvoid main(){\\n#include <batching_vertex>\\n#include <begin_vertex>\\n#include <project_vertex>\\n}', fragmentShader: 'void main(){gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.);}' });
/** Tinggi dari a ke b meter di kotak x0, z0 seluas n petak; naik: dilihat dari bawah. Yang kosong: NaN. */
window.petakan = (x0, z0, n, petak, a, b, tanpaPohon) => {
  const { renderer, scene } = game, s = n * petak, T = new THREE.WebGLRenderTarget(n, n, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), naik = b > a, c = new THREE.OrthographicCamera(-s / 2, s / 2, s / 2, -s / 2, 0, Math.abs(a - b));
  c.position.set(x0 + s / 2, a, z0 + s / 2); c.up.set(0, 0, naik ? 1 : -1); c.lookAt(x0 + s / 2, naik ? 99 : -99, z0 + s / 2); c.updateMatrixWorld(); const sembunyi = [], saring = [];
  for (const o of scene.children) if (o.visible && (o.isPoints || o.isLine || o.isSprite || o.isInstancedMesh && !o.frustumCulled || ['atap', 'rahasia'].includes(o.name) || tanpaPohon && (o.name === 'tanaman' || o.geometry?.name === 'coconut_palm') || [game.motorYanto, game.motorCuri, game.motorSewa].some((m) => m.object === o))) sembunyi.push(o);
  scene.traverse((o) => { if (o.visible && (o.isSkinnedMesh || o.geometry?.name === 'coconut_palm' || o.name === 'bayangan' || o.isMesh && o.material.isMeshBasicMaterial && o.material.transparent)) sembunyi.push(o); if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; saring.push(o); } });
  for (const o of sembunyi) o.visible = false; const lama = scene.background, kabut = scene.fog; scene.background = scene.fog = null; scene.overrideMaterial = bahan; renderer.setRenderTarget(T); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(scene, c);
  const p = new Float32Array(n * n * 4), h = []; renderer.readRenderTargetPixels(T, 0, 0, n, n, p); renderer.setRenderTarget(null); scene.overrideMaterial = null; scene.background = lama; scene.fog = kabut; for (const o of sembunyi) o.visible = true; for (const o of saring) o.frustumCulled = true; T.dispose();
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = p[((naik ? j : n - 1 - j) * n + (naik ? n - 1 - i : i)) * 4]; h.push(v >= .99999 ? -1 : Math.round((a + (b - a) * v) * 1000) / 1000); } return h;
};`, resolveDir: fileURLToPath(new URL('..', import.meta.url)) }, bundle: true, format: 'iife', write: false })).outputFiles[0].text;
const nx = Math.ceil(LEBAR / UKURAN), nz = Math.ceil(DALAM / UKURAN), lapis = {}; for (const k of ['atas', 'polos', 'rendah', 'langit']) lapis[k] = new Float32Array(LEBAR * DALAM).fill(-1); let pohon, kotak;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const kerja = async (petak) => {
  const p = await browser.newPage({ viewport: { width: 200, height: 120 } }); let jalan = 0, akhir = Date.now(); p.on('request', () => { jalan++; akhir = Date.now(); }); const usai = () => { jalan--; akhir = Date.now(); }; p.on('requestfinished', usai); p.on('requestfailed', usai); p.on('pageerror', (e) => console.error(e.message));
  await p.goto(`http://localhost:${server.address().port}/`); await p.waitForFunction(() => window.game, null, { timeout: 120000 }); await p.evaluate(() => { game.renderer.setAnimationLoop(null); document.querySelector('#langsung').click(); }); await p.evaluate(alat); await p.evaluate(() => { setInterval(() => game.isiSela(60), 5); }); await p.waitForFunction(() => game.susulanSiap, null, { timeout: 240000, polling: 500 }); console.log(`siap dalam ${Math.round(performance.now() / 1000)} detik`);
  await p.evaluate(() => { const H = game.hemat; game.bicara.aktif = false; game.g.s.sewa.status = 'jalan'; game.g.s.menit = 600; H.tutupi = false; H.periksa = (q) => q.o.layers.enable(0); H.periksaBesar = ({ isi }) => { for (const o of isi) o.layers.enable(0); }; });
  pohon ??= await p.evaluate(() => { const t = game.world.tanaman; return [...t.mangga.map((p) => [p[0], p[2], 4.5]), ...t.ketapang.map((p) => [p[0], p[2], 4.5]), ...t.pisang.map((p) => [p[0], p[2], 2.2]), ...t.tiang.map((p) => [p[0], p[1], 1.3])]; });
  kotak ??= await p.evaluate(() => game.world.solid.map((b) => [b.x0, b.x1, b.z0, b.z1, b.h]));
  for (const [a, b] of petak) {
    const x0 = X0 + a * UKURAN * PETAK, z0 = Z0 + b * UKURAN * PETAK, c = [x0 + UKURAN * PETAK / 2, z0 + UKURAN * PETAK / 2];
    for (let i = 0, t = Date.now(); i < 12 || Date.now() - t < 20000 && (jalan > 0 || Date.now() - akhir < 900); i++) { await p.evaluate(([x, z]) => { game.hero.position.set(x, 0, z); game.g.s.menit = 600; game.step(.25); for (let k = 0; k < 20; k++) game.hemat.update(game.camera); }, c); await p.waitForTimeout(120); }
    for (const [k, atas, bawah, tanpa] of [['atas', PUNCAK, 0, false], ['polos', PUNCAK, 0, true], ['rendah', 2.3, 0, false], ['langit', 2.3, 9, false]]) {
      const h = await p.evaluate((l) => petakan(...l), [x0, z0, UKURAN, PETAK, atas, bawah, tanpa]); for (let j = 0; j < UKURAN; j++) for (let i = 0; i < UKURAN; i++) { const X = a * UKURAN + i, Z = b * UKURAN + j; if (X < LEBAR && Z < DALAM) lapis[k][Z * LEBAR + X] = h[j * UKURAN + i]; }
    }
    console.log(`petak ${a},${b}`);
  }
  await p.close();
};
const semua = []; for (let b = 0; b < nz; b++) for (let a = 0; a < nx; a++) semua.push([a, b]); const N = +(process.env.LAMAN ?? 3);
try { await Promise.all(Array.from({ length: N }, (_, i) => kerja(semua.slice(Math.floor(semua.length * i / N), Math.floor(semua.length * (i + 1) / N))))); } finally { await browser.close(); server.close(); }
await mkdir(new URL('../medan/', import.meta.url), { recursive: true }); if (process.env.MENTAH) for (const k in lapis) await writeFile(`${process.env.MENTAH}/${k}.f32`, Buffer.from(lapis[k].buffer)); if (process.env.MENTAH) await writeFile(`${process.env.MENTAH}/pohon.json`, JSON.stringify({ pohon, kotak }));

// ---- rapikan: pohon dan kabel bukan pijakan ------------------------------------------------------------
const { susun } = await import('./susun-medan.mjs'), isi = susun(lapis, pohon, kotak); await writeFile(new URL('../medan/kota.bin', import.meta.url), isi); console.log(`medan/kota.bin ${(isi.length / 1024).toFixed(0)} KB`);
