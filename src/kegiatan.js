import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../vendor/character-3d/character.js';
import { buatAkhir } from './adegan-akhir.js';
import { buatKisah } from './adegan-kisah.js';
import { bahanFoto, makeCanvas, papanFoto, texture, FONT } from './bahan.js';
import { Motor } from './motor.js';
import { buatMakan } from './adegan-makan.js';
import { pegangPipih, pose } from './people.js';
import { tinggi } from './peta.js';

// Adegan pendek pengganti layar gelap waktu jam dilompati: yang dikerjakan pemain diperlihatkan, jamnya berputar.
// Pertama kali tampil utuh, sesudah itu cuma satu potongan. Pemainnya disembunyikan dulu, yang bergerak salinannya.
const { sin, cos, PI, min, max, floor, hypot, atan2 } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), kata = (r) => new RegExp(r, 'i');

/** Diperiksa dari atas ke bawah. Yang dibaca tulisan pilihannya. */
const ATURAN = [
  ['tidur', '^tidur|tetap tidur|lalu tidur|rebahan|istirahat satu jam'],
  ['joget', 'joget'], ['kumpul', '^kenalkan|ojol makan di sini'], ['angkat', 'pemulung|botol bekas|yang bisa dijual|kerjakan berdua'], ['parkir', 'jaga parkir'], ['galon', 'galon'], ['cuci', 'cuci'],
  ['layani', 'jaga (toko|warung|stand)|layani|teriak|jualan|mencurangi pembeli|sif |giliran jaga'],
  ['kantor', 'absen|kerja sampai|wawancara|lembur|kerjakan|kantor'],
  ['sapu', 'kerja bakti|sapu|selokan|bereskan|membereskan|bersihkan'],
  ['surat', 'antre|surat|formulir|loket|izin|sanggahan|fotokopi|bantuan (pemerintah|sembako)|iuran|periksa|layanan'],
  ['tulis', 'mengajar|berhitung|isi(kan)? |catat|tulis|hitung|tempel'],
  ['angkat', 'angkut|angkat|karung|borongan|pulung|dagangan|bawakan|barang|kardus|bagi rata|antar gas|gas '],
  ['kumpul', 'protes|bersama|ajak|hadir|ikut berdiri|saksi|bicara|ceritakan|bansos|lapor|katakan'],
  ['jalan', '^antar|mampir|cari|pulang|narik|dorong|edarkan'],
  ['makan', 'warteg|bayar masing-masing|nasi|makan|mi |mie|bakso|soto|cicip|sarapan|telur|lontong|bubur|gorengan'],
  ['kopi', 'kopi|cappuccino|teh|minum|air putih'],
].map(([k, r]) => [k, kata(r)]);
/** Kegiatan yang cocok dengan tulisan pilihannya. ada: pilihannya menyebut jenisnya sendiri. */
export function jenisKegiatan(teks = '', { ada, siapa } = {}) {
  if (ada !== undefined) return ada; if (['hrd', 'pewawancara'].includes(siapa)) return 'kantor';
  return ATURAN.find(([, r]) => r.test(teks))?.[0] ?? 'duduk';
}
/** Kegiatan yang jamnya cuma maju sebentar, tapi memang ada yang dikerjakan. Selain ini tetap percakapan biasa. */
const PENDEK = [
  ['mandi', '^mandi'], ['padam', 'karung basah'], ['lari', '^kejar|^ikut lari'], ['angkat', '^bantu angkat|^selamatkan barang|^jual barang'], ['tulis', 'buku tamu|petisi'], ['jalan', '^gendong|^titip ke pos'], ['surat', 'bantuan sembako \\(|^minta obat'],
  ['kopi', '^(kopi|teh|es teh|beli es teh|minta air putih)'], ['makan', '^(bakso|kuah dan mi|es (campur|lilin)|dua risol|mi (rebus|gelas))'],
].map(([k, r]) => [k, kata(r)]);
export const kegiatanPendek = (teks = '') => PENDEK.find(([, r]) => r.test(teks))?.[0] ?? null;
export const JENIS_KEGIATAN = [...new Set([...ATURAN.map(([k]) => k), ...PENDEK.map(([k]) => k), 'duduk'])];

