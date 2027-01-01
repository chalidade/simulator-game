// Samakan karakter dan kendaraan game dengan repo character-3d. Dipakai tangan, dan oleh .github/workflows/sinkron.yml.
//   node tools/ambil-karakter.mjs [branch] [alamat atau folder repo]
// Berkas yang rusak atau kehilangan tulang, gerakan, atau bagian yang dipakai game tidak diambil: yang lama tetap dipakai.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kurang } from './periksa-glb.mjs';

const [branch = 'main', repo = 'https://github.com/chalidade/character-3d'] = process.argv.slice(2);
const akar = fileURLToPath(new URL('..', import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'karakter-')), out = join(akar, 'vendor/character-3d'), ditolak = [], berubah = [];
// berkas yang sengaja belum disamakan: gerakan baru dicoba dulu di demo character-3d, baru masuk game sesudah disetujui. Kosongkan daftarnya untuk menyamakan lagi.
const tahan = JSON.parse(readFileSync(join(out, 'tahan.json')));
const sama = (a, b) => { try { return readFileSync(a).equals(readFileSync(b)); } catch { return false; } };
function ambil(dari, ke, nama, terbesar = 8e6) {
  if (sama(dari, ke)) return false; let salah;
  try { if (ke.endsWith('.glb')) salah = kurang(readFileSync(ke), readFileSync(dari), terbesar); else if (!readFileSync(dari).length) salah = 'kosong'; } catch (e) { salah = e.message; }
  if (salah) { ditolak.push(`${nama}: ${salah}`); return false; } cpSync(dari, ke); berubah.push(nama); return true;
}
try {
  execFileSync('git', ['clone', '--quiet', '--depth', '1', '--branch', branch, repo, dir], { stdio: 'inherit' });
  for (const [a, b] of [['src/character.js', 'character.js'], ['src/materials.js', 'materials.js'], ['src/motion.js', 'motion.js'], ['assets/character.glb', 'character.glb'], ['demo/park.hdr.jpg', 'park.hdr.jpg'], ['CREDITS.md', 'CREDITS.md'], ['LICENSE.md', 'LICENSE.md']]) if (!tahan.includes(b)) ambil(join(dir, a), join(out, b), b);
  // salinan ringan untuk warga: hanya yang sudah ada di folder karakter/
  for (const f of readdirSync(join(akar, 'karakter'))) ambil(join(dir, f.endsWith('.glb') ? 'assets/ringan' : '.', f), join(akar, 'karakter', f), f, 3e6);
  for (const f of readdirSync(join(akar, 'perabot'))) ambil(join(dir, f.endsWith('.glb') ? 'assets' : '.', f), join(akar, 'perabot', f), f, 3e6);
  for (const f of readdirSync(join(akar, 'pemeran'))) ambil(join(dir, f.endsWith('.glb') ? 'assets/film' : '.', f), join(akar, 'pemeran', f), f, 4e6);
  for (const f of readdirSync(join(akar, 'pemain'))) ambil(join(dir, f.endsWith('.glb') ? 'assets' : '.', f), join(akar, 'pemain', f), f, 12e6);      // pemain dilihat dari dekat, lihat rinci-pemain.js
  for (const f of readdirSync(join(akar, 'dekat'))) ambil(join(dir, f.endsWith('.glb') ? `assets/${f.replace('.glb', '-detail.glb')}` : f), join(akar, 'dekat', f), `dekat/${f}`, 12e6);      // Ibu, Bu Tini, dan Bang Rompal dari dekat, hanya untuk laptop
  for (const f of readdirSync(join(akar, 'angker'))) ambil(join(dir, f.endsWith('.glb') ? 'assets/ringan' : '.', f), join(akar, 'angker', f), f, 3e6);
  // salinan halus untuk Ultra: dibuat ulang dari karakter utuhnya kalau berubah
  const catatanHalus = join(akar, 'karakter-halus/asal.json'), halus = JSON.parse(readFileSync(catatanHalus)), basi = Object.keys(halus).filter((n) => execFileSync('git', ['-C', dir, 'hash-object', `assets/${n}.glb`]).toString().trim() !== halus[n]);
  if (basi.length) try {
    const pip = ['-m', 'pip', 'install', '--quiet', 'numpy', 'pillow', 'meshoptimizer']; try { execFileSync('python3', ['-c', 'import numpy, PIL, meshoptimizer']); } catch { try { execFileSync('python3', [...pip, '--break-system-packages'], { stdio: 'pipe' }); } catch { execFileSync('python3', pip, { stdio: 'pipe' }); } }
    execFileSync('python3', ['tools/ringan.py', 'assets', join(dir, 'halus'), ...basi, '--fine'], { cwd: dir, stdio: 'pipe' });
    for (const n of basi) if (ambil(join(dir, 'halus', `${n}.glb`), join(akar, 'karakter-halus', `${n}.glb`), `halus/${n}`, 4e6) || sama(join(dir, 'halus', `${n}.glb`), join(akar, 'karakter-halus', `${n}.glb`))) halus[n] = execFileSync('git', ['-C', dir, 'hash-object', `assets/${n}.glb`]).toString().trim();
    writeFileSync(catatanHalus, `${JSON.stringify(halus, null, 1)}\n`);
  } catch (e) { ditolak.push(`salinan halus: ${e.message.split('\n')[0]}`); }
  // kendaraan: salinan ringannya dibuat di sini, dan hanya kalau berkas aslinya berubah
  const catatan = join(akar, 'vendor/kendaraan-asal.json'), asal = JSON.parse(readFileSync(catatan));
  for (const nama of Object.keys(asal)) {
    const sidik = execFileSync('git', ['-C', dir, 'hash-object', `assets/${nama}.glb`]).toString().trim(); if (sidik === asal[nama]) continue;
    const tempat = join(akar, /^(bus|angkot|pikap)-/.test(nama) ? 'bis' : ['motor', 'mobil', 'dijual'].find((f) => existsSync(join(akar, f, `${nama}.glb`))) ?? 'vendor/kendaraan'), dua = [`${nama}.glb`, `${nama}_jauh.glb`].filter((f) => existsSync(join(tempat, f))), lama = dua.map((f) => readFileSync(join(tempat, f))); let salah = null;
    try { execFileSync(process.execPath, [join(akar, 'tools/ambil-kendaraan.mjs'), join(dir, 'assets'), nama], { stdio: 'pipe' }); dua.forEach((f, i) => { salah ??= kurang(lama[i], readFileSync(join(tempat, f)), 4e6); }); } catch (e) { salah = e.message.split('\n')[0]; }
    if (salah) { dua.forEach((f, i) => writeFileSync(join(tempat, f), lama[i])); ditolak.push(`${nama}: ${salah}`); } else { asal[nama] = sidik; berubah.push(nama); }
  }
  writeFileSync(catatan, `${JSON.stringify(asal, null, 1)}\n`);
  // bangunan dan lapak: dibuat ulang semua kalau ada yang berubah; kalau gagal, yang lama kembali
  const catatanGedung = join(akar, 'gedung/asal.json'), gedung = JSON.parse(readFileSync(catatanGedung)), baru = Object.fromEntries(Object.keys(gedung).map((n) => [n, execFileSync('git', ['-C', dir, 'hash-object', `assets/${n}.glb`]).toString().trim()])), beda = Object.keys(gedung).filter((n) => gedung[n] !== baru[n]);
  if (beda.length) try { execFileSync(process.execPath, [join(akar, 'tools/ambil-bangunan.mjs'), join(dir, 'assets')], { stdio: 'pipe' }); writeFileSync(catatanGedung, `${JSON.stringify(baru, null, 1)}\n`); berubah.push(...beda); } catch (e) { execFileSync('git', ['-C', akar, 'checkout', '--', 'gedung', 'src/gedung-blok.js']); ditolak.push(`bangunan: ${e.message.split('\n')[0]}`); }
  // pohon, pot, dan tiang listrik: sama caranya
  const catatanTanaman = join(akar, 'tanaman/asal.json'), tanaman = JSON.parse(readFileSync(catatanTanaman)); let tumbuh = false;
  for (const n of Object.keys(tanaman)) { const sidik = execFileSync('git', ['-C', dir, 'hash-object', `assets/${n}.glb`]).toString().trim(); if (sidik === tanaman[n]) continue; try { execFileSync(process.execPath, [join(akar, 'tools/ambil-tanaman.mjs'), join(dir, 'assets'), n], { stdio: 'pipe' }); tanaman[n] = sidik; tumbuh = true; berubah.push(n); } catch (e) { execFileSync('git', ['-C', akar, 'checkout', '--', 'tanaman']); ditolak.push(`${n}: ${e.message.split('\n')[0]}`); break; } }
  if (tumbuh) writeFileSync(catatanTanaman, `${JSON.stringify(tanaman, null, 1)}\n`);
  // ruko dan rumah di pinggir jalan
  const catatanDeret = join(akar, 'deret/asal.json'), deret = JSON.parse(readFileSync(catatanDeret));
  for (const n of Object.keys(deret)) { const sidik = execFileSync('git', ['-C', dir, 'hash-object', `assets/ringan/${n}.glb`]).toString().trim(); if (sidik === deret[n]) continue; try { execFileSync(process.execPath, [join(akar, n.startsWith('rumah-gang') ? 'tools/ambil-gang.mjs' : 'tools/ambil-deret.mjs'), join(dir, 'assets/ringan'), n], { stdio: 'pipe' }); deret[n] = sidik; berubah.push(n); } catch (e) { execFileSync('git', ['-C', akar, 'checkout', '--', `deret/${n}.glb`, ...(n.startsWith('rumah-gang') ? [] : [`deret/${n}_jauh.glb`])]); ditolak.push(`${n}: ${e.message.split('\n')[0]}`); } }
  writeFileSync(catatanDeret, `${JSON.stringify(deret, null, 1)}\n`);
  const commit = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD']).toString().trim();
  writeFileSync(join(out, 'VERSI'), `${repo} ${branch} ${commit}\n`);
  console.log(`karakter ${branch} ${commit.slice(0, 7)}: ${berubah.length ? berubah.join(', ') : 'tidak ada yang berubah'}`);
  for (const t of ditolak) console.log(`::warning::Tidak diambil, yang lama tetap dipakai. ${t}`);
} finally { rmSync(dir, { recursive: true, force: true }); }
