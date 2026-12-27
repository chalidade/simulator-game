// Bundle the game into one self-contained page: dist/index.html
import { build } from 'esbuild';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';

const at = (p) => new URL(`../${p}`, import.meta.url);
const js = await build({ entryPoints: [at('src/main.js').pathname], bundle: true, minify: true, format: 'esm', write: false });
const glb = (await readFile(at('vendor/character-3d/character.glb'))).toString('base64');
const props = await Promise.all((await readdir(at('vendor/asia-3d-assets/'))).filter((f) => f.endsWith('.glb')).map(async (f) => `<script type="application/octet-stream" id="glb-${f.slice(0, -4)}">${(await readFile(at(`vendor/asia-3d-assets/${f}`))).toString('base64')}</script>`));
const sky = (await readFile(at('vendor/character-3d/park.hdr.jpg'))).toString('base64');
const css = await readFile(at('src/style.css'), 'utf8');
const html = (await readFile(at('index.html'), 'utf8'))
  .replace('<link rel="stylesheet" href="./src/style.css">', () => `<style>\n${css}</style>`)
  .replace('<script type="module" src="./src/main.js"></script>', () => `<script type="application/octet-stream" id="glb">${glb}</script>\n<script type="application/octet-stream" id="sky">${sky}</script>\n${props.join('\n')}\n<script type="module">${js.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script>`);
await mkdir(at('dist/'), { recursive: true });
await writeFile(at('dist/index.html'), html);
console.log('dist/index.html', (html.length / 1e6).toFixed(1), 'MB');
