// Susun game siap terbit di dist/: halaman kecil, kode, dan aset. Aset disalin dua kali: penuh, dan versi kecil untuk HP di dist/hp/.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import sharp from 'sharp';
import { kecilkan, kecilkanLangit, mampatkan } from './mampat.mjs';

const at = (p) => new URL(`../${p}`, import.meta.url), baca = (p) => readFile(at(p));
const tulis = async (p, isi) => { await mkdir(dirname(at(`dist/${p}`).pathname), { recursive: true }); await writeFile(at(`dist/${p}`), isi); return isi.length; };
const sidik = (isi) => createHash('sha256').update(isi).digest('hex').slice(0, 10);      // ditulis di alamat berkas (?v=), supaya yang tidak berubah tidak diunduh lagi
await rm(at('dist/'), { recursive: true, force: true });
const js = await build({ entryPoints: [at('src/main.js').pathname], bundle: true, minify: true, format: 'esm', write: false });
const kode = js.outputFiles[0].text, namaKode = `main.js?v=${sidik(kode)}`; await tulis('main.js', kode);      // namanya tetap, supaya halaman yang masih tersimpan di browser tidak kehilangan kodenya sesudah terbit baru

// aset: [folder, sisi gambar terpanjang di HP (di bawah 1: sebagian dari ukuran aslinya; 0: tidak pernah dipakai di HP), mutu gambarnya di HP]
const ASET = [['pemain', .5], ['dekat', 0], ['karakter', 1024], ['pemeran', 1024], ['karakter-halus', 1024], ['angker', 1024], ['bis', 1024], ['motor', 512], ['mobil', 512], ['dijual', 512], ['perabot', 512], ['tanaman', 512], ['gedung', 512], ['deret', 256], ['vendor/kendaraan', 512], ['vendor/asia-3d-assets', 512], ['vendor/character-3d', 1024], ['permukaan', 512], ['muat', 1280, 62]], ukuran = { penuh: 0, hp: 0, suara: 0 }, sidikan = { penuh: {}, hp: {} }, antre = [];
for (const [d, sisi, mutu] of ASET) for (const f of await readdir(at(`${d}/`))) {
  const p = `${d}/${f}`, jenis = f.split('.').at(-1); if (!['glb', 'webp', 'jpg'].includes(jenis)) continue;
  antre.push(async () => {
    const b = await baca(p); let penuh = b, hp = b;
    if (!sisi) { penuh = await mampatkan(b); sidikan.penuh[p] = sidik(penuh); ukuran.penuh += await tulis(p, penuh); return; }
    if (jenis === 'glb') [penuh, hp] = [await mampatkan(b), await mampatkan(b, sisi)]; else if (p.endsWith('.hdr.jpg')) hp = await kecilkanLangit(b, 2048); else hp = await kecilkan(b, sisi, mutu) ?? b;
    sidikan.penuh[p] = sidik(penuh); sidikan.hp[p] = sidik(hp);
    ukuran.penuh += await tulis(p, penuh); ukuran.hp += await tulis(`hp/${p}`, hp);
  });
}
await Promise.all(Array.from({ length: 4 }, async () => { while (antre.length) await antre.pop()(); }));
// suara tokoh diambil saat dibutuhkan, tidak ditanam; daftarnya menunjuk rekaman beserta sidiknya
await cp(at('suara/'), at('dist/suara/'), { recursive: true });
const suara = JSON.parse(await baca('suara/daftar.json')); for (const d of Object.values(suara)) { const b = await baca(`suara/${d.berkas}`); d.berkas += `?v=${sidik(b)}`; ukuran.suara += b.length; }
const daftar = JSON.stringify(suara); await tulis('suara/daftar.json', daftar);
const medan = await baca('medan/kota.bin'); await tulis('medan/kota.bin', medan); ukuran.penuh += medan.length; ukuran.hp += medan.length;      // tinggi permukaan kota, sama untuk HP dan laptop
// supaya bisa dipasang: ikon, keterangan aplikasi, dan penjaga simpanan berkas
const ikon = await baca('ikon/ikon.svg'), kecilIkon = (n) => sharp(ikon, { density: 144 }).resize(n, n).png().toBuffer();
for (const n of [180, 192, 512]) await tulis(`ikon/${n}.png`, await kecilIkon(n));
await tulis('app.webmanifest', JSON.stringify({ id: './', name: 'Disuruh Sabar', short_name: 'Disuruh Sabar', description: 'Simulator hidup di gang sempit Jakarta.', lang: 'id', start_url: './', scope: './', display: 'fullscreen', orientation: 'landscape', background_color: '#2a2f4d', theme_color: '#2a2f4d', categories: ['games'], icons: [192, 512].flatMap((n) => ['any', 'maskable'].map((purpose) => ({ src: `ikon/${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose }))) }));
await cp(at('src/sw.js'), at('dist/sw.js'));
// gambar sponsor dari folder iklan/
const jenis = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }, iklan = {};
for (const f of await readdir(at('iklan/'))) { const j = jenis[f.split('.').at(-1)]; if (j) iklan[f] = `data:${j};base64,${(await readFile(at(`iklan/${f}`))).toString('base64')}`; }
// gambar poster ending dari folder poster/
const poster = (await readdir(at('poster/'))).filter((f) => jenis[f.split('.').at(-1)]);
let css = await readFile(at('src/style.css'), 'utf8'); for (const f of ['figtree', 'lilita-one']) css = css.replace(`../huruf/${f}.woff2`, () => `data:font/woff2;base64,${readFileSync(at(`huruf/${f}.woff2`)).toString('base64')}`);
// dua unduhan terbesar dimulai bersamaan dengan kodenya
const awal = `window.ASET = ${JSON.stringify({ ...sidikan, suara: sidik(daftar), medan: sidik(medan), ukuran })}; performance.setResourceTimingBufferSize?.(2000);
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.PASANG = e; dispatchEvent(new Event('bisa-pasang')); }); if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
window.IKLAN = ${JSON.stringify(iklan)}; window.POSTER_SENDIRI = ${JSON.stringify(poster)};
window.UNDUH_AWAL = {}; for (const b of ['vendor/character-3d/character.glb', 'vendor/character-3d/park.hdr.jpg']) { const hp = matchMedia('(pointer: coarse)').matches; (UNDUH_AWAL[b] = fetch('./' + (hp ? 'hp/' : '') + b + '?v=' + ASET[hp ? 'hp' : 'penuh'][b])).catch(() => {}); }`;
// Browser menolak kode dan alamat lain: hanya kode dari situs ini dan skrip pendek di halamannya (dikenali dari sidiknya) yang boleh jalan.
// wasm: pembuka bentuk 3D yang dimampatkan. blob dan data: gambar di dalam berkas 3D dan kartu bagikan. goatcounter: hitungan pemain.
const halaman = await readFile(at('index.html'), 'utf8'), sidikSkrip = [awal, ...[...halaman.matchAll(/<script>([^]*?)<\/script>/g)].map((m) => m[1])].map((s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`).join(' ');
const aturan = `default-src 'none'; script-src 'self' 'wasm-unsafe-eval' ${sidikSkrip}; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; font-src 'self' data:; connect-src 'self' blob: data: https://*.goatcounter.com; worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'`;
const html = halaman
  .replace('<link rel="stylesheet" href="./src/style.css">', () => `<style>\n${css}</style>\n<link rel="manifest" href="./app.webmanifest">\n<link rel="icon" href="./ikon/192.png">\n<link rel="apple-touch-icon" href="./ikon/180.png">\n<link rel="modulepreload" href="./${namaKode}">\n<script>${awal}</script>`)
  .replace('<meta charset="utf-8">', () => `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${aturan}">`)
  .replace('<script type="module" src="./src/main.js"></script>', () => `<script type="module" src="./${namaKode}"></script>`);
await tulis('index.html', html);
await cp(at('poster/'), at('dist/poster/'), { recursive: true });      // gambar poster buatan sendiri, diambil di layar tamat
await cp(at('musik/'), at('dist/musik/'), { recursive: true });      // lagu radio, mengalir saat diputar
await cp(at('uji-blood/web/'), at('dist/uji-blood/'), { recursive: true });      // uji kelancaran ThreeBlood, terpisah dari game
console.log(`dist/: kode ${(kode.length / 1e6).toFixed(1)} MB, aset ${(ukuran.penuh / 1e6).toFixed(1)} MB, aset HP ${(ukuran.hp / 1e6).toFixed(1)} MB`);