const cat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...o });
const taruh = (g, geo, mat, x = 0, y = 0, z = 0, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const kotak = (g, w, h, d, mat, x, y, z, ry) => taruh(g, new THREE.BoxGeometry(w, h, d), mat, x, y, z, ry);
const papan = (g, jenis, warna, x, y, z, l, t, d) => taruh(g, papanFoto(jenis, l, t, d), bahanFoto(jenis, warna), x, y, z);
/** Warna langit di jendela menurut jam. */
const LANGIT = [[0, '#0c1330'], [4.6, '#141b3c'], [5.8, '#e79a6a'], [7.5, '#a9cfe8'], [16, '#b4d2e4'], [17.8, '#ef8d58'], [18.8, '#2a2b55'], [24, '#0c1330']].map(([j, w]) => [j, new THREE.Color(w)]);
const langitJam = (j, c) => { j = ((j % 24) + 24) % 24; const i = LANGIT.findIndex(([a]) => a > j), [a, p] = LANGIT[i - 1], [b, q] = LANGIT[i]; return c.copy(p).lerp(q, (j - a) / (b - a)); };

/**
 * @param alat { scene, props, hero, warga, putar(daftar), pandang(a, d, max), jamLihat(menit | null), naikkan(orang, motor), lingkungan() }
 */
export function buatKegiatan({ scene, props, hero, warga, putar, pandang, jamLihat, naikkan, lingkungan, gemercik, adeganKe = () => 0, ambilHantu, bebas, sekitar }) {
  let L = null; const jarum = document.createElement('b'); jarum.className = 'jam'; jarum.hidden = true; document.querySelector('#adegan').append(jarum);
  const alat = (nama, s = 1) => { const g = new THREE.Group(); for (const { geometry, material } of props[nama] ?? []) { const m = new THREE.Mesh(geometry, material); m.castShadow = m.receiveShadow = true; m.userData.pinjam = true; g.add(m); } g.scale.setScalar(s); return g; };
  /** Salinan orang yang bisa digerakkan sendiri. */
  function salin(asal, induk) {
    const akar = asal.object.children.find((c) => c.getObjectByName('Hips')), tubuh = SkeletonUtils.clone(akar), lama = [], baru = []; akar.traverse((o) => lama.push(o)); tubuh.traverse((o) => baru.push(o)); baru.forEach((o, i) => { o.visible = lama[i].visible && !o.name.startsWith('Prop_'); }); tubuh.visible = true;      // baju di lemari tetap tersembunyi
    const p = new Character({ scene: tubuh, animations: asal.clips }); p.hips = asal.hips; p.look = asal.look; p.object.scale.copy(asal.object.scale); p.salinan = true; induk.add(p.object); L.orang.push(p); return p;
  }
  const TAMU = ['sinta', 'raka', 'wati', 'slamet', 'pelamar', 'kantoran'], tamu = (n, induk) => { const l = TAMU.filter((id) => warga[id]?.clips && !warga[id].object.visible); return Array.from({ length: min(n, l.length) }, (_, i) => salin(warga[l[(i + L.acak) % l.length]], induk)); };
  const letak = (p, x, z, h, y = 0) => { p.position.set(x, y, z); p.heading = h; p.speed = 0; p.update(0); return p; };
  const duduk = (p, x, z, h, y = 0) => { p.position.set(x, 0, z); p.heading = h; p.sit({ position: V(x, 0, z), heading: h }); for (let i = 0; i < 160 && p.state !== 'sitting'; i++) p.update(.05); p.position.y += y; return p; };
  const ke = (p, x, z, dt, k = 1) => { const dx = x - p.position.x, dz = z - p.position.z, d = hypot(dx, dz); if (d > .1) p.move(dx / d * k, dz / d * k, k > 1); else p.move(0, 0); return d; };
  /** Berjalan lurus sampai tepat di titiknya: berbalik dulu di tempat, baru melangkah, jadi tidak pernah berputar mengitarinya. */
  const lurus = (p, x, z, dt, k = 1) => { const dx = x - p.position.x, dz = z - p.position.z, d = hypot(dx, dz), X = p.position.x, Z = p.position.z; if (d < .02) { p.move(0, 0); p.update(dt); p.position.set(X, p.position.y, Z); return d; } const arah = atan2(dx, dz), beda = atan2(sin(arah - p.heading), cos(arah - p.heading)), langkah = Math.abs(beda) < .5 ? min(d, dt * 1.15 * k) : 0; p.move(dx / d * min(k, 1), dz / d * min(k, 1), k > 1); p.update(dt); p.heading = arah - beda * max(0, 1 - dt * 7); p.position.set(X + dx / d * langkah, p.position.y, Z + dz / d * langkah); return d - langkah; };
  const belokKe = (p, h, dt) => { const a = h - p.heading; p.heading += atan2(sin(a), cos(a)) * min(1, dt * 7); };

  // ---- di tempat pemain berdiri ----------------------------------------------------------------------
  /** Arah paling lapang dari pemain, dan sisi kamera yang tidak terhalang. */
  function lapangan(mau) {
    const p = L.asal, mata = V(p.x, 1.1, p.z); let D = 0, n = 0; for (let k = 0; k < 16; k++) { const a = L.hadap + k / 16 * PI * 2, j = pandang(mata, V(sin(a), 0, cos(a)), mau + .6) - .5; if (j > n + .15) { n = j; D = a; } }
    const l = min(mau, max(.4, n)), at = (maju, kiri = 0, y = 0) => [p.x + sin(D) * maju + cos(D) * kiri, y, p.z + cos(D) * maju - sin(D) * kiri], tengah = V(...at(l / 2, 0, 1.2)), kiri = pandang(tengah, V(cos(D), 0, -sin(D)), 4), kanan = pandang(tengah, V(-cos(D), 0, sin(D)), 4);
    L.alas = tinggi(p.x, p.z); const w = (maju, s = 0, y = 0) => at(maju, s * (kiri >= kanan ? 1 : -1), y + L.alas); return { D, l, w, h: (a) => D + a, lebar: max(kiri, kanan) - .3 };
  }
  const isiGrup = () => { const g = new THREE.Group(); scene.add(g); L.grup.push(g); return g; };
  /** Bolak-balik membawa barang dari satu tumpukan ke tumpukan lain. */
  function angkut(buat, n, cepat = 1.6, poseBawa = 'bawa') {
    const g = isiGrup(), F = lapangan(3.4), p = salin(hero, scene), isi = Array.from({ length: n }, () => { const b = buat(); g.add(b); return b; }), T = L.tumpuk ?? [.4, .3]; let i = 0, pegang = true, sampai = 0;
    const tumpuk = (b, maju, k) => { const [x, , z] = F.w(maju, -.12 + (k % 2) * T[0]); b.position.set(x, L.alas + floor(k / 2) * T[1], z); b.rotation.set(0, F.D + k * .2, 0); if (b.parent !== g) g.add(b); };
    const ambil = (b) => { p.object.add(b); b.position.set(0, .86, .4); b.rotation.set(0, 0, 0); }; isi.forEach((b, k) => tumpuk(b, -.35, n - 1 - k)); ambil(isi[0]); const [ax, , az] = F.w(.1); letak(p, ax, az, F.D, L.alas);
    L.gerak = (dt) => { for (let r = 0; r < 2; r++) { const u = dt * cepat / 2, [x, , z] = pegang ? F.w(max(.6, F.l - .45)) : F.w(.1), d = lurus(p, x, z, u, pegang ? .8 : 1.15); if (d < .05) { if (pegang) { tumpuk(isi[i], F.l + .1, sampai++); pegang = false; if (++i >= n) i = n; } else if (i < n) { ambil(isi[i]); pegang = true; } } p.position.y = L.alas; } };
    L.pasca = () => { if (pegang) pose(p, poseBawa); };
    const m = F.l / 2; return [
      { lama: 3.4, dari: F.w(m - .5, 3.7, 1.55), ke: F.w(m + .4, 3.3, 1.35), lihat: F.w(m, 0, .95), fov: [46, 42] },
      { lama: 2, wajah: [p, [.42, .02, 1.25], [.3, .02, 1]], rasa: () => [[p, 'tahan', .9, null]] },
      { lama: 1.8, dari: F.w(F.l + 1.5, 2.1, 1.35), ke: F.w(F.l + 1.2, 1.8, 1.25), lihat: F.w(F.l * .6, 0, .85), fov: [44, 42] }];
  }
  /** Titik kursi di bawah orang yang sudah duduk: panggulnya ada di belakang titik berdirinya. geser: meter ke belakang. */
  const bawah = (p, geser = 0) => { p.object.updateMatrixWorld(true); const h = p.object.getObjectByName('Hips').getWorldPosition(V()); if (p.object.parent) p.object.parent.worldToLocal(h); const m = geser - .04; return [h.x - sin(p.heading) * m, h.z - cos(p.heading) * m]; };
  const kursi = (g, x, z, y = 0) => { const k = props.plastic_stool?.length ? alat('plastic_stool') : new THREE.Group(); if (!k.children.length) kotak(k, .36, .44, .36, cat('#2f6fb3'), 0, .22, 0); k.position.set(x, y, z); g.add(k); return k; };
  /** Duduk di bangku plastik di tempat itu; isi(p, g) menambah benda dan mengembalikan gerak tangannya. */
  function bersila(isi, rasa = 'biasa', lagi = []) {
    const g = isiGrup(), F = lapangan(2.2), p = salin(hero, scene), [x, , z] = F.w(.05); duduk(p, x, z, F.D, L.alas); kursi(g, ...bawah(p), L.alas); const gerak = isi?.(p, g) ?? (() => {}); let t = 0;
    L.gerak = (dt) => { t += dt; p.update(dt); }; L.pasca = () => gerak(t);
    return [{ lama: 3, dari: F.w(1.9, 1.35, 1.35), ke: F.w(1.6, 1.05, 1.25), lihat: F.w(.05, 0, .85), fov: [44, 40], rasa: () => [[p, rasa, .8, null]] }, { lama: 2, wajah: [p, [-.34, .02, 1.15], [-.24, .02, .95]], rasa: () => [[p, rasa, 1, null]] }, ...lagi];
  }
  function mencuci() {
    return bersila((p, g) => {
      const s = sin(p.heading), c = cos(p.heading), x = p.position.x + s * .62, z = p.position.z + c * .62, y = L.alas; taruh(g, new THREE.CylinderGeometry(.27, .2, .3, 28, 1, true), cat('#2f7fb8', { side: THREE.DoubleSide, roughness: .45 }), x, y + .15, z); taruh(g, new THREE.CircleGeometry(.255, 28).rotateX(-PI / 2), cat('#dfeef2', { roughness: .15 }), x, y + .25, z);
      const busa = Array.from({ length: 16 }, (_, i) => taruh(g, new THREE.SphereGeometry(.025 + (i % 4) * .012, 10, 8), cat('#ffffff', { roughness: .3 }), x + cos(i * 2.4) * (.05 + i * .011), y + .27, z + sin(i * 2.4) * (.05 + i * .011)));
      for (let i = 0; i < 5; i++) taruh(g, new THREE.CylinderGeometry(.11, .06, .018, 24), cat('#f0ebdc', { roughness: .3 }), x + c * .5, y + .02 + i * .022, z - s * .5);
      return (t) => { pose(p, 'dorong', .8 + sin(t * 7) * .2); busa.forEach((b, i) => { b.position.y = y + .265 + sin(t * 3 + i) * .008; }); };
    }, 'tahan');
  }
  function menulis() {
    return bersila((p, g) => {
      const k = taruh(g, new THREE.PlaneGeometry(.21, .29), cat('#fbfaf4', { side: THREE.DoubleSide }), 0, 0, 0); p.object.add(k); const garis = new THREE.Mesh(new THREE.PlaneGeometry(.15, .2), cat('#7d8798', { side: THREE.DoubleSide, transparent: true, opacity: .5 })); garis.position.z = .002; k.add(garis);
      return (t) => { pose(p, 'buku'); pose(p, 'ulur', .9 + sin(t * 9) * .05); pegangPipih(p, 'Left', k, .02, .08); garis.scale.y = min(1, .1 + t / 5); };
    }, 'tahan');
  }
  function menyapu() {
    const g = isiGrup(), F = lapangan(2.6), p = salin(hero, scene), [x, , z] = F.w(.1); letak(p, x, z, F.D, L.alas); const s = new THREE.Group(); taruh(s, new THREE.CylinderGeometry(.013, .013, 1.25, 8), cat('#b98a4e'), 0, .72, 0); taruh(s, new THREE.ConeGeometry(.15, .3, 10), cat('#8a6a35', { roughness: 1 }), 0, .14, 0).scale.z = .4; p.object.add(s);
    const daun = Array.from({ length: 18 }, (_, i) => { const [a, , b] = F.w(.9 + (i * 37 % 100) / 100 * (F.l - .5), -.5 + (i * 61 % 100) / 100); return taruh(g, new THREE.CircleGeometry(.04, 5).rotateX(-PI / 2), cat(['#8c6b2f', '#a4552c', '#6f7a35'][i % 3], { side: THREE.DoubleSide }), a, L.alas + .012, b, i); }); let t = 0;
    L.gerak = (dt) => { t += dt; const [a, , b] = F.w(min(F.l - .7, .1 + t * .28)); p.position.set(a, L.alas, b); p.heading = F.D + sin(t * 3.4) * .32; p.move(0, 0); p.update(dt); s.position.set(sin(t * 3.4) * .1, 0, .5); s.rotation.set(-.32, 0, sin(t * 3.4) * .16); daun.forEach((d) => { if (hypot(d.position.x - a - sin(F.D) * .55, d.position.z - b - cos(F.D) * .55) < .42) { d.position.x += sin(F.D) * dt * .7; d.position.z += cos(F.D) * dt * .7; d.rotation.y += dt * 4; } }); };
    L.pasca = () => pose(p, 'dorong'); return [{ lama: 3.4, dari: F.w(F.l + 1, 1.3, 1.3), ke: F.w(F.l + .7, .9, 1.15), lihat: F.w(.5, 0, .8), fov: [46, 42] }, { lama: 2, wajah: [p, [.4, .02, 1.25], [.3, .02, 1.05]], rasa: () => [[p, 'tahan', .8, null]] }];
  }
  function berkumpul() {
    const F = lapangan(2.4), r = min(1, max(.6, F.l / 2)), [cx, , cz] = F.w(r * .95), p = salin(hero, scene), l = [p, ...tamu(3, scene)]; l.forEach((o, i) => { const a = F.D + PI + i / l.length * PI * 2; letak(o, cx + sin(a) * r, cz + cos(a) * r, a + PI, L.alas); }); let t = 0, n = -1;
    L.gerak = (dt) => { t += dt; const k = floor(t / 1.3) % l.length; if (k !== n) { n = k; l[k].talk(1.2); } for (const o of l) { o.move(0, 0); o.update(dt); } };
    const sudut = [F.D + PI * .62, F.D - PI * .62].sort((a, b) => pandang(V(cx, 1.3, cz), V(sin(b), 0, cos(b)), 4) - pandang(V(cx, 1.3, cz), V(sin(a), 0, cos(a)), 4))[0], c = (j, y) => [cx + sin(sudut) * j, L.alas + y, cz + cos(sudut) * j];
    return [{ lama: 3, dari: c(r + 2, 1.75), ke: c(r + 1.6, 1.6), lihat: [cx, L.alas + 1.15, cz], fov: [44, 40], rasa: () => l.map((o, i) => [o, i ? 'cemas' : 'biasa', .7, l[(i + 2) % l.length]]) }, { lama: 2, wajah: [p, [-.34, .02, 1.05], [-.24, .02, .86]], rasa: () => [[p, 'tahan', .8, l[2] ?? null]] }];
  }
  /** Berjalan berdua, kameranya mundur di depan mereka. */
  function berjalan() {
    const F = lapangan(5), p = salin(hero, scene), l = [p, ...tamu(1, scene)]; l.forEach((o, i) => { const [x, , z] = F.w(0, i * .62 - .2); letak(o, x, z, F.D, L.alas); }); const maju = () => (p.position.x - L.asal.x) * sin(F.D) + (p.position.z - L.asal.z) * cos(F.D);
    L.gerak = (dt) => { l.forEach((o, i) => { const [x, , z] = F.w(F.l, i * .62 - .2); if (ke(o, x, z, dt, .62) < .15) o.move(0, 0); o.update(dt); o.position.y = tinggi(o.position.x, o.position.z); }); };
    return [{ lama: 3, dari: () => F.w(maju() + 2.7, 1.1, 1.5), lihat: () => F.w(maju(), .1, 1.05), fov: [46, 44], rasa: () => [[p, 'biasa', 1, l[1] ?? null]] }, { lama: 2, wajah: [p, [-.36, .02, 1.15], [-.28, .02, 1]], rasa: () => [[p, 'senyum', .7, null]] }];
  }
  /** Mengejar orang yang barangnya tertinggal, sampai dia menoleh. */
  function mengejar() {
    const F = lapangan(7), p = salin(hero, scene), o = tamu(1, scene)[0], [x, , z] = F.w(0); letak(p, x, z, F.D, L.alas); if (o) { const [a, , b] = F.w(F.l * .75, .1); letak(o, a, b, F.D, L.alas); } let t = 0; const maju = () => (p.position.x - L.asal.x) * sin(F.D) + (p.position.z - L.asal.z) * cos(F.D);
    L.gerak = (dt) => { t += dt; const [a, , b] = F.w(F.l, .1), dekat = o && hypot(o.position.x - p.position.x, o.position.z - p.position.z) < 1; if (dekat) L.sampai = true; if (o) { if (L.sampai) { o.move(0, 0); belokKe(o, F.D + PI, dt); } else ke(o, a, b, dt, .5); o.update(dt); o.position.y = tinggi(o.position.x, o.position.z); } if (L.sampai) p.move(0, 0); else ke(p, a, b, dt, 1.02); p.update(dt); p.position.y = tinggi(p.position.x, p.position.z); };
    L.pasca = () => { if (L.sampai) pose(p, 'ulur'); }; return [{ lama: 3, dari: () => F.w(maju() + 3.1, 1.3, 1.45), lihat: () => F.w(maju() + .5, 0, 1), fov: [50, 46], rasa: () => [[p, 'cemas', .8, null]] }, { lama: 2.2, dari: () => F.w(maju() - 1.1, 1.2, 1.6), lihat: () => F.w(maju() + .5, 0, 1.2), fov: [44, 40], rasa: () => [[p, 'senyum', .8, o ?? null], ...o ? [[o, 'kaget', .7, p]] : []] }];
  }
  /** Kompor yang menyala ditutup karung basah, apinya mati, tinggal asap. */
  function memadamkan() {
    const [s, g] = ruang(3.4, 3.2, '#d8cfb8', '#b7a88e', .9), p = salin(hero, s), api = new THREE.Group(), asap = [], bahan = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false }); kotak(g, 1.9, .06, .6, bahanFoto('wood', '#9c7a4e'), 0, .78, -1.2); for (const x of [-.88, .88]) kotak(g, .07, .78, .5, bahanFoto('wood', '#7f5f3a'), x, .39, -1.2);
    kotak(g, .56, .12, .34, cat('#c9ccd0', { roughness: .35, metalness: .6 }), 0, .87, -1.15); taruh(g, new THREE.CylinderGeometry(.17, .11, .07, 24), cat('#23262b', { roughness: .5 }), 0, .97, -1.15); taruh(g, new THREE.CylinderGeometry(.15, .15, .56, 24), cat('#4f8f4a'), .62, .28, -1.15); api.position.set(0, .98, -1.15); g.add(api);
    for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.055 - (i % 3) * .01, .3, 10), bahan(['#ff7a1a', '#ffb52e', '#ffe27a'][i % 3], .85)); c.position.set(cos(i * 2.4) * .08, .14, sin(i * 2.4) * .06); api.add(c); } for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 8), bahan('#6b6a68', .16)); g.add(b); asap.push(b); }
    const kain = taruh(p.object, new RoundedBoxGeometry(.62, .05, .46, 3, .02), cat('#8d7448', { roughness: 1 }), 0, .98, .42), sinarApi = new THREE.PointLight('#ff8a2a', 4, 4, 1.6); sinarApi.position.set(0, 1.3, -.9); s.add(sinarApi); letak(p, 0, .9, PI); let t = 0;
    L.gerak = (dt) => { t += dt; const d = ke(p, 0, -.56, dt, .8); if (d < .15) p.heading = PI; p.update(dt); const tutup = t > 2.5; if (tutup && kain.parent !== g) { g.add(kain); kain.position.set(0, 1.04, -1.15); kain.rotation.set(0, 0, 0); } api.visible = !tutup; sinarApi.intensity = tutup ? 0 : 3.5 + sin(t * 23) * .8; api.children.forEach((c, i) => { c.scale.set(1, .8 + sin(t * 17 + i * 2) * .3, 1); }); asap.forEach((b, i) => { const u = (t * .32 + i / 12) % 1; b.position.set(sin(i * 5 + t) * .14 * u, 1.15 + u * 1.5, -1.15 + u * .3); b.scale.setScalar(.5 + u * 2); b.material.opacity = .22 * (1 - u) * (tutup ? max(.25, 1 - (t - 2.5) / 3) : 1); }); };
    L.pasca = () => pose(p, t < 2.9 ? 'bawa' : 'dorong', t < 2.9 ? 1 : .5); return [{ lama: 3.4, dari: [1.35, 1.6, .9], ke: [1.1, 1.5, .5], lihat: [0, 1.05, -.9], fov: [52, 47], rasa: () => [[p, 'cemas', 1, null]] }, { lama: 2.2, dari: [.95, 1.35, -.95], ke: [.85, 1.4, -.9], lihat: [0, 1.35, -.6], fov: [48, 44], rasa: () => [[p, 'senyum', .6, null]] }];
  }
  /** Kamar mandi dilihat dari luar: pintunya tertutup, bajunya tergantung, airnya mengalir dari bawah pintu. */
  function memandi() {
    const [s, g] = ruang(3, 3, '#b8cfd0', '#aeb6b4', -5), biru = cat('#3f7f96', { roughness: .5 }); kotak(g, .86, 2, .05, biru, .5, 1, -1.44); for (const y of [.55, 1.35]) kotak(g, .6, .6, .02, cat('#4c93ab', { roughness: .5 }), .5, y, -1.41); taruh(g, new THREE.SphereGeometry(.03, 14, 10), cat('#d8d2c0', { metalness: .7, roughness: .3 }), .16, 1, -1.39); for (const x of [.02, .98]) kotak(g, .08, 2.08, .08, cat('#e9e4d6'), x, 1.04, -1.44); kotak(g, 1.04, .08, .08, cat('#e9e4d6'), .5, 2.08, -1.44);
    kotak(g, .5, .05, .03, bahanFoto('wood', '#8a6238'), -.35, 1.65, -1.47); const handuk = taruh(g, new RoundedBoxGeometry(.34, .72, .04, 3, .015), cat('#d8745a', { roughness: 1 }), -.42, 1.3, -1.43); const genang = taruh(g, new THREE.CircleGeometry(.42, 32).rotateX(-PI / 2), cat('#9fc3cf', { roughness: .05, transparent: true, opacity: .55 }), .5, .006, -1.12), uap = Array.from({ length: 8 }, () => { const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .1, depthWrite: false })); g.add(b); return b; }); for (const [x, z, h] of [[.3, -.75, .2], [.46, -.72, -.1]]) kotak(g, .1, .025, .26, cat('#2f6fb3'), x, .014, z, h); let t = 0;
    L.gerak = (dt) => { t += dt; genang.scale.setScalar(.6 + min(.6, t * .14)); handuk.rotation.z = sin(t * 1.4) * .02; uap.forEach((b, i) => { const u = (t * .25 + i / 8) % 1; b.position.set(.5 + sin(i * 4 + t) * .3, 2.05 + u * .6, -1.3 + u * .3); b.scale.setScalar(.5 + u); b.material.opacity = .13 * (1 - u); }); if (floor(t * 1.4) !== floor((t - dt) * 1.4)) gemercik?.(); };
    return [{ lama: 3.2, dari: [-.7, 1.6, 1.3], ke: [-.5, 1.5, 1.1], lihat: [.25, .85, -1.4], fov: [56, 51] }];
  }
  function menari() {
    const F = lapangan(2), p = salin(hero, scene); letak(p, L.asal.x, L.asal.z, F.D, L.alas); L.gerak = (dt) => { if (p.state === 'free') p.dance(); p.update(dt); }; return [{ lama: 3.6, dari: F.w(2.6, 1.1, 1.4), ke: F.w(2.2, .4, 1.3), lihat: F.w(0, 0, .95), fov: [48, 44], rasa: () => [[p, 'senang', 1, null]] }];
  }
  function melayani() {
    const g = isiGrup(), F = lapangan(2.8), p = salin(hero, scene), [x, , z] = F.w(0); letak(p, x, z, F.D, L.alas); const [mx, , mz] = F.w(.62), meja = new THREE.Group(); meja.position.set(mx, L.alas, mz); meja.rotation.y = F.D; g.add(meja); kotak(meja, 1.3, .05, .5, bahanFoto('wood', '#b98a56'), 0, .8, 0); for (const [a, b] of [[-.6, -.2], [.6, -.2], [-.6, .2], [.6, .2]]) kotak(meja, .05, .8, .05, bahanFoto('wood', '#8a6238'), a, .4, b);
    for (let i = 0; i < 9; i++) { const b = alat(['tea_bottle', 'instant_noodle_cup', 'coffee_sachets'][i % 3]); b.position.set(-.55 + (i % 5) * .17, .825, i < 5 ? -.12 : .06); meja.add(b); }
    const l = tamu(3, scene); l.forEach((o, i) => { const [a, , b] = F.w(1.35 + i * .7, .1); letak(o, a, b, F.D + PI, L.alas); }); let t = 0, kini = 0; L.gerak = (dt) => {
      t += dt; const k = floor(t / 1.9); if (k !== kini) { kini = k; } l.forEach((o, i) => { const s = i - kini, [a, , b] = s >= 0 ? F.w(1.35 + s * .7, .1) : F.w(1.6 + t * .3, -2.4); const d = ke(o, a, b, dt, .9); if (d < .15) belokKe(o, F.D + PI, dt); o.update(dt); o.position.y = L.alas; }); p.move(0, 0); p.update(dt); };
    L.pasca = () => pose(p, 'ulur', max(0, sin(t * 3.3))); return [{ lama: 3.4, dari: F.w(1.1, 2.7, 1.55), ke: F.w(.9, 2.2, 1.45), lihat: F.w(.8, 0, .95), fov: [46, 43] }, { lama: 2, wajah: [p, [.36, .02, 1.05], [.26, .02, .88]], rasa: () => [[p, 'senyum', .9, null]] }];
  }
  /** Motor datang, diarahkan masuk ke tempatnya, pengendaranya turun lalu membayar. */
  function parkir() {
    const F = lapangan(6), p = salin(hero, scene), [hx, , hz] = F.w(.2, .5); letak(p, hx, hz, F.D, L.alas); const orang = tamu(2, scene), motor = [['motor-matic', '#c8473a'], ['motor-trail', '#3f7f86']].map((r) => { const m = new Motor(props, r); scene.add(m.object); L.grup.push(m.object); m.object.visible = true; return m; });
    motor.forEach((m, i) => { const [x, , z] = F.w(F.l + 1.5 + i * 5, -.5); m.taruh(x, z, F.D + PI); m.pakai(true); if (orang[i]) { naikkan(orang[i], m, scene); m.dudukkan(orang[i]); } }); let t = 0;
    L.gerak = (dt) => { t += dt; p.move(0, 0); p.update(dt); motor.forEach((m, i) => { const [x, , z] = F.w(.75 + i * .05, -.5 - i * .78), dx = x - m.x, dz = z - m.z, sisa = hypot(dx, dz), v = min(4.2, sisa * 1.5), o = orang[i]; if (sisa > .06) { m.v = v; m.x += dx / sisa * v * dt; m.z += dz / sisa * v * dt; m.h = F.D + PI; m.y = tinggi(m.x, m.z); m.gambar(dt); } else m.v = 0; if (o?.state === 'riding') { m.dudukkan(o); o.update(dt); if (sisa <= .1 && t > (i ? 5.4 : 2.7)) { o.leave(); const [a, , b] = F.w(.95 + i * .1, .12); letak(o, a, b, F.D + PI, L.alas); m.pakai(false); } } else if (o) { o.move(0, 0); o.update(dt); } }); };
    L.pasca = () => { if (t < 2.7 || t > 3.6 && t < 5.2) { pose(p, 'ulur', .6 + sin(t * 6) * .4); pose(p, 'rekam', .4 + sin(t * 6) * .35); } else { pose(p, 'ulur'); if (orang[0]?.state === 'free') pose(orang[0], 'ulur'); } };
    return [{ lama: 3, dari: F.w(-1.5, 1.9, 1.75), ke: F.w(-1.2, 1.5, 1.6), lihat: F.w(1.5, -.4, .9), fov: [50, 46] }, { lama: 1.9, wajah: [p, [-.4, .02, 1.2], [-.3, .02, 1]], rasa: () => [[p, 'senyum', .9, null]] }, { lama: 2.4, dari: F.w(3.2, 1.8, 1.6), ke: F.w(2.7, 1.5, 1.5), lihat: F.w(.6, -.4, .9), fov: [48, 45] }];
  }

  // ---- di dalam ruangan: panggung sendiri, digambar menggantikan kotanya ----------------------------------
  function ruang(l, d, warna, lantai, jendela) {
    const s = new THREE.Scene(); s.environment = lingkungan(); s.environmentIntensity = .25; const g = new THREE.Group(); s.add(g); papan(g, 'tile', lantai, 0, -.05, 0, l, .1, d); papan(g, 'plaster', warna, 0, 1.4, -d / 2 - .05, l, 2.8, .1); papan(g, 'plaster', warna, -l / 2 - .05, 1.4, 0, .1, 2.8, d); papan(g, 'plaster', warna, l / 2 + .05, 1.4, 0, .1, 2.8, d); papan(g, 'plaster', warna, 0, 1.4, d / 2 + .05, l, 2.8, .1); papan(g, 'plaster', '#e8e6de', 0, 2.85, 0, l, .1, d);
    const luar = new THREE.MeshBasicMaterial({ color: '#a9cfe8' }), kaca = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1), luar); kaca.position.set(jendela, 1.6, -d / 2 + .012); g.add(kaca); for (const [x, y, w, h] of [[0, .53, 1.34, .07], [0, -.53, 1.34, .07], [-.63, 0, .07, 1.12], [.63, 0, .07, 1.12], [0, 0, .04, 1.06], [0, 0, 1.2, .04]]) kotak(g, w, h, .05, cat('#f3efe4'), jendela + x, 1.6 + y, -d / 2 + .03);
    const siang = new THREE.DirectionalLight('#fff', 1), lampu = new THREE.PointLight('#ffe2b0', 3, 9, 1.5), langit = new THREE.HemisphereLight('#cfe0ff', '#7a6a58', .5); siang.position.set(jendela + 1, 2.8, 2.5); siang.target.position.set(0, .5, -.4); siang.castShadow = true; siang.shadow.mapSize.set(1024, 1024); siang.shadow.normalBias = .03; for (const k of ['left', 'bottom']) siang.shadow.camera[k] = -3; for (const k of ['right', 'top']) siang.shadow.camera[k] = 3; lampu.position.set(0, 2.35, .3); s.add(siang, siang.target, lampu, langit);
    L.latar = { scene: s, orang: {}, malam: .2, update() {}, sesudah() {} }; L.cahaya = (j) => { langitJam(j, luar.color); const terang = THREE.MathUtils.smoothstep(luar.color.r + luar.color.g + luar.color.b, .5, 1.9); siang.color.copy(luar.color).lerp(new THREE.Color('#fff'), .5); siang.intensity = .15 + terang * 1.9; siang.position.x = jendela + 1 + (j % 24 - 12) * .35; langit.intensity = .3 + terang * .7; lampu.intensity = (L.gelapkan ? 1.8 : 5.5 - terang * 2) * (L.redup ?? 1); if (L.redup) langit.intensity *= .5; L.latar.malam = .55 - terang * .45; };
    return [s, g];
  }
  function tidur() {
    const [s, g] = ruang(3, 3.2, '#b9d0c4', '#cfc8ba', .55); L.gelapkan = true; papan(g, 'wood', '#8f6840', -.7, .1, -.55, 1.05, .2, 2.05); taruh(g, new RoundedBoxGeometry(1, .16, 1.98, 4, .05), cat('#d9c7a4'), -.7, .28, -.55); taruh(g, new RoundedBoxGeometry(.5, .12, .32, 4, .055), cat('#f0ede2'), -.7, .4, -1.3); const selimut = taruh(g, new RoundedBoxGeometry(.92, .36, 1.46, 5, .14), cat('#3f6d8f', { roughness: 1 }), -.7, .45, -.2); kotak(g, .4, .42, .34, bahanFoto('wood', '#a87a4a'), .1, .21, -1.3); taruh(g, new THREE.CylinderGeometry(.03, .025, .11, 18), cat('#d8e6ea', { roughness: .1, transparent: true, opacity: .6 }), .02, .475, -1.3); kotak(g, .075, .012, .15, cat('#15171c', { roughness: .3 }), .17, .43, -1.26, .3);
    const p = salin(hero, s); letak(p, -.7, .3, 0); p.fall(); for (let i = 0; i < 80; i++) p.update(.05); p.position.y = .33; p.object.updateMatrixWorld(true); const k = p.object.getObjectByName('Head').getWorldPosition(V()); p.position.z += -1.2 - k.z; p.position.x += -.7 - k.x; let t = 0; L.gerak = (dt) => { t += dt; p.update(dt); selimut.scale.y = 1 + sin(t * 1.7) * .045; }; L.pasca = () => pose(p, 'baring');
    return [{ lama: 3.6, dari: [1.1, 1.75, .95], ke: [.8, 1.55, .6], lihat: [-.5, .45, -.7], fov: [48, 44], hitam: .6, rasa: () => [[p, 'tidur', 1, null]] }, { lama: 2.6, dari: [.12, 1.12, -.5], ke: [.0, 1.04, -.62], lihat: [-.68, .5, -1.1], fov: [36, 33], pudar: .6, rasa: () => [[p, 'tidur', 1, null]] }];
  }
  /** Tanpa kamar: tidur di bangku panjang terminal, kopernya jadi bantal. */
  function emper() {
    const [s, g] = ruang(6, 4, '#8f9a96', '#a9a59b', 1.7); L.gelapkan = true; const kayu = bahanFoto('wood', '#7d6040'), p = salin(hero, s); for (const z of [-1.0, -.8, -.6]) kotak(g, 2.3, .04, .16, kayu, -.4, .44, z); for (const x of [-1.4, .6]) kotak(g, .07, .42, .56, cat('#3a3f45'), x, .21, -.8);
    const koper = alat('koper'); if (!koper.children.length) kotak(koper, .46, .2, .34, cat('#7a4a2e'), 0, .1, 0); koper.position.set(-1.3, .46, -.8); g.add(koper); letak(p, 0, -.8, PI / 2); p.fall(); for (let i = 0; i < 80; i++) p.update(.05); p.position.y = .5; p.object.updateMatrixWorld(true); const k = p.object.getObjectByName('Head').getWorldPosition(V()); p.position.x += -1.24 - k.x; p.position.z += -.8 - k.z;
    L.gerak = (dt) => p.update(dt); L.pasca = () => pose(p, 'baring'); return [{ lama: 3.6, dari: [1.6, 1.6, 1.5], ke: [1.2, 1.45, 1.25], lihat: [-.4, .6, -.8], fov: [48, 44], hitam: .6, rasa: () => [[p, 'tidur', 1, null]] }, { lama: 2.4, dari: [-.7, 1.35, .35], ke: [-.8, 1.25, .2], lihat: [-1.15, .65, -.8], fov: [38, 35], pudar: .6, rasa: () => [[p, 'tidur', 1, null]] }];
  }
  function kantor() {
    const [s, g] = ruang(5, 4.4, '#d7dcdf', '#b9b6ae', -1.2), kayu = bahanFoto('wood', '#c9a87a'), hitam = cat('#22262c', { roughness: .4 }), layar = new THREE.MeshBasicMaterial({ color: '#bcd6f2' });
    const meja = (x, z, h) => { const m = new THREE.Group(); m.position.set(x, 0, z); m.rotation.y = h; g.add(m); kotak(m, 1.2, .04, .6, kayu, 0, .72, 0); for (const a of [-.55, .55]) kotak(m, .04, .72, .56, kayu, a, .36, 0); kotak(m, .34, .015, .23, hitam, 0, .75, -.05); const l = kotak(m, .34, .22, .012, hitam, 0, .865, .09); l.rotation.x = -.2; const k = new THREE.Mesh(new THREE.PlaneGeometry(.31, .19), layar); k.position.set(0, .866, .081); k.rotation.set(.2, PI, 0); m.add(k); return m; };
    const bangku = (x, z) => { kotak(g, .44, .05, .44, cat('#2f4f7a'), x, .44, z); kotak(g, .05, .44, .05, hitam, x, .22, z); }; const M = meja(0, .35, 0), lain = tamu(2, s), p = salin(hero, s); duduk(p, 0, -.42, 0); bangku(...bawah(p)); const tumpuk = Array.from({ length: 12 }, (_, i) => kotak(M, .21, .012, .29, cat(i % 3 ? '#fbfaf4' : '#e9d9a8'), -.42, .748 + i * .0125, 0, i * .13)); lain.forEach((o, i) => { const x = i ? 1.6 : -1.6; meja(x, -.7, 0); duduk(o, x, -1.47, 0); bangku(...bawah(o)); }); let t = 0;
    L.gerak = (dt) => { t += dt; for (const o of [p, ...lain]) o.update(dt); tumpuk.forEach((b, i) => { b.visible = i < 2 + t * 2.2; }); }; L.pasca = () => [p, ...lain].forEach((o, i) => pose(o, 'dorong', .72 + sin(t * 11 + i * 2) * .06));
    return [{ lama: 3.2, dari: [1.5, 1.65, 2.05], ke: [1.1, 1.5, 1.85], lihat: [0, .9, -.4], fov: [50, 46] }, { lama: 2.2, wajah: [p, [.36, .06, 1.05], [.26, .05, .9]], rasa: () => [[p, 'tahan', .9, V(0, .85, .4)]] }];
  }
  function mengantre() {
    const [s, g] = ruang(5.4, 5, '#c9d6bf', '#c4bfb2', 1.6), kayu = bahanFoto('wood', '#a87a4a'); kotak(g, 2.4, 1, .5, kayu, -1, .5, -1.4); kotak(g, 2.5, .05, .62, cat('#e9e2d0'), -1, 1.02, -1.4); const [c, x] = makeCanvas(256, 160), angka = texture(c), tulis = (n) => { x.fillStyle = '#14181f'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#ffb84a'; x.textAlign = 'center'; x.font = `28px ${FONT}`; x.fillText('NOMOR ANTREAN', 128, 38, 230); x.font = `92px ${FONT}`; x.fillText(String(n), 128, 128); angka.needsUpdate = true; }; tulis(9); const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, .56), new THREE.MeshBasicMaterial({ map: angka })); m.position.set(-1, 2.05, -2.46); g.add(m);
    const petugas = salin(warga.kantoran ?? warga.sinta, s); letak(petugas, -1, -1.95, 0); const l = tamu(3, s), p = salin(hero, s), BARIS = [[-1.5, .5], [-.85, .5], [.45, .5], [-.2, .5]]; [...l, p].forEach((o, i) => { const [a, b] = o === p ? BARIS[3] : BARIS[i]; duduk(o, a, b, PI); const [kx, kz] = bawah(o), oranye = cat('#c96a2a'); kotak(g, .44, .04, .44, oranye, kx, .43, kz); kotak(g, .44, .36, .035, oranye, kx, .74, kz + .235); for (const i of [-.19, .19]) { kotak(g, .03, .92, .03, cat('#3a3f45'), kx + i, .46, kz + .235); kotak(g, .03, .42, .03, cat('#3a3f45'), kx + i, .21, kz - .19); } }); const berkas = kotak(p.object, .23, .31, .012, cat('#c49a5a'), 0, .72, .3); berkas.rotation.x = -1.1; let t = 0, n = 9;
    L.gerak = (dt) => { t += dt; for (const o of [petugas, p, ...l]) { if (o === petugas) o.move(0, 0); o.update(dt); } const k = 9 + floor(t / 1.1); if (k !== n) tulis(n = k); };
    return [{ lama: 3, dari: [1.9, 1.75, 2.0], ke: [1.5, 1.6, 1.7], lihat: [-.6, 1.0, -.8], fov: [54, 50] }, { lama: 2.4, wajah: [p, [.34, .03, 1.05], [.24, .02, .86]], rasa: () => [[p, 'tahan', 1, V(-1, 2, -2.4)]] }, { lama: 1.8, dari: [-.2, 1.7, -.5], ke: [-.35, 1.72, -.7], lihat: [-1, 1.85, -2.4], fov: [46, 42] }];
  }

  const karung = () => alat('goods_sack'), dus = () => { const g = new THREE.Group(); kotak(g, .4, .28, .32, cat('#b98a55'), 0, .14, 0); kotak(g, .06, .284, .324, cat('#d8bd8d'), 0, .14, 0); return g; };
  const NASKAH = {
    tidur, emper, kantor, surat: mengantre, parkir, layani: melayani, kumpul: berkumpul, jalan: berjalan, joget: menari, sapu: menyapu, tulis: menulis, cuci: mencuci, lari: mengejar, padam: memadamkan, mandi: memandi, duduk: () => bersila(null, 'biasa'),
    ...buatAkhir({ L: () => L, salin, letak, duduk, ruang, lapangan, taruh, kotak, cat, alat, ke, hero, warga, scene }),
    ...buatKisah({ L: () => L, salin, letak, duduk, ruang, lapangan, isiGrup, taruh, kotak, cat, alat, kursi, bawah, ke, belokKe, tamu, hero, warga, scene, ambilHantu }),
    angkat: () => angkut(() => (L.acak % 2 && props.goods_sack?.length ? karung() : dus()), 5),
    ...buatMakan({ L: () => L, kursi, bebas, sekitar, salin, letak, duduk, ruang, isiGrup, taruh, kotak, papan, cat, alat, tamu, hero, warga, scene, pandang }),
  };
  function bubarkan() {
    if (!L) return; for (const p of L.orang) { p.object.removeFromParent(); p.mixer.stopAllAction(); } const buang = (o) => { if (o.isMesh && !o.userData.pinjam && !o.isSkinnedMesh) { o.geometry.dispose(); for (const m of [o.material].flat()) if (!m.map || m.map.isCanvasTexture) m.dispose(); } };
    for (const g of L.grup) { g.removeFromParent(); if (g.name !== 'pinjam') g.traverse((o) => { if (o.parent && !o.isSkinnedMesh && g.isGroup && !L.motor) buang(o); }); } L.latar?.scene.traverse((o) => { if (o.shadow?.map) o.shadow.map.dispose(); buang(o); }); L = null; jarum.hidden = true; jamLihat(null);
  }
  return {
    get kini() { return L?.jenis ?? null; },
    /** jenis dari jenisKegiatan; dari, ke: menit sejak tengah malam; kali: sudah berapa kali ditonton; tambah: potongan sendiri di akhir. */
    async putar(jenis, { dari, ke: sampai, kali = 0, teks = '' } = {}) {
      if (L || !NASKAH[jenis]) return false; const p = hero.position, tampak = hero.object.visible; let tersembunyi = []; L = { jenis, teks, kali, sembunyi: [], menit: dari, orang: [], grup: [], asal: p.clone(), hadap: hero.heading, alas: 0, acak: kali + floor(dari ?? 0), gerak: null, pasca: null, cahaya: null, motor: jenis === 'parkir', emper };
      try {
        let daftar = NASKAH[jenis](); if (!daftar.length) return false; tersembunyi = [...new Set(L.sembunyi)].map((o) => [o, o.visible]); if (kali) daftar = [{ ...daftar.find((q) => q.ulang) ?? daftar[0], lama: 2.4, pudar: daftar.length > 1 ? daftar.at(-1).pudar : daftar[0].pudar }]; const total = daftar.reduce((n, q) => n + q.lama, 0); let jalan = 0;
        const akhir = /^(akhir|kisah)-/.test(jenis), biasanya = jenis.startsWith('kisah-') ? dari / 60 : 22, latarnya = (q) => (latar && !q.luar ? latar : undefined); const tiap = (t, dt) => { hero.object.visible = false; for (const [o] of tersembunyi) o.visible = false; jalan += dt; const m = dari + (sampai - dari) * THREE.MathUtils.smoothstep(min(1, jalan / total), 0, 1); jarum.textContent = `${String(floor(m / 60) % 24).padStart(2, '0')}.${String(floor(m % 60)).padStart(2, '0')}`; if (akhir) { L.cahaya?.(L.jam ?? biasanya); jamLihat((daftar[adeganKe()]?.jam ?? L.jam ?? biasanya) * 60); } else if (L.cahaya) L.cahaya(m / 60); else jamLihat(m); L.gerak?.(dt); }, latar = L.latar;
        hero.object.visible = false; jarum.hidden = akhir; tiap(0, 0); await putar(daftar.map((q) => ({ lagu: .45, cahaya: 1.1, ...q, ...latarnya(q) && { latar }, ...q.luar && { pusat: L.pusat ?? [0, 0, -3], cahaya: q.cahaya }, tiap, sesudah: () => L?.pasca?.() }))); return true;
      } catch (e) { console.warn('adegan kegiatan:', jenis, e); return false; } finally { hero.object.visible = tampak; for (const [o, v] of tersembunyi) o.visible = v; bubarkan(); }
    },
  };
}
