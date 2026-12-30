import * as THREE from 'three';
import { kerasSuara } from './suara.js';

// Akting di depan kamera: perasaan di wajah, arah pandang, mulut yang mengikuti suara, napas, dan batuk.
// Dijalankan sesudah `update()` karakternya, jadi menimpa wajah dan kepala dari gerakan biasanya.
const { damp, clamp } = THREE.MathUtils;

/** Bobot bentuk wajah tiap perasaan. kelopak: seberapa turun kelopak matanya; tunduk dan condong dalam radian. */
export const RASA = {
  biasa: { smile: .05, browInnerUp: .05 },
  senyum: { smile: .5, squint: .15 },
  senang: { smile: .95, squint: .35, browUp: .2 },
  haru: { smile: .55, browInnerUp: 1, squint: .3, kelopak: .12 },              // tersenyum sambil menahan tangis
  sedih: { frown: .75, browInnerUp: 1.1, kelopak: .2, tunduk: .12 },
  tahan: { frown: .55, browInnerUp: .8, pucker: .3, kelopak: .28, tunduk: .1 },  // menahan yang mau keluar
  cemas: { browInnerUp: .9, frown: .35, mouthOpen: .06, eyesWide: .25 },
  memohon: { browInnerUp: 1.2, frown: .4, eyesWide: .2 },
  kaget: { browUp: 1, eyesWide: 1, mouthOpen: .5 },
  jail: { smile: .8, browUp: .4, squint: .35, sneer: .15 },
  kecut: { smile: .3, browDown: .25, frown: .35, pucker: .2 },
  marah: { browDown: .85, squint: .3, frown: .4, sneer: .3 },
  tidur: { kelopak: 1, smile: .08 },
  batuk: { browDown: .6, squint: .9, mouthOpen: .3, frown: .3, kelopak: .8 },
};
const MATI = ['smile', 'frown', 'browInnerUp', 'browUp', 'browDown', 'squint', 'eyesWide', 'mouthOpen', 'mouthWide', 'pucker', 'sneer', 'kelopak', 'tunduk'];
const biasa = () => ({ rasa: 'biasa', kuat: 1, w: Object.fromEntries(MATI.map((n) => [n, 0])), lihat: null, y: 0, x: 0, condong: 0, mulut: 0, napas: Math.random() * 6, batuk: 0, bicara: false });
const peran = (p) => (p.peran ??= biasa());

export function rasakan(p, rasa, kuat = 1) { const q = peran(p); q.rasa = rasa; q.kuat = kuat; }
/** Pandangi titik di dunia (Vector3) atau orang lain; null: lurus ke depan. */
export function tatap(p, ke) { peran(p).lihat = ke; }
/** Siapa yang sedang mengeluarkan suara; mulutnya mengikuti rekamannya. */
export function suarakan(p, semua) { for (const q of semua) peran(q).bicara = q === p; }
/** Mulai batuk selama sekian detik. */
export function mulaiBatuk(p, lama) { peran(p).batuk = Math.max(peran(p).batuk, lama); }
export const sedangBatuk = (p) => (p.peran?.batuk ?? 0) > 0;
export function lupakan(p) { pulihkan(p); delete p.peran; }

const P = new THREE.Quaternion(), Q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3();
const tulang = (p) => { if (!p.bones) { p.bones = {}; p.object.traverse((o) => { if (o.isBone) p.bones[o.name] ??= o; }); } return p.bones; };
/** Putar tulang di ruang orangnya: `x` menunduk, `y` menoleh ke kirinya. */
function putar(p, nama, x, y) { const b = tulang(p)[nama]; if (!b) return; P.identity(); for (let o = b.parent; o && o !== p.object; o = o.parent) P.premultiply(o.quaternion); Q.setFromAxisAngle(Y, y); Q.multiply(B0.setFromAxisAngle(X, x)); b.quaternion.premultiply(P.clone().invert().multiply(Q).multiply(P)); b.updateMatrixWorld(true); }
/** Kembalikan tulangnya ke letak menurut klip. Panggil sebelum p.update(dt): klip yang diam tidak menulis ulang tulangnya, jadi tanpa ini aktingnya menumpuk. */
export function pulihkan(p) { if (p.peran?.asli) for (const [b, q] of p.peran.asli) b.quaternion.copy(q); }
const IKUT = /^(Spine[12]|Neck|Head|(Left|Right)(Arm|ForeArm|Hand.*))$/;
function simpan(p) { const q = peran(p); if (!q.asli) q.asli = Object.entries(tulang(p)).filter(([n]) => IKUT.test(n)).map(([, b]) => [b, b.quaternion.clone()]); else for (const [b, a] of q.asli) a.copy(b.quaternion); }
const B0 = new THREE.Quaternion();
export const kepala = (p, ke = new THREE.Vector3()) => { p.object.updateMatrixWorld(true); return tulang(p).Head.getWorldPosition(ke).add(A.set(0, .07, 0)); };

