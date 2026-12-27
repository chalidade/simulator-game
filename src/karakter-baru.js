import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { Character } from '../vendor/character-3d/character.js';
import { glbLoader } from './loader.js';

// Karakter ringan dari repo character-3d (assets/ringan). Diunduh satu per satu sesudah gamenya bisa dimainkan;
// sebelum sampai, atau kalau unduhannya gagal, warga tetap memakai rupa buatan people.js.
/** id warga ke nama berkas di folder karakter/. Yang paling sering terlihat didahulukan. */
export const RUPA_BARU = {
  yanto: 'pengantar-makanan', sinta: 'karyawati', slamet: 'bapak-koko', wati: 'ibu-mukena', kantoran: 'karyawan', rt: 'bapak-rompi', lastri: 'mbak-hijab', heru: 'pegawai-negeri',
  ucup: 'anak-sd-cepak', sum: 'mbak-bergo', wulan: 'mbak-kemeja', rini: 'mbak-pink', rani: 'mbak-rambut-panjang', cepat: 'pria-batik', codet: 'pria-bertato', gondrong: 'pria-topi',
  ida: 'ibu-kos',
};
/** Warga berjadwal yang rupanya juga dipakai orang lewat, supaya jalanan tidak berisi orang kembar. */
export const IKUT_LEWAT = ['kantoran', 'lastri', 'rani', 'cepat'];
/** Yang juga terlihat naik motor di jalan: [kelompok di ramai.js, warna helm; null kalau sudah memakai helm]. */
export const PENUNGGANG = { yanto: ['ojol', null], ojolLain: ['ojol', null], kantoran: ['warga', '#e9ecef'], heru: ['warga', '#23262d'], lastri: ['warga', '#b3264a'], cepat: ['warga', '#1f5f8b'] };
/** Teman main bola Ucup. Anak-anak tidak punya gerak berkelahi, dan tidak boleh dilibatkan. */
export const TEMAN_UCUP = ['anak-sd-poni', 'anak-sd-kuncir', 'anak-sd-bob'];
/** Yang berdiri di satu tempat dengan geraknya sendiri. di: [x, z, arah] */
export const PENJAGA_JALAN = [
  { nama: 'tukang-parkir', di: [-80.5, 14.1, Math.PI], jam: [8, 21], gerak: ['Direct', 'Direct', 'Count', 'Phone'] },
  { nama: 'manusia-silver', di: [53.4, 2.2, 0], jam: [9, 18], gerak: ['Salute'] },
];
/** Yang dipakai selain sebagai warga: ojol aplikasi sebelah, polisi razia, hantu, dan kucing. */
export const RUPA_LAIN = { ojolLain: 'pengemudi-ojol', polisi: 'polisi-lalu-lintas', polisi2: 'polisi-lalu-lintas', kucing: 'kucing-oren', kuntilanak: 'kuntilanak', pocong: 'pocong' };
const KASAR = /^(Punch|Kick|HitReact|Fall|Lying|GetUp|Ride|Drive|Pedal)/;
const PUNYA_TULANG_SENDIRI = ['kucing-oren', 'pocong'];

/** @param {Character} pemain yang gerakannya dipinjam oleh karakter manusia */
export async function muatKarakter(nama, pemain) {
  const r = await fetch(`./karakter/${nama}.glb`); if (!r.ok) throw new Error(`${nama}: ${r.status}`);
  const gltf = await glbLoader().parseAsync(await r.arrayBuffer(), '');
  const anak = gltf.animations.some((c) => c.userData?.peaceful);
  if (!PUNYA_TULANG_SENDIRI.includes(nama)) gltf.animations.push(...pemain.lend(gltf.scene).filter((c) => !gltf.animations.some((q) => q.name === c.name) && !(anak && KASAR.test(c.name))));
  const p = new Character(gltf); return Object.assign(p, { look: { height: anak ? p.height / pemain.height : 1 }, bones: null });
}

/** Ganti tubuh warga di tempat: objek warganya tetap sama, jadi semua yang memegangnya tidak perlu tahu. */
export function gantiTubuh(p, baru) {
  const lama = p.object, o = baru.object;
  for (const c of [...lama.children]) if (c.isMesh) o.add(c);      // bayangan bulat di kakinya
  o.position.copy(lama.position); o.rotation.y = lama.rotation.y; o.visible = lama.visible; lama.parent.add(o); lama.removeFromParent();
  // bentuk dan bahan makePerson milik warga ini sendiri; gambarnya dibagi dengan pemain, jadi tidak dibuang
  lama.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); for (const q of [m.material].flat()) q.dispose(); } });
  Object.assign(p, baru, { bayang: undefined, halusnya: undefined });
}

/** Salinan diam dengan pose saat ini, untuk pajangan di kejadian acak. */
export const patung = (karakter) => SkeletonUtils.clone(karakter.object);
