import * as THREE from 'three';
import { FONT, makeCanvas, texture } from './bahan.js';
import { Motor } from './motor.js';
import { isian } from './props.js';

// Quest `motor`: empat motor curian di trotoar Tepi kali. Pelat nomornya sudah dilepas, dan di salah satunya masih ada stiker sekolah.
/** [model, warna cat, x, z, arah]. Berjajar menghadap jalan, membelakangi pagar kali. */
export const MOTOR_MURAH = [['motor-matic', '#e9e7e0', -99.5, -115.7, .16], ['motor-bebek-harian', '#3c5878', -98.5, -115.75, .06], ['motor-matic-ramping', '#c8473a', -97.5, -115.7, .1], ['motor-trail', '#3f7f86', -96.5, -115.75, -.06]];
const BERSTIKER = 0, { hypot, min } = Math;

function gambarStiker() {
  const [c, g] = makeCanvas(256, 160); g.fillStyle = '#f7f4e8'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#c4242b'; g.fillRect(0, 0, 256, 44); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `bold 30px ${FONT}`; g.fillText('SD KAMPUNG', 128, 32); g.fillStyle = '#1f3f7a'; g.font = `bold 34px ${FONT}`; g.fillText('KELAS 2B', 128, 92); g.font = `22px ${FONT}`; g.fillText('Punya Dimas', 128, 132); return texture(c);
}

/** @param alat { scene, props, hero, halang(kotak, ya), hangatkan([benda]) } */
export function buatMotorMurah({ scene, props, hero, halang, hangatkan }) {
  const grup = new THREE.Group(), kotak = MOTOR_MURAH.map(([, , x, z]) => ({ x0: x - .3, x1: x + .3, z0: z - .9, z1: z + .9, h: 1.1 })), pusat = MOTOR_MURAH.reduce((a, m) => [a[0] + m[2] / 4, a[1] + m[3] / 4], [0, 0]); let motor = null; const stiker = new THREE.Mesh(new THREE.PlaneGeometry(.13, .082)); grup.visible = false; scene.add(grup);
  /** Stikernya menempel di badan motor, di sisi yang menghadap pemain. */
  function tempel() {
    const m = motor[BERSTIKER], [, , x, z, h] = MOTOR_MURAH[BERSTIKER], maju = new THREE.Vector3(Math.sin(h), 0, Math.cos(h)), ray = new THREE.Raycaster(); m.object.updateMatrixWorld(true);
    // dari samping kiri barisan: bodi belakang di bawah jok, yang tidak tertutup motor sebelahnya
    const luar = new THREE.Vector3(-Math.cos(h), 0, Math.sin(h)); for (const [mundur, y] of [[.42, .68], [.5, .72], [.35, .64], [.55, .66], [.3, .7]]) { ray.set(new THREE.Vector3(x, y, z).addScaledVector(maju, -mundur).addScaledVector(luar, 1.2), luar.clone().negate()); const k = ray.intersectObject(m.object, true).find((q) => q.object.visible); if (!k) continue; const n = k.face.normal.clone().transformDirection(k.object.matrixWorld); if (n.dot(luar) < .8) continue; stiker.position.copy(k.point).addScaledVector(n, .008); stiker.lookAt(stiker.position.clone().add(n)); stiker.visible = true; return; }
    stiker.visible = false;
  }
  function pasang() {
    for (const [i, m] of motor.entries()) { m.segarkan(); m.object.visible = true; m.taruh(...MOTOR_MURAH[i].slice(2)); m.object.traverse((o) => { if (o.isMesh && isian(o.material) === 'pelat') o.visible = false; }); } tempel();
  }
  function siapkan() {
    if (!motor) { motor = MOTOR_MURAH.map(([nama, warna]) => { const m = new Motor(props, [nama, warna]); grup.add(m.object); return m; }); stiker.material = new THREE.MeshStandardMaterial({ map: gambarStiker(), roughness: .5 }); grup.add(stiker); hangatkan?.([grup]); }
    pasang();
  }
  const kurang = () => motor.some((m) => m.nama !== m.ingin[0] && props.rakitan[m.ingin[0]]);
  return {
    grup, get ada() { return grup.visible; }, get motor() { return motor ?? []; }, stiker,
    tampil(ya) { if (ya && (!grup.visible || kurang())) siapkan(); if (ya === grup.visible) return; grup.visible = ya; for (const b of kotak) halang(b, ya); },
    jarak: (x, z) => hypot(x - pusat[0], z - pusat[1]),
    /** Pembuka: kamera menyusuri keempat motornya, lalu berhenti di stikernya. */
    adegan() {
      const [x, y, z] = stiker.position.toArray(), a = MOTOR_MURAH[0][2], b = MOTOR_MURAH.at(-1)[2], teks = (t) => ['layar', t], daftar = [{ lama: 3.4, pusat: [pusat[0], 0, pusat[1]], dari: [b + 1.7, 1.95, -111.7], ke: [b + .5, 1.75, -112.0], lihat: [min(a, b) + 1.6, .78, -115.4], fov: [52, 48], tiap() { hero.object.visible = false; }, akhir() { hero.object.visible = true; }, teks: teks('Empat motor. Tidak ada satu pun yang punya pelat nomor.') }];
      if (stiker.visible) daftar.push({ lama: 2.8, pusat: [pusat[0], 0, pusat[1]], dari: [x - 1.15, y + .4, z + .75], ke: [x - .75, y + .22, z + .4], lihat: [x, y, z], fov: [36, 32], teks: teks('Di motor putih masih ada stiker sekolah anak pemiliknya.') }); return daftar;
    },
  };
}
