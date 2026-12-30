import * as THREE from 'three';
import { arahkan, genggam, raih } from './people.js';

// Badan pengendara sepeda. Klip kayuhnya dibuat untuk becak: setang, pedal, dan tapak kakinya lain, jadi lengan dan kaki dihitung lagi dari sepedanya sendiri.
// arah gagang dari tengah ke ujungnya, sisi kiri (kanan dicerminkan); jari: arah punggung tangan; telapak: muka telapaknya
const LURUS = { jari: [.1, -.5, 1], telapak: [0, -1, -.5] }, MEMANJANG = { jari: [.42, -.42, .8], telapak: [-.5, -.85, -.18] };
const GAGANG = { 'sepeda-jengki': MEMANJANG, 'sepeda-balap': MEMANJANG, 'sepeda-lipat': LURUS, 'sepeda-gunung': { ...LURUS, geser: [.03, -.016, 0] } };      // geser: letak pegangan dari titik yang tercatat di modelnya
const GENGGAM = [.75, 1.15, .8, .45], TELAPAK = .078, TEBAL = .034;      // jarak pergelangan ke gagang di sepanjang telapak, dan tebal telapak ditambah gagangnya
const SOL = .052, UJUNG = .143, DATAR_KAKI = .291;      // tinggi pangkal jari kaki di atas poros pedal; panjang dari mata kaki ke situ; miringnya waktu telapak rata
const SISI = [['Left', 1], ['Right', -1]];

/** Tumit terangkat waktu kaki menarik ke belakang, hampir rata waktu menekan di depan. maju, naik: letak pedal terhadap porosnya, -1..1. Radian, ujung kaki ke bawah. */
export const tekukKaki = (maju, naik) => .2 - .15 * maju + .05 * naik;

const P = new THREE.Vector3(), Q = new THREE.Vector3(), U = new THREE.Vector3(), N = new THREE.Vector3(), W = new THREE.Vector3(), O = new THREE.Vector3(), M = new THREE.Matrix4(), S = new THREE.Matrix4();
/** Letak tangan di gagang, disimpan di ruang setangnya supaya ikut berbelok. */
function pegangan(motor) {
  const steer = motor.setang[0], g = motor.bentuk.g, putar = steer.rotation.y; steer.rotation.y = 0; g.updateWorldMatrix(true, true); M.copy(steer.matrixWorld).invert().multiply(g.matrixWorld); const gaya = GAGANG[motor.nama] ?? LURUS, [gx, gy, gz] = gaya.geser ?? [0, 0, 0];
  const l = SISI.map(([, a], i) => { const arah = (v) => new THREE.Vector3(v[0] * a, v[1], v[2]).normalize().transformDirection(M); return { di: new THREE.Vector3(...motor.info.grips[i]).add(P.set(gx * a, gy, gz)).applyMatrix4(M), jari: arah(gaya.jari), telapak: arah(gaya.telapak) }; }); steer.rotation.y = putar; g.updateWorldMatrix(true, true); return l;
}

const jariTangan = (orang) => { const l = []; orang.object.traverse((b) => { if (/Hand(Index|Middle|Ring|Pinky|Thumb)\d$/.test(b.name)) l.push([b, b.quaternion.clone()]); }); return l; };
/** Turun dari sepeda: jarinya dibuka lagi, karena animasi hanya menulis tulang yang angkanya berubah. */
export function lepasKayuh(orang) { for (const [b, q] of orang.kayuhan?.jari ?? []) b.quaternion.copy(q); orang.kayuhan = null; }

/** Tempelkan tangan ke gagang dan telapak kaki ke pedal sepedanya. Dipanggil sesudah klipnya jalan, tiap gambar. */
export function kayuhRapi(orang, motor) {
  const e = orang.kayuhan?.nama === motor.nama && orang.kayuhan.motor === motor ? orang.kayuhan : (orang.kayuhan = { motor, nama: motor.nama, tangan: pegangan(motor), jari: jariTangan(orang) }), o = orang.object, s = o.scale.y || 1, steer = motor.setang[0];
  motor.object.updateWorldMatrix(true, true); o.updateWorldMatrix(true, false); S.copy(o.matrixWorld).invert(); M.multiplyMatrices(S, steer.matrixWorld);
  for (const [i, [sisi, a]] of SISI.entries()) {
    const h = e.tangan[i]; U.copy(h.jari).transformDirection(M); N.copy(h.telapak).transformDirection(M); N.addScaledVector(U, -N.dot(U)).normalize(); P.copy(h.di).applyMatrix4(M).addScaledVector(U, -TELAPAK).addScaledVector(N, -TEBAL / s);
    raih(orang, sisi, P.toArray(), [a * .42, -1, -.25]); genggam(orang, sisi, U.toArray(), N.toArray(), GENGGAM, .7);
    const pedal = motor.injakan[i], poros = motor.pedal, lengan = motor.info.pedal; pedal.getWorldPosition(Q); poros.getWorldPosition(O); Q.applyMatrix4(S); O.applyMatrix4(S); W.copy(Q).sub(O).multiplyScalar(s / lengan);
    const napak = i ? 0 : motor.napak, t = tekukKaki(W.z, W.y); pedal.rotation.x = -poros.rotation.x + t * (1 - napak); Q.x = a * motor.info.feet[0][0] / s; Q.y += SOL / s;
    if (napak) { O.set(motor.object.position.x, motor.object.position.y, motor.object.position.z).applyMatrix4(S); W.set(.27 / s, O.y + SOL * .75 / s, O.z + .02); Q.lerp(W, napak); Q.y += Math.sin(napak * Math.PI) * .05; }      // berhenti: kaki kiri turun ke jalan, tumitnya terangkat
    const m = t + (.42 - t) * napak + DATAR_KAKI; U.set(a * .1, -Math.sin(m), Math.cos(m)).normalize(); Q.addScaledVector(U, -UJUNG);
    raih(orang, sisi, Q.toArray(), [a * .16, .25, 1], ['UpLeg', 'Leg', 'Foot']); arahkan(orang, `${sisi}Foot`, `${sisi}ToeBase`, U.toArray());
  }
}
