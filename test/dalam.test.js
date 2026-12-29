import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { buatDalam } from '../src/dalam.js';

test('di dalam rumah: kota tidak digambar, memorinya dilepas, lalu dikirim lagi waktu keluar', async () => {
  const scene = new THREE.Scene(), peta = () => new THREE.Texture(), benda = (x, map) => { const m = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ map })); m.position.x = x; scene.add(m); return m; };
  const bersama = peta(), jalan = benda(0, peta()), rumah = benda(0, bersama), kamar = benda(300, bersama), lampu = new THREE.PointLight(); scene.add(lampu); const buang = new Set(), dengar = (o) => { const f = () => { buang.add(o); o.removeEventListener('dispose', f); }; o.addEventListener('dispose', f); };
  const kirim = (o) => { buang.delete(o); if (!o._listeners?.dispose?.length) dengar(o); }; for (const m of [jalan, rumah, kamar]) { kirim(m.geometry); kirim(m.material.map); }
  const renderer = { initTexture: kirim, shadowMap: {}, render: () => { for (const o of scene.children) if (o.geometry) kirim(o.geometry); } }, pusat = new THREE.Vector3(301, 0, 0), dalam = buatDalam({ renderer, scene, camera: null, pusat: () => pusat, sasaran: (f) => f() });
  dalam.masuk(); assert.ok(buang.has(jalan.geometry) && buang.has(jalan.material.map) && buang.has(rumah.geometry)); assert.ok(!buang.has(kamar.geometry) && !buang.has(bersama));
  const baru = benda(0, peta()); let isi; dalam.gambar(true, () => { isi = scene.children; }); assert.deepEqual(isi, [kamar, lampu, baru]); assert.equal(scene.children.length, 5);
  pusat.x = 0; await dalam.keluar(); assert.equal(buang.size, 0); assert.equal(dalam.dilepas, 0); dalam.gambar(false, () => { isi = scene.children; }); assert.equal(isi.length, 5);
});
