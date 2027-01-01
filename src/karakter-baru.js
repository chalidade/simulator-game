import { helm } from './helm.js';
import { BufferGeometry, Quaternion, Skeleton, SkinnedMesh, Vector3 } from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { Character } from '../vendor/character-3d/character.js';
import { gantungBawaan, PUNYA_BAWAAN } from './bawaan.js';
import { ambilGlb } from './loader.js';
import { rinci } from './mutu.js';
import { milikBersama } from './people.js';
import { sela } from './sela.js';
import { rincikanOrang } from './orang-nyata.js';

// Karakter ringan dari repo character-3d (assets/ringan). Diunduh satu per satu sesudah gamenya bisa dimainkan;
// sebelum sampai, atau kalau unduhannya gagal, warga tetap memakai rupa buatan people.js.
/** id warga ke nama berkas di folder karakter/. Yang paling sering terlihat didahulukan. */
export const RUPA_BARU = {
  tini: 'bu-tini', yanto: 'pengantar-makanan', sinta: 'karyawati', slamet: 'bapak-koko', wati: 'ibu-mukena', kantoran: 'karyawan', rt: 'bapak-rompi', lastri: 'mbak-hijab', heru: 'pegawai-negeri',
  ucup: 'anak-sd-cepak', sum: 'mbak-bergo', wulan: 'mbak-kemeja', rini: 'mbak-pink', rani: 'mbak-rambut-panjang', cepat: 'pria-batik', codet: 'pria-bertato', gondrong: 'pria-topi',
  ida: 'ibu-kos', kakek: 'kakek-darmo', rompal: 'bang-rompal', pelamar: 'karyawan', raka: 'karyawan', udin: 'bang-udin', gino: 'mandor-gino', hansip: 'pak-hansip', dodi: 'dodi', copet: 'pencopet', gun: 'om-gun', pengawas: 'karyawan', satpam: 'penjaga-safari',
};
/** Warga berjadwal yang rupanya juga dipakai orang lewat, supaya jalanan tidak berisi orang kembar. */
export const IKUT_LEWAT = ['lastri', 'rani', 'cepat'];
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
/** Orang lewat yang tidak punya nama. jam: hanya terlihat di jam itu; aman: masih anak sekolah, jadi tidak pernah dilibatkan dalam perkelahian atau dipalak. */
export const ORANG_LEWAT = [
  { nama: 'ibu-belanja', perempuan: true }, { nama: 'bapak-kuli' }, { nama: 'pemulung' }, { nama: 'anak-sma', jam: [[6, 8], [11.5, 17.5]], aman: true },
];
/** Orang lewat yang punya salinan halus di folder karakter-halus/, dari tools/ringan.py --fine di character-3d. Hanya diunduh di tingkat Ultra. */
export const HALUS = ['karyawati', 'ibu-mukena', 'bapak-koko', 'karyawan', 'mbak-hijab', 'mbak-rambut-panjang', 'pria-batik', 'ibu-belanja', 'bapak-kuli', 'pemulung', 'anak-sma', 'pemuda-pns'];
const KASAR = /^(Punch|Kick|HitReact|Fall|Lying|GetUp|Ride|Drive|Pedal)/;
/** Hewan di kota, lihat hewan.js. */
export const HEWAN = ['ayam-jago', 'ayam-betina', 'anak-ayam-kuning', 'anak-ayam-belang', 'anjing-kampung', 'anak-anjing', 'kambing-kacang', 'anak-kambing', 'bebek-jawa', 'bebek-putih', 'anak-bebek', 'burung-gereja', 'burung-perkutut'];
/** Pemeran satu misi, di folder angker/. Baru diunduh waktu misinya dekat. */
export const PEMERAN_ANGKER = { sri: 'mbak-jamu', broto: 'pemuda-batik', suster: 'suster-ngesot-klasik', tuyul: 'tuyul-klasik', genderuwo: 'genderuwo-hutan' };
const PUNYA_TULANG_SENDIRI = ['kucing-oren', 'pocong', 'suster-ngesot-klasik', 'tuyul-klasik', 'genderuwo-hutan', ...HEWAN];

