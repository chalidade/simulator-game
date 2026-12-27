// Copy the player character from the character-3d repo into vendor/character-3d, and the light residents into karakter/.
// node tools/ambil-karakter.mjs [branch] [path or URL of the repo]
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [branch = 'main', repo = 'https://github.com/chalidade/character-3d'] = process.argv.slice(2);
const dir = mkdtempSync(join(tmpdir(), 'karakter-')), out = new URL('../vendor/character-3d/', import.meta.url).pathname;
execFileSync('git', ['clone', '--quiet', '--depth', '1', '--branch', branch, repo, dir], { stdio: 'inherit' });
for (const [a, b] of [['src/character.js', 'character.js'], ['src/materials.js', 'materials.js'], ['assets/character.glb', 'character.glb'], ['demo/park.hdr.jpg', 'park.hdr.jpg'], ['CREDITS.md', 'CREDITS.md'], ['LICENSE.md', 'LICENSE.md']]) cpSync(join(dir, a), join(out, b));
// salinan ringan untuk warga: hanya yang sudah ada di folder karakter/
const warga = new URL('../karakter/', import.meta.url).pathname;
for (const f of readdirSync(warga)) cpSync(join(dir, f.endsWith('.glb') ? 'assets/ringan' : '.', f), join(warga, f));
const commit = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD']).toString().trim();
writeFileSync(join(out, 'VERSI'), `${repo} ${branch} ${commit}\n`);
rmSync(dir, { recursive: true });
console.log('karakter', branch, commit.slice(0, 7));