/** Satu gambar akting. Panggil sesudah p.update(dt), sebelum `pose`. */
export function mainkan(p, dt) {
  simpan(p); const q = peran(p); q.napas += dt; q.batuk = Math.max(0, q.batuk - dt); const batuk = q.batuk > 0, rasa = RASA[batuk ? 'batuk' : q.rasa], k = batuk ? 1 : q.kuat;
  for (const n of MATI) q.w[n] = damp(q.w[n], (rasa[n] ?? 0) * k, batuk ? 18 : 5.5, dt);
  // mulut: dari kerasnya rekaman; tanpa rekaman, dari gerak bicara karakternya sendiri
  const keras = q.bicara || batuk ? kerasSuara() : null, denyut = batuk ? keras ?? Math.max(0, Math.sin(q.batuk * 15)) ** 2 : 0; q.mulut = damp(q.mulut, keras ?? (p.talkLeft > 0 ? .1 + p.face.mouthOpen : 0), 26, dt);
  const w = q.w, buka = Math.min(1, w.mouthOpen + q.mulut * (batuk ? .5 : p.faces[0]?.morphTargetDictionary.frown === undefined ? .42 : .62)), senyum = w.smile * (1 - q.mulut * .35);
  for (const m of p.faces) {
    const d = m.morphTargetDictionary, f = m.morphTargetInfluences, isi = (n, v) => { if (d[n] !== undefined) f[d[n]] = v; }, kedip = f[d.blinkL] ?? 0;
    // yang bentuk wajahnya cuma lima meminjam arah sebaliknya: senyum terbalik jadi murung, alis turun terbalik jadi alis cemas
    if (d.frown === undefined) { isi('smile', senyum - w.frown * .95); isi('browDown', w.browDown - w.browInnerUp * .75 - w.browUp * .6); }
    else { isi('smile', senyum); isi('frown', w.frown * .6);      /* penuh: ujung bibirnya jatuh terlalu tajam */ isi('browDown', w.browDown); isi('browInnerUp', w.browInnerUp); isi('browUp', w.browUp); isi('squint', w.squint * (1 - kedip)); isi('eyesWide', w.eyesWide * (1 - kedip)); isi('pucker', w.pucker + q.mulut * .12); isi('sneer', w.sneer); isi('mouthWide', q.mulut * .12); }
    isi('mouthOpen', buka); const tutup = Math.max(kedip, Math.min(1, w.kelopak + (d.squint === undefined ? w.squint * .35 : 0))); isi('blinkL', tutup); isi('blinkR', tutup);
  }
  // kepala: menoleh ke yang dipandang, dibagi antara leher dan kepala
  let y = 0, x = 0; if (q.lihat) { kepala(p, B); const t = q.lihat.isVector3 ? A.copy(q.lihat) : kepala(q.lihat, new THREE.Vector3()); A.copy(t).sub(B); const datar = Math.hypot(A.x, A.z); y = Math.atan2(A.x, A.z) - p.heading; y = clamp(Math.atan2(Math.sin(y), Math.cos(y)), -1.15, 1.15); x = clamp(-Math.atan2(A.y, datar), -.45, .6); }
  q.y = damp(q.y, y, 5, dt); q.x = damp(q.x, x + w.tunduk + (batuk ? .22 : 0), batuk ? 12 : 5, dt); q.condong = damp(q.condong, batuk ? .16 : 0, 9, dt);
  const napas = Math.sin(q.napas * 1.7) * .012, angguk = q.mulut * .05;
  putar(p, 'Spine1', q.condong + denyut * .07 + napas, 0); putar(p, 'Spine2', q.condong * .6 + denyut * .09, q.y * .12); putar(p, 'Neck', q.x * .4 + denyut * .06 - napas, q.y * .38); putar(p, 'Head', q.x * .55 + denyut * .08 + angguk, q.y * .5);
}
