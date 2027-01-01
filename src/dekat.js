import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { Character } from '../vendor/character-3d/character.js';
import { gerakkan } from './gerak.js';
import { rinci } from './mutu.js';
import { HP } from './perangkat.js';
import { rincikanBahan, WARNA_BAJU } from './orang-nyata.js';
import { pose } from './people.js';

// Orang lewat dicetak kasar supaya ratusan orang tetap ringan, dan dari dekat mukanya hancur.
// Karena itu yang dekat pemain digantikan tubuh utuh: bentuk, gambar, dan gerak yang sama dengan warga.
const RAPAT = 7.5, TAMBAHAN = HP ? 2 : 4;      // meter dari kamera; yang sedekat ini tetap utuh walaupun jatah tingkat grafiknya habis, paling banyak sekian orang lagi
const JARAK = 10, LEPAS = 1.5, PER_RUPA = HP ? 1 : 2;
const GERAK = ['Idle', 'Walk', 'Run', 'SitDown', 'SitIdle', 'StandUp', 'Punch', 'PunchUpper', 'Kick', 'HitReact', 'Fall', 'GetUp', 'HandsUp'];      // dari Punch ke belakang: kalau dia ikut berkelahi
const PONSEL = new THREE.BoxGeometry(.075, .15, .01), HITAM = new THREE.MeshStandardMaterial({ color: '#16181b', roughness: .3 });      // ponsel orang yang sedang merekam

