// Susun game siap terbit di dist/: halaman kecil, kode, dan aset. Aset disalin dua kali: penuh, dan versi kecil untuk HP di dist/hp/.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { kecilkan, kecilkanLangit, mampatkan } from './mampat.mjs';

const at = (p) => new URL(`../${p}`, import.meta.url), baca = (p) => readFile(at(p));
const tulis = async (p, isi) => { await mkdir(dirname(at(`dist/${p}`).pathname), { recursive: true }); await writeFile(at(`dist/${p}`), isi); return isi.length; };
await rm(at('dist/'), { recursive: true, force: true });
const js = await build({ entryPoints: [at('src/main.js').pathname], bundle: true, minify: true, format: 'esm', write: false });
const kode = js.outputFiles[0].text, namaKode = `main.js?v=${createHash('sha256').update(kode).digest('hex').slice(0, 10)}`; await tulis('main.js', kode);      // namanya tetap, supaya halaman yang masih tersimpan di browser tidak kehilangan kodenya sesudah terbit baru

// aset: [folder, sisi gambar terpanjang di HP]
const ASET = [['karakter', 1024], ['pemeran', 1024], ['bis', 1024], ['motor', 512], ['perabot', 512], ['tanaman', 512], ['gedung', 512], ['deret', 256], ['vendor/kendaraan', 512], ['vendor/asia-3d-assets', 512], ['vendor/character-3d', 1024], ['permukaan', 512]], ukuran = { penuh: 0, hp: 0 }, antre = [];
for (const [d, sisi] of ASET) for (const f of await readdir(at(`${d}/`))) {
  const p = `${d}/${f}`, jenis = f.split('.').at(-1); if (!['glb', 'webp', 'jpg'].includes(jenis)) continue;
  antre.push(async () => {
    const b = await baca(p); let penuh = b, hp = b;
    if (jenis === 'glb') [penuh, hp] = [await mampatkan(b), await mampatkan(b, sisi)]; else if (p.endsWith('.hdr.jpg')) hp = await kecilkanLangit(b, 2048); else hp = await kecilkan(b, sisi) ?? b;
    ukuran.penuh += await tulis(p, penuh); ukuran.hp += await tulis(`hp/${p}`, hp);
  });
}
await Promise.all(Array.from({ length: 4 }, async () => { while (antre.length) await antre.pop()(); }));
// gambar sponsor dari folder iklan/
const jenis = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }, iklan = {};
for (const f of await readdir(at('iklan/'))) { const j = jenis[f.split('.').at(-1)]; if (j) iklan[f] = `data:${j};base64,${(await readFile(at(`iklan/${f}`))).toString('base64')}`; }
// gambar poster ending dari folder poster/
const poster = (await readdir(at('poster/'))).filter((f) => jenis[f.split('.').at(-1)]);
const css = await readFile(at('src/style.css'), 'utf8');
// dua unduhan terbesar dimulai bersamaan dengan kodenya
const awal = `window.ADA_HP = true; window.IKLAN = ${JSON.stringify(iklan)}; window.POSTER_SENDIRI = ${JSON.stringify(poster)};
window.UNDUH_AWAL = {}; for (const b of ['vendor/character-3d/character.glb', 'vendor/character-3d/park.hdr.jpg']) (UNDUH_AWAL[b] = fetch((matchMedia('(pointer: coarse)').matches ? './hp/' : './') + b)).catch(() => {});`;
const html = (await readFile(at('index.html'), 'utf8'))
  .replace('<link rel="stylesheet" href="./src/style.css">', () => `<style>\n${css}</style>\n<link rel="modulepreload" href="./${namaKode}">\n<script>${awal}</script>`)
  .replace('<script type="module" src="./src/main.js"></script>', () => `<script type="module" src="./${namaKode}"></script>`);
await tulis('index.html', html);
await cp(at('poster/'), at('dist/poster/'), { recursive: true });      // gambar poster buatan sendiri, diambil di layar tamat
await cp(at('suara/'), at('dist/suara/'), { recursive: true });      // suara tokoh diambil saat dibutuhkan, tidak ditanam
await cp(at('musik/'), at('dist/musik/'), { recursive: true });      // lagu radio, mengalir saat diputar
console.log(`dist/: kode ${(kode.length / 1e6).toFixed(1)} MB, aset ${(ukuran.penuh / 1e6).toFixed(1)} MB, aset HP ${(ukuran.hp / 1e6).toFixed(1)} MB`);
