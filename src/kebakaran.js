import * as THREE from 'three';
import { ADEGAN, API, TERIAK, TOLONG, bekasKebakaran, catatKebakaran, daftarTolong, kebakaranTerbuka, lewatkanKebakaran, bantuWati, milikTerancam, poskoTerbuka, ringkasKebakaran, siapMenolong, tolongSiapa } from './kebakaran-data.js';
import { BARANG, buatApi, buatBekas } from './api.js';
import { FONT, board } from './bahan.js';
import { ambilGlb } from './loader.js';
import { condongkan, genggam, pose, raih } from './people.js';
import { mulaiBatuk, rasakan, tatap } from './peran.js';
import { HP } from './perangkat.js';
import { diGang } from './peta.js';
import { gemuruh } from './sound.js';

const { hypot, atan2, sin, cos, min, max, floor, PI } = Math, jepit = (x, a, b) => min(b, max(a, x)), { lerp } = THREE.MathUtils, halus = (x) => x * x * (3 - 2 * x);
const [AX, AZ] = API.aman, BARIS = HP ? ['yanto', 'heru', 'lastri'] : ['yanto', 'gino', 'udin', 'heru', 'lastri'], BARIS_X = -1.22, BARIS_Z = -9.3, SELA = 1.3, TIANG = [-9.2, 2.7];
const PANAS = [0, .75, 1.3, 1.8];      // jarak yang terasa panas dari muka rumahnya, menurut besarnya api
const WARGA = ['rt', 'sum', 'kakek', 'tini', 'wati', 'satpam', 'hansip', ...BARIS];

/**
 * Misi "Kebakaran di gang": menolong warga sebelum terlambat, lalu apinya dipadamkan. Dipanggil dari misi.js, dan memakai alat-alatnya.
 * gambar(dt) dipanggil tiap gambar, juga di dalam adegan: apinya, asapnya, dan bekasnya di hari-hari berikutnya.
 */
