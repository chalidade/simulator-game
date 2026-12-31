import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buatAkhir } from './adegan-akhir.js';
import { buatKisah } from './adegan-kisah.js';
import { RUMAH_IBU } from './adegan-gelap.js';
import { bahanFoto, denganFotoPanggung, FONT, lepasFotoPanggung, makeCanvas, muatFotoPanggung, papanFoto, texture } from './bahan.js';
import { Motor } from './motor.js';
import { HP } from './perangkat.js';
import { buatMakan } from './adegan-makan.js';
import { aset, asetAda, berkasAdegan, lepasAset, muatAset } from './aset-adegan.js';
import { buatKerja } from './adegan-kerja.js';
import { buatAntre, gedungAntre, muatAntre } from './antre.js';
import { buatDapur, muatDapur } from './dapur.js';
import { langitJam } from './langit-jam.js';
import { buatPapah } from './adegan-papah.js';
import { dandani, GAMBAR, gantung, isiKantor, isiKos, kainSelimut, kursiKantor as kursiBeroda, ranjang } from './isi-ruang.js';
import { muatKamar, PAKAI_KAMAR } from './kamar-kos.js';
import { bentukSelimut, buatPindah } from './adegan-pindah.js';
import { condongkan, genggam, pegangPipih, pose, raih } from './people.js';
import { salinOrang } from './pentas.js';
import { tinggi } from './peta.js';
import { alatPanggung, buatMainLuar } from './tantangan-luar.js';
import { buatMainAksi } from './tantangan-aksi.js';
import { buatMainRuang } from './tantangan-ruang.js';

// Adegan pendek pengganti layar gelap waktu jam dilompati: yang dikerjakan pemain diperlihatkan, jamnya berputar.
// Pertama kali tampil utuh, sesudah itu cuma satu potongan. Pemainnya disembunyikan dulu, yang bergerak salinannya.
const { sin, cos, PI, min, max, floor, hypot, atan2 } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), kata = (r) => new RegExp(r, 'i');

/** Diperiksa dari atas ke bawah. Yang dibaca tulisan pilihannya. */
const ATURAN = [
  ['papah', '^antar masuk$'],
  ['tidur', '^tidur|tetap tidur|lalu tidur|rebahan|istirahat satu jam'],
  // pekerjaan tangan didahulukan, supaya “melipat cucian” tidak dikira mencuci
  ['tempel', 'tempel|pasang papan'], ['jemur', 'jemur'], ['lipat', 'melipat|gunting kain'], ['perbaiki', 'perbaiki|betulkan|di bengkel'], ['cukur', 'potong rambut'],
  ['joget', 'joget'], ['kumpul', '^kenalkan|ojol makan di sini'], ['angkat', 'pemulung|botol bekas|yang bisa dijual|kerjakan berdua'], ['parkir', 'jaga parkir'], ['galon', 'galon'], ['cuci', 'cuci'],
  ['layani', 'jaga (toko|warung|stand)|layani|teriak|jualan|mencurangi pembeli|sif |giliran jaga'],
  ['kantor', 'internet|absen|kerja sampai|wawancara|lembur|kerjakan|kantor'],
  ['sapu', 'kerja bakti|sapu|selokan|bereskan|membereskan|bersihkan'],
  ['surat', 'antre|surat|formulir|loket|izin|sanggahan|fotokopi|bantuan (pemerintah|sembako)|iuran|periksa|layanan'],
  ['tulis', 'mengajar|berhitung|isi(kan)? |catat|tulis|hitung'],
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
  ['tempel', '^tempel(kan)? |^bantu menempel'], ['perbaiki', '^(bantu )?(perbaiki|memperbaiki|betulkan) '], ['mandi', '^mandi'], ['padam', 'karung basah'], ['lari', '^kejar|^ikut lari'], ['angkat', '^bantu angkat|^selamatkan barang|^jual barang'], ['tulis', 'buku tamu|petisi'], ['jalan', '^gendong|^titip ke pos'], ['surat', 'bantuan sembako \\(|^minta obat'],
  ['kopi', '^(kopi|teh|es teh|beli es teh|minta air putih)'], ['makan', '^(bakso|kuah dan mi|es (campur|lilin)|dua risol|mi (rebus|gelas))'],
].map(([k, r]) => [k, kata(r)]);
export const kegiatanPendek = (teks = '') => PENDEK.find(([, r]) => r.test(teks))?.[0] ?? null;
export const JENIS_KEGIATAN = [...new Set([...ATURAN.map(([k]) => k), ...PENDEK.map(([k]) => k), 'duduk'])];