export function buatDekat(scene) {
  const kolam = new Map(), calon = [], asli = new Map(), halus = new Map();      // halus: rupa ke { asal, l } yang dipakai di Ultra
  const semua = () => [...kolam.values(), ...[...halus.values()].map((h) => h.l)], tubuhUntuk = (rupa) => (rinci.nyata && halus.get(rupa)) || { asal: asli.get(rupa), l: kolam.get(rupa) };
  /** Salin satu orang. Bentuk, bahan, dan gambarnya dipakai bersama; hanya tulangnya yang baru. */
  function salin(asal) {
    const b = new Character({ scene: SkeletonUtils.clone(asal.object.children.find((c) => c.getObjectByName('Hips'))), animations: asal.clips.filter((c) => GERAK.includes(c.name)) });
    b.hips = asal.hips; b.object.traverse((m) => { if (m.isMesh && m.material.userData?.baju) { m.material = rincikanBahan(m.material.clone()); b.baju = m.material.userData.baju; } });      // bajunya bisa berganti warna sendiri
    b.object.visible = false; b.o = null; b.telepon = new THREE.Mesh(PONSEL, HITAM); b.telepon.position.set(-.1, 1.56, .36); b.telepon.visible = false; b.object.add(b.telepon); if (HP) b.object.traverse((m) => { if (m.isMesh && /Teeth/.test(m.name)) m.visible = false; }); scene.add(b.object); return b;
  }
  const lepas = (b) => { if (b.o) b.o.fase = b.phase * 8 % 8; b.o = null; b.object.visible = false; if (b.state !== 'free') b.state = 'free'; };
  function pakai(b, o) {
    b.o = o; if (b.baju) b.baju.value = o.baju ?? WARNA_BAJU[0]; b.object.visible = true; b.phase = o.fase / 8; b.speed = 0; b.geser = null; b.position.set(0, 0, 0); b.heading = 0;
    if (o.diam && o.gaya === 10) { b.sit({ position: b.position.clone(), heading: 0 }); for (let i = 0; i < 90 && b.state !== 'sitting'; i++) b.update(.1); b.geser = b.position.clone(); } else for (let i = 0; i < 8; i++) langkah(b, o, .05);
  }
  function langkah(b, o, dt) {
    const v = o.jalan ? o.v / o.skala : 0; if (b.state === 'free') { b.move(v ? Math.sin(o.h) * Math.min(1, v / b.pace.walk) : 0, v ? Math.cos(o.h) * Math.min(1, v / b.pace.walk) : 0); b.heading = o.h; } gerakkan(b, dt);
  }
  return {
    /** Daftarkan satu rupa. Dipanggil sekali per tubuh supaya pemanggil bisa memberi jeda. Mengembalikan false kalau sudah cukup. */
    tambah(rupa, asal) { if (asli.has(rupa) && asli.get(rupa) !== asal) { for (const b of kolam.get(rupa)) { if (b.o) b.o.tubuh = null; lepas(b); b.object.removeFromParent(); } kolam.set(rupa, []); } asli.set(rupa, asal);      // rupa barunya datang: tubuh sementaranya diganti
      const l = kolam.get(rupa) ?? kolam.set(rupa, []).get(rupa); if (l.length >= PER_RUPA) return false; l.push(salin(asal)); return true; },
    /** Salinan yang lebih halus untuk rupa yang sama, hanya dipakai di Ultra. Yang sedang terlihat dibiarkan sampai menjauh, supaya wajahnya tidak berganti di depan pemain. */
    haluskan(rupa, asal) { halus.set(rupa, { asal, l: [salin(asal)] }); return halus.get(rupa).l[0].object; },
    /** Orang ini cukup dekat? Kalau ya, ikut antre untuk tubuh utuh dan digambar di `selesai`. */
    antre(o, d, y) { if (!kolam.has(o.rupa) || d > JARAK * rinci.jarak + (o.tubuh ? LEPAS : 0)) return false; calon.push([o, d - (o.tubuh ? 1.5 : 0), y]); return true; },
    /** Bagikan tubuh ke yang terdekat; sisanya digambar dari cetakan lewat `kasar(o, y)`. */
    selesai(dt, kasar) {
      calon.sort((a, b) => a[1] - b[1]); const dapat = new Set(calon.filter((c, i) => i < rinci.orang || i < rinci.orang + TAMBAHAN && c[1] < RAPAT).map((c) => c[0])); let baru = false;
      for (const l of semua()) for (const b of l) if (b.o && !dapat.has(b.o)) { b.o.tubuh = null; lepas(b); }
      for (const [o, , y] of calon) {
        if (dapat.has(o) && !o.tubuh) { const { asal, l } = tubuhUntuk(o.rupa); let b = l.find((q) => !q.o); if (!b && !baru && l.length < rinci.orang + TAMBAHAN) { baru = true; l.push(b = salin(asal)); }      // beberapa orang serupa berdekatan: tambah satu tubuh, paling banyak satu per gambar
          if (b) { o.tubuh = b; pakai(b, o); } }
        const b = o.tubuh; if (!b) { kasar(o, y); continue; }
        if (b.state === 'free') langkah(b, o, dt); else b.update(dt);
        const g = b.geser, c = Math.cos(o.h), s = Math.sin(o.h), k = o.skala; b.object.scale.setScalar(k); b.heading = o.h; b.position.set(o.x + (g ? (g.x * c + g.z * s) * k : 0), y, o.z + (g ? (g.z * c - g.x * s) * k : 0));
        if (o.rekam > 0) pose(b, 'rekam'); else if (o.diam && o.gaya === 9) pose(b, 'ponsel'); b.telepon.visible = o.rekam > 0;
      }
      calon.length = 0;
    },
    /** Tubuh orang ini dipinjam laga.js, supaya yang berkelahi tetap orang yang sama. null kalau dia tidak punya tubuh utuh atau gerakannya kurang. */
    pinjam(o) { const b = o.tubuh; if (!b?.actions.Punch || !b.actions.HitReact || !b.actions.Fall) return null; for (const l of semua()) { const i = l.indexOf(b); if (i >= 0) { l.splice(i, 1); b.kandang = l; } } b.o = o.tubuh = null; b.telepon.visible = false; b.state = 'free'; return b; },
    kembalikan(b) { lepas(b); b.laga = null; if (semua().includes(b.kandang)) b.kandang.push(b); else b.object.removeFromParent(); },
    get dipakai() { return semua().flat().filter((b) => b.o); },
  };
}
