import * as THREE from 'three';
import { FONT, bahanFoto, makeCanvas, texture } from './bahan.js';
import { GAMBAR, gantung, lemariArsip } from './isi-ruang.js';
import { jamDinding } from './isi-rumah.js';
import { taruhPerabot } from './kamar-kos.js';
import { condongkan, genggam, raih } from './people.js';

// Misi "Bongkar markas pinjol": pemain duduk di ruang pengawas, membuka laptopnya, lalu menyalin, menghapus, atau menjual data peminjam.
// Isi layarnya digambar mengikuti gerak tangannya, dan pengawasnya lewat di balik kaca.
const { sin, cos, PI, min, max, floor } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), halus = (a, b, t) => THREE.MathUtils.smoothstep(t, a, b), campur = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const NAMA = ['Dodi P.', 'Suminah', 'Anton W.', 'Lastri', 'Yusuf B.', 'Mira A.', 'Pak Karyo', 'Nining', 'Ucup S.', 'Rahma', 'Tono', 'Erna D.'], JUMLAH = 41208, titik = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const SANDI = 9;

/** @param pilihan 'salin' | 'hapus' | 'jual'; T(ke) kalimat untuk potongan itu */
export function mainkanData(pilihan, { L, salin, letak, duduk, ruang, taruh, kotak, cat, hero, warga, rasa, T }) {
  const [s, g] = ruang(5.4, 5.6, '#d8d4c6', '#8f8a80', -1.6, 'kantor'), kayu = bahanFoto('wood', '#6b4a30'), gelap = cat('#23262b', { roughness: .35, metalness: .3 }), abu = cat('#aeb4b9', { roughness: .3, metalness: .6 }); L().jam = 15; L().redup = .9;
  // meja pengawas, dan kaca ke lorong di depannya
  kotak(g, 1.7, .05, .72, kayu, 0, .735, .2); for (const x of [-.8, .8]) kotak(g, .05, .71, .64, kayu, x, .355, .2); kotak(g, 1.55, .45, .03, kayu, 0, .48, .5); kotak(g, .46, .06, .44, gelap, 0, .43, -.58); kotak(g, .44, .55, .05, gelap, 0, .8, -.84); kotak(g, .06, .4, .06, gelap, 0, .2, -.58); kotak(g, .5, .04, .06, gelap, 0, .03, -.58); kotak(g, .06, .04, .5, gelap, 0, .03, -.58);
  kotak(g, 5.4, .95, .06, cat('#d9d3c2'), 0, .475, 1.25); kotak(g, 5.4, .08, .08, gelap, 0, .97, 1.25); kotak(g, 5.4, .08, .08, gelap, 0, 2.2, 1.25); kotak(g, 5.4, .62, .06, cat('#d9d3c2'), 0, 2.52, 1.25); for (const x of [-1.8, 0, 1.8]) kotak(g, .05, 1.2, .06, gelap, x, 1.58, 1.25); kotak(g, 5.4, 1.2, .01, cat('#9db7c0', { transparent: true, opacity: .16, roughness: .05 }), 0, 1.58, 1.25).castShadow = false;
  for (let i = 0; i < 3; i++) { kotak(g, .7, 1.9, .5, cat('#7f8d84', { roughness: .5, metalness: .3 }), -2.3 + i * .74, .95, -2.5); for (const y of [.3, .75, 1.2, 1.62]) kotak(g, .6, .36, .02, cat('#6c7a72', { roughness: .5 }), -2.3 + i * .74, y, -2.24); }
  const kertas = (x, z, r, w = '#fbfaf4') => kotak(g, .2, .004, .28, cat(w), x, .764, z, r); kertas(-.55, .1, .2); kertas(-.52, .13, -.1, '#f3d9dc'); kertas(.56, .22, .15); taruh(g, new THREE.CylinderGeometry(.04, .034, .1, 20), cat('#a8283a', { roughness: .3 }), .5, .81, -.03);

  for (const z of [-.75, -.27]) lemariArsip(g, -2.38, z, PI / 2); gantung(g, 'grafik', 1.3, .8, -2.69, 1.75, .5, PI / 2, GAMBAR.grafik, '#c3c9cd'); jamDinding(g, -2.67, 2.2, -.55, 15, PI / 2); taruhPerabot(g, 'lidah-mertua', -2.35, 0, .75, .5, 1);
  // laptop
  const lap = new THREE.Group(); lap.position.set(0, .762, .06); g.add(lap); kotak(lap, .36, .016, .24, abu, 0, .008, 0); for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) kotak(lap, .024, .004, .02, gelap, -.142 + k * .0284, .018, .072 - r * .027); kotak(lap, .1, .002, .055, cat('#9aa0a6'), 0, .0165, -.08);
  const tutup = new THREE.Group(); tutup.position.set(0, .016, .118); lap.add(tutup); kotak(tutup, .36, .235, .01, abu, 0, .118, 0); const [c, x] = makeCanvas(640, 400), gambar = texture(c), layar = new THREE.Mesh(new THREE.PlaneGeometry(.335, .21), new THREE.MeshBasicMaterial({ map: gambar })); layar.position.set(0, .12, -.0065); layar.rotation.y = PI; tutup.add(layar);
  const sinar = new THREE.PointLight('#a9d3ff', 0, 1.6, 1.4), alarm = new THREE.PointLight('#ff2a20', 0, 9, .9); sinar.position.set(0, 1.0, -.12); alarm.position.set(1.2, 2.5, .2); const lorong = new THREE.PointLight('#fff3d6', 7, 6, 1.1); lorong.position.set(.4, 2.5, 2.0); s.add(sinar, alarm, lorong);
  const flash = new THREE.Group(); kotak(flash, .045, .011, .019, cat('#c8322a', { roughness: .4 }), -.012, 0, 0); kotak(flash, .018, .006, .013, abu, .019, 0, 0); const kedip = kotak(flash, .006, .003, .006, new THREE.MeshBasicMaterial({ color: '#49ff7a' }), -.024, .007, 0); g.add(flash); flash.visible = pilihan === 'salin';

  const p = salin(hero, s), penjaga = warga.kantoran?.clips ? salin(warga.kantoran, s) : null; duduk(p, 0, -.58, 0); if (penjaga) letak(penjaga, -3.2, 1.95, PI / 2);
  let tahap = 0, u = 0, t = 0, dulu = '';
  /** Isi layar menurut tahapnya. Hanya digambar lagi kalau berubah. */
  function lukis() {
    const proses = tahap === 3 ? min(.97, u / 5.2) : tahap > 3 ? 1 : 0, ketik = tahap === 1 ? min(SANDI, floor(u / .17)) : 0, daftar = tahap > 1 || tahap === 1 && u > 2.1, geser = tahap === 1 ? floor(max(0, u - 2.4) * 5) : 12, hilang = pilihan === 'hapus' && tahap > 1 ? tahap === 2 ? floor(max(0, u - 1.5) * 6) : 99 : 0, nyala = tahap > 3 && u > .7 && floor(u * 3) % 2 === 0, k = [tahap, ketik, daftar, geser, hilang, floor(proses * 60), nyala, tahap === 2 && floor(u * 2)].join(); if (k === dulu) return; dulu = k;
    const kata = (q, a, b, ukuran, warna, rata = 'left', lebar) => { x.font = `${ukuran}px ${FONT}`; x.fillStyle = warna; x.textAlign = rata; x.fillText(q, a, b, lebar); }; x.fillStyle = '#eef2f5'; x.fillRect(0, 0, 640, 400);
    if (!daftar) { x.fillStyle = '#a8283a'; x.fillRect(0, 0, 640, 400); kata('SENYUMCASH', 320, 110, 56, '#fff', 'center'); kata('Nomor staf: 001', 320, 168, 26, '#ffd7d7', 'center'); x.fillStyle = '#fff'; x.fillRect(170, 200, 300, 54); kata('•'.repeat(ketik) || 'sandi', 190, 240, ketik ? 40 : 26, ketik ? '#1b1b2a' : '#9a9aa6'); x.fillStyle = ketik === SANDI ? '#ffd23f' : '#c9566a'; x.fillRect(230, 276, 180, 50); kata('Masuk', 320, 311, 28, ketik === SANDI ? '#1b1b2a' : '#f0c4cc', 'center'); }
    else {
      x.fillStyle = '#a8283a'; x.fillRect(0, 0, 640, 54); kata('DATA PEMINJAM', 20, 38, 30, '#fff'); kata(titik(hilang ? max(0, JUMLAH - hilang * 6868) : JUMLAH), 620, 38, 30, '#ffd23f', 'right');
      for (let i = 0; i < 7; i++) { if (i < hilang) continue; const y = 64 + i * 48, n = (i + geser) % NAMA.length; x.fillStyle = pilihan === 'hapus' && tahap === 2 ? '#ffd9d9' : i % 2 ? '#fff' : '#e2e8ee'; x.fillRect(10, y, 620, 44); x.fillStyle = ['#d8a07a', '#b97f5a', '#e2b48f'][n % 3]; x.beginPath(); x.arc(36, y + 19, 11, 0, 7); x.fill(); x.fillStyle = '#4a5560'; x.fillRect(23, y + 31, 26, 11); kata(NAMA[n], 64, y + 31, 24, '#23262d'); kata(`Rp${(n * 7 % 9 + 1) * 350}.000`, 390, y + 31, 22, '#a8283a', 'right'); kata(['ibu', 'kakak', 'suami', 'bos'][n % 4] + ' 08' + (12 + n) + '-xxxx', 610, y + 31, 20, '#5b6672', 'right'); }
      const kotaknya = (a, b, w, h) => { x.fillStyle = 'rgba(20,24,32,.45)'; x.fillRect(0, 54, 640, 346); x.fillStyle = '#fff'; x.fillRect(a, b, w, h); };
      if (pilihan === 'salin' && tahap === 2 && u > 1.5) { kotaknya(130, 140, 380, 130); kata('Flashdisk terpasang', 320, 190, 30, '#1b1b2a', 'center'); kata('Salin semua data?', 320, 236, 26, '#2f6fb3', 'center'); }
      if (pilihan === 'hapus' && tahap === 2 && u < 1.5) { kotaknya(130, 140, 380, 130); kata(`Hapus ${titik(JUMLAH)} data?`, 320, 190, 30, '#1b1b2a', 'center'); kata('HAPUS', 320, 240, 32, '#c8322a', 'center'); }
      if (pilihan === 'jual' && tahap === 2) { kotaknya(110, 80, 420, 290); kata('Pembeli data', 130, 118, 26, '#1b1b2a'); x.fillStyle = '#e2e8ee'; x.fillRect(130, 136, 300, 46); kata('Rp400 ribu. Kirim sekarang.', 142, 167, 22, '#23262d', 'left', 276); if (u > .8) { x.fillStyle = '#cfe9c9'; x.fillRect(210, 200, 300, 46); kata('data-peminjam.zip', 498, 231, 22, '#23262d', 'right'); } x.fillStyle = u > 1.4 ? '#2f9e58' : '#9fb0a5'; x.fillRect(370, 300, 140, 50); kata('Kirim', 440, 334, 26, '#fff', 'center'); }
      if (tahap > 2) { kotaknya(90, 130, 460, 150); kata(proses < 1 ? { salin: 'Menyalin data...', hapus: 'Menghapus data...', jual: 'Mengirim data...' }[pilihan] : { salin: 'Semua data tersalin', hapus: 'Data sudah terhapus', jual: 'Terkirim. Rp400 ribu masuk' }[pilihan], 320, 180, 30, '#1b1b2a', 'center', 430); x.fillStyle = '#d9dfe5'; x.fillRect(120, 206, 400, 26); x.fillStyle = proses < 1 ? '#2f6fb3' : '#2f9e58'; x.fillRect(120, 206, 400 * proses, 26); kata(`${floor(proses * 100)}%`, 320, 264, 26, '#5b6672', 'center'); }
    }
    if (nyala) { x.fillStyle = 'rgba(210,20,20,.78)'; x.fillRect(0, 0, 640, 400); kata('AKSES TIDAK SAH', 320, 220, 60, '#fff', 'center'); }
    gambar.needsUpdate = true;
  }
  const PORT = [-.2, .772, .1], SAKU = [-.3, .72, -.36];
  L().gerak = (dt) => {
    condongkan(p, 0); u += dt; t += dt; p.update(dt); if (penjaga) { const mau = tahap === 0 ? -2.9 : tahap === 1 ? -1.5 : tahap === 3 ? 2.2 : penjaga.position.x, d = mau - penjaga.position.x; penjaga.move(Math.abs(d) > .1 ? Math.sign(d) * .72 : 0, 0); penjaga.update(dt); penjaga.position.z = 1.95; }
    const buka = tahap ? 1 : halus(1.3, 2.3, u); tutup.rotation.x = -PI / 2 + (PI / 2 + .3) * buka; sinar.intensity = .55 * buka; layar.visible = buka > .25; lukis(); const bahaya = tahap > 3 && u > .7; alarm.intensity = bahaya ? 5 + 5 * sin(u * 9) : 0; kedip.visible = tahap > 2 && floor(t * 6) % 2 === 0;
  };
  L().pasca = () => {
    condongkan(p, tahap === 0 ? .1 + .1 * halus(.6, 1.5, u) : tahap === 4 ? .22 - .1 * halus(.7, 1.1, u) : .22); const o = p.position, lokal = (q) => [q[0] - o.x, q[1] - o.y, q[2] - o.z], mengetik = tahap === 1 ? u < SANDI * .17 + .5 || u > 2.4 : tahap === 2 && pilihan !== 'salin', K = (sisi, i) => { const a = sisi === 'Right' ? -1 : 1, kini = floor(t * 7) % 2 === i ? sin(t * 22) * .5 + .5 : 0; return [a * .085 + (mengetik ? sin(t * 3.1 + i * 2) * .018 : 0), .845 + (mengetik ? kini * .012 : .004), -.1 + (mengetik ? sin(t * 2.3 + i) * .012 : 0)]; };
    const tangan = (sisi, di, jari = [0, -.42, 1], telapak = [0, -1, -.35], lentur = [.35, .4, .25, .2]) => { const a = sisi === 'Right' ? -1 : 1; raih(p, sisi, lokal(di), [a * .75, -1, -.25]); genggam(p, sisi, [jari[0] * -a, jari[1], jari[2]], [telapak[0] * -a, telapak[1], telapak[2]], lentur, .4); };
    if (tahap === 0) { const naik = halus(.5, 1.3, u), k = halus(1.3, 2.3, u), pusat = tutup.rotation.x, ujung = [0, .778 + cos(pusat) * .235, .178 + sin(pusat) * .235]; for (const [sisi, a] of [['Right', -1], ['Left', 1]]) tangan(sisi, campur(campur([a * .2, .82, -.2], [a * .13, ujung[1] + .03, ujung[2] - .11], naik), K(sisi, a > 0 ? 1 : 0), halus(2.3, 2.9, u) * k)); return; }
    tangan('Left', K('Left', 1));
    if (pilihan === 'salin' && (tahap === 2 || tahap === 4)) {
      // flashdisk dipasang di sisi kanan laptop, lalu dicabut lagi
      const masuk = tahap === 2 ? halus(.1, 1.2, u) : 1 - halus(.9, 1.8, u), lepas = tahap === 2 ? halus(1.55, 2.2, u) : 1 - halus(.1, .7, u), di = campur(SAKU, PORT, masuk), geser = tahap === 2 ? (1 - halus(1.1, 1.45, u)) * .035 : halus(.7, .95, u) * .035; flash.position.set(di[0] - geser, di[1], di[2]); flash.rotation.set(0, 0, 0);
      tangan('Right', campur([flash.position.x - .075, flash.position.y + .055, flash.position.z - .085], K('Right', 0), lepas), campur([.62, -.35, .8], [0, -.42, 1], lepas), campur([.5, -.9, -.1], [0, -1, -.35], lepas), campur([.8, .75, .4, .35], [.35, .4, .25, .2], lepas)); return;
    }
    flash.position.set(...(tahap > 2 ? PORT : SAKU)); tangan('Right', K('Right', 0));
  };
  const mulai = (n) => () => { tahap = n; u = 0; }, lyr = V(0, .88, .2), pintu = V(1.6, 1.5, 1.95), bahu = { dari: [-.42, 1.42, -.92], ke: [-.32, 1.34, -.74], lihat: [.02, .9, .2], fov: [42, 34] };
  return [
    { lama: 3.4, teks: T(0), hitam: .4, mulai: mulai(0), dari: [1.75, 1.7, -1.5], ke: [1.35, 1.5, -1.1], lihat: [-.1, .95, .15], fov: [56, 50], fokus: p, rasa: rasa([p, 'cemas', 1, pintu]), saat: [[1.1, () => rasa([p, 'tahan', 1, lyr])().forEach(([o, , , q]) => { if (o.peran) o.peran.lihat = q; })]] },
    { lama: 4, teks: T(1), mulai: mulai(1), ...bahu, buka: .003, fokus: [0, .88, .2], rasa: rasa([p, 'tahan', 1, lyr]) },
    { lama: 3, teks: T(2), mulai: mulai(2), ulang: true, ...(pilihan === 'salin' ? { dari: [-.62, 1.2, -.5], ke: [-.5, 1.1, -.36], lihat: [-.1, .82, .1], fov: [42, 38] } : { dari: [.56, 1.3, -.46], ke: [.44, 1.2, -.32], lihat: [.02, .88, .16], fov: [40, 36] }), buka: .003, fokus: [-.1, .82, .12], rasa: rasa([p, 'tahan', 1, lyr]) },
    { lama: 3.6, teks: T(3), mulai: mulai(3), dari: [-1.05, 1.6, -1.75], ke: [-.85, 1.56, -1.55], lihat: [.25, 1.22, .9], fov: [52, 48], fokus: [0, 1.2, .6], buka: .002, rasa: rasa([p, 'cemas', 1, lyr], [penjaga, 'biasa', 1, null]), saat: [[1.2, () => { p.peran.lihat = penjaga ?? pintu; }]] },
    { lama: 2, dari: [.5, 1.3, .98], ke: [.4, 1.26, .88], lihat: [.02, 1.12, -.3], fov: [38, 35], fokus: p, rasa: rasa([p, 'cemas', 1, pintu]), saat: [[.8, () => { p.peran.lihat = lyr; }]] },
    { lama: 3, teks: T(4), mulai: mulai(4), dari: [-1.15, 1.45, -1.0], ke: [-1.0, 1.4, -.85], lihat: [0, .95, .1], fov: [48, 44], fokus: p, rasa: rasa([p, 'kaget', 1, lyr]), saat: [[1.9, () => { p.peran.lihat = pintu; }]] },
  ];
}