const cat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...o });
const taruh = (g, geo, mat, x = 0, y = 0, z = 0, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const kotak = (g, w, h, d, mat, x, y, z, ry) => taruh(g, new THREE.BoxGeometry(w, h, d), mat, x, y, z, ry);
const papan = (g, jenis, warna, x, y, z, l, t, d) => taruh(g, papanFoto(jenis, l, t, d), bahanFoto(jenis, warna), x, y, z);

/**
 * @param alat { scene, props, hero, warga, putar(daftar), pandang(a, d, max), jamLihat(menit | null), naikkan(orang, motor), lingkungan() }
 */
/** Potongan yang titik-titiknya ditulis dari (0, 0) panggungnya, dipindahkan ke tempat asli panggung itu di kota. */
const digeser = (semua) => (q) => {
  const g = q.geser ?? semua; if (!g) return q;
  const titik = (v) => (typeof v === 'function' ? () => titik(v()) : Array.isArray(v) ? v.map((a, i) => a + g[i]) : v), baru = { ...q, luar: true, pusat: [g[0], 0, g[2]] };
  for (const k of ['dari', 'ke', 'lihat', 'lihatKe', 'fokus']) if (q[k]) baru[k] = titik(q[k]);
  if (q.rasa) baru.rasa = () => q.rasa().map(([o, r, k, ke]) => [o, r, k, ke?.isVector3 ? ke.clone().add(new THREE.Vector3(...g)) : ke]); return baru;
};

export function buatKegiatan({ jalanKosong, lapakAsli, perabotku = () => [], keluarga, lawanBicara, senjataku, scene, props, hero, warga, putar, pandang, jamLihat, naikkan, lingkungan, gemercik, adeganKe = () => 0, ambilHantu, bebas, sekitar, truk, motorKerja, seragam, jalurKosong = () => true, milikKu, diantar = () => {} }) {
  let L = null, dapurnya = null, antrean = null; const jarum = document.createElement('b'); jarum.className = 'jam'; jarum.hidden = true; document.querySelector('#adegan').append(jarum);
  const alat = (nama, s = 1) => { const g = new THREE.Group(); for (const { geometry, material } of props[nama] ?? []) { const m = new THREE.Mesh(geometry, material); m.castShadow = m.receiveShadow = true; m.userData.pinjam = true; g.add(m); } g.scale.setScalar(s); return g; };
  /** Salinan orang yang bisa digerakkan sendiri. */
  function salin(asal, induk) {
    const p = salinOrang(asal); induk.add(p.object); L.orang.push(p); return p;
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
  /** Kamar mandi dilihat dari luar: pintunya tertutup, bajunya tergantung, airnya mengalir dari bawah pintu. */
  function memandi() {
    const [s, g] = ruang(3, 3, '#cfe0df', '#aeb6b4', -5, 'mandi'), biru = cat('#3f7f96', { roughness: .5 }), asli = asetAda('mandi'), PX = asli ? 1 : .5; if (!asli) { kotak(g, .86, 2, .05, biru, .5, 1, -1.44); for (const y of [.55, 1.35]) kotak(g, .6, .6, .02, cat('#4c93ab', { roughness: .5 }), .5, y, -1.41); taruh(g, new THREE.SphereGeometry(.03, 14, 10), cat('#d8d2c0', { metalness: .7, roughness: .3 }), .16, 1, -1.39); for (const x of [.02, .98]) kotak(g, .08, 2.08, .08, cat('#e9e4d6'), x, 1.04, -1.44); kotak(g, 1.04, .08, .08, cat('#e9e4d6'), .5, 2.08, -1.44); }
    if (!asli) kotak(g, .5, .05, .03, bahanFoto('wood', '#8a6238'), -.35, 1.65, -1.47); const handuk = taruh(g, new RoundedBoxGeometry(.34, .72, .04, 3, .015), cat('#d8745a', { roughness: 1 }), -.42, 1.3, -1.43); handuk.visible = !asli; const genang = taruh(g, new THREE.CircleGeometry(.42, 32).rotateX(-PI / 2), cat('#9fc3cf', { roughness: .05, transparent: true, opacity: .55 }), PX, .012, asli ? -.98 : -1.12), uap = Array.from({ length: 8 }, () => { const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .1, depthWrite: false })); g.add(b); return b; }); for (const [x, z, h] of [[.3, -.75, .2], [.46, -.72, -.1]]) kotak(g, .1, .025, .26, cat('#2f6fb3'), x + PX - .5, asli ? .022 : .014, z, h); let t = 0;
    L.gerak = (dt) => { t += dt; genang.scale.setScalar(.6 + min(.6, t * .14)); handuk.rotation.z = sin(t * 1.4) * .02; uap.forEach((b, i) => { const u = (t * .25 + i / 8) % 1; b.position.set(PX + sin(i * 4 + t) * .3, 2.05 + u * .6, -1.3 + u * .3); b.scale.setScalar(.5 + u); b.material.opacity = .13 * (1 - u); }); if (floor(t * 1.4) !== floor((t - dt) * 1.4)) gemercik?.(); };
    return [{ lama: 3.2, ...asli ? { dari: [.35, 1.7, 1.25], ke: [.25, 1.6, 1.15], lihat: [.1, .85, -1.3], fov: [64, 60] } : { dari: [-.7, 1.6, 1.3], ke: [-.5, 1.5, 1.1], lihat: [.25, .85, -1.4], fov: [56, 51] } }];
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

  /** Narik ojol: membonceng penumpang di lajur kiri Jalan Raya. */
  function menarik() {
    const o = tamu(1, scene)[0], p = salin(hero, scene), m = new Motor(props, motorKerja()), z = 5.9, laju = 6.4, mulai = [14, -22, 34, -40, 0].map((_, i, l) => l[(i + L.kali) % l.length]), x0 = mulai.find((x) => jalurKosong(z, x - 7, x + 36)) ?? mulai[0]; seragam(p); scene.add(m.object); L.grup.push(m.object); m.object.visible = true; m.taruh(x0, z, PI / 2); m.pakai(true); m.v = laju; naikkan(p, m, scene); m.dudukkan(p); if (o) { naikkan(o, m.model.tamu[0], scene); m.dudukkan(o, true); } L.motor = m;
    L.gerak = (dt) => { m.x += laju * dt; m.y = tinggi(m.x, m.z); m.gambar(dt); m.dudukkan(p); p.update(dt); m.dudukkan(p); if (o) { o.update(dt); m.dudukkan(o, true); } }; const di = (a, y, s) => () => [m.x + a, y, z + s];
    return [{ lama: 3.6, dari: di(4.6, 1.75, 2.9), ke: di(3.6, 1.5, 3.3), lihat: di(-.2, 1.05, 0), fov: [48, 44], rasa: () => [[p, 'biasa', 1, null]] }, { lama: 2.4, dari: di(-3.8, 2, 2.2), ke: di(-4.4, 1.8, 1.8), lihat: di(1.5, 1.1, 0), fov: [48, 46] }];
  }

  /** gaya: dandanan ruangannya, lihat isi-ruang.js. Tanpa gaya: dinding polos dengan jendela biasa. */
  // ---- di dalam ruangan: panggung sendiri, digambar menggantikan kotanya ----------------------------------
  function ruang(l, d, warna, lantai, jendela, gaya) {
    const s = new THREE.Scene(); s.environment = lingkungan(); s.environmentIntensity = .25; const g = new THREE.Group(); s.add(g); papan(g, 'tile', lantai, 0, -.05, 0, l, .1, d); papan(g, 'plaster', warna, 0, 1.4, -d / 2 - .05, l, 2.8, .1); papan(g, 'plaster', warna, -l / 2 - .05, 1.4, 0, .1, 2.8, d); papan(g, 'plaster', warna, l / 2 + .05, 1.4, 0, .1, 2.8, d); papan(g, 'plaster', warna, 0, 1.4, d / 2 + .05, l, 2.8, .1); papan(g, 'plaster', '#e8e6de', 0, 2.85, 0, l, .1, d);
    const luar = new THREE.MeshBasicMaterial({ color: '#a9cfe8' }), kaca = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1), luar); kaca.position.set(jendela, 1.6, -d / 2 + .012); g.add(kaca); if (gaya) dandani(g, { l, d, warna, jendela, luar, gaya }); else for (const [x, y, w, h] of [[0, .53, 1.34, .07], [0, -.53, 1.34, .07], [-.63, 0, .07, 1.12], [.63, 0, .07, 1.12], [0, 0, .04, 1.06], [0, 0, 1.2, .04]]) kotak(g, w, h, .05, cat('#f3efe4'), jendela + x, 1.6 + y, -d / 2 + .03);
    const siang = new THREE.DirectionalLight('#fff', 1), lampu = new THREE.PointLight('#ffe2b0', 3, 9, 1.5), langit = new THREE.HemisphereLight('#cfe0ff', '#7a6a58', .5); siang.position.set(jendela + 1, 2.8, 2.5); siang.target.position.set(0, .5, -.4); siang.castShadow = true; siang.shadow.mapSize.set(1024, 1024); siang.shadow.normalBias = .03; for (const k of ['left', 'bottom']) siang.shadow.camera[k] = -3; for (const k of ['right', 'top']) siang.shadow.camera[k] = 3; lampu.position.set(0, 2.35, .3); s.add(siang, siang.target, lampu, langit);
    L.latar = { scene: s, orang: {}, malam: .2, update() {}, sesudah() {} }; L.cahaya = (j) => { langitJam(j, luar.color); const terang = THREE.MathUtils.smoothstep(luar.color.r + luar.color.g + luar.color.b, .5, 1.9); siang.color.copy(luar.color).lerp(new THREE.Color('#fff'), .5); siang.intensity = .15 + terang * 1.9; siang.position.x = jendela + 1 + (j % 24 - 12) * .35; langit.intensity = .3 + terang * .7; lampu.intensity = (L.gelapkan ? 1.8 : 5.5 - terang * 2) * (L.redup ?? 1); if (L.redup) langit.intensity *= .5; L.latar.malam = .55 - terang * .45; };
    return [s, g, luar];
  }
  function tidur() {
    const [s, g] = ruang(3, 3.2, '#e0d7c0', '#c9b9a4', .62, 'kos'); L.gelapkan = true; const asli = asetAda('kamar'), K = asli ? .5 : .36; ranjang(g, -.7, asli ? -.52 : -.46, { atas: asli ? .503 : .36, l: 1, p: asli ? 2.04 : 2.15, selimut: null }); isiKos(g, 3, 3.2, { tanpa: 'galon', jemuran: false }); const kain = bentukSelimut(asli ? 1.08 : .98); for (let i = 0; i < kain.attributes.position.count; i++) { const q = kain.attributes.position, a = q.getX(i), b = q.getZ(i); q.setY(i, q.getY(i) + (asli ? .02 + .005 * sin(a * 31 + b * 12) * sin(b * 23 - a * 9) + .004 * sin(a * 14 - b * 37) : 0)); } kain.computeVertexNormals(); const selimut = taruh(g, kain, (asli && kainSelimut()) || cat('#5b86a0', { roughness: 1, side: THREE.DoubleSide }), -.7, asli ? K + .03 : K - .01, asli ? -.17 : -.125);
    if (!aset(g, 'kamar.nakas', .12, 0, -1.36)) kotak(g, .4, .42, .34, bahanFoto('wood', '#a87a4a'), .1, .21, -1.3); if (!asli) taruh(g, new THREE.CylinderGeometry(.03, .025, .11, 18), cat('#d8e6ea', { roughness: .1, transparent: true, opacity: .6 }), .02, .475, -1.3); kotak(g, .075, .012, .15, cat('#15171c', { roughness: .3 }), .2, asli ? .508 : .43, -1.26, .3);
    const p = salin(hero, s); letak(p, -.7, .3, 0); p.fall(); for (let i = 0; i < 80; i++) p.update(.05); p.position.y = K + .005; p.object.updateMatrixWorld(true); const k = s.worldToLocal(p.object.getObjectByName('Head').getWorldPosition(V())); p.position.z += (asli ? -1.17 : -1.25) - k.z; p.position.x += -.7 - k.x; p.object.traverse((o) => { if (o.name === 'Shoes') o.visible = false; }); let t = 0; L.gerak = (dt) => { t += dt; p.update(dt); selimut.scale.y = 1 + sin(t * 1.7) * .045; }; L.pasca = () => pose(p, 'baring');
    return [{ lama: 3.6, dari: [1.1, 1.75 + K - .36, .95], ke: [.8, 1.55 + K - .36, .6], lihat: [-.5, .45 + (K - .36) * .5, -.7], fov: [48, 44], hitam: .6, rasa: () => [[p, 'tidur', 1, null]] }, { lama: 2.6, dari: [.12, asli ? 1.4 : 1.12, asli ? -.55 : -.5], ke: [.0, asli ? 1.32 : 1.04, asli ? -.68 : -.62], lihat: [-.68, asli ? .66 : .5, asli ? -1.2 : -1.1], fov: [36, 33], pudar: .6, rasa: () => [[p, 'tidur', 1, null]] }];
  }
  /** Tanpa kamar: tidur di bangku panjang terminal, kopernya jadi bantal. */
  function emper() {
    const s = isiGrup(), g = s, geser = [104, tinggi(104, 76), 76]; s.position.set(...geser); const kayu = bahanFoto('wood', '#7d6040'), p = salin(hero, s); for (const z of [-1.0, -.8, -.6]) kotak(g, 2.3, .04, .16, kayu, -.4, .44, z); for (const x of [-1.4, .6]) kotak(g, .07, .42, .56, cat('#3a3f45'), x, .21, -.8);
    const koper = alat('koper'); if (!koper.children.length) kotak(koper, .46, .2, .34, cat('#7a4a2e'), 0, .1, 0); koper.position.set(-1.3, .46, -.8); g.add(koper); letak(p, 0, -.8, PI / 2); p.fall(); for (let i = 0; i < 80; i++) p.update(.05); p.position.y = .5; p.object.updateMatrixWorld(true); const k = s.worldToLocal(p.object.getObjectByName('Head').getWorldPosition(V())); p.position.x += -1.24 - k.x; p.position.z += -.8 - k.z;
    L.gerak = (dt) => p.update(dt); L.pasca = () => { pose(p, 'baringSempit'); for (const [s, a] of [['Left', -1], ['Right', 1]]) genggam(p, s, [a * .12, -.02, 1], [0, -1, 0], [.18, .22, .16, .15]); }; return [{ geser, lama: 3.6, dari: [1.6, 1.6, 1.5], ke: [1.2, 1.45, 1.25], lihat: [-.4, .6, -.8], fov: [48, 44], hitam: .6, rasa: () => [[p, 'tidur', 1, null]] }, { geser, lama: 2.4, dari: [-.7, 1.35, .35], ke: [-.8, 1.25, .2], lihat: [-1.15, .65, -.8], fov: [38, 35], pudar: .6, rasa: () => [[p, 'tidur', 1, null]] }];
  }
  function kantor() {
    const [s, g] = ruang(5, 4.4, '#e6eaec', '#a9a9a4', .75, 'kantor'), kayu = bahanFoto('wood', '#c9a87a'), hitam = cat('#22262c', { roughness: .4 }), layar = new THREE.MeshBasicMaterial({ color: '#bcd6f2' });
    const meja = (x, z, h) => { const m = new THREE.Group(); m.position.set(x, 0, z); m.rotation.y = h; g.add(m); if (aset(m, 'kantor.meja', 0, 0, 0, PI)) return m; kotak(m, 1.2, .04, .6, kayu, 0, .72, 0); for (const a of [-.55, .55]) kotak(m, .04, .72, .56, kayu, a, .36, 0); kotak(m, .34, .015, .23, hitam, 0, .75, -.05); const l = kotak(m, .34, .22, .012, hitam, 0, .865, .09); l.rotation.x = -.2; const k = new THREE.Mesh(new THREE.PlaneGeometry(.31, .19), layar); k.position.set(0, .866, .081); k.rotation.set(.2, PI, 0); m.add(k); return m; };
    isiKantor(g, 5, 4.4, { jam: (L.menit ?? 600) / 60, map: 2.45 }); const bangku = (x, z) => kursiBeroda(g, x, z, 0); const M = meja(0, .35, 0), lain = tamu(2, s), p = salin(hero, s); duduk(p, 0, -.42, 0); bangku(...bawah(p)); const tumpuk = Array.from({ length: 12 }, (_, i) => kotak(M, .21, .012, .29, cat(i % 3 ? '#fbfaf4' : '#e9d9a8'), -.42, .748 + i * .0125, 0, i * .13)); lain.forEach((o, i) => { const x = i ? 1.6 : -1.6; meja(x, -.7, 0); duduk(o, x, -1.47, 0); bangku(...bawah(o)); }); let t = 0;
    L.gerak = (dt) => { t += dt; for (const o of [p, ...lain]) o.update(dt); tumpuk.forEach((b, i) => { b.visible = i < 2 + t * 2.2; }); }; L.pasca = () => [p, ...lain].forEach((o, i) => pose(o, 'dorong', .72 + sin(t * 11 + i * 2) * .06));
    return [{ lama: 3.2, dari: [1.5, 1.65, 2.05], ke: [1.1, 1.5, 1.85], lihat: [0, .9, -.4], fov: [50, 46] }, { lama: 2.2, wajah: [p, [.36, .06, 1.05], [.26, .05, .9]], rasa: () => [[p, 'tahan', .9, V(0, .85, .4)]] }];
  }
  function mengantre() {
    const [s, g] = ruang(5.4, 5, '#dde3d6', '#c4bfb2', 1.6, 'kantor'), kayu = bahanFoto('wood', '#a87a4a'); kotak(g, 2.4, 1, .5, kayu, -1, .5, -1.4); kotak(g, 2.5, .05, .62, cat('#e9e2d0'), -1, 1.02, -1.4); const [c, x] = makeCanvas(256, 160), angka = texture(c), tulis = (n) => { x.fillStyle = '#14181f'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#ffb84a'; x.textAlign = 'center'; x.font = `28px ${FONT}`; x.fillText('NOMOR ANTREAN', 128, 38, 230); x.font = `92px ${FONT}`; x.fillText(String(n), 128, 128); angka.needsUpdate = true; }; tulis(9); const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, .56), new THREE.MeshBasicMaterial({ map: angka })); m.position.set(-1, 2.05, -2.46); g.add(m);
    const petugas = salin(warga.kantoran ?? warga.sinta, s); letak(petugas, -1, -1.95, 0); const l = tamu(3, s), p = salin(hero, s), BARIS = [[-1.5, .5], [-.85, .5], [.45, .5], [-.2, .5]]; [...l, p].forEach((o, i) => { const [a, b] = o === p ? BARIS[3] : BARIS[i]; duduk(o, a, b, PI); const [kx, kz] = bawah(o), oranye = cat('#c96a2a'); kotak(g, .44, .04, .44, oranye, kx, .43, kz); kotak(g, .44, .36, .035, oranye, kx, .74, kz + .235); for (const i of [-.19, .19]) { kotak(g, .03, .92, .03, cat('#3a3f45'), kx + i, .46, kz + .235); kotak(g, .03, .42, .03, cat('#3a3f45'), kx + i, .21, kz - .19); } }); const berkas = kotak(p.object, .23, .31, .012, cat('#c49a5a'), 0, .72, .3); berkas.rotation.x = -1.1; let t = 0, n = 9;
    L.gerak = (dt) => { t += dt; for (const o of [petugas, p, ...l]) { if (o === petugas) o.move(0, 0); o.update(dt); } const k = 9 + floor(t / 1.1); if (k !== n) tulis(n = k); };
    return [{ lama: 3, dari: [1.9, 1.75, 2.0], ke: [1.5, 1.6, 1.7], lihat: [-.6, 1.0, -.8], fov: [54, 50] }, { lama: 2.4, wajah: [p, [.34, .03, 1.05], [.24, .02, .86]], rasa: () => [[p, 'tahan', 1, V(-1, 2, -2.4)]] }, { lama: 1.8, dari: [-.2, 1.7, -.5], ke: [-.35, 1.72, -.7], lihat: [-1, 1.85, -2.4], fov: [46, 42] }];
  }

  /** Ruang wawancara: pelamar dan pewawancaranya duduk berhadapan di meja. Dipakai selama percakapannya, lihat `buka`. */
  function wawancara() {
    const [s, g] = ruang(4.6, 4.2, '#e6eaec', '#a9a9a4', 1.15, 'kantor'); gantung(g, 'sertifikat', .62, .44, -.35, 1.75, -2.09, 0, GAMBAR.sertifikat); isiKantor(g, 4.6, 4.2, { tanpa: 'arsip tanaman', jam: 9.1 }); const kayu = bahanFoto('wood', '#b98a5c'), hitam = cat('#22262c', { roughness: .4 }), perak = cat('#aeb6ba', { metalness: .6, roughness: .35 }); if (!aset(g, 'kantor.meja-kosong', 0, .008, 0, PI, [1.15, 1, 1.1])) { kotak(g, 1.7, .045, .8, kayu, 0, .725, 0); for (const x of [-.8, .8]) kotak(g, .05, .7, .7, kayu, x, .35, 0); kotak(g, 1.55, .45, .03, kayu, 0, .48, -.05); }
    const kursiKantor = (p, w, h) => { const [x, z] = bawah(p); if (aset(g, 'kantor.kursi', x, 0, z, h + PI)) return; const k = new THREE.Group(); k.position.set(x, 0, z); k.rotation.y = h; g.add(k); taruh(k, new RoundedBoxGeometry(.5, .08, .48, 4, .03), cat(w), 0, .42, 0); taruh(k, new RoundedBoxGeometry(.48, .56, .07, 4, .03), cat(w), 0, .82, -.26); for (const a of [-.21, .21]) { kotak(k, .03, .42, .03, perak, a, .2, .19); kotak(k, .03, 1.0, .03, perak, a, .5, -.23); } };
    const p = salin(hero, s), h = salin([warga.pengawas, warga.kantoran, warga.raka, warga.slamet].find((o) => o?.clips) ?? hero, s); duduk(p, 0, .5, PI); kursiKantor(p, '#3f6d8f', PI); duduk(h, 0, -.56, 0); kursiKantor(h, '#22262c', 0);
    const [c, x] = makeCanvas(256, 72), papanNama = texture(c); x.fillStyle = '#1d3a5c'; x.fillRect(0, 0, 256, 72); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `44px ${FONT}`; x.fillText('HRD', 128, 52); papanNama.needsUpdate = true; const n = new THREE.Mesh(new THREE.PlaneGeometry(.24, .068), new THREE.MeshStandardMaterial({ map: papanNama, roughness: .5 })); kotak(g, .25, .075, .03, hitam, .55, .785, .26); n.position.set(.55, .785, .276); g.add(n);
    kotak(g, .34, .014, .23, hitam, .5, .755, -.14); const tutup = kotak(g, .34, .22, .012, hitam, .5, .865, -.0); tutup.rotation.x = .2; const cv = kotak(g, .21, .004, .29, cat('#fbfaf4'), 0, .751, -.12); for (let i = 0; i < 7; i++) kotak(g, i ? .15 : .1, .001, .008, cat('#66718a'), i ? 0 : -.025, .7545, -.22 + i * .032); cv.castShadow = false; const gelas = taruh(g, new THREE.CylinderGeometry(.036, .03, .1, 22), cat('#e6f1f4', { transparent: true, opacity: .5, roughness: .08 }), -.42, .8, .12); gelas.castShadow = false;
    kotak(g, .9, 1.7, .4, cat('#c3cace'), -1.75, .85, -1.85); for (let i = 0; i < 4; i++) kotak(g, .8, .02, .42, cat('#8f989d'), -1.75, .22 + i * .42, -1.84); for (let i = 0; i < 9; i++) kotak(g, .07, .3, .26, cat(['#c8473a', '#3f6d8f', '#e0b23a'][i % 3]), -2.05 + i * .075, 1.86, -1.85); const pot = taruh(g, new THREE.CylinderGeometry(.16, .12, .3, 24), cat('#e9e4d6'), 1.95, .15, -1.75); for (let i = 0; i < 9; i++) { const d = taruh(pot, new THREE.SphereGeometry(.1, 12, 8), cat(i % 2 ? '#4f8a4a' : '#3f7440', { roughness: .7 }), cos(i * 2.4) * .12, .32 + i * .055, sin(i * 2.4) * .12, i); d.scale.set(.5, 1.5, .25); d.rotation.x = .5; }
    for (const [x, z] of [[1.5, .9], [1.3, -1.2]]) { const l = new THREE.PointLight('#fff4e2', 3.2, 6, 1.4); l.position.set(x, 2.2, z); s.add(l); }
    const pena = taruh(g, new THREE.CylinderGeometry(.005, .004, .14, 10), cat('#1762a8'), 0, 0, 0); let t = 0;
    L.gerak = (dt) => { t += dt; for (const o of [p, h]) { condongkan(o, 0); o.update(dt); } };
    L.pasca = () => {
      condongkan(h, .1); condongkan(p, .05); const X = .03 + sin(t * 1.3) * .03, o = h.position, q = p.position; pena.position.set(-X - .02, .81, -.17); pena.rotation.set(-.55, 0, .3); raih(h, 'Right', [-X - .055 - o.x, .815 - o.y + sin(t * 15) * .003, -.235 - o.z], [-1, -.3, -.2]); genggam(h, 'Right', [.35, -.35, 1], [.75, -.6, 0], [.75, .9, .5, .45]); raih(h, 'Left', [.2 - o.x, .785 - o.y, -.24 - o.z], [1, -.3, -.2]); genggam(h, 'Left', [-.5, -.1, 1], [0, -1, 0], [.08, .12, .1, .1]);
      for (const [sisi, a] of [['Right', -1], ['Left', 1]]) { raih(p, sisi, [a * .1, .62 - q.y, .3], [a, -.5, -.3]); genggam(p, sisi, [-a * .35, -.1, 1], [0, -1, 0], [.2, .25, .2, .2]); }
    };
    return { kamu: p, lawan: h, luas: { dari: [2.0, 1.55, .75], lihat: [0, .9, -.1], fov: 46 }, dia: { dari: [.62, 1.38, 1.0], lihat: [-.03, 1.0, -.75], fov: 42 }, aku: { dari: [.72, 1.36, -.95], lihat: [-.03, .98, .65], fov: 42 } };
  }
  /** Hari kerja: meja sendiri di antara meja teman-temannya. */
  const diMeja = () => { kantor(); const [a, b] = L.orang; return { kamu: L.orang.at(-1), lawan: a ?? b, luas: { dari: [1.5, 1.6, 2.0], lihat: [0, .85, -.4], fov: 50 }, aku: { dari: [.75, 1.4, 1.35], lihat: [-.03, .92, -.35], fov: 44 } }; };
  const RUANGAN = { wawancara, kantor: diMeja };
  const karung = () => alat('goods_sack'), dus = () => { const g = new THREE.Group(); kotak(g, .4, .28, .32, cat('#b98a55'), 0, .14, 0); kotak(g, .06, .284, .324, cat('#d8bd8d'), 0, .14, 0); return g; };
  // tantangan di tengah misi, dimainkan di panggung 3D: aturannya di tantangan-main.js
  const alatMain = { L: () => L, salin, letak, duduk, ruang, lapangan, isiGrup, taruh, kotak, cat, alat, kursi, bawah, belokKe, hero, warga, scene, props, naikkan, Motor, HP, sekitar, jalanKosong, lapakAsli };
  alatMain.P = alatPanggung(alatMain); const PANGGUNG = buatMainLuar(alatMain); alatMain.konter = PANGGUNG.konter; Object.assign(PANGGUNG, buatMainRuang(alatMain), buatMainAksi(alatMain));
  const NASKAH = {
    main: () => PANGGUNG[L.main.spek.jenis](),
    tidur, emper, kantor, parkir, narik: menarik, layani: melayani, kumpul: berkumpul, jalan: berjalan, joget: menari, sapu: menyapu, lari: mengejar, mandi: memandi, duduk: () => bersila(null, 'biasa'),
    ...buatAkhir({ L: () => L, salin, letak, duduk, ruang, lapangan, taruh, kotak, cat, alat, ke, hero, warga, scene }),
    ...buatKisah({ L: () => L, salin, letak, duduk, ruang, lapangan, isiGrup, taruh, kotak, cat, alat, kursi, bawah, ke, belokKe, tamu, hero, warga, scene, ambilHantu, props, truk, naikkan, milikKu, keluarga, lawanBicara, senjataku, gedung: () => antrean, potongan: adeganKe }),
    ...buatKerja({ L: () => L, salin, letak, duduk, ruang, lapangan, isiGrup, taruh, kotak, cat, bawah, kursi, tamu, hero, warga, scene, props, pandang, bebas }),
    ...buatDapur({ L: () => L, salin, letak, ruang, taruh, kotak, cat, hero, dapur: () => dapurnya }),
    ...buatAntre({ L: () => L, salin, letak, duduk, bawah, taruh, kotak, cat, hero, warga, lingkungan, gedung: () => antrean, lama: mengantre }),
    ...buatPapah({ L: () => L, salin, duduk, bawah, hero, warga, scene, diantar }),
    ...buatPindah({ perabotku, L: () => L, salin, letak, lurus, taruh, kotak, cat, isiGrup, hero, scene }),
    angkat: () => angkut(() => ((/karung/.test(L.teks) || L.acak % 2) && props.goods_sack?.length ? karung() : dus()), 5),
    ...buatMakan({ L: () => L, kursi, bebas, sekitar, salin, letak, duduk, ruang, isiGrup, taruh, kotak, papan, cat, alat, tamu, hero, warga, scene, pandang }),
  };
  /** Tunggu unduhannya paling lama 4 detik; kalau tidak datang, adegannya memakai bentuk sederhananya. */
  const tunggu = (janji) => { let habis = false; return Promise.race([janji.then((v) => { if (habis) v.buang?.(); return v; }), new Promise((r) => { setTimeout(() => { habis = true; r(null); }, 4000); })]).catch(() => null); };
  function bubarkan() {
    if (!L) return; for (const p of L.orang) { p.object.removeFromParent(); p.mixer.stopAllAction(); } const buang = (o) => { if (o.isMesh && !o.userData.pinjam && !o.isSkinnedMesh) { o.geometry.dispose(); for (const m of [o.material].flat()) if (!m.map || m.map.isCanvasTexture) m.dispose(); } };
    for (const g of L.grup) { g.removeFromParent(); if (g.name !== 'pinjam') g.traverse((o) => { if (o.parent && !o.isSkinnedMesh && g.isGroup && !L.motor) buang(o); }); } L.latar?.scene.traverse((o) => { if (o.shadow?.map) o.shadow.map.dispose(); buang(o); }); if (L.latar) { lepasAset(); lepasFotoPanggung(); } L = null; jarum.hidden = true; jamLihat(null);
  }
  return {
    get kini() { return L?.jenis ?? null; },
    /** Unduh perabot dapur lebih dulu, selagi pemain masih di jalan. */
    siapkanDapur() { muatDapur().catch(() => {}); },
    /** Motor yang sedang melaju di adegan, supaya lalu lintas menghindarinya. */
    get motor() { return L?.motor?.object ? L.motor : null; },
    /** Ruangan yang terus digambar selama percakapan, menggantikan kota di sekitar pemain. Mengembalikan null kalau tidak bisa. */
    /** Unduh isi ruangan percakapan lebih dulu, supaya sudah ada waktu dibuka. */
    siapkanRuangan: () => Promise.all([muatAset('kantor'), muatFotoPanggung()]),
    buka(nama, menit) {
      if (L || !RUANGAN[nama]) return null; L = { jenis: `ruangan-${nama}`, teks: '', kali: 0, sembunyi: [], menit, orang: [], grup: [], asal: hero.position.clone(), hadap: hero.heading, alas: 0, acak: floor(menit), gerak: null, pasca: null, cahaya: null }; let R; try { R = denganFotoPanggung(RUANGAN[nama]); } catch (e) { console.warn('ruangan percakapan:', nama, e); bubarkan(); return null; }
      const milik = L, dari = V(...R.luas.dari), lihat = V(...R.luas.lihat), A = V(), B = V(); let mau = R.luas, fov = mau.fov, t = 0, tahan = 0;
      return {
        nama, get scene() { return milik.latar.scene; }, malam: () => milik.latar.malam,
        /** Siapa yang bicara: kameranya pindah ke dia, dan mulutnya bergerak. */
        bicara(id, lama) { R.kamu.talk(0); R.lawan?.talk(0); const aku = id === 'kamu'; if (id !== 'layar') (aku ? R.kamu : R.lawan)?.talk(lama); mau = id === 'layar' ? R.luas : (aku ? R.aku : R.dia) ?? R.luas; tahan = t < .1 ? 1.6 : 0; },
        update(dt, menitKini, kamera) {
          if (L !== milik) return; t += dt; L.cahaya?.(menitKini / 60); L.gerak?.(dt); L.pasca?.(); const m = (tahan -= dt) > 0 ? R.luas : mau, k = t < .05 ? 1 : 1 - Math.exp(-3.2 * dt); dari.lerp(A.set(...m.dari), k); lihat.lerp(B.set(...m.lihat), k); fov += (m.fov - fov) * k;
          kamera.position.copy(dari); kamera.fov = fov * (kamera.aspect < .8 ? 1.35 : 1); kamera.updateProjectionMatrix(); kamera.lookAt(B.copy(lihat).setY(lihat.y - .16)); kamera.updateMatrixWorld();
        },
        tutup() { if (L === milik) bubarkan(); },
      };
    },
    /** tahan(): satu potongan saja, sampai ini benar.
     * jenis dari jenisKegiatan; dari, ke: menit sejak tengah malam; kali: sudah berapa kali ditonton; tambah: potongan sendiri di akhir. */
    async putar(jenis, { dari, ke: sampai, kali = 0, teks = '', lama = 2.4, potong = null, tahan = null, main = null } = {}) {
      if (jenis === 'padam') dapurnya ??= await tunggu(muatDapur()); const berkas = main ? berkasAdegan(main.spek.jenis === 'cegah' ? main.spek.nama : `main-${main.spek.jenis}`) : berkasAdegan(jenis, teks); if (PAKAI_KAMAR.has(jenis) || berkas.length) await tunggu(Promise.all([PAKAI_KAMAR.has(jenis) && muatKamar(), muatFotoPanggung(), ...berkas.map(muatAset)]));
      if (L || !NASKAH[jenis]) return false; if (jenis === 'surat' || RUMAH_IBU.has(jenis)) { const nama = jenis === 'surat' ? gedungAntre(teks) : 'rumah-ibu'; antrean = await tunggu(muatAntre(nama)); if (L) { antrean?.buang(); antrean = null; return false; } } const p = hero.position, tampak = hero.object.visible; let tersembunyi = []; L = { jenis, teks, kali, sembunyi: [], menit: dari, orang: [], grup: [], asal: p.clone(), hadap: hero.heading, alas: 0, acak: kali + floor(dari ?? 0), gerak: null, pasca: null, cahaya: null, motor: jenis === 'parkir', emper, main };
      try {
        let daftar = denganFotoPanggung(NASKAH[jenis]); if (!daftar.length) return false; tersembunyi = [...new Set(L.sembunyi)].map((o) => [o, o.visible]); daftar = daftar.map(digeser(L.geser)); if (tahan) daftar = [{ ...daftar.find((q) => q.ulang) ?? daftar.find((q) => !q.wajah) ?? daftar[0], lama, teks: null, pudar: 0, sampai: tahan }]; else if (potong !== null) { const l = daftar.filter((q) => !q.wajah); daftar = [{ ...l[potong % l.length], lama, teks: null, hitam: .3, pudar: .3 }]; } else if (kali) daftar = [{ ...daftar.find((q) => q.ulang) ?? daftar[0], lama, pudar: daftar.length > 1 ? daftar.at(-1).pudar : daftar[0].pudar }]; const total = daftar.reduce((n, q) => n + q.lama, 0); let jalan = 0;
        const akhir = /^(akhir|kisah)-/.test(jenis), biasanya = jenis.startsWith('kisah-') ? dari / 60 : 22, latarnya = (q) => (latar && !q.luar ? latar : undefined); const tiap = (t, dt) => { hero.object.visible = false; for (const [o] of tersembunyi) o.visible = false; jalan += dt; const m = dari + (sampai - dari) * THREE.MathUtils.smoothstep(min(1, jalan / total), 0, 1); jarum.textContent = `${String(floor(m / 60) % 24).padStart(2, '0')}.${String(floor(m % 60)).padStart(2, '0')}`; if (main) { const q = L.jam ?? dari / 60; L.cahaya?.(q); if (!latar) jamLihat(q * 60); } else if (akhir) { L.cahaya?.(L.jam ?? biasanya); jamLihat((daftar[adeganKe()]?.jam ?? L.jam ?? biasanya) * 60); } else if (L.cahaya) L.cahaya(m / 60); else jamLihat(m); L.gerak?.(dt); }, latar = L.latar;
        hero.object.visible = false; jarum.hidden = akhir || !!tahan; tiap(0, 0); await putar(daftar.map((q) => ({ lagu: .45, cahaya: 1.1, ...q, ...latarnya(q) && { latar }, ...q.luar && { pusat: L.pusat ?? [0, 0, -3], cahaya: q.cahaya }, tiap, sesudah: () => L?.pasca?.() }))); return true;
      } catch (e) { console.warn('adegan kegiatan:', jenis, e); return false; } finally { L?.usai?.(); hero.object.visible = tampak; for (const [o, v] of tersembunyi) o.visible = v; bubarkan(); antrean?.buang(); antrean = null; }
    },
  };
}
