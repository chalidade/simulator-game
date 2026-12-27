import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { Character } from '../vendor/character-3d/character.js';
import { glbLoader } from './loader.js';

// Karakter ringan dari repo character-3d (assets/ringan). Diunduh satu per satu sesudah gamenya bisa dimainkan;
// sebelum sampai, atau kalau unduhannya gagal, warga tetap memakai rupa buatan people.js.
/** id warga ke nama berkas di folder karakter/. Yang paling sering terlihat didahulukan. */
export const RUPA_BARU = {
  yanto: 'pengantar-makanan', sinta: 'karyawati', slamet: 'bapak-koko', wati: 'ibu-mukena', kantoran: 'karyawan', rt: 'bapak-rompi', lastri: 'mbak-hijab', heru: 'pegawai-negeri',
  rini: 'mbak-pink', rani: 'mbak-rambut-panjang', cepat: 'pria-batik', codet: 'pria-bertato', gondrong: 'pria-topi',
};
/** Warga berjadwal yang rupanya juga dipakai orang lewat, supaya jalanan tidak berisi orang kembar. */
export const IKUT_LEWAT = ['kantoran', 'lastri', 'rani', 'cepat'];
/** Yang dipakai selain sebagai warga: ojol aplikasi sebelah, polisi razia, hantu, dan kucing. */
export const RUPA_LAIN = { ojolLain: 'pengemudi-ojol', polisi: 'polisi-lalu-lintas', kucing: 'kucing-oren', kuntilanak: 'kuntilanak', pocong: 'pocong' };
const PUNYA_TULANG_SENDIRI = ['kucing-oren', 'pocong'];

/** @param {Character} pemain yang gerakannya dipinjam oleh karakter manusia */
export async function muatKarakter(nama, pemain) {
  const r = await fetch(`./karakter/${nama}.glb`); if (!r.ok) throw new Error(`${nama}: ${r.status}`);
  const gltf = await glbLoader().parseAsync(await r.arrayBuffer(), '');
  if (!PUNYA_TULANG_SENDIRI.includes(nama)) gltf.animations.push(...pemain.lend(gltf.scene).filter((c) => !gltf.animations.some((q) => q.name === c.name)));
  return Object.assign(new Character(gltf), { look: { height: 1 }, bones: null });
}

/** Ganti tubuh warga di tempat: objek warganya tetap sama, jadi semua yang memegangnya tidak perlu tahu. */
export function gantiTubuh(p, baru) {
  const lama = p.object, o = baru.object;
  for (const c of [...lama.children]) if (c.isMesh) o.add(c);      // bayangan bulat di kakinya
  o.position.copy(lama.position); o.rotation.y = lama.rotation.y; o.visible = lama.visible; lama.parent.add(o); lama.removeFromParent();
  // bentuk dan bahan makePerson milik warga ini sendiri; gambarnya dibagi dengan pemain, jadi tidak dibuang
  lama.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); for (const q of [m.material].flat()) q.dispose(); } });
  Object.assign(p, baru, { bayang: undefined });
}

/** Salinan diam dengan pose saat ini, untuk pajangan di kejadian acak. */
export const patung = (karakter) => SkeletonUtils.clone(karakter.object);
