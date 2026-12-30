// Buka hasil build di browser tanpa layar, mainkan sebentar, dan gagal kalau ada yang rusak.
// Perlu Playwright: npm i --no-save playwright && npx playwright install chromium
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { readdirSync } from 'node:fs';
import { HEWAN } from '../src/karakter-baru.js';
import { MENYUSUL } from '../src/pemeran.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const hewan = (f) => [...HEWAN, ...Object.keys(MENYUSUL)].some((n) => f.endsWith(`${n}.glb`));
const dist = fileURLToPath(new URL('../dist', import.meta.url)), salah = [], diambil = new Set();
const server = createServer(async (q, r) => {
  const f = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html');
  try { const b = await readFile(dist + f); r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(b); diambil.add(f); } catch { r.writeHead(404); r.end(); }
}).listen(0);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const p = await browser.newPage({ viewport: { width: 640, height: 360 } });
  p.on('pageerror', (e) => salah.push(e.message)); p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && /Content Security|karakter|bangunan|\.glb|Tidak|TypeError|undefined/i.test(m.text())) salah.push(m.text()); });
  await p.goto(`http://localhost:${server.address().port}/`); await p.waitForFunction(() => window.game, null, { timeout: 120000 });
  await p.evaluate(() => { game.renderer.setAnimationLoop(null); document.querySelector('#langsung').click(); });
  const warga = readdirSync(`${dist}/karakter`).filter((f) => f.endsWith('.glb') && !hewan(f)).length;      // hewan dan pemeran.js baru diunduh saat dibutuhkan
  for (let i = 0; i < 180 && [...diambil].filter((f) => f.startsWith('/karakter/') && !hewan(f)).length < warga; i++) await p.waitForTimeout(500);
  await p.waitForTimeout(3000);
  const hasil = await p.evaluate(() => {
    const G = window.game, H = G.hero, gerak = {}; G.bicara.aktif = false; H.position.set(4, 0, 3);
    for (const n of ['punch', 'kick', 'wave', 'jump']) { H.state = 'free'; gerak[n] = H[n]() !== false; for (let i = 0; i < 20; i++) G.step(.05); }
    for (let i = 0; i < 200; i++) G.step(.05); G.renderer.render(G.scene, G.camera); const segitiga = G.renderer.info.render.triangles;      // dibaca sekarang: G.step sesudah ini bisa menggambar cahaya langit, yang hanya dua segitiga
    // pengemudi harus ikut tergambar di atas motornya
    H.state = 'free'; const adaMotor = G.motorYanto.object.visible; G.naikMotor(G.motorYanto); G.step(.05); let naikMotor = G.naik; for (let o = H.object; o; o = o.parent) naikMotor &&= o.visible; G.turun(); G.motorYanto.object.visible = adaMotor;
    const cahaya = G.scene.environment, menit = G.g.s.menit; for (const m of [1020, 1080, 1230]) { G.g.s.menit = m; for (let i = 0; i < 3; i++) G.step(1 / 60); } const cahayaTetap = G.scene.environment === cahaya; G.g.s.menit = menit;      // lihat sky.js: mengganti teksturnya membuat gambar tersendat
    const p = H.position; return { cahayaTetap, naikMotor, gerak, baik: [p.x, p.y, p.z].every(Number.isFinite), segitiga };
  });
  // bangunan di dekat mulut gang harus sudah termuat
  let gedung = []; for (let i = 0; i < 60 && gedung.length < 3; i++) { gedung = await p.evaluate(() => { game.gedung.update(1, 0, 3); return game.gedung.termuat; }); await p.waitForTimeout(250); } if (!gedung.includes('warung-bu-tini') || gedung.length < 3) salah.push(`bangunan tidak termuat: ${gedung}`);
  const pemeran = await p.evaluate(async (l) => { const g = []; for (const n of l) { const b = await game.pustaka.pinjam(n); if (!b?.actions.Walk || !b.bones && !b.object.getObjectByName('Hips')) g.push(n); game.pustaka.kembali(n); } return g; }, Object.keys(MENYUSUL)); if (pemeran.length) salah.push(`pemeran rusak: ${pemeran}`);
  const n = [...diambil].filter((f) => f.startsWith('/karakter/') && !hewan(f)).length; console.log(hasil, `karakter ${n}/${warga}`);
  if (!hasil.naikMotor) salah.push('pengemudi tidak terlihat di atas motor');
  if (n < warga) salah.push(`hanya ${n} dari ${warga} karakter yang diunduh`); if (!hasil.cahayaTetap) salah.push('cahaya sekitar diganti sambil bermain'); if (!hasil.baik || hasil.segitiga < 1000 || Object.values(hasil.gerak).includes(false)) salah.push('pemain tidak bergerak semestinya');
} finally { await browser.close(); server.close(); }
if (salah.length) { console.error(salah.join('\n')); process.exit(1); }
