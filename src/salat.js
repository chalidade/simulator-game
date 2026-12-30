import * as THREE from 'three';
import { titikGedung, teras } from './gedung-data.js';
import { raih, genggam } from './people.js';
import { HP } from './perangkat.js';
import { WAKTU, cocokSalat, doaSalat } from './salat-data.js';

// Salat di masjid: wudu, lalu berdiri di saf bersama jamaah. Gerakannya disusun dari arah tulang, bukan dari klip.
const { sin, cos, PI, max, min, hypot } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lunak = (t, a, b) => { const k = max(0, min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const campur = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);

/**
 * Sikap badan. h: tinggi panggul (1 = berdiri), z: panggul ke depan; punggung: sudut badan dari tegak di tiap ruas, radian; paha, betis: arah kaki kiri;
 * kiri, kanan: tempat tangan dilihat dari panggul; siku: arah siku kiri; jari, telapak: arah jari dan muka telapak kiri.
 */
export const SIKAP = {
  tegak: { h: 1, z: 0, punggung: [0, 0, 0, 0, .05, .12], paha: [.07, -1, .02], betis: [.02, -1, -.05], kiri: [.24, -.02, .03], kanan: [-.24, -.02, .03], siku: [.4, -1, -.5], jari: [.05, -1, .1], telapak: [-1, 0, 0] },
  takbir: { h: 1, z: 0, punggung: [0, 0, 0, 0, .02, .04], paha: [.07, -1, .02], betis: [.02, -1, -.05], kiri: [.23, .56, .1], kanan: [-.23, .56, .1], siku: [.9, -1, -.1], jari: [0, 1, .05], telapak: [0, 0, 1] },
  sedekap: { h: 1, z: 0, punggung: [0, 0, 0, .02, .22, .42], paha: [.07, -1, .02], betis: [.02, -1, -.05], kiri: [-.06, .24, .2], kanan: [.05, .27, .235], siku: [.8, -.8, -.2], jari: [-1, .1, .25], telapak: [0, 0, -1] },
  rukuk: { h: .985, z: -.14, punggung: [.7, 1.25, 1.45, 1.5, 1.45, 1.4], paha: [.07, -1, .1], betis: [.02, -1, .06], kiri: [.12, -.37, .02], kanan: [-.12, -.37, .02], siku: [1, .1, -.3], jari: [.05, -1, .25], telapak: [0, -.3, -1] },
  sujud: { h: .47, z: -.02, punggung: [1.75, 2.0, 2.05, 2.0, 1.95, 1.75], paha: [.1, -1, .2], betis: [0, -.04, -1], kiri: [.2, -.38, .52], kanan: [-.2, -.38, .52], siku: [1, .5, -.3], jari: [0, -.05, 1], telapak: [0, -1, 0] },
  duduk: { h: .22, z: -.24, punggung: [.05, .06, .04, .02, .16, .34], paha: [.2, -.13, 1], betis: [-.03, -.08, -1], kiri: [.13, .07, .3], kanan: [-.13, .07, .3], siku: [.7, -.6, -.6], jari: [0, -.15, 1], telapak: [0, -1, 0] },
  doa: { h: .22, z: -.24, punggung: [.05, .06, .04, .04, .2, .38], paha: [.2, -.13, 1], betis: [-.03, -.08, -1], kiri: [.085, .34, .3], kanan: [-.085, .34, .3], siku: [.5, -1, -.1], jari: [-.05, .75, .7], telapak: [0, .75, -.7] },
};
const Q = new THREE.Quaternion(), P = new THREE.Quaternion(), A = V(), B = V(), X = V(1, 0, 0), Y = V(0, 1, 0), RUAS = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'];
/** Putaran tulang di ruang orangnya. */
function mutlak(p, b, q) { P.identity(); for (let o = b.parent; o && o !== p.object; o = o.parent) P.premultiply(o.quaternion); b.quaternion.copy(P.invert().multiply(q)); b.updateMatrixWorld(true); }
function arah(p, tulang, anak, d) { const T = p.bones; A.copy(T[anak].position).normalize(); mutlak(p, T[tulang], Q.setFromUnitVectors(A, B.set(...d).normalize())); }
/** Letakkan p di [x, lantai, z] dengan sikap di antara a dan b. Panggil sesudah p.update(). menoleh: putaran kepala ke kiri. */
export function bersikap(p, a, b, k, [x, y, z], hadap, menoleh = 0) {
  if (!p.bones) { p.bones = {}; p.object.traverse((o) => { if (o.isBone) p.bones[o.name] ??= o; }); } const T = p.bones, s = {}; for (const n in a) s[n] = campur(a[n], b[n], k);
  p.object.position.set(x, y, z); p.object.rotation.set(0, hadap, 0); p.heading = hadap; p.object.updateMatrixWorld(true);
  RUAS.forEach((n, i) => { mutlak(p, T[n], n === 'Head' && menoleh ? new THREE.Quaternion().setFromAxisAngle(X, s.punggung[i]).multiply(new THREE.Quaternion().setFromAxisAngle(Y, menoleh)) : Q.setFromAxisAngle(X, s.punggung[i])); });
  for (const [n, e] of [['Left', 1], ['Right', -1]]) { arah(p, `${n}UpLeg`, `${n}Leg`, [s.paha[0] * e, s.paha[1], s.paha[2]]); arah(p, `${n}Leg`, `${n}Foot`, [s.betis[0] * e, s.betis[1], s.betis[2]]); const jongkok = max(0, min(1, -s.betis[2])); mutlak(p, T[`${n}Foot`], Q.setFromAxisAngle(X, jongkok * 1.35)); }
  p.tinggiPanggul ??= T.LeftUpLeg.position.length() * 0 + -T.LeftLeg.position.y - T.LeftFoot.position.y + .09 - T.LeftUpLeg.position.y; const H = p.tinggiPanggul * s.h, S = p.object.scale.y, pinggul = p.object.worldToLocal(T.Hips.getWorldPosition(V()));
  p.object.position.y = y + (H - pinggul.y) * S; p.object.position.x += sin(hadap) * (s.z - pinggul.z) * S; p.object.position.z += cos(hadap) * (s.z - pinggul.z) * S; p.object.updateMatrixWorld(true);
  for (const [n, e, t] of [['Left', 1, s.kiri], ['Right', -1, s.kanan]]) { raih(p, n, [t[0] + pinggul.x, t[1] + pinggul.y, t[2] + pinggul.z], [s.siku[0] * e, s.siku[1], s.siku[2]]); genggam(p, n, [s.jari[0] * e, s.jari[1], s.jari[2]], [s.telapak[0] * e, s.telapak[1], s.telapak[2]], [.06, .08, .06, .1], 1); }
}

const M = 'masjid-kampung', T0 = titikGedung(M, 0, 0), di = (kanan, maju, y = 0) => { const [x, z] = titikGedung(M, kanan, maju); return [x, y, z]; }, LANTAI = .54;
/** Tempat pilihannya muncul: di dalam masjid dan di depan pintunya. */
export const DEPAN_MASJID = di(0, 2.6);

/**
 * @param alat { scene, hero, warga, ramai, salin(orang), buang(orang), putar(adegan), hangatkan, gemercik, jam(menit | null) }
 */
export function buatSalat({ scene, hero, warga, orangLain, ramai, salin, buang, putar, hangatkan, gemercik }) {
  /** jamaah: salat bersama. lagi: pernah ditonton, jadi yang diputar hanya bagian pentingnya. doa: kalimat waktu berdoa. */
  async function adegan({ nama, jamaah, lagi, doa }) {
    const orang = [], grup = new THREE.Group(), tampak = hero.object.visible, asal = hero.position.clone(), arahAsal = hero.heading, sembunyi = ramai.orang.filter((o) => o.gedung === M && !o.peran), hadap = PI; scene.add(grup);
    const ambil = (id) => [orangLain[id], warga[id]].find((p) => p?.clips && !p.anak), tambah = (p, kanan, maju, telat) => { if (!p) return; const q = salin(p); grup.add(q.object); orang.push({ p: q, di: di(kanan, maju, LANTAI), telat }); return q; };
    const aku = tambah(hero, jamaah ? .85 : .4, -4.2, .22); if (jamaah) { tambah(ambil('slamet'), 0, -6.9, 0); const isi = HP ? [[-.35, -5.6], [.4, -5.6], [.1, -4.2]] : [[-1.1, -5.6], [-.35, -5.6], [.4, -5.6], [1.1, -5.6], [-.7, -4.2], [.1, -4.2]]; isi.forEach(([a, b], i) => tambah(ambil(['raka', 'slamet'][i % 2]), a, b, .12 + (i * 37 % 10) / 40)); }
    const air = new THREE.Mesh(new THREE.CylinderGeometry(.012, .016, .75, 8), new THREE.MeshStandardMaterial({ color: '#cfe6ee', roughness: .1, transparent: true, opacity: .75 })), keran = di(7.47, -1.95, .2); air.position.set(keran[0], .2 + .62, keran[2]); air.visible = false; grup.add(air); const pipa = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .16, 12).rotateX(PI / 2), new THREE.MeshStandardMaterial({ color: '#c9ced2', metalness: .8, roughness: .3 })), putaran = new THREE.Mesh(new THREE.BoxGeometry(.09, .018, .022), pipa.material); pipa.position.set(keran[0], 1.2, keran[2] - .06); putaran.position.set(0, .045, .02); pipa.add(putaran); grup.add(pipa);
    /** urut: [detik, sikap]...; tiap sikap dicapai dalam .85 detik sejak detiknya. */
    const gerak = (urut, toleh = () => 0) => (t, dt) => {
      hero.object.visible = false; for (const o of orang) { o.p.object.visible = true; o.p.move(0, 0); o.p.update(dt); const w = t - o.telat; let i = 0; while (i + 1 < urut.length && w >= urut[i + 1][0]) i++; const b = SIKAP[urut[i][1]], a = SIKAP[urut[max(0, i - 1)][1]]; bersikap(o.p, a, b, i ? lunak(w, urut[i][0], urut[i][0] + .85) : 1, o.di, hadap, toleh(w)); }
    };
    // wudu di keran samping masjid: menampung air, lalu mengusap muka
    const TADAH = { ...SIKAP.tegak, punggung: [.12, .3, .42, .45, .55, .7], kiri: [.05, .2, .42], kanan: [-.05, .2, .42], siku: [.6, -1, -.2], jari: [-.1, .1, 1], telapak: [0, 1, -.1] }, USAP = { ...TADAH, punggung: [.1, .22, .3, .32, .45, .5], kiri: [.05, .56, .26], kanan: [-.05, .56, .26], jari: [-.1, 1, .1], telapak: [0, .1, -1] };
    const wudu = (t, dt) => { hero.object.visible = false; for (const o of orang) o.p.object.visible = o.p === aku; aku.move(0, 0); aku.update(dt); const k = lunak(t, 1.1, 1.6) - lunak(t, 2.3, 2.7); bersikap(aku, TADAH, USAP, k, [keran[0], .2, keran[2] + .5], hadap); air.visible = true; if (Math.floor(t * 3) !== Math.floor((t - dt) * 3)) gemercik?.(); };
    const [ax, , az] = orang[0].di, pada = (kanan, maju, y) => [ax + kanan, LANTAI + y, az + maju], selesaiWudu = () => { air.visible = false; };
    const l = [
      ...lagi ? [] : [{ lama: 3.2, hitam: .3, lagu: .5, teks: ['layar', 'Kamu mengambil wudu.'], dari: [keran[0] - 1.95, 1.85, keran[2] + .75], ke: [keran[0] - 1.7, 1.8, keran[2] + .7], lihat: [keran[0], 1.36, keran[2] + .34], fov: [44, 40], tiap: wudu, akhir: selesaiWudu }],
      { lama: 3.6, hitam: .25, lagu: .5, teks: ['layar', jamaah ? `Salat ${nama} berjamaah dimulai.` : `Kamu salat ${nama} sendirian. Masjidnya sepi.`], dari: pada(2.3, 2.1, 1.75), ke: pada(1.9, 1.75, 1.65), lihat: pada(-.35, -.8, 1.12), fov: [48, 45], tiap: gerak([[0, 'tegak'], [.3, 'takbir'], [1.7, 'sedekap']]) },
      ...lagi ? [] : [{ lama: 3, lagu: .5, dari: pada(1.75, .55, 1.2), ke: pada(1.65, .3, 1.15), lihat: pada(-.1, -.4, .85), fov: [48, 46], tiap: gerak([[0, 'sedekap'], [.35, 'rukuk']]) }],
      { lama: 3.2, lagu: .5, dari: pada(2.35, .75, 1.35), ke: pada(2.15, .6, 1.2), lihat: pada(-.15, -.35, .25), fov: [44, 41], tiap: gerak([[-.1, 'sedekap'], [0, 'sujud']]) },
      ...lagi ? [] : [{ lama: 3.6, lagu: .5, dari: pada(-1.35, -1.75, 1.0), ke: pada(-1.2, -1.55, .95), lihat: pada(0, -.1, .62), fov: [42, 39], tiap: gerak([[0, 'duduk']], (w) => -.95 * (lunak(w, .5, 1.1) - lunak(w, 1.5, 2)) + .95 * (lunak(w, 2, 2.6) - lunak(w, 3.1, 3.5))) }],
      { lama: 4.2, lagu: .5, pudar: .4, teks: ['layar', doa], dari: pada(.85, -1.45, 1.0), ke: pada(.6, -1.2, .95), lihat: pada(0, -.05, .72), fov: [40, 36], tiap: gerak([[0, 'duduk'], [.15, 'doa']]) },
    ];
    for (const o of sembunyi) o.peran = true;
    try { await Promise.race([hangatkan([grup]), new Promise((r) => { setTimeout(r, 900); })]); await putar(l); } finally {
      for (const o of sembunyi) delete o.peran; for (const { p } of orang) buang(p); grup.removeFromParent(); for (const o of [pipa, putaran]) o.geometry.dispose(); pipa.material.dispose(); air.geometry.dispose(); air.material.dispose(); hero.object.visible = tampak; hero.position.copy(asal); hero.heading = arahAsal;
      if (jamaah || hypot(asal.x - T0[0], asal.z - T0[1]) < 12) { const [x, , z] = di(0, 3.1); hero.position.set(x, teras(x, z, 1) ?? 0, z); hero.heading = 0; }
    }
  }
  let azan = '';
  return {
    adegan,
    /** Waktu salat masuk selagi pemain tidak jauh dari masjid. */
    update(g, kabar) { const j = g.jam(), i = WAKTU.findIndex(([, a]) => j >= a && j < a + .25), k = i < 0 ? '' : `${g.s.hari}|${i}`; if (k && k !== azan) { azan = k; if (hypot(hero.position.x - T0[0], hero.position.z - T0[1]) < 95) kabar(`Azan ${WAKTU[i][0]} terdengar dari masjid`, 'biasa'); } },
    /** Pilihan di depan masjid, atau null kalau sedang tidak ada salat yang bisa dikerjakan. */
    pilihan(g) { const w = cocokSalat(g); if (!w) return null; return { aksi: w.jamaah ? `Salat ${w.nama} berjamaah` : `Salat ${w.nama}`, node: () => { const lagi = (g.s.salat?.total ?? 0) > 0; return { adegan: () => adegan({ ...w, lagi, doa: doaSalat(g) }), ...g.salat(w) }; } }; },
  };
}
