import { AnimationMixer, Bone, Matrix4, Quaternion, Vector3 } from 'three';

// Tas belanja dan karung menyatu dengan tangan di modelnya, jadi dulu ikut miring dan melayang begitu tangannya diangkat.
// Di sini bagian itu dipindah ke tulang sendiri yang selalu menggantung tegak dari tangan, atau berdiri di lantai kalau tangannya dipakai.
export const PUNYA_BAWAAN = ['ibu-belanja', 'bapak-kuli'];
const G = new Vector3(), P = new Vector3(), U = new Vector3(), Q = new Quaternion(), A = new Quaternion(), S = new Vector3(), M = new Matrix4();

/** Tulang di bawah tangan yang putarannya tidak ikut tangan. tas: { pegang, putar, bawah, sisi } diukur waktu orangnya berdiri santai. taruh: diletakkan di lantai di samping kakinya. */
export class TulangTas extends Bone {
  constructor() { super(); this.tas = null; this.taruh = false; }
  copy(asal, dalam) { super.copy(asal, dalam); this.tas = asal.tas; return this; }
  updateMatrixWorld(paksa) {
    const t = this.tas, tangan = this.parent; if (!t || !tangan) return super.updateMatrixWorld(paksa); let akar = tangan; while (akar.isBone && akar.parent) akar = akar.parent;
    akar.matrixWorld.decompose(P, Q, S); const bawah = t.bawah * S.y;
    if (this.taruh) G.set(t.sisi * .36, 0, .1).multiply(S).applyQuaternion(Q).add(P).y += bawah; else { G.copy(t.pegang).applyMatrix4(tangan.matrixWorld); G.y = Math.max(G.y, P.y + bawah); }
    if (this.taruh === 'simpan' || this.taruh && t.kecil) S.multiplyScalar(.001);      // kantong plastiknya masuk ke tas yang besar
    M.compose(G, A.copy(Q).multiply(t.putar), S); this.matrix.copy(tangan.matrixWorld).invert().multiply(M); this.matrix.decompose(this.position, this.quaternion, this.scale); super.updateMatrixWorld(true);
  }
}
/** Titik yang sepenuhnya milik satu tangan dan tidak tersambung ke kulitnya: itulah barang bawaannya. */
function titikBawaan(g, nomor) {
  const p = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight, n = p.count, u = Uint32Array.from({ length: n }, (_, i) => i), r = (i) => { while (u[i] !== i) i = u[i] = u[u[i]]; return i; }, sama = new Map();
  for (let i = 0; i < n; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 1e4)).join(); if (sama.has(k)) u[r(i)] = r(sama.get(k)); else sama.set(k, i); } for (let i = 0; i < g.index.count; i += 3) { const a = r(g.index.getX(i)); u[r(g.index.getX(i + 1))] = a; u[r(g.index.getX(i + 2))] = r(a); }
  const lain = new Set(); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) if (W.getComponent(i, k) > .02 && J.getComponent(i, k) !== nomor) lain.add(r(i)); const l = []; for (let i = 0; i < n; i++) if (!lain.has(r(i))) l.push(i); return l;
}
/** Pasang tulang tas di karakter yang baru dimuat. diam: klip berdirinya. */
export function gantungBawaan(gltf, diam) {
  let m; gltf.scene.traverse((o) => { if (o.isSkinnedMesh && !m) m = o; }); if (!m || !diam) return; const sk = m.skeleton, akar = gltf.scene, mixer = new AnimationMixer(akar);
  for (const sisi of ['Left', 'Right']) {
    const n = sk.bones.findIndex((b) => b.name === `${sisi}Hand`), jari = sk.bones.findIndex((b) => b.name === `${sisi}HandMiddle1`); if (n < 0 || jari < 0) continue; const isi = titikBawaan(m.geometry, n); if (isi.length < 30) continue; const tangan = sk.bones[n];
    // pegangannya di pangkal jari, diukur di pose modelnya; tegaknya diukur waktu berdiri santai
    const pegang = new Vector3().setFromMatrixPosition(M.copy(sk.boneInverses[jari]).invert()), lokal = pegang.clone().applyMatrix4(sk.boneInverses[n]); mixer.clipAction(diam).play(); mixer.setTime(0); akar.updateMatrixWorld(true);
    M.multiplyMatrices(tangan.matrixWorld, sk.boneInverses[n]).decompose(P, Q, S); const putar = Q.clone(); mixer.stopAllAction(); let bawah = 0; const p = m.geometry.attributes.position; for (const i of isi) bawah = Math.max(bawah, -U.fromBufferAttribute(p, i).sub(pegang).applyQuaternion(putar).y);
    const t = new TulangTas(); t.name = `${sisi}Tas`; t.tas = { pegang: lokal, putar, bawah, sisi: sisi === 'Left' ? 1 : -1 }; tangan.add(t); sk.bones.push(t); sk.boneInverses.push(new Matrix4().makeTranslation(-pegang.x, -pegang.y, -pegang.z));
    const J = m.geometry.attributes.skinIndex, W = m.geometry.attributes.skinWeight; for (const i of isi) { J.setXYZW(i, sk.bones.length - 1, 0, 0, 0); W.setXYZW(i, 1, 0, 0, 0); }
  }
  const dua = sk.bones.filter((b) => b.tas); if (dua.length > 1) dua[0].tas.kecil = true;
  sk.boneMatrices = null; sk.init(); akar.updateMatrixWorld(true);
}
/** Kedua tangan orang ini sedang dipakai, jadi bawaannya diletakkan di lantai. ya: 'simpan' untuk menyembunyikannya, misalnya di rumahnya sendiri. */
export function taruhBawaan(p, ya) { p.tasnya ??= (() => { const l = []; p.object.traverse((o) => { if (o.isBone && o.tas) l.push(o); }); return l; })(); for (const t of p.tasnya) t.taruh = ya; }