/**
 * @param {Character} pemain yang gerakannya dipinjam oleh karakter manusia
 * @param folder 'karakter' untuk salinan ringan, 'karakter-halus' untuk Ultra, 'pemeran' untuk yang dilihat dari dekat di video
 */
export async function muatKarakter(nama, pemain, folder = 'karakter') {
  const gltf = await ambilGlb(`${folder}/${nama}.glb`); await sela();
  const anak = gltf.animations.some((c) => c.userData?.peaceful);
  if (!PUNYA_TULANG_SENDIRI.includes(nama)) gltf.animations.push(...pemain.lend(gltf.scene).filter((c) => !gltf.animations.some((q) => q.name === c.name) && !(anak && KASAR.test(c.name))));
  if (LENGAN_RENGGANG[nama]) gltf.animations = gltf.animations.map((c) => renggang(c, gltf.scene, LENGAN_RENGGANG[nama]));
  gltf.animations = gltf.animations.map((c) => (c.name === 'RidePillion' ? putarTulang(c, gltf.scene, BONCENG) : c));
  if (!HEWAN.includes(nama) && nama !== 'kucing-oren') rincikanOrang(gltf.scene);
  if (PUNYA_BAWAAN.includes(nama)) gantungBawaan(gltf, gltf.animations.find((c) => /^Idle/.test(c.name)));
  await sela(); const p = new Character(gltf); if (nama === 'pengantar-makanan') helm(p); return Object.assign(p, { look: { height: anak ? p.height / pemain.height : 1 }, bones: null });
}

/** Ibu, yang hampir selalu dilihat dari dekat: di laptop badan rincinya, di HP salinan yang lebih kecil. */
export const muatIbu = (pemain) => (rinci.dekat ? muatKarakter('ibu', pemain, 'dekat') : Promise.reject()).catch(() => muatKarakter('ibu', pemain, 'pemeran')).catch(() => muatKarakter('mbak-bergo', pemain));

/** Yang bajunya lebar: lengannya direnggangkan sekian radian, supaya tangannya tidak tenggelam di dalam rok. */
const LENGAN_RENGGANG = { 'ibu-kos': .2, 'mbak-bergo': .18, ibu: .18, 'bu-tini': .18, 'ibu-mukena': .15 };
const renggang = (klip, rangka, sudut) => (/^(Ride|Drive|Sit|Pedal|Stand)/.test(klip.name) ? klip : putarTulang(klip, rangka, [['LeftArm', [0, 0, 1], sudut], ['RightArm', [0, 0, 1], -sudut]]));
/** Yang dibonceng: pahanya sedikit lebih terbuka dan tangannya mundur ke pahanya sendiri, supaya tidak menembus pengemudi. */
const BONCENG = [['LeftUpLeg', [0, 0, 1], .13], ['RightUpLeg', [0, 0, 1], -.13], ['LeftArm', [1, 0, 0], .34], ['RightArm', [1, 0, 0], .34]];
/** Putar beberapa tulang sepanjang klip. putaran: [tulang, sumbu, radian][] */
function putarTulang(klip, rangka, putaran) {
  const c = klip.clone(), q = new Quaternion(), putar = new Quaternion(); rangka.updateMatrixWorld(true);
  for (const [tulang, sumbu, sudut] of putaran) {
    const t = c.tracks.find((x) => x.name === `${tulang}.quaternion`), b = rangka.getObjectByName(tulang); if (!t || !b) continue;
    putar.setFromAxisAngle(new Vector3(...sumbu).applyQuaternion(b.parent.getWorldQuaternion(q).invert()).normalize(), sudut);
    for (let i = 0; i < t.values.length; i += 4) q.fromArray(t.values, i).premultiply(putar).toArray(t.values, i);
  }
  return c;
}

/** Ganti tubuh warga di tempat: objek warganya tetap sama, jadi semua yang memegangnya tidak perlu tahu. */
export function gantiTubuh(p, baru) {
  const lama = p.object, o = baru.object;
  for (const c of [...lama.children]) if (c.isMesh) o.add(c);      // bayangan bulat di kakinya
  o.position.copy(lama.position); o.rotation.y = lama.rotation.y; o.visible = lama.visible; lama.parent.add(o); lama.removeFromParent();
  // yang dibuang hanya bentuk dan bahan milik warga ini sendiri. Mata dan sepatunya dipakai bersama pemain: kalau ikut dibuang, kartu grafis harus menyiapkannya lagi dan permainan berhenti sebentar
  lama.traverse((m) => { if (m.isMesh) for (const q of [m.geometry, m.material].flat()) if (!milikBersama.has(q)) q.dispose(); });
  Object.assign(p, baru, { bayang: undefined, halusnya: undefined });
}

