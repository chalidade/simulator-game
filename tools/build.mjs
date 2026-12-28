// Bundle the game into one self-contained page: dist/index.html
import { build } from 'esbuild';
import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

// dimampatkan supaya halamannya tetap di bawah 16 MB; src/loader.js membukanya lagi
const pak = async (p) => gzipSync(await readFile(at(p)), { level: 9 }).toString('base64');
const at = (p) => new URL(`../${p}`, import.meta.url);
const js = await build({ entryPoints: [at('src/main.js').pathname], bundle: true, minify: true, format: 'esm', write: false });
const glb = await pak('vendor/character-3d/character.glb');
const props = (await Promise.all(['asia-3d-assets', 'kendaraan'].map(async (d) => Promise.all((await readdir(at(`vendor/${d}/`))).filter((f) => f.endsWith('.glb')).map(async (f) => `<script type="application/octet-stream" id="glb-${f.slice(0, -4)}">${await pak(`vendor/${d}/${f}`)}</script>`))))).flat();
const sky = await pak('vendor/character-3d/park.hdr.jpg');
// gambar sponsor dari folder iklan/
const jenis = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }, iklan = {};
for (const f of await readdir(at('iklan/'))) { const j = jenis[f.split('.').at(-1)]; if (j) iklan[f] = `data:${j};base64,${(await readFile(at(`iklan/${f}`))).toString('base64')}`; }
// gambar poster ending dari folder poster/
const poster = (await readdir(at('poster/'))).filter((f) => jenis[f.split('.').at(-1)]);
const css = await readFile(at('src/style.css'), 'utf8');
const html = (await readFile(at('index.html'), 'utf8'))
  .replace('<link rel="stylesheet" href="./src/style.css">', () => `<style>\n${css}</style>`)
  .replace('<script type="module" src="./src/main.js"></script>', () => `<script type="application/octet-stream" id="glb">${glb}</script>\n<script type="application/octet-stream" id="sky">${sky}</script>\n${props.join('\n')}\n<script>window.IKLAN = ${JSON.stringify(iklan)}; window.POSTER_SENDIRI = ${JSON.stringify(poster)}</script>\n<script type="module">${js.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script>`);
await mkdir(at('dist/'), { recursive: true });
await cp(at('poster/'), at('dist/poster/'), { recursive: true });      // gambar poster buatan sendiri, diambil di layar tamat
await writeFile(at('dist/index.html'), html);
await cp(at('suara/'), at('dist/suara/'), { recursive: true });      // suara tokoh diambil saat dibutuhkan, tidak ditanam
await cp(at('karakter/'), at('dist/karakter/'), { recursive: true });      // begitu juga karakter ringannya
await cp(at('bis/'), at('dist/bis/'), { recursive: true });
await cp(at('perabot/'), at('dist/perabot/'), { recursive: true });      // koper dan isi kamar di video pembuka
await cp(at('pemeran/'), at('dist/pemeran/'), { recursive: true });      // pemeran video pembuka yang dilihat dari dekat
await cp(at('tanaman/'), at('dist/tanaman/'), { recursive: true });      // pohon, pot, dan tiang listrik
await cp(at('gedung/'), at('dist/gedung/'), { recursive: true });      // bangunan, diambil saat pemain mendekat
await cp(at('permukaan/'), at('dist/permukaan/'), { recursive: true });      // foto aspal, semen, tembok
await cp(at('musik/'), at('dist/musik/'), { recursive: true });      // lagu radio, mengalir saat diputar
console.log('dist/index.html', (html.length / 1e6).toFixed(1), 'MB');