export function buatKebakaran({ scene, adegan, sekitar, kini, mulai, bubar, usai, taruh, sembunyikan, gerak, hadap, ikuti, rekam, ajakMisi, hero, warga, ramai, hari, celetuk, kabar, play, spanduk, gelap, arahKamera, naik, turun, pinjam, jadwal, hangatkan, partikel, lampu, rumahGang, tanaman, kamera }) {
  const H = hero.position, api = buatApi({ scene, hangatkan, partikel, lampu }), bekas = buatBekas({ scene, hangatkan, rumah: rumahGang, tanaman }), barang = {}, ember = [], penonton = [], dipinjam = []; let truk = null, trukJadi = null, posko = false, hitung = 0, bunyi = 0, V = null, kayuPaksa = false, siagaHangat = false;
  const jarak = (p) => hypot(p.x - H.x, p.z - H.z), kePanas = () => hypot(max(0, 1.6 - H.x), max(0, Math.abs(H.z - API.rumah[1]) - 1.7));

  // ---- barang yang diangkut -------------------------------------------------------------------------------
  function siapkanBarang() {
    if (barang.ada) return; barang.ada = true; for (const [id, T] of Object.entries(TOLONG)) if (T.bawa) barang[id] = Array.from({ length: T.kali }, () => { const o = BARANG[T.bawa](); o.visible = false; scene.add(o); return o; });
    siapkanTong(); for (let i = 0; i <= BARIS.length; i++) { const o = BARANG.ember(); o.visible = false; scene.add(o); ember.push(o); } hangatkan([...Object.values(barang).flat().filter((o) => o.isObject3D), ...ember, tong, tumpukan]).catch(() => {});
  }
  const letakAsal = (id, i) => { const [x, z] = TOLONG[id].di; return [x + (i ? .05 : 0), 0, z + (i ? .42 : 0)]; }, letakAman = (n) => [AX - 1.15 + (n % 4) * .52, 0, AZ - .1 + floor(n / 4) * .5];
  function kembalikanBarang(id) { barang[id].forEach((o, i) => { scene.add(o); o.position.set(...letakAsal(id, i)); o.rotation.set(0, i * .6, 0); o.scale.setScalar(1); }); }
  function angkat(m, id) { const o = barang[id].find((q) => q.parent === scene && !m.sampai.has(q)); if (!o) return; hero.object.add(o); o.position.set(0, id === 'koper' ? .84 : .82, .37); o.rotation.set(0, 0, 0); m.bawa = id; m.benda = o; play.ambil?.(); if (id !== 'usaha' && id !== 'koper') m.ditolong ??= id; }
  function letakkan(m) { const id = m.bawa, o = m.benda; m.bawa = m.benda = null; scene.add(o); o.position.set(...letakAman(m.sampai.size)); o.rotation.set(0, m.sampai.size * .7, 0); m.sampai.add(o); play.bentur?.(); if (--m.sisa[id] > 0) kabar(`${TOLONG[id].tandanya}: tinggal ${m.sisa[id]} lagi`, 'baik'); else selamat(m, id); }
  function selamat(m, id) { m.selamat.push(id); m.tuntun = m.tuntun && id !== 'kakek'; spanduk(id === 'usaha' ? 'Daganganmu aman' : id === 'koper' ? 'Kopermu aman' : `${TOLONG[id].nama} tertolong`, m.selamat.length < daftarTolong(hari()).length ? 'Masih ada waktu untuk yang lain?' : 'Semua sudah aman', true); play.masuk(); }
  function terlambat(m, id) {
    m.hilang.push(id); for (const o of barang[id] ?? []) if (!m.sampai.has(o)) o.visible = false; if (m.bawa === id) { m.benda.visible = false; scene.add(m.benda); m.bawa = m.benda = null; }
    if (id === 'tini') { play.ledak(); m.goyang = .6; kabar('Tabung gas Bu Tini meledak!', 'buruk'); } else if (id === 'sum') kabar('Cucian Mbak Sum terbakar', 'buruk'); else if (id === 'kakek') { kabar('Pak RT menggendong Kakek Darmo keluar. Kamu terlambat', 'buruk'); warga.kakek.object.visible = false; } else if (id === 'usaha') kabar('Api kena atap tempat usahamu', 'buruk'); else kabar('Ada orang keluar dari kamar kosmu. Uangmu diambil', 'buruk');
  }

  // ---- warga: barisan ember, penonton, pemadam --------------------------------------------------------------
  /**
   * Embernya berpindah dari tangan ke tangan, dan tidak pernah lepas dari tangan. Tiap orang bergantian menghadap ke belakang untuk menerima, lalu ke depan untuk memberi;
   * tetangganya selalu berlawanan arah, jadi mereka bertemu muka. Yang paling belakang menciduk dari tong, yang paling depan menyiram lalu menaruh embernya di tumpukan.
   */
  function barisan(m, dt, k = 1) {
    siapkanTong(); m.oper = (m.oper ?? 0) + dt * k / 1.05; const orang = [...BARIS.map((id) => warga[id]), ...(m.ikut ? [hero] : [])], n = orang.length, c = floor(m.oper), f = m.oper - c, u = halus(jepit((f - .14) / .72, 0, 1)), P = partikel(), ada = new Set();
    tong.visible = tumpukan.visible = true; tong.position.set(BARIS_X, 0, BARIS_Z + (n - 1) * SELA + .72); tumpukan.position.set(BARIS_X + .52, 0, BARIS_Z + .12); for (const o of ember) o.visible = false;
    orang.forEach((p, i) => {
      if (p !== hero && !p.misi) return; const isi = (i + c) % 2 !== 0, s = isi ? 1 - 2 * u : 2 * u - 1, depan = i === 0, x = BARIS_X, z = BARIS_Z + i * SELA; if (p !== hero) gerak(p, 0, 0, 0, dt); p.position.set(x, 0, z);
      // s 1: menghadap ke belakang, -1: menghadap ke depan. Yang paling depan menyiram ke arah rumah Bu Wati
      p.heading = depan ? PI / 2 - s * PI / 2 - (s < 0 ? s : 0) * -.55 : PI / 2 - s * PI / 2; const o = ember[i], skala = p.object.scale.y || 1, ujung = Math.abs(s), siram = depan && isi ? halus(jepit((f - .74) / .22, 0, 1)) : depan ? 1 - halus(jepit(f / .2, 0, 1)) : 0;
      let maju = .4 + .25 * ujung ** 3, y = 1 + .03 * ujung, miring = 0, condong = .04 + .13 * ujung ** 3, pegang = isi;
      if (i === n - 1 && isi && f < .4) { const d = 1 - halus(f / .4); y = lerp(1, .5, d); maju = lerp(.4, .66, d); condong = lerp(.05, .5, d); }      // menciduk dari tong
      if (i === n - 1 && !isi && f > .7) { const d = halus((f - .7) / .3); condong = lerp(.05, .5, d); y = lerp(1, .66, d); maju = lerp(.4, .6, d); }
      if (depan && siram) { maju = lerp(.4, .56, siram); y = lerp(1.02, 1.22, siram); miring = 1.45 * siram; condong = .1 * siram; }
      if (depan && !isi) { const d = halus(jepit((f - .12) / .4, 0, 1)) * (1 - halus(jepit((f - .56) / .24, 0, 1))); if (f > .12) { y = lerp(y, .5, d); maju = lerp(maju, .52, d); condong = lerp(condong, .55, d); } pegang = f < .56; }      // yang kosong ditaruh di tumpukan
      const arah = V3.set(sin(p.heading), 0, cos(p.heading)); condongkan(p, condong);
      if (pegang) { ada.add(i); o.visible = true; o.children[1].visible = !depan || isi && siram < .6; o.position.set(x, y - .15, z).addScaledVector(arah, maju); o.rotation.set(miring, p.heading, 0, 'YXZ'); }
      // tangan kiri dan kanan di dinding ember; yang memberi di bibirnya, yang menerima lebih rendah. Waktu menyiram, tangan kanan pindah ke dasarnya
      for (const [sisi, e] of [['Right', -1], ['Left', 1]]) {
        const kosong = !pegang, lebar = kosong ? lerp(.2, .16, ujung ** 3) : .155, naik = (isi || depan ? .03 : -.05) + (miring ? (sisi === 'Right' ? -.1 : .07) * siram : 0); if (kosong && ujung < .75) { TANGAN.set(e * .19, .96, .3); } else if (miring) TANGAN.set(e * lebar, naik, -.02).applyAxisAngle(SUMBU, miring).add(V4.set(0, y, maju)); else TANGAN.set(e * lebar, y + naik, maju - .02);
        raih(p, sisi, [TANGAN.x / skala, TANGAN.y / skala, (TANGAN.z - .05) / skala], [-e * -.8, -.8, -.4]); genggam(p, sisi, [0, .05, 1], [-e, 0, .1], [.2, .25, .25, .25]);
      }
      if (depan) { if (isi && siram > .55 && !m.disiram) { m.disiram = true; if (kamera().distanceTo(o.position) < 26) { play.siram(); for (let j = 0; j < (HP ? 9 : 22); j++) P.tambah('semprot', o.position.x + arah.x * .22, o.position.y + .16, o.position.z + arah.z * .22, arah.x * (3 + Math.random() * 1.6), 1.6 + Math.random() * 1.5, arah.z * (3 + Math.random() * 1.6)); } } else if (!isi) m.disiram = false; }
    });
  }
  const V3 = new THREE.Vector3(), V4 = new THREE.Vector3(), TANGAN = new THREE.Vector3(), SUMBU = new THREE.Vector3(1, 0, 0);
  /** Tong air di ujung belakang barisan, dan tumpukan ember kosong di samping yang paling depan. */
  const tong = new THREE.Group(), tumpukan = new THREE.Group(); tong.visible = tumpukan.visible = false; scene.add(tong, tumpukan);
  function siapkanTong() {
    if (tong.children.length) return; const biru = new THREE.MeshStandardMaterial({ color: '#2b5f9e', roughness: .5, side: THREE.DoubleSide }), badan = new THREE.Mesh(new THREE.LatheGeometry([[0, .01], [.27, .01], [.3, .2], [.305, .22], [.31, .4], [.315, .42], [.32, .6], [.335, .62], [.33, .635], [.305, .62]].map(([a, b]) => new THREE.Vector2(a, b)), 32), biru), air = new THREE.Mesh(new THREE.CircleGeometry(.31, 32).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: '#5d7f8d', roughness: .08 })); air.position.y = .54; badan.castShadow = badan.receiveShadow = true; tong.add(badan, air);
    for (let i = 0; i < 4; i++) { const o = BARANG.ember(); o.children[1].visible = false; o.position.y = i * .065; o.rotation.y = i; tumpukan.add(o); }
  }
  /** Embernya dibereskan, tong dan tumpukannya juga. */
  function simpanEmber() { for (const o of [...ember, tong, tumpukan]) o.visible = false; }
  function kumpulkanPenonton() {
    const contoh = ramai.orang.filter((o) => !o.nama && !o.diam && !o.aman && o.rupa !== undefined && o.v); if (!contoh.length || penonton.length) return;
    for (let i = 0; i < (HP ? 5 : 9); i++) { const c = contoh[i * 7 % contoh.length], x = [-3.1, 2.6, -4, 3.5, -2.4, 4.4, -5, 5.3, 3.0][i], z = [3.3, 3.2, 2.7, 3.7, 4.0, 3.1, 3.5, 3.8, 4.2][i]; penonton.push({ diam: true, tetap: true, gaya: 8, x, z, h: atan2(-x, -11 - z), rupa: c.rupa, baju: c.baju, skala: c.skala ?? 1, fase: 0, rekam: i % 3 === 1 ? 1e6 : 0 }); } ramai.orang.push(...penonton);
  }
  function helm(p) { if (p.helm) return; const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#d8c21f', roughness: .35 }), a = new THREE.Mesh(new THREE.SphereGeometry(.135, 28, 14, 0, PI * 2, 0, PI / 2), m), b = new THREE.Mesh(new THREE.CylinderGeometry(.175, .18, .014, 28), m); a.scale.set(1, .95, 1.16); b.scale.z = 1.18; g.add(a, b); p.helm = g; g.visible = false; scene.add(g); hangatkan([g]).catch(() => {}); }
  const pakaiHelm = (p) => { const b = p.bones?.Head; if (!p.helm || !b) return; b.getWorldPosition(p.helm.position); p.helm.position.y += .125; p.helm.rotation.set(0, p.heading, 0); p.helm.visible = p.object.visible; };
  /** Mobil pemadam: truk boks dicat merah, dengan tangga, lampu tanda, dan gulungan selang. */
  function muatTruk() {
    return trukJadi ??= ambilGlb('mobil/mobil-boks.glb').then((b) => {
      const g = new THREE.Group(), o = b.scene, merah = new THREE.MeshStandardMaterial({ color: '#b5121b', roughness: .35 }); o.traverse((q) => { if (!q.isMesh) return; q.castShadow = true; if (/^(cat|kasar)$/.test(q.material.name)) { if (q.material.name === 'cat') q.material = merah; } }); g.add(o); const B = new THREE.Box3().setFromObject(o), S = B.getSize(new THREE.Vector3()), tepi = max(-B.min.x, B.max.x);
      const putih = new THREE.MeshStandardMaterial({ color: '#e9ecef', roughness: .4 }), kotak = (a, c, d, m, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(a, c, d), m); q.position.set(x, y, z); q.castShadow = true; g.add(q); return q; };
      const boks = [B.min.z + .06, B.min.z + S.z * .64], tengah = (boks[0] + boks[1]) / 2, lebar = boks[1] - boks[0]; for (const s of [-1, 1]) { const x = s * (tepi * .93 + .02); kotak(.03, S.y * .66, lebar, merah, x, S.y * .62, tengah); kotak(.036, .16, lebar, putih, x, S.y * .42, tengah); const t = board(lebar * .86, .42, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `${h * .62}px ${FONT}`; c.fillText('PEMADAM KEBAKARAN', w / 2, h / 2, w * .96); }); t.position.set(x + s * .022, S.y * .72, tengah); t.rotation.y = s * PI / 2; g.add(t); }
      kotak(tepi * 1.8, S.y * .66, .03, merah, 0, S.y * .62, B.min.z - .01); for (const x of [-.28, .28]) kotak(.05, .06, lebar * 1.1, putih, x, S.y + .12, tengah); for (let i = 0; i < 9; i++) kotak(.56, .035, .035, putih, 0, S.y + .12, tengah + (i / 8 - .5) * lebar);
      const gulung = new THREE.Mesh(new THREE.TorusGeometry(.26, .075, 12, 32), new THREE.MeshStandardMaterial({ color: '#d9c48a', roughness: .8 })); gulung.position.set(.35, S.y * .5, B.min.z - .09); g.add(gulung);
      g.tanda = [-.42, .42].map((x, i) => { const q = new THREE.Mesh(new THREE.BoxGeometry(.42, .14, .2), new THREE.MeshBasicMaterial({ color: i ? '#ff3020' : '#2f6bff' })); q.position.set(x, S.y * .93 + .08, boks[1] + .5); g.add(q); return q; });
      const jalur = new THREE.CatmullRomCurve3([[-2.6, .5, 5.4], [-1.9, .05, 4.3], [-.7, .04, 3.1], [.2, .04, .6], [-.5, .04, -2.6], [.25, .04, -5.2], [-.15, .3, -7.0], [.02, 1.02, -7.55]].map((v) => new THREE.Vector3(...v))); g.selang = new THREE.Mesh(new THREE.TubeGeometry(jalur, 90, .038, 10), new THREE.MeshStandardMaterial({ color: '#d9c48a', roughness: .85 })); g.selang.castShadow = true; g.selang.visible = false; scene.add(g.selang);
      g.panjang = S.z; g.position.set(.1, 0, 5.75); g.position.y = -.12; g.rotation.y = PI / 2; g.visible = false; scene.add(g); hangatkan([g, g.selang]).catch(() => {}); return truk = g;
    }).catch((e) => { trukJadi = null; console.warn('mobil pemadam tidak ada:', e); });
  }

  // ---- mulai, langkah, selesai -------------------------------------------------------------------------------
  function siap(pertama, uji) {
    if (naik()) turun(); siapkanBarang(); muatTruk(); const g = hari(), daftar = daftarTolong(g); jadwal().forEach((o) => { if (!o.ambil) { pinjam(o.id, true); dipinjam.push(o.id); if (!WARGA.includes(o.id)) warga[o.id].object.visible = false; } });
    const m = { id: 'kebakaran', tahap: 'tolong', t: 0, orang: WARGA.filter((id) => warga[id]), jejak: [[H.x, H.z]], daftar, pertama, sisa: {}, selamat: [], hilang: [], sampai: new Set(), bawa: null, benda: null, tuntun: false, ekor: { i: 0 }, panas: 0, teriak: 3, puncak: 0 }; mulai(m);
    for (const id of daftar) if (TOLONG[id].bawa) { m.sisa[id] = TOLONG[id].kali; kembalikanBarang(id); for (const o of barang[id]) o.visible = true; }
    tempatkan(); for (const id of ['wati', 'satpam', 'hansip']) if (warga[id]) warga[id].object.visible = false; warga.kakek.object.visible = true; kumpulkanPenonton(); g.s.tenaga = max(g.s.tenaga, 60);
    if (!pertama) return void akhiri(m, false); spanduk(API.nama, pertama === 'usaha' || pertama === 'koper' ? 'Selamatkan punyamu, lalu tolong yang lain' : `Tolong ${TOLONG[pertama].nama} duluan`, true); play.masuk(); return uji && m;
  }
  function tempatkan() { taruh('rt', 1.35, .5, PI + .3); taruh('sum', -.95, -15.4, .7); const K = TOLONG.kakek.di; taruh('kakek', ...K, -PI / 2); taruh('tini', .35, -2.3, -PI * .8); BARIS.forEach((id, i) => taruh(id, BARIS_X, BARIS_Z + i * SELA, PI / 2)); }
  const tingkatnya = (m) => (m.t < 16 ? 1 : m.t < 44 ? 2 : 3);
  function kenaPanas(m, dt) {
    const r = PANAS[tingkatnya(m)], d = kePanas(); m.panas = jepit(m.panas + (d < r ? dt * (1.1 - .5 * d / r) : -dt * .7), 0, 1.01); if (m.panas > .35 && !m.diingatkan) { m.diingatkan = true; kabar(TERIAK.panas, 'buruk'); }
    if (m.panas >= 1) { m.panas = .35; m.goyang = .35; play.bentur(); hero.express('surprised', 1.5); const g = hari(); g.lelah(8); if (!m.luka) { m.luka = true; g.s.sehat = max(1, g.s.sehat - 1); kabar('Tanganmu kena api. Sehatmu turun 1', 'buruk'); } }
  }
  async function akhiri(m, menolong = true) {
    m.tahap = 'akhir'; m.tuntun = false; if (m.benda) { m.benda.visible = false; scene.add(m.benda); m.bawa = m.benda = null; } const g = hari(), h = catatKebakaran(g, { selamat: m.selamat, pertama: m.pertama }); for (const l of Object.values(barang)) if (Array.isArray(l)) for (const o of l) o.visible = m.sampai.has(o); m.tingkat = 3; m.lain = m.hilang.filter((id) => id !== 'koper' && id !== 'kakek'); await muatTruk();
    await gelap('', 500, () => { g.lewat(API.padam); H.set(menolong ? -.1 : .5, 0, 3.0); hero.heading = PI; arahKamera(0); }); if (kini() !== m) return; await usai(`${API.nama}: api sudah padam`, ringkasKebakaran(h), penutup(m, h, menolong));
  }

  // ---- adegan ------------------------------------------------------------------------------------------------
  const wajah = (p, lama, teks, rasa, lain) => ({ cahaya: 2.5, lama, teks, lagu: .6, get wajah() { return [p(), [.34, .02, 1.1], [.26, .02, .86]]; }, rasa: () => rasa(p()), ...lain }), W = (id) => () => warga[id];
  const batu = () => { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(.055, 1), new THREE.MeshStandardMaterial({ color: '#7d7a73', roughness: 1 })); scene.add(o); return o; };
  function buka() {
    const T = ADEGAN.buka, y = W('yanto'); let b = null, pukul = 0, T0 = 0; const buang = () => { if (b) { b.removeFromParent(); b.geometry.dispose(); b = null; } };
    return [
      { lama: 3.6, teks: T[0], cahaya: 2.1, hitam: .5, dari: [.5, 1.7, 4.2], ke: [.25, 1.65, 2.2], lihat: [.1, 1.8, -12], fov: [50, 46], mulai() { H.set(.1, 0, -.4); hero.heading = PI; tempatkan(); warga.kakek.object.visible = false; for (const id of BARIS) warga[id].object.visible = false; } },
      { lama: 4, teks: T[1], cahaya: 1.6, dari: [-1.25, 1.5, -6.6], ke: [-1.3, 1.7, -7.7], lihat: [1.7, 2.3, -11.3], lihatKe: [1.9, 3.3, -11.3], fov: [56, 60] },
      { lama: 4.6, teks: T[2], cahaya: 2.6, pusat: [TIANG[0], 0, TIANG[1]], dari: [TIANG[0] + .1, 1.5, TIANG[1] + 2.9], ke: [TIANG[0] + .2, 1.5, TIANG[1] + 2.3], lihat: [TIANG[0] + .35, 1.32, TIANG[1]], fov: [44, 40], rasa: () => [[y(), 'cemas', 1, null]], mulai() { b = batu(); const p = taruh('yanto', TIANG[0] + .52, TIANG[1], -PI / 2); p.update(0); T0 = 0; pukul = 0; },
        tiap(t, dt) { gerak(y(), 0, 0, 0, dt); T0 += dt; const n = floor(T0 / .62 + .35); if (n > pukul) { pukul = n; play.tiang(); } }, sesudah() { const p = y(), u = (T0 / .62 + .35) % 1, k = u < .55 ? 1 - u / .55 * .0 - (1 - (1 - u / .55) ** 2) : ((u - .55) / .45) ** 3; raih(p, 'Right', [-.16 - .1 * (1 - k), 1.42 + .1 * (1 - k), .3 + .1 * k], [-1, -.6, -.1]); genggam(p, 'Right', [.1, .5, 1], [1, 0, 0], [.9, 1.1, .7, .5]); if (b) p.bones.RightHandMiddle1.getWorldPosition(b.position); }, akhir() { buang(); } },
    ];
  }
  function penutup(m, h, menolong) {
    const A = ADEGAN, kakek = W('kakek'), diSini = (id, x, z, a) => { const p = taruh(id, x, z, a); p.move(0, 0); p.update(0); return p; }, tenang = (...ids) => (t, dt) => { for (const id of ids) if (warga[id].object.visible) gerak(warga[id], 0, 0, 0, dt); }, sembunyi = (...ids) => { for (const id of ids) if (warga[id]) warga[id].object.visible = false; };
    const oper = (t, dt) => { barisan(m, dt, 1.25); hero.move(0, 0); }, padamkan = () => { m.tingkat = 1; m.bara = true; m.redup = .06; m.lain = []; m.ikut = false; simpanEmber(); sembunyi(...BARIS, 'satpam', 'hansip'); if (truk) truk.visible = truk.selang.visible = false; for (const id of ['satpam', 'hansip']) if (warga[id]?.helm) warga[id].helm.visible = false; };
    const T = menolong ? A.ember : A.nonton, daftar = [
      { lama: 4.2, teks: T[0], cahaya: 1.7, hitam: .5, dari: [.95, 1.55, -1.9], ke: [.8, 1.6, -3.4], lihat: [-.55, 1.25, -9.4], fov: [52, 48], mulai() { sembunyi('rt', 'tini', 'sum', 'kakek'); if (menolong) { m.ikut = true; } }, tiap: oper, sesudah: () => barisan(m, 0) },
      menolong ? { lama: 4.2, teks: T[1], cahaya: 1.6, dari: [.35, 1.35, -6.9], ke: [.2, 1.45, -7.5], lihat: [-.3, 1.4, -10.2], lihatKe: [.9, 1.9, -11], fov: [56, 58], rasa: () => [[warga[BARIS[0]], 'sedih', 1.3, null]], tiap: oper, sesudah: () => barisan(m, 0) } : wajah(() => hero, 4, T[1], () => [[hero, 'cemas', 1, null]], { mulai() { H.set(.5, 0, 3); hero.heading = PI; }, tiap: oper }),
    ];
    if (truk) daftar.push(
      { lama: 4.8, teks: A.damkar[0], cahaya: 1.8, pusat: [0, 0, 4], hitam: .4, dari: [6.6, 1.9, 9.6], ke: [5.2, 2.0, 9.2], lihat: [-.2, 1.35, 4.6], fov: [50, 48], mulai() { H.set(-2.2, 0, 3.0); hero.heading = 2.2; truk.visible = true; for (const id of ['satpam', 'hansip']) if (warga[id]) { helm(warga[id]); warga[id].object.visible = true; } play.sirene(); diSini('satpam', -.9, 3.5, PI * .95); diSini('hansip', 1.1, 3.9, PI * 1.05); truk.selang.visible = true; }, tiap(t, dt) { gerak(warga.satpam, -.2, -6, .33, dt); gerak(warga.hansip, .4, -5, .33, dt); barisan(m, dt); }, sesudah() { for (const id of ['satpam', 'hansip']) { if (id === 'satpam') pose(warga[id], 'bawa', 1); pakaiHelm(warga[id]); } } },
      { lama: 5, teks: A.damkar[1], cahaya: 1.7, dari: [-1.2, 1.75, -4.4], ke: [-1.15, 1.85, -5.0], lihat: [.8, 1.8, -10], fov: [58, 56], mulai() { sembunyi(...BARIS); simpanEmber(); diSini('satpam', .1, -7.2, 2.72); diSini('hansip', -.55, -6.2, 2.8); m.redup = 1; }, tiap(t, dt) { tenang('satpam', 'hansip')(t, dt); m.redup = max(.12, 1 - t / 4.6); if (floor(t * 5) !== floor((t - dt) * 5)) play.siram(); const P = partikel(); for (let i = 0; i < (HP ? 1 : 3); i++) { const u = Math.random() * .4; P.tambah('semprot', .45, 1.25, -8.1, 3 + u, 4.2 + u * 2, -5.6 - u * 2); } if (Math.random() < .3) P.tambah('sisa', 1.4, 2.8, -11 + Math.random(), -.3, 0, .2); }, sesudah() { for (const id of ['satpam', 'hansip']) { pose(warga[id], 'bawa', 1); pakaiHelm(warga[id]); } } });
    daftar.push(
      { lama: 4.4, teks: A.wati[0], cahaya: 3, lagu: .8, hitam: .7, dari: [-1.3, 1.6, -7.2], ke: [-1.35, 1.65, -7.8], lihat: [1.2, 1.95, -11.2], fov: [62, 58], mulai() { padamkan(); diSini('wati', -.55, -10.1, atan2(2.25, -1.2)); H.set(-.4, 0, 3); }, tiap: tenang('wati') },
      wajah(W('wati'), 4.6, A.wati[1], (p) => [[p, 'sedih', 1, new THREE.Vector3(1.7, 1.9, -11.3)]], { lagu: .8, tiap: tenang('wati'), saat: [[2.8, () => rasakan(warga.wati, 'tahan')]] }));
    const orangnya = (id, teks, rasa, mulai) => wajah(W(id), 4.2, teks, rasa, { mulai() { sembunyi('kakek', 'tini', 'sum'); diSini(id, -.5, 1.4, .25); H.set(-.1, 0, 2.7); hero.heading = PI + .25; mulai?.(); }, tiap: tenang(id) }), S = A.selamat, L = A.hilang;
    for (const id of h.selamat) daftar.push(id === 'usaha' || id === 'koper' ? wajah(() => hero, 4, S[id], () => [[hero, 'tahan', .9, null]], { mulai() { sembunyi('kakek', 'tini', 'sum'); H.set(-.2, 0, 2.2); hero.heading = .2; } }) : orangnya(id, S[id], (p) => [[p, id === 'kakek' ? 'haru' : 'senyum', .9, hero]], id === 'kakek' ? () => mulaiBatuk(warga.kakek, 1.2) : null));
    for (const id of h.hilang) daftar.push(id === 'sum' ? orangnya('sum', L.sum, (p) => [[p, 'sedih', 1, null]])
      : id === 'kakek' ? { ...orangnya('kakek', L.kakek, (p) => [[p, 'sedih', 1, null]], () => { mulaiBatuk(warga.kakek, 5); diSini('rt', .3, 1.5, -.2); }), tiap: tenang('kakek', 'rt'), sesudah() { pose(kakek(), 'batuk', 1); } }
      : id === 'tini' ? { lama: 4.4, teks: L.tini, cahaya: 2.6, lagu: .6, dari: [-1.3, 1.6, -1.9], ke: [-1.3, 1.6, -2.4], lihat: [1.7, 1.6, -4.9], fov: [54, 50], mulai() { sembunyi('kakek', 'sum'); diSini('tini', .35, -3.4, atan2(1.3, -1.5)); }, tiap: tenang('tini') }
      : id === 'usaha' ? { lama: 4.2, teks: L.usaha, cahaya: 2.2, lagu: .6, pusat: [13, 0, 2], dari: [11.4, 1.7, 5.8], ke: [11.8, 1.7, 5.3], lihat: [13.3, 1.6, 1.8], fov: [48, 44], mulai() { H.set(12.6, 0, 3.8); hero.heading = PI * .9; } }
      : { lama: 4.2, teks: L.koper, cahaya: 2.6, lagu: .6, dari: [.9, 1.6, -22.6], ke: [.7, 1.6, -23.2], lihat: [-1.9, 1.2, -25.3], fov: [48, 44], mulai() { H.set(-.8, 0, -24.9); hero.heading = -PI / 2; } });
    daftar.push({ lama: 5, teks: A.akhir, cahaya: 2.5, lagu: .8, pudar: 1, dari: [-1.3, 1.9, -7.0], ke: [-1.2, 2.6, -5.6], lihat: [1.2, 2.3, -11.3], fov: [60, 60], mulai() { sembunyi('kakek', 'tini', 'sum'); diSini('wati', -.6, -9.7, atan2(2.3, -1.6)); diSini('rt', -1.1, -9.0, atan2(2.8, -2.3)); H.set(.3, 0, -.6); hero.heading = PI; }, tiap: tenang('wati', 'rt') });
    return daftar;
  }
  /** Memaku papan di dinding depan rumah Bu Wati. */
  function perbaiki() {
    const palu = [0, 1].map(() => { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(.014, .017, .3, 14), new THREE.MeshStandardMaterial({ color: '#a9773f', roughness: .7 })), b = new THREE.Mesh(new THREE.BoxGeometry(.045, .045, .13), new THREE.MeshStandardMaterial({ color: '#4b4f55', roughness: .35, metalness: .8 })); a.position.y = .07; b.position.y = .21; g.add(a, b); g.traverse((o) => { o.castShadow = true; }); scene.add(g); return g; });
    let T0 = 0, pukul = [0, 0], awal; const y = () => warga.yanto, w = () => warga.wati, memaku = (p, i) => { const u = (T0 / .72 + i * .43) % 1, n = floor(T0 / .72 + i * .43), k = u < .6 ? (1 - u / .6) ** 2 : ((u - .6) / .4) ** 3; if (n > pukul[i]) { pukul[i] = n; play.bentur(); } raih(p, 'Right', [-.14 - .06 * (1 - k), 1.24 + .2 * (1 - k), .4 - .12 * (1 - k)], [-1, -.5, -.2]); genggam(p, 'Right', [.35, 0, 1], [.6, -.7, 0], [1.1, 1.2, .8, .6]); raih(p, 'Left', [.16, 1.12, .44], [1, -.7, -.2]); genggam(p, 'Left', [-.1, 1, .3], [0, 0, 1], [.1, .15, .1, .1]); p.bones.RightHandMiddle1.getWorldPosition(palu[i].position); palu[i].rotation.set(0, p.heading, 0); palu[i].rotateX(-.75 * (1 - k)); };
    const tiap = (t, dt) => { T0 += dt; hero.move(0, 0); for (const p of [y(), w()]) gerak(p, 0, 0, 0, dt); }, sesudah = () => { memaku(hero, 0); memaku(y(), 1); }, beres = () => { for (const o of palu) { o.removeFromParent(); o.traverse((q) => { q.geometry?.dispose(); }); } kayuPaksa = false; H.set(...awal); hero.heading = PI / 2; sembunyikan('yanto'); taruh('wati', ...API.posko.di, PI / 2); kembaliKan(); };
    awal = [H.x, 0, H.z]; kayuPaksa = true; taruh('yanto', 1.02, -12.25, PI / 2); taruh('wati', -.75, -9.5, 2.1); H.set(1.02, 0, -10.75); hero.heading = PI / 2;
    return adegan([
      { lama: 3.6, hitam: .5, lagu: .7, dari: [-1.2, 1.6, -7.9], ke: [-1.2, 1.65, -8.6], lihat: [1.2, 1.25, -11.3], fov: [56, 54], tiap, sesudah },
      { lama: 3, lagu: .7, dari: [-.3, 1.45, -9.7], ke: [-.2, 1.45, -9.9], lihat: [1.25, 1.25, -10.9], fov: [48, 44], rasa: () => [[hero, 'tahan', .5, null]], tiap, sesudah },
      { lama: 3.2, lagu: .7, pudar: .6, get wajah() { return [w(), [.34, .02, 1.1], [.26, .02, .9]]; }, rasa: () => [[w(), 'haru', 1, hero]], tiap, sesudah },
    ]).then(beres);
  }
  let kembaliKan = () => {};

  return {
    /** Tiap gambar selama tidak ada misi: Bu Wati di mejanya, dan yang tidak datang sampai apinya padam. */
    napas(dt) {
      const g = hari(); if (kebakaranTerbuka(g) && !siagaHangat) { siagaHangat = true; siapkanBarang(); api.siapkan(); }
      if (g.s.hari === API.hari && !g.s.misi.kebakaran && !g.melompat && g.jam() >= API.jam[1] && !g.s.tamat) { lewatkanKebakaran(g); kabar('Kebakaran di gang sudah padam. Kamu tidak sempat datang', 'buruk'); }
      const mau = poskoTerbuka(g) && g.pesananOjek()?.siapa !== 'wati' && jarak({ x: API.posko.di[0], z: API.posko.di[1] }) < 45; if (mau && !posko && !warga.wati.misi && !warga.wati.object.visible) { posko = true; taruh('wati', ...API.posko.di, PI / 2); } else if (!mau && posko) { posko = false; sembunyikan('wati'); }
      if (posko) { gerak(warga.wati, 0, 0, 0, dt); if (jarak(warga.wati.position) < 5) hadap(warga.wati, H.x, H.z, dt, 3); }
    },
    tawaran() {
      const g = hari(); if (siapMenolong(g) && (diGang([H.x, H.z]) || hypot(H.x, H.z + 1) < 8)) { let c; return { aksi: 'Tolong warga', siapa: 'rt', adegan: () => { hitung = 1; siapkanBarang(); return adegan(buka()).then(() => { H.set(.1, 0, -.4); hero.heading = PI; tempatkan(); taruh('rt', .55, -1.9, .3); warga.kakek.object.visible = false; for (const id of ['sum', 'tini', ...BARIS]) warga[id].object.visible = true; arahKamera(.25); }); }, node: () => tolongSiapa(g, (id) => { c = { id }; }), beres: () => { if (c) siap(c.id); } }; }
      if (posko && hypot(H.x - API.posko.di[0], H.z - API.posko.di[1]) < 2.3) return { aksi: 'Bicara dengan Bu Wati', siapa: 'wati', node: () => bantuWati(g, () => {}), beres: () => {} }; return null;
    },
    perbaiki, mulai: siap,
    set kembali(f) { kembaliKan = f; },
    coba: { buka: () => adegan(buka()), penutup(selamat, hilang) { const m = siap('kakek', true); m.selamat = selamat; m.t = 60; return akhiri(m); }, api, bekas },
    update(m, dt) {
      if (m.tahap !== 'tolong') return; const g = hari(), kakek = warga.kakek; rekam(); m.sisaWaktu = API.lama - m.t; m.goyang = max(0, (m.goyang ?? 0) - dt); if (H.z < 1) barisan(m, dt); else barisan(m, dt * .999);
      for (const id of ['rt', 'sum', 'tini']) { const p = warga[id]; if (!p.object.visible) continue; gerak(p, 0, 0, 0, dt); hadap(p, H.x, H.z, dt, 4); if (id === 'sum' ? !m.selamat.includes('sum') && !m.hilang.includes('sum') : true) pose(p, 'angkatTangan', .35 + .35 * sin(m.t * 5 + (id === 'sum' ? 1 : 0))); }
      if (m.tuntun) { const d = jarak(kakek.position); ikuti(kakek, m.ekor, .5, dt, 1.3); if (d > 6.5 && (m.panggil = (m.panggil ?? 0) - dt) < 0) { m.panggil = 5; celetuk('kakek', TERIAK.tunggu); } if (hypot(kakek.position.x - AX, kakek.position.z - AZ) < 2.4) { selamat(m, 'kakek'); kakek.move(0, 0); } }
      else if (m.selamat.includes('kakek')) { if (gerak(kakek, AX - 2.6, AZ + .7, hypot(kakek.position.x - AX + 2.6, kakek.position.z - AZ - .7) > .4 ? .45 : 0, dt) < .5) hadap(kakek, 1.7, -11, dt, 2); }
      else if (kakek.object.visible) { gerak(kakek, 0, 0, 0, dt); { hadap(kakek, H.x, H.z, dt, 2); pose(kakek, 'batuk', 1); } }
      if (m.bawa && hypot(H.x - AX, H.z - AZ) < 2) letakkan(m); kenaPanas(m, dt); if (kini() !== m) return;
      for (const id of m.daftar) { const T = TOLONG[id]; if (m.t < T.batas || m.selamat.includes(id) || m.hilang.includes(id) || m.bawa === id && m.sisa[id] === 1 || id === 'kakek' && m.tuntun) continue; terlambat(m, id); }      // yang terakhir sudah di tangan masih sempat dibawa keluar
      if ((m.teriak -= dt) < 0) { m.teriak = 7 + Math.random() * 3; const l = [['sum', TERIAK.sum], ['tini', TERIAK.tini]].filter(([id]) => m.daftar.includes(id) && !m.selamat.includes(id) && !m.hilang.includes(id) && m.bawa !== id); const [id, t] = l.length && Math.random() < .6 ? l[floor(Math.random() * l.length)] : ['yanto', TERIAK.ember[floor(Math.random() * 3)]]; celetuk(id, t); }
      if (hypot(H.x, H.z + 10) > 75) { kabar('Kamu meninggalkan gang. Warga lain yang memadamkan apinya', 'buruk'); return void akhiri(m); }
      const beres = m.daftar.every((id) => m.selamat.includes(id) || m.hilang.includes(id)); if (beres || m.t >= API.lama + (m.tuntun || m.bawa ? 8 : 0)) { if (m.tuntun) terlambat(m, 'kakek'); for (const id of m.daftar) if (!m.selamat.includes(id) && !m.hilang.includes(id)) terlambat(m, id); akhiri(m); }
    },
    diam(m, dt) { if (m.tahap === 'tolong') barisan(m, dt); },
    pilihan(m) {
      if (m.tahap !== 'tolong' || m.bawa || m.tuntun) return null; let d = 2.1, dekat = null; for (const id of m.daftar) { if (m.selamat.includes(id) || m.hilang.includes(id)) continue; const [x, z] = id === 'kakek' ? [warga.kakek.position.x, warga.kakek.position.z] : TOLONG[id].di, n = hypot(H.x - x, H.z - z); if (n < d) { d = n; dekat = id; } }
      return dekat ? { aksi: TOLONG[dekat].aksi, langsung: () => { if (dekat !== 'kakek') return angkat(m, dekat); m.tuntun = true; m.ekor.i = m.jejak.length - 1; celetuk('kakek', TERIAK.kakek); kabar('Jalan pelan ke luar gang. Kakek mengikutimu', 'baik'); } } : null;
    },
    sasaran(m) {
      if (m.tahap !== 'tolong') return []; const aman = ['Bawa ke sini', new THREE.Vector3(AX, 0, AZ), 1.7]; if (m.bawa) return [aman]; if (m.tuntun) return [aman];
      return m.daftar.filter((id) => !m.selamat.includes(id) && !m.hilang.includes(id)).sort((a, b) => (b === m.pertama) - (a === m.pertama) || TOLONG[a].batas - TOLONG[b].batas).slice(0, 2).map((id) => [`${TOLONG[id].tandanya}, ${max(0, Math.ceil(TOLONG[id].batas - m.t))} detik`, id === 'kakek' ? warga.kakek.position : new THREE.Vector3(TOLONG[id].di[0], 0, TOLONG[id].di[1]), 1.8]);
    },
    layar(m) { if (m.tahap !== 'tolong') return { tugas: '', bar: null }; const id = m.bawa ?? (m.tuntun ? 'kakek' : null), sisa = m.daftar.filter((q) => !m.selamat.includes(q) && !m.hilang.includes(q)).length; return { tugas: id ? TOLONG[id].tugas : sisa ? 'Datangi yang belum tertolong. Lihat sisa waktunya' : '', bar: m.panas > .15 ? ['Panas', m.panas, true] : ['Waktu', jepit(1 - m.t / API.lama, 0, 1), m.t > API.lama * .7] }; },
    /** Mobil pemadam, supaya lalu lintas berhenti di belakangnya. */
    kendaraan: () => (truk?.visible ? [{ x: truk.position.x, z: truk.position.z, h: PI / 2, v: 0, l: truk.panjang, w: 2.3 }] : []),
    get padam() { const g = hari(), h = g?.s.misi.kebakaran; return !!g && (kini()?.id === 'kebakaran' || kebakaranTerbuka(g) || h?.hari === g.s.hari && g.s.hari === API.hari && g.jam() >= API.jam[0]); },
    gambar(dt) {
      const g = hari(); if (!g) return; const m = kini()?.id === 'kebakaran' ? kini() : null, nyala = m ? !m.bara : kebakaranTerbuka(g), n = m?.bara ? 1 : nyala ? m?.tingkat ?? (m ? tingkatnya(m) : 1) : 0;      // bara: apinya padam, tinggal sedikit yang masih merah
      api.atur(n, m && n ? m.lain ?? m.hilang.filter((id) => id !== 'koper' && id !== 'kakek') : []); const b = nyala ? null : bekasKebakaran(g); bekas.atur(b && (kayuPaksa ? { ...b, kayu: true, terpal: false } : m ? { ...b, terpal: false, posko: false } : b), nyala ? [0, .35, .7, .9][n] : 0); api.puing(!!b && g.s.hari - g.s.misi.kebakaran.hari < 1);
      const K = kamera(), d = hypot(K.x - 1.7, K.z + 11.3); api.update(dt, K, m?.redup ?? 1); gemuruh(n ? (.35 + n * .22) * (m?.redup ?? 1) * jepit(1 - d / 55, 0, 1) ** 1.6 : 0); if (n && d < 30 && (bunyi -= dt) < 0) { bunyi = .05 + Math.random() * .3; play.retak(); }
      if (truk?.visible) { const u = floor(performance.now() / 160) % 2; truk.tanda[0].visible = !u; truk.tanda[1].visible = !!u; }
    },
    get bawa() { const m = kini(); return m?.id === 'kebakaran' && !!m.bawa; },
    selesai(m) {
      if (m.benda) scene.add(m.benda); for (const l of Object.values(barang)) if (Array.isArray(l)) for (const o of l) o.visible = false; simpanEmber(); if (truk) truk.visible = truk.selang.visible = false; for (const id of ['satpam', 'hansip']) if (warga[id]?.helm) warga[id].helm.visible = false;
      for (const o of penonton) { const i = ramai.orang.indexOf(o); if (i >= 0) ramai.orang.splice(i, 1); } penonton.length = 0; for (const id of dipinjam) pinjam(id, false); dipinjam.length = 0;
    },
  };
}