/**
 * Pakaian utuh dari karakter lain, dipasang di tulang pemain sendiri: jaket, helm, dan masker ojol saat narik.
 * Badan aslinya disembunyikan selama dipakai. Mengembalikan pakai(ya).
 */
export async function muatSeragam(nama, pemain) {
  const { scene } = await ambilGlb(`karakter/${nama}.glb`);
  const tulang = {}, asli = []; let badan, baru; pemain.object.traverse((o) => { if (o.isBone) tulang[o.name] = o; if (o.isSkinnedMesh) { asli.push(o); if (o.name === 'Body') badan = o; } }); scene.traverse((o) => { if (o.isSkinnedMesh) baru = o; });
  const kerangka = new Skeleton(baru.skeleton.bones.map((b) => tulang[b.name]), baru.skeleton.boneInverses), m = new SkinnedMesh(baru.geometry, baru.material);
  m.bind(kerangka, baru.bindMatrix); m.name = 'Seragam'; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.visible = false; (badan ?? asli[0]).parent.add(m); if (baru.morphTargetDictionary) { m.morphTargetDictionary = baru.morphTargetDictionary; m.morphTargetInfluences = baru.morphTargetInfluences.map(() => 0); for (const n in m.morphTargetDictionary) pemain.face[n] ??= 0; pemain.faces.push(m); }
  return { mesh: m, pakai(ya) { if (m.visible === ya) return; m.visible = ya; for (const o of asli) { if (ya) { o.userData.tampak = o.visible; o.visible = false; } else o.visible = o.userData.tampak ?? true; } } };
}

/**
 * Toga utuh dari wisudawan, dipasang di tulang pemain: jubah, selempang, dan topinya, dengan wajah dan tangan pemain sendiri.
 * Mengembalikan pakai(ya).
 */
export function pinjamToga(wisudawan, pemain) {
  const tulang = {}, baju = []; let badan, baru; pemain.object.traverse((o) => { if (o.isBone) tulang[o.name] = o; if (o.isSkinnedMesh) { if (o.name === 'Body') badan = o; else if (!/^(Eyes|Teeth|Tongue|Lashes|Hair|HairCap)$/.test(o.name)) baju.push(o); } }); wisudawan.object.traverse((o) => { if (o.isSkinnedMesh) baru ??= o; });
  const g = baru.geometry, nama = baru.skeleton.bones.map((b) => b.name), { skinIndex: S, skinWeight: W, position: P } = g.attributes, kulit = (i) => { let b = 0; for (let k = 1; k < 4; k++) if (W.getComponent(i, k) > W.getComponent(i, b)) b = k; const n = nama[S.getComponent(i, b)]; return /Hand/.test(n) || /Head|Neck/.test(n) && P.getY(i) < TOPI; };
  const indeks = []; for (let t = 0; t < g.index.count; t += 3) { const s = [0, 1, 2].map((k) => g.index.getX(t + k)); if (!s.every(kulit)) indeks.push(...s); }
  const bentuk = new BufferGeometry(); for (const k in g.attributes) bentuk.setAttribute(k, g.attributes[k]); bentuk.setIndex(indeks);
  const m = new SkinnedMesh(bentuk, baru.material); m.bind(new Skeleton(baru.skeleton.bones.map((b) => tulang[b.name]), baru.skeleton.boneInverses), baru.bindMatrix); m.name = 'Toga'; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.visible = false; badan.parent.add(m);
  return (ya) => { if (m.visible === ya) return; m.visible = ya; for (const o of baju) { if (ya) { o.userData.tampak = o.visible; o.visible = false; } else o.visible = o.userData.tampak ?? true; } };
}
const TOPI = 1.69;      // di bawah ini kepala wisudawan, di atasnya topi

/** Salinan diam dengan pose saat ini, untuk pajangan di kejadian acak. */
export const patung = (karakter) => SkeletonUtils.clone(karakter.object);
