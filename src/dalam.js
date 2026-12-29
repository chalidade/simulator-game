import * as THREE from 'three';

// Selagi pemain di dalam ruangan yang letaknya jauh dari kota (rumah di x 300), kota tidak digambar dan memorinya di kartu
// grafis dilepas. Data aslinya tetap ada, jadi waktu keluar tinggal dikirim lagi, tanpa mengunduh. Berlaku untuk ruangan apa saja:
//   dalam.gambar(ya, kerja)   ya = kamera sedang di ruangan; `kerja` menggambar tanpa kota
//   dalam.masuk()             panggil di balik layar gelap, sesudah pemain dipindah ke ruangannya
//   await dalam.keluar()      panggil di balik layar gelap, sebelum layarnya terang lagi

const jeda = () => new Promise((r) => { setTimeout(r, 0); });
const DEKAT = 40;
const terkirim = (o) => !!o._listeners?.dispose?.length;      // three.js mendengarkan `dispose` hanya untuk yang sudah dikirim ke kartu grafis
/** Bentuk dan gambar yang dipakai benda-benda ini. */
export function isiKartu(akar) {
  const bentuk = new Map(), gambar = new Set();
  for (const a of akar) a.traverse((o) => { if (!o.geometry) return; if (!bentuk.has(o.geometry)) bentuk.set(o.geometry, o); for (const m of [o.material].flat()) if (m) for (const t of Object.values(m)) if (t?.isTexture && !t.isRenderTargetTexture && !t.isVideoTexture) gambar.add(t); });
  return { bentuk, gambar };
}

/** @param pusat () => letak yang sedang dilihat: pemain, atau pusat adegan, @param sasaran(kerja) menjalankan kerja dengan sasaran gambar yang dipakai waktu bermain */
export function buatDalam({ renderer, scene, camera, pusat, sasaran }) {
  let kota = new Set(), bentuk = [], gambar = [], sibuk = null;
  const dekat = (o) => { const p = pusat(); return o.userData.ruangan || Math.hypot(o.position.x - p.x, o.position.z - p.z) < DEKAT; }, cahaya = (o) => o.isLight || o.name === 'sasaran-cahaya';
  const pilih = () => scene.children.filter((o) => cahaya(o) || !kota.has(o) || dekat(o));
  const catat = () => { if (!kota.size) kota = new Set(scene.children.filter((o) => !cahaya(o) && !dekat(o) && !o.children.some(dekat))); };
  const dengan = (isi, kerja) => { const semua = scene.children; scene.children = isi; try { return kerja(); } finally { scene.children = semua; } };
  return {
    get dilepas() { return bentuk.length + gambar.length; },
    /** Gambar tanpa kota bila `ya`. Yang baru ditambahkan ke adegan sesudah masuk, atau yang di dekat pemain, tetap digambar. */
    gambar(ya, kerja) { if (!ya) { if (!bentuk.length && !gambar.length) kota.clear(); return kerja(); } catat(); return dengan(pilih(), kerja); },
    masuk() {
      if (bentuk.length || gambar.length || sibuk) return; kota.clear(); catat(); const luar = isiKartu([...kota]), pakai = isiKartu(scene.children.filter((o) => !kota.has(o)));
      for (const [g, o] of luar.bentuk) if (!pakai.bentuk.has(g) && terkirim(g)) { bentuk.push([g, o]); g.dispose(); }
      for (const t of luar.gambar) if (!pakai.gambar.has(t) && terkirim(t)) { gambar.push(t); t.dispose(); }
    },
    /** Kirim lagi sedikit demi sedikit. Yang sudah dibuang bagian lain sementara itu dilewati. */
    keluar() {
      if (sibuk) return sibuk; if (!bentuk.length && !gambar.length) return Promise.resolve();
      return sibuk = (async () => {
        const masih = (o) => { while (o.parent) o = o.parent; return o === scene; }, ada = isiKartu(scene.children).gambar; let t0 = performance.now(); const napas = async () => { if (performance.now() - t0 > 24) { await jeda(); t0 = performance.now(); } };
        for (const t of gambar) if (ada.has(t) && !terkirim(t)) { renderer.initTexture(t); await napas(); }
        const lampu = scene.children.filter(cahaya), l = bentuk.filter(([g, o]) => o.geometry === g && !terkirim(g) && masih(o) && !o.isSkinnedMesh);
        for (let i = 0; i < l.length; i += 12) {
          const benda = l.slice(i, i + 12).map(([, o]) => Object.create(o, { parent: { value: null, writable: true }, children: { value: [] }, visible: { value: true }, frustumCulled: { value: false }, castShadow: { value: false }, matrixWorldAutoUpdate: { value: false }, matrixAutoUpdate: { value: false }, layers: { value: new THREE.Layers() }, updateMatrixWorld: { value() {} } }));
          const latar = scene.background, bayang = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false; dengan([...lampu, ...benda], () => sasaran(() => renderer.render(scene, camera))); scene.background = latar; renderer.shadowMap.needsUpdate = bayang; await napas();
        }
        bentuk = []; gambar = []; kota.clear(); sibuk = null;
      })();
    },
  };
}
